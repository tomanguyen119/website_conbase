# ConBase website - installs or updates a READY-BUILT package on Windows Server 2016+ (IIS 10).
# No Node.js, .NET SDK or Git is needed on the server: the website and the Lead API are already built.
# Run from the unzipped package, in an elevated PowerShell ("Run as administrator"):
#   powershell -ExecutionPolicy Bypass -File .\cai-dat.ps1
# Safe to run again; running it with a newer package updates the website and the API (the old version is kept).
# Creates ONLY objects named conbase-* (app pools, IIS sites, SQL database/logins, scheduled task); other IIS sites
# (e.g. the ConBase ERP) are not touched. Server-wide: installs IIS roles if missing and enables the ARR proxy.
# Prerequisites (see DOC-TRUOC.txt): IIS URL Rewrite 2.1, Application Request Routing 3.0,
# ASP.NET Core 8 Hosting Bundle, SQL Server Express (instance SQLEXPRESS).
# This file is ASCII only on purpose (Windows PowerShell 5.1 reads BOM-less files as ANSI).
param(
    [string]$SiteHost = 'www.conbase.vn',
    [string]$Root = 'C:\conbase',
    [string]$SqlInstance = '.\SQLEXPRESS',
    [string]$SqlServiceAccount,
    [string]$AdminEmail,
    [string]$AdminPassword,
    [switch]$NoBackupTask
)
$pkg = $PSScriptRoot
. (Join-Path $pkg 'tools\common.ps1')
Start-ConbaseLog $Root 'install'

$me = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
if (-not $me.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw 'Run this script in PowerShell opened with "Run as administrator".' }
$version = (Get-Content (Join-Path $pkg 'version.txt') -TotalCount 1).Trim()
$siteName = 'conbase-web'; $apiName = 'conbase-api'; $db = 'ConbaseWebsite'
if (-not $SqlServiceAccount) {
    $inst = ($SqlInstance -split '\\')[-1]
    if ($SqlInstance -notmatch '\\' -or $inst -eq 'MSSQLSERVER') { $SqlServiceAccount = 'NT Service\MSSQLSERVER' } else { $SqlServiceAccount = "NT Service\MSSQL`$$inst" }
}
$sqlMaster = "Server=$SqlInstance;Database=master;Integrated Security=True"
$sqlDb = "Server=$SqlInstance;Database=$db;Integrated Security=True"
Write-Log "installing package $version for $SiteHost into $Root"

