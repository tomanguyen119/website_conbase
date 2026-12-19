# One-time setup on Windows Server 2016+ (elevated PowerShell). Safe to run again.
# Creates ONLY objects named conbase-* (folders, app pools, IIS sites, SQL database/logins, scheduled tasks); other
# IIS sites (e.g. the ConBase ERP) are not touched. Server-wide changes: enables the ARR proxy and installs IIS roles.
#   powershell -NoProfile -ExecutionPolicy Bypass -File C:\conbase\repo\deploy\windows\setup-iis.ps1
# Prerequisites (docs/DEPLOYMENT_WINDOWS.md step 2): URL Rewrite 2.1, ARR 3.0, ASP.NET Core 8 Hosting Bundle,
# .NET 8 SDK, Node.js 22, Git for Windows, SQL Server 2022 Express (instance SQLEXPRESS).
param(
    [string]$ConfigPath,
    [string]$SqlAdminConnection = 'Server=.\SQLEXPRESS;Database=master;Integrated Security=True',
    [string]$SqlServiceAccount = 'NT Service\MSSQL$SQLEXPRESS',
    [switch]$NoScheduledTasks
)
. (Join-Path $PSScriptRoot 'common.ps1')
$cfg = Get-ConbaseConfig $ConfigPath
$root = $cfg.Root
Write-Log "setup in $root for $($cfg.SiteHost)"

# 1. IIS roles
Import-Module ServerManager
$features = 'Web-Server', 'Web-WebServer', 'Web-Common-Http', 'Web-Static-Content', 'Web-Default-Doc', 'Web-Http-Errors',
    'Web-Stat-Compression', 'Web-Filtering', 'Web-AppInit', 'Web-Mgmt-Console', 'Web-Scripting-Tools'
$r = Install-WindowsFeature -Name $features
Write-Log "IIS roles: $($r.ExitCode)"
Import-Module WebAdministration

# 2. Modules installed from Microsoft downloads
$globalModules = (Get-WebConfiguration -Filter 'system.webServer/globalModules/add' -PSPath 'MACHINE/WEBROOT/APPHOST').name
foreach ($m in @(@('RewriteModule', 'IIS URL Rewrite 2.1'), @('ApplicationRequestRouting', 'Application Request Routing 3.0'), @('AspNetCoreModuleV2', 'ASP.NET Core 8 Hosting Bundle'))) {
    if ($globalModules -notcontains $m[0]) { throw "$($m[1]) is not installed (module $($m[0]) missing) - install it, then run this script again" }
}

# 3. Folders and permissions (SIDs, so localized Windows works too)
foreach ($d in 'releases', 'api', 'shared', 'secrets', 'logs', 'cache', 'backup') { New-Item -ItemType Directory -Force -Path (Join-Path $root $d) | Out-Null }
$placeholder = Join-Path $root 'releases\_placeholder'
New-Item -ItemType Directory -Force -Path $placeholder | Out-Null
if (-not (Test-Path "$placeholder\index.html")) { Set-Content "$placeholder\index.html" '<!doctype html><title>ConBase</title><p>&#272;ang tri&#7875;n khai.</p>' -Encoding UTF8 }
$admins = '*S-1-5-32-544'; $system = '*S-1-5-18'

# 4. App pools and sites
foreach ($p in $cfg.SiteName, $cfg.ApiSiteName) {
    if (-not (Test-Path "IIS:\AppPools\$p")) { New-WebAppPool -Name $p | Out-Null; Write-Log "app pool $p created" }
    Set-ItemProperty "IIS:\AppPools\$p" -Name managedRuntimeVersion -Value ''
}
# The API sends notification e-mails from a background worker: the process must keep running.
Set-ItemProperty "IIS:\AppPools\$($cfg.ApiSiteName)" -Name startMode -Value 'AlwaysRunning'
Set-ItemProperty "IIS:\AppPools\$($cfg.ApiSiteName)" -Name processModel.idleTimeout -Value ([TimeSpan]::Zero)
Set-ItemProperty "IIS:\AppPools\$($cfg.ApiSiteName)" -Name processModel.loadUserProfile -Value $true   # keeps the admin sign-in keys

$apex = $cfg.SiteHost -replace '^www\.', ''
if (-not (Test-Path "IIS:\Sites\$($cfg.SiteName)")) {
    New-Website -Name $cfg.SiteName -ApplicationPool $cfg.SiteName -PhysicalPath $placeholder -Port 80 -HostHeader $cfg.SiteHost | Out-Null
    Write-Log "site $($cfg.SiteName) created"
}
if ($apex -ne $cfg.SiteHost -and -not (Get-WebBinding -Name $cfg.SiteName -Protocol http -HostHeader $apex)) {
    New-WebBinding -Name $cfg.SiteName -Protocol http -Port 80 -HostHeader $apex
}
$apiCurrent = Join-Path $root 'api\current'
New-Item -ItemType Directory -Force -Path $apiCurrent | Out-Null
if (-not (Test-Path "IIS:\Sites\$($cfg.ApiSiteName)")) {
    # Only on the loopback address: not reachable from outside, nginx-style "/api" proxy from the website site.
    New-Website -Name $cfg.ApiSiteName -ApplicationPool $cfg.ApiSiteName -PhysicalPath $apiCurrent -IPAddress '127.0.0.1' -Port 5090 | Out-Null
    Write-Log "site $($cfg.ApiSiteName) created on 127.0.0.1:5090"
}
Set-ItemProperty "IIS:\Sites\$($cfg.ApiSiteName)" -Name applicationDefaults.preloadEnabled -Value $true

