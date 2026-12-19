# Full backup of the website database (leads, admin accounts, articles) to BackupDir, keeps BackupKeepDays days
# and, when OffsiteDir is set (e.g. a network share), copies the file there too.
# Run daily by the scheduled task "ConBase - backup database" (SQL Server Express has no SQL Agent).
param([string]$ConfigPath)
. (Join-Path $PSScriptRoot 'common.ps1')
$cfg = Get-ConbaseConfig $ConfigPath
Start-ConbaseLog $cfg.Root 'backup'
try {
    $vn = [TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'SE Asia Standard Time')
    $file = Join-Path $cfg.BackupDir ("{0}-{1}.bak" -f $cfg.Database, $vn.ToString('yyyyMMdd-HHmm'))
    # CHECKSUM verifies every page while writing. Test a real restore once a month (docs/DEPLOYMENT_WINDOWS.md).
    Invoke-SqlBatches $cfg.SqlConnection ("BACKUP DATABASE [{0}] TO DISK = N'{1}' WITH INIT, CHECKSUM;" -f $cfg.Database, $file.Replace("'", "''"))
    Write-Log "backup written: $file ($([math]::Round((Get-Item $file).Length / 1MB, 1)) MB)"

    $days = 14; if ($cfg.PSObject.Properties['BackupKeepDays'] -and $cfg.BackupKeepDays) { $days = [int]$cfg.BackupKeepDays }
    Get-ChildItem $cfg.BackupDir -Filter "$($cfg.Database)-*.bak" | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-$days) } | Remove-Item -Force

    if ($cfg.PSObject.Properties['OffsiteDir'] -and $cfg.OffsiteDir) {
        Copy-Item $file $cfg.OffsiteDir -Force
        Write-Log "copied to $($cfg.OffsiteDir)"
    }
} catch {
    Write-Log "FAILED: $($_.Exception.Message)"
    exit 1
}