try {
    # 1. IIS roles and the three IIS add-ons
    Import-Module ServerManager
    $r = Install-WindowsFeature -Name 'Web-Server', 'Web-WebServer', 'Web-Common-Http', 'Web-Static-Content', 'Web-Default-Doc',
        'Web-Http-Errors', 'Web-Stat-Compression', 'Web-Filtering', 'Web-AppInit', 'Web-Mgmt-Console', 'Web-Scripting-Tools'
    Write-Log "IIS roles: $($r.ExitCode)"
    Import-Module WebAdministration
    $globalModules = (Get-WebConfiguration -Filter 'system.webServer/globalModules/add' -PSPath 'MACHINE/WEBROOT/APPHOST').name
    $missing = @()
    foreach ($m in @(@('RewriteModule', 'IIS URL Rewrite 2.1'), @('ApplicationRequestRouting', 'Application Request Routing 3.0'), @('AspNetCoreModuleV2', 'ASP.NET Core 8 Hosting Bundle'))) {
        if ($globalModules -notcontains $m[0]) { $missing += $m[1] }
    }
    if ($missing) {
        throw ("Missing: " + ($missing -join ', ') + ". Install them (DOC-TRUOC.txt, step 1; ARR 3.0 x64 is the file requestRouter_amd64.msi on iis.net), " +
            "run iisreset (or restart the server), then run this script again. Nothing was changed on IIS or SQL Server.")
    }
    try { [void](Invoke-SqlScalar $sqlMaster 'SELECT 1') } catch { throw "Cannot connect to SQL Server '$SqlInstance' as the current Windows user. Install SQL Server Express (instance SQLEXPRESS) and add this user as SQL administrator, or pass -SqlInstance. ($($_.Exception.Message))" }
    $sqlVersion = [string](Invoke-SqlScalar $sqlMaster "SELECT CAST(SERVERPROPERTY('ProductVersion') AS nvarchar(50)) + N' ' + CAST(SERVERPROPERTY('Edition') AS nvarchar(100))")
    Write-Log "SQL Server $sqlVersion on $SqlInstance"
    if ([int]($sqlVersion.Split('.')[0]) -lt 12) { throw 'SQL Server 2014 or newer is required.' }

    # 2. Folders and permissions (SIDs, so localized Windows works too)
    $admins = '*S-1-5-32-544'; $system = '*S-1-5-18'
    foreach ($d in 'site', 'api', 'secrets', 'backup', 'logs', 'tools') { New-Item -ItemType Directory -Force -Path (Join-Path $Root $d) | Out-Null }
    & icacls.exe (Join-Path $Root 'secrets') /inheritance:r /grant:r "${admins}:(OI)(CI)F" "${system}:(OI)(CI)F" | Out-Null
    & icacls.exe (Join-Path $Root 'site') /grant "IIS_IUSRS:(OI)(CI)RX" "IUSR:(OI)(CI)RX" | Out-Null
    & icacls.exe (Join-Path $Root 'backup') /grant "${SqlServiceAccount}:(OI)(CI)M" | Out-Null

    # 3. Website files: a new folder per package version, so the previous version stays available
    $siteDir = Join-Path $Root "site\$version"
    & robocopy.exe (Join-Path $pkg 'website') $siteDir /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "copying the website failed (robocopy $LASTEXITCODE)" }
    $wc = Join-Path $siteDir 'web.config'
    if ($SiteHost -ne 'www.conbase.vn') {
        [IO.File]::WriteAllText($wc, [IO.File]::ReadAllText($wc, [Text.Encoding]::UTF8).Replace('www.conbase.vn', $SiteHost), (New-Object Text.UTF8Encoding $false))
    }
    foreach ($f in 'index.html', 'vi\index.html', 'en\index.html', '404.html', 'admin\index.html', 'sitemap.xml', 'web.config') {
        if (-not (Test-Path (Join-Path $siteDir $f))) { throw "package is incomplete: website\$f is missing" }
    }
    Write-Log "website copied to $siteDir"
    # Repair: if IIS serves a folder that no longer exists (an older installer could delete it), every IIS command that reads
    # the site's web.config fails with "Cannot read configuration file". Point the site at the new copy first.
    if (Test-Path "IIS:\Sites\$siteName") {
        $served = (Get-ItemProperty "IIS:\Sites\$siteName").physicalPath
        if ($served -and -not (Test-Path (Join-Path ([Environment]::ExpandEnvironmentVariables($served)) 'web.config'))) {
            Set-ItemProperty "IIS:\Sites\$siteName" -Name physicalPath -Value $siteDir
            Write-Log "repaired: site $siteName pointed to missing folder $served, now $siteDir"
        }
    }

    # 4. App pools and IIS sites
    foreach ($p in $siteName, $apiName) {
        if (-not (Test-Path "IIS:\AppPools\$p")) { New-WebAppPool -Name $p | Out-Null; Write-Log "app pool $p created" }
        Set-ItemProperty "IIS:\AppPools\$p" -Name managedRuntimeVersion -Value ''
    }
    # The API sends notification e-mails from a background worker: the process must keep running.
    Set-ItemProperty "IIS:\AppPools\$apiName" -Name startMode -Value 'AlwaysRunning'
    Set-ItemProperty "IIS:\AppPools\$apiName" -Name processModel.idleTimeout -Value ([TimeSpan]::Zero)
    Set-ItemProperty "IIS:\AppPools\$apiName" -Name processModel.loadUserProfile -Value $true   # keeps the admin sign-in keys

    $apiDir = Join-Path $Root 'api\current'
    New-Item -ItemType Directory -Force -Path $apiDir | Out-Null
    & icacls.exe (Join-Path $Root 'api') /inheritance:r /grant:r "${admins}:(OI)(CI)F" "${system}:(OI)(CI)F" "IIS AppPool\${apiName}:(OI)(CI)RX" | Out-Null
    if (-not (Test-Path "IIS:\Sites\$apiName")) {
        # Only on the loopback address: never reachable from outside; the website proxies /api to it.
        New-Website -Name $apiName -ApplicationPool $apiName -PhysicalPath $apiDir -IPAddress '127.0.0.1' -Port 5090 | Out-Null
        Write-Log "site $apiName created on 127.0.0.1:5090"
    }
    Set-ItemProperty "IIS:\Sites\$apiName" -Name applicationDefaults.preloadEnabled -Value $true

    $apex = $SiteHost -replace '^www\.', ''
    if (-not (Test-Path "IIS:\Sites\$siteName")) {
        New-Website -Name $siteName -ApplicationPool $siteName -PhysicalPath $siteDir -Port 80 -HostHeader $SiteHost | Out-Null
        Write-Log "site $siteName created (http://$SiteHost)"
    }
    if ($apex -ne $SiteHost -and -not (Get-WebBinding -Name $siteName -Protocol http -HostHeader $apex)) {
        New-WebBinding -Name $siteName -Protocol http -Port 80 -HostHeader $apex
    }

    # 5. ARR proxy (server-wide switch; only the rules in the conbase-web web.config use it)
    Set-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Filter 'system.webServer/proxy' -Name enabled -Value $true
    Set-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Filter 'system.webServer/proxy' -Name includePortInXForwardedFor -Value $false
    $sv = 'system.webServer/rewrite/allowedServerVariables'
    $have = @(Get-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Location $siteName -Filter $sv -Name collection | ForEach-Object { $_.name })
    if ($have -notcontains 'HTTP_X_FORWARDED_PROTO') {
        Add-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Location $siteName -Filter $sv -Name '.' -Value @{ name = 'HTTP_X_FORWARDED_PROTO' }
    }
    foreach ($rule in 'IIS-WebServerRole-HTTP-In-TCP', 'IIS-WebServerRole-HTTPS-In-TCP') { Enable-NetFirewallRule -Name $rule -ErrorAction SilentlyContinue }

    # 6. SQL Server: own database + Windows logins (API app pool, SYSTEM for the backup task). No SQL passwords.
    Invoke-SqlBatches $sqlMaster @"
