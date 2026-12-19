# Shared helpers for the Windows deployment scripts (PowerShell 5.1, Windows Server 2016+). Dot-sourced, not run.
Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

function Get-ConbaseConfig([string]$Path) {
    if (-not $Path) { $Path = 'C:\conbase\secrets\conbase.config.json' }
    if (-not (Test-Path $Path)) { throw "Config file not found: $Path (copy deploy\windows\conbase.config.example.json)" }
    $c = [IO.File]::ReadAllText($Path, [Text.Encoding]::UTF8) | ConvertFrom-Json
    foreach ($k in 'Root', 'Branch', 'SiteName', 'ApiSiteName', 'SiteHost', 'SqlConnection', 'Database', 'BackupDir') {
        if (-not $c.$k) { throw "conbase.config.json: '$k' is empty" }
    }
    return $c
}

$script:LogFile = $null
function Start-ConbaseLog([string]$Root, [string]$Name) {
    $dir = Join-Path $Root 'logs'
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    $script:LogFile = Join-Path $dir ("{0}-{1}.log" -f $Name, (Get-Date -Format 'yyyyMMdd'))
    Get-ChildItem $dir -Filter "$Name-*.log" | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-60) } | Remove-Item -Force
}
function Write-Log([string]$Message) {
    $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Message
    Write-Output $line
    if ($script:LogFile) { Add-Content -Path $script:LogFile -Value $line -Encoding UTF8 }
}

# Runs a console program through cmd.exe so that its stderr (git and npm write progress there) is plain text,
# never a PowerShell error, and fails on a non-zero exit code.
function Invoke-Native([string]$CommandLine, [string]$WorkingDirectory) {
    Write-Log "> $CommandLine"
    Push-Location $WorkingDirectory
    try {
        $out = & cmd.exe /d /c "$CommandLine 2>&1"
        $code = $LASTEXITCODE
    } finally { Pop-Location }
    foreach ($l in @($out)) { if ($null -ne $l -and "$l".Trim()) { Write-Log "  $l" } }
    if ($code -ne 0) { throw "Command failed with exit code ${code}: $CommandLine" }
}

# Today's date in Vietnam (UTC+7), whatever the server's time zone.
function Get-VietnamDate {
    return [TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'SE Asia Standard Time').ToString('yyyy-MM-dd')
}

# Runs T-SQL text (batches separated by GO lines) on one connection. Uses System.Data.SqlClient from
# .NET Framework, so no sqlcmd is needed and UTF-8 files keep their Vietnamese text.
function Invoke-SqlBatches([string]$ConnectionString, [string]$Sql, [int]$TimeoutSeconds = 600) {
    $batches = [regex]::Split($Sql, '^\s*GO\s*$', [Text.RegularExpressions.RegexOptions]'Multiline, IgnoreCase') |
        Where-Object { $_.Trim() }
    $cn = New-Object System.Data.SqlClient.SqlConnection $ConnectionString
    $cn.Open()
    try {
        foreach ($b in $batches) {
            $cmd = $cn.CreateCommand()
            $cmd.CommandText = $b
            $cmd.CommandTimeout = $TimeoutSeconds
            [void]$cmd.ExecuteNonQuery()
        }
    } finally { $cn.Dispose() }
}
function Invoke-SqlFile([string]$ConnectionString, [string]$Path) {
    Invoke-SqlBatches $ConnectionString ([IO.File]::ReadAllText($Path, [Text.Encoding]::UTF8))
}
function Invoke-SqlScalar([string]$ConnectionString, [string]$Sql) {
    $cn = New-Object System.Data.SqlClient.SqlConnection $ConnectionString
    $cn.Open()
    try { $cmd = $cn.CreateCommand(); $cmd.CommandText = $Sql; return $cmd.ExecuteScalar() } finally { $cn.Dispose() }
}

# Git over SSH with the deploy key kept in the secrets folder (works for the SYSTEM account too).
function Set-ConbaseGitSsh($Config) {
    if ($Config.PSObject.Properties['GitSshKey'] -and $Config.GitSshKey -and (Test-Path $Config.GitSshKey)) {
        $key = $Config.GitSshKey -replace '\\', '/'
        $known = (Join-Path (Split-Path $Config.GitSshKey) 'known_hosts') -replace '\\', '/'
        $env:GIT_SSH_COMMAND = "ssh -i `"$key`" -o IdentitiesOnly=yes -o UserKnownHostsFile=`"$known`""
    }
}
