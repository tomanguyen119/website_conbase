# Builds the website from the latest commit of the configured branch, switches the IIS site to the new release
# and loads the articles that are due today into SQL. Run by the scheduled task "ConBase - publish website"
# every morning (scheduled articles appear on their date) and by hand after each website change:
#   powershell -NoProfile -ExecutionPolicy Bypass -File C:\conbase\repo\deploy\windows\publish.ps1
# A failed build changes nothing: the site keeps serving the previous release. Log: C:\conbase\logs\publish-<date>.log
param([string]$ConfigPath)
. (Join-Path $PSScriptRoot 'common.ps1')
$cfg = Get-ConbaseConfig $ConfigPath
Start-ConbaseLog $cfg.Root 'publish'
try {
    Import-Module WebAdministration
    $repo = Join-Path $cfg.Root 'repo'
    $web = Join-Path $repo 'web'
    $env:PUBLISH_DATE = Get-VietnamDate                 # the build would otherwise use the UTC date
    $env:npm_config_cache = Join-Path $cfg.Root 'cache\npm'
    $env:npm_config_update_notifier = 'false'
    Set-ConbaseGitSsh $cfg
    Write-Log "publish for $env:PUBLISH_DATE from $($cfg.Branch)"

    Invoke-Native "git fetch --quiet origin $($cfg.Branch)" $repo
    Invoke-Native "git reset --quiet --hard origin/$($cfg.Branch)" $repo     # the server never edits this checkout
    $commit = (& git -C $repo rev-parse --short HEAD).Trim()
    Copy-Item (Join-Path $cfg.Root 'shared\web.env.production') (Join-Path $web '.env.production') -Force

    Invoke-Native 'npm ci --no-audit --no-fund --loglevel=error' $web
    Invoke-Native 'npm run build' $web
    Invoke-Native 'npm run articles:sql' $web

    $rel = Join-Path $cfg.Root ("releases\{0}-{1}" -f (Get-Date -Format 'yyyyMMdd-HHmmss'), $commit)
    $null = & robocopy.exe (Join-Path $web 'dist') $rel /E /NFL /NDL /NJH /NJS /NP /R:1 /W:1
    if ($LASTEXITCODE -ge 8) { throw "robocopy failed ($LASTEXITCODE)" }
    $config = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'web.config'), [Text.Encoding]::UTF8)
    if ($cfg.SiteHost -ne 'www.conbase.vn') { $config = $config.Replace('www.conbase.vn', $cfg.SiteHost) }
    [IO.File]::WriteAllText((Join-Path $rel 'web.config'), $config, (New-Object Text.UTF8Encoding $false))
    foreach ($f in 'index.html', 'vi\index.html', 'en\index.html', 'sitemap.xml', 'robots.txt', '404.html', 'en\404.html', 'admin\index.html') {
        $p = Join-Path $rel $f
        if (-not (Test-Path $p) -or (Get-Item $p).Length -eq 0) { Remove-Item $rel -Recurse -Force; throw "release is missing $f - not switching" }
    }

    Set-ItemProperty "IIS:\Sites\$($cfg.SiteName)" -Name physicalPath -Value $rel   # IIS serves the new files at once
    Write-Log "site $($cfg.SiteName) now serves $rel"

    Invoke-SqlFile $cfg.SqlConnection (Join-Path $repo 'api\database\seed\articles.sql')
    $n = Invoke-SqlScalar $cfg.SqlConnection 'SELECT COUNT(*) FROM web.Article WHERE IsPublished = 1'
    Write-Log "articles in SQL: $n published rows"

    $keep = 5; if ($cfg.PSObject.Properties['KeepReleases'] -and $cfg.KeepReleases) { $keep = [int]$cfg.KeepReleases }
    Get-ChildItem (Join-Path $cfg.Root 'releases') -Directory | Where-Object { $_.Name -match '^\d{8}-\d{6}-' -and $_.FullName -ne $rel } |
        Sort-Object Name -Descending | Select-Object -Skip ($keep - 1) | ForEach-Object { Remove-Item $_.FullName -Recurse -Force }
    $urls = ([regex]::Matches([IO.File]::ReadAllText((Join-Path $rel 'sitemap.xml')), '<loc>')).Count
    Write-Log "published $(Split-Path $rel -Leaf): $urls URLs in sitemap"
} catch {
    Write-Log "FAILED: $($_.Exception.Message)"
    exit 1
}