IF DB_ID(N'$db') IS NULL CREATE DATABASE [$db];
IF SUSER_ID(N'IIS APPPOOL\$apiName') IS NULL CREATE LOGIN [IIS APPPOOL\$apiName] FROM WINDOWS;
IF SUSER_ID(N'NT AUTHORITY\SYSTEM') IS NULL CREATE LOGIN [NT AUTHORITY\SYSTEM] FROM WINDOWS;
GO
USE [$db];
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE sid = SUSER_SID(N'IIS APPPOOL\$apiName'))
  CREATE USER [$apiName] FOR LOGIN [IIS APPPOOL\$apiName];
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE sid = SUSER_SID(N'NT AUTHORITY\SYSTEM'))
  CREATE USER [conbase-scheduled-tasks] FOR LOGIN [NT AUTHORITY\SYSTEM];
DECLARE @u sysname = (SELECT name FROM sys.database_principals WHERE sid = SUSER_SID(N'IIS APPPOOL\$apiName'));
IF @u <> N'dbo' EXEC sp_addrolemember N'db_owner', @u;
SET @u = (SELECT name FROM sys.database_principals WHERE sid = SUSER_SID(N'NT AUTHORITY\SYSTEM'));
IF @u <> N'dbo' EXEC sp_addrolemember N'db_owner', @u;
"@
    Write-Log "SQL database $db ready"

    # 7. API settings (secret, kept outside the package in $Root\secrets; created on the first run only)
    $secretSettings = Join-Path $Root 'secrets\appsettings.Production.json'
    if (-not (Test-Path $secretSettings)) {
        if (-not $AdminEmail) { $AdminEmail = Read-Host 'Email of the first website administrator (sign-in at /admin)' }
        if (-not $AdminPassword) {
            $s1 = Read-Host 'Password for that administrator (12+ characters)' -AsSecureString
            $AdminPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s1))
        }
        if ($AdminEmail -notmatch '^[^@\s]+@[^@\s]+\.[^@\s]+$') { throw 'administrator email is not valid' }
        if ($AdminPassword.Length -lt 12) { throw 'administrator password must have at least 12 characters' }
        $bytes = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
        $settings = [ordered]@{
            Database = [ordered]@{ ConnectionString = "$sqlDb;Encrypt=True;TrustServerCertificate=True" }
            Security = [ordered]@{ IpHashSalt = [Convert]::ToBase64String($bytes) }
            Admin    = [ordered]@{ SeedEmail = $AdminEmail; SeedPassword = $AdminPassword }
            Email    = [ordered]@{ Mode = 'Disabled'; From = ''; FromName = 'ConBase'; SmtpHost = ''; SmtpPort = 587; SmtpSsl = $true; SmtpUser = ''; SmtpPassword = ''; SalesRecipients = @(); AdminUrl = "https://$SiteHost/admin" }
        }
        [IO.File]::WriteAllText($secretSettings, ($settings | ConvertTo-Json -Depth 5), (New-Object Text.UTF8Encoding $false))
        Write-Log "API settings created in $secretSettings (e-mail notifications off until SMTP is filled in)"
    }

    # 8. Lead API: stop, keep the current version as 'previous', copy the new one, start, check health
    if ((Get-WebAppPoolState -Name $apiName).Value -ne 'Stopped') {
        Stop-WebAppPool -Name $apiName
        for ($i = 0; $i -lt 30 -and (Get-WebAppPoolState -Name $apiName).Value -ne 'Stopped'; $i++) { Start-Sleep 1 }
    }
    $apiPrev = Join-Path $Root 'api\previous'
    if (Test-Path (Join-Path $apiDir 'ConbaseWeb.Api.dll')) {
        if (Test-Path $apiPrev) { Remove-Item $apiPrev -Recurse -Force }
        & robocopy.exe $apiDir $apiPrev /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
    }
    & robocopy.exe (Join-Path $pkg 'api') $apiDir /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "copying the API failed (robocopy $LASTEXITCODE)" }
    Copy-Item $secretSettings (Join-Path $apiDir 'appsettings.Production.json') -Force
    Start-WebAppPool -Name $apiName
    $healthy = $false
    for ($i = 0; $i -lt 30 -and -not $healthy; $i++) {
        Start-Sleep 2
        try { $healthy = (Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 'http://127.0.0.1:5090/api/health').StatusCode -eq 200 } catch { }
    }
    if (-not $healthy) {
        if (Test-Path $apiPrev) {
            Stop-WebAppPool -Name $apiName; Start-Sleep 3
            & robocopy.exe $apiPrev $apiDir /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
            Start-WebAppPool -Name $apiName
            Write-Log 'the new API did not start: the previous API version was put back'
        }
        throw 'Lead API is not healthy. See Event Viewer > Windows Logs > Application (source "IIS AspNetCore Module V2"). The website was NOT switched.'
    }
    Write-Log 'Lead API is healthy'
    $j = [IO.File]::ReadAllText($secretSettings, [Text.Encoding]::UTF8) | ConvertFrom-Json
    if ($j.PSObject.Properties['Admin'] -and $j.Admin.PSObject.Properties['SeedPassword'] -and $j.Admin.SeedPassword) {
        # The API creates the administrator at start-up, so it exists now: remove the password from disk.
        $j.Admin.SeedEmail = ''; $j.Admin.SeedPassword = ''
        [IO.File]::WriteAllText($secretSettings, ($j | ConvertTo-Json -Depth 5), (New-Object Text.UTF8Encoding $false))
        Copy-Item $secretSettings (Join-Path $apiDir 'appsettings.Production.json') -Force
        Write-Log 'administrator account created; its password was removed from the settings file'
    }

    # 9. Articles shown by the API, then switch the website to the new version
    Invoke-SqlFile $sqlDb (Join-Path $pkg 'data\articles.sql')
    Write-Log ("articles in SQL: {0} published" -f (Invoke-SqlScalar $sqlDb 'SELECT COUNT(*) FROM web.Article WHERE IsPublished = 1'))
    $prevDir = (Get-ItemProperty "IIS:\Sites\$siteName").physicalPath
    Set-ItemProperty "IIS:\Sites\$siteName" -Name physicalPath -Value $siteDir
    Write-Log "site $siteName now serves $siteDir"
    # Smoke test through IIS on this server (http: the site answers 301 to https, or 200 before HTTPS is set up).
    # Any 5xx (e.g. 500.19, web.config unreadable) puts the previous version back.
    $code = 0
    for ($i = 0; $i -lt 5 -and ($code -eq 0 -or $code -ge 500); $i++) {
        if ($i) { Start-Sleep -Seconds 2 }
        try {
            $req = [Net.HttpWebRequest]::Create('http://127.0.0.1/vi'); $req.Host = $SiteHost; $req.AllowAutoRedirect = $false; $req.Timeout = 15000
            $res = $req.GetResponse(); $code = [int]$res.StatusCode; $res.Close()
        } catch [Net.WebException] {
            if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode; $_.Exception.Response.Close() } else { $code = 0 }
        }
    }
    if ($code -ge 500) {
        if ($prevDir -and $prevDir -ne $siteDir -and (Test-Path (Join-Path $prevDir 'web.config'))) {
            Set-ItemProperty "IIS:\Sites\$siteName" -Name physicalPath -Value $prevDir
            throw "the new website answered HTTP $code on http://$SiteHost/vi; the previous version ($prevDir) is served again. See C:\inetpub\logs\LogFiles."
        }
        throw "the new website answered HTTP $code on http://$SiteHost/vi. See C:\inetpub\logs\LogFiles."
    }
    if ($code -eq 0 -or $code -ge 400) { Write-Log "WARNING: http://$SiteHost/vi answered HTTP $code from this server (check the IIS bindings); the new version stays" }
    else { Write-Log "website answers HTTP $code on http://$SiteHost/vi" }
    # Keep the 3 newest versions by creation time (folder names sort by commit id within a day); never the one being served.
    Get-ChildItem (Join-Path $Root 'site') -Directory | Where-Object { $_.FullName -ne $siteDir } | Sort-Object CreationTime -Descending |
        Select-Object -Skip 2 | Remove-Item -Recurse -Force

    # 10. Daily database backup at 02:15 (server time), kept 14 days in $Root\backup
    Copy-Item (Join-Path $pkg 'tools\*') (Join-Path $Root 'tools') -Force
    $cfgFile = Join-Path $Root 'secrets\conbase.config.json'
    if (-not (Test-Path $cfgFile)) {
        $c = [ordered]@{ Root = $Root; Branch = 'main'; SiteName = $siteName; ApiSiteName = $apiName; SiteHost = $SiteHost; SqlConnection = $sqlDb;
            Database = $db; BackupDir = (Join-Path $Root 'backup'); BackupKeepDays = 14; OffsiteDir = '' }
        [IO.File]::WriteAllText($cfgFile, ($c | ConvertTo-Json), (New-Object Text.UTF8Encoding $false))
    }
    if (-not $NoBackupTask) {
        $principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
        $settingsTask = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 30) -MultipleInstances IgnoreNew
        $arg = '-NoProfile -ExecutionPolicy Bypass -File "{0}" -ConfigPath "{1}"' -f (Join-Path $Root 'tools\backup-db.ps1'), $cfgFile
        $action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $arg -WorkingDirectory $Root
        Register-ScheduledTask -TaskName 'ConBase - backup database' -Action $action -Trigger (New-ScheduledTaskTrigger -Daily -At '02:15') `
            -Principal $principal -Settings $settingsTask -Force | Out-Null
        Write-Log "scheduled task 'ConBase - backup database' daily at 02:15 (server time)"
    }

    Write-Log "DONE. Website $version is installed."
    Write-Log "Next: point DNS of $SiteHost and $apex to this server, then add HTTPS with win-acme (DOC-TRUOC.txt, steps 4-5)."
} catch {
    Write-Log "FAILED: $($_.Exception.Message)"
    exit 1
}
