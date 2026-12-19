# Updates the Lead API (IIS site "conbase-api", 127.0.0.1:5090) to the latest commit of the configured branch:
# backs up the database, publishes, swaps folders, checks /api/health and rolls back if the check fails.
# Run in an elevated PowerShell:
#   powershell -NoProfile -ExecutionPolicy Bypass -File C:\conbase\repo\deploy\windows\update-api.ps1
param([string]$ConfigPath, [switch]$SkipBackup)
. (Join-Path $PSScriptRoot 'common.ps1')
$cfg = Get-ConbaseConfig $ConfigPath
Start-ConbaseLog $cfg.Root 'update-api'
try {
    Import-Module WebAdministration
    $repo = Join-Path $cfg.Root 'repo'
    $api = Join-Path $cfg.Root 'api'
    $pool = $cfg.ApiSiteName
    $settings = Join-Path $cfg.Root 'secrets\appsettings.Production.json'
    if (-not (Test-Path $settings)) { throw "Missing $settings (copy deploy\windows\appsettings.Production.example.json)" }
    Set-ConbaseGitSsh $cfg
    $env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
    $env:DOTNET_NOLOGO = '1'

    Invoke-Native "git fetch --quiet origin $($cfg.Branch)" $repo
    Invoke-Native "git reset --quiet --hard origin/$($cfg.Branch)" $repo
    if (-not $SkipBackup -and (Test-Path (Join-Path $api 'current'))) {
        Write-Log 'backing up the database first'
        & (Join-Path $PSScriptRoot 'backup-db.ps1') -ConfigPath $ConfigPath
        if ($LASTEXITCODE) { throw 'backup failed - API not updated' }
    }

    $new = Join-Path $api 'new'
    if (Test-Path $new) { Remove-Item $new -Recurse -Force }
    Invoke-Native "dotnet publish api\src\ConbaseWeb.Api -c Release -o `"$new`" --nologo -v quiet" $repo
    Copy-Item $settings (Join-Path $new 'appsettings.Production.json') -Force

    Stop-WebAppPool -Name $pool -ErrorAction SilentlyContinue
    for ($i = 0; $i -lt 30 -and (Get-WebAppPoolState -Name $pool).Value -ne 'Stopped'; $i++) { Start-Sleep 1 }
    Start-Sleep 2                                                     # let w3wp release the DLLs
    $current = Join-Path $api 'current'; $previous = Join-Path $api 'previous'
    if (Test-Path $previous) { Remove-Item $previous -Recurse -Force }
    if (Test-Path $current) { Rename-Item $current 'previous' }
    Rename-Item $new 'current'
    Start-WebAppPool -Name $pool                                      # migrations (if any) run at start; they only add
    Write-Log 'API restarted, checking /api/health'

    $ok = $false
    for ($i = 0; $i -lt 30 -and -not $ok; $i++) {
        try { $r = Invoke-WebRequest 'http://127.0.0.1:5090/api/health' -UseBasicParsing -TimeoutSec 10; $ok = $r.StatusCode -eq 200 } catch { Start-Sleep 2 }
    }
    if ($ok) { Write-Log 'API is healthy'; exit 0 }

    Write-Log 'API did not become healthy - rolling back (see Event Viewer > Windows Logs > Application, source "IIS AspNetCore Module V2")'
    if (Test-Path $previous) {
        Stop-WebAppPool -Name $pool -ErrorAction SilentlyContinue
        for ($i = 0; $i -lt 30 -and (Get-WebAppPoolState -Name $pool).Value -ne 'Stopped'; $i++) { Start-Sleep 1 }
        Start-Sleep 2
        $failed = Join-Path $api 'failed'
        if (Test-Path $failed) { Remove-Item $failed -Recurse -Force }
        Rename-Item $current 'failed'; Rename-Item $previous 'current'
        Start-WebAppPool -Name $pool
    }
    exit 1
} catch {
    Write-Log "FAILED: $($_.Exception.Message)"
    exit 1
}