& icacls.exe (Join-Path $root 'secrets') /inheritance:r /grant:r "${admins}:(OI)(CI)F" "${system}:(OI)(CI)F" | Out-Null
& icacls.exe (Join-Path $root 'api') /inheritance:r /grant:r "${admins}:(OI)(CI)F" "${system}:(OI)(CI)F" "IIS AppPool\$($cfg.ApiSiteName):(OI)(CI)RX" | Out-Null
& icacls.exe (Join-Path $root 'releases') /grant "IIS_IUSRS:(OI)(CI)RX" "IUSR:(OI)(CI)RX" | Out-Null
& icacls.exe $cfg.BackupDir /grant "${SqlServiceAccount}:(OI)(CI)M" | Out-Null
Write-Log 'folder permissions set'

# 5. ARR proxy (server-wide switch; only rules in the conbase-web web.config use it) and the forwarded-proto variable
Set-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Filter 'system.webServer/proxy' -Name enabled -Value $true
Set-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Filter 'system.webServer/proxy' -Name includePortInXForwardedFor -Value $false
$sv = 'system.webServer/rewrite/allowedServerVariables'
$have = @(Get-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Location $cfg.SiteName -Filter $sv -Name collection | ForEach-Object { $_.name })
if ($have -notcontains 'HTTP_X_FORWARDED_PROTO') {
    Add-WebConfigurationProperty -PSPath 'MACHINE/WEBROOT/APPHOST' -Location $cfg.SiteName -Filter $sv -Name '.' -Value @{ name = 'HTTP_X_FORWARDED_PROTO' }
}
Write-Log 'ARR proxy enabled'

# 6. Firewall: only 80/443 from outside (the API listens on 127.0.0.1)
foreach ($rule in 'IIS-WebServerRole-HTTP-In-TCP', 'IIS-WebServerRole-HTTPS-In-TCP') { Enable-NetFirewallRule -Name $rule -ErrorAction SilentlyContinue }

# 7. SQL Server: database + Windows logins for the API app pool and the scheduled tasks (no SQL passwords)
$db = $cfg.Database
Invoke-SqlBatches $SqlAdminConnection @"
IF DB_ID(N'$db') IS NULL CREATE DATABASE [$db];
IF SUSER_ID(N'IIS APPPOOL\$($cfg.ApiSiteName)') IS NULL CREATE LOGIN [IIS APPPOOL\$($cfg.ApiSiteName)] FROM WINDOWS;
IF SUSER_ID(N'NT AUTHORITY\SYSTEM') IS NULL CREATE LOGIN [NT AUTHORITY\SYSTEM] FROM WINDOWS;
GO
USE [$db];
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE sid = SUSER_SID(N'IIS APPPOOL\$($cfg.ApiSiteName)'))
  CREATE USER [$($cfg.ApiSiteName)] FOR LOGIN [IIS APPPOOL\$($cfg.ApiSiteName)];
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE sid = SUSER_SID(N'NT AUTHORITY\SYSTEM'))
  CREATE USER [conbase-scheduled-tasks] FOR LOGIN [NT AUTHORITY\SYSTEM];
DECLARE @u sysname = (SELECT name FROM sys.database_principals WHERE sid = SUSER_SID(N'IIS APPPOOL\$($cfg.ApiSiteName)'));
IF @u <> N'dbo' EXEC sp_addrolemember N'db_owner', @u;
SET @u = (SELECT name FROM sys.database_principals WHERE sid = SUSER_SID(N'NT AUTHORITY\SYSTEM'));
IF @u <> N'dbo' EXEC sp_addrolemember N'db_owner', @u;
"@
Write-Log "SQL database $db ready (db_owner for IIS APPPOOL\$($cfg.ApiSiteName) and NT AUTHORITY\SYSTEM, on this database only)"

# 8. Git: the checkout is used by SYSTEM (scheduled task) and administrators
Invoke-Native "git config --system --add safe.directory $($root -replace '\\','/')/repo" $root

# 9. Scheduled tasks (server local time; the defaults assume the server runs on UTC+7)
if (-not $NoScheduledTasks) {
    $ps = 'powershell.exe'
    $principal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
    $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 45) -MultipleInstances IgnoreNew
    $tasks = @(
        @{ Name = 'ConBase - publish website'; Script = 'publish.ps1'; At = '06:05' },
        @{ Name = 'ConBase - backup database'; Script = 'backup-db.ps1'; At = '02:15' })
    foreach ($t in $tasks) {
        $arg = '-NoProfile -ExecutionPolicy Bypass -File "{0}"' -f (Join-Path $root "repo\deploy\windows\$($t.Script)")
        $action = New-ScheduledTaskAction -Execute $ps -Argument $arg -WorkingDirectory $root
        $trigger = New-ScheduledTaskTrigger -Daily -At $t.At
        Register-ScheduledTask -TaskName $t.Name -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
        Write-Log "scheduled task '$($t.Name)' daily at $($t.At) (server time)"
    }
}
Write-Log 'setup finished'
