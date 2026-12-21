#!/usr/bin/env bash
# Builds the ready-to-copy IIS package: website (static, prerendered) + Lead API (win-x64, needs the ASP.NET Core 8
# Hosting Bundle) + installer. Runs on Linux, macOS or CI; the server itself needs no Node.js/.NET SDK/Git.
#   deploy/windows/build-package.sh            -> dist-package/conbase-iis-<yyyymmdd>-<commit>.zip
# PUBLISH_DATE (yyyy-mm-dd, default: today in Vietnam) decides which scheduled articles are included.
# WEB_ENV: file with the PUBLIC website values (default deploy/web.env.production.example: tracking empty; empty phone/e-mail fall back to the official contact in web/src/config/site.ts).
set -euo pipefail
repo=$(cd "$(dirname "$0")/../.." && pwd)
out=${OUT:-$repo/dist-package}
date=${PUBLISH_DATE:-$(TZ=Asia/Ho_Chi_Minh date +%F)}
commit=$(git -C "$repo" rev-parse --short HEAD)
name="conbase-iis-${date//-/}-$commit"
stage="$out/$name"
rm -rf "$stage" "$stage.zip"; mkdir -p "$stage/tools" "$stage/data"

# Website. Only public values (they are compiled into the pages); process env takes priority over web/.env*.
set -a; source "${WEB_ENV:-$repo/deploy/web.env.production.example}"; set +a
cd "$repo/web"
[ -d node_modules ] || npm ci --no-audit --no-fund
PUBLISH_DATE=$date npm run build
PUBLISH_DATE=$date npm run articles:sql
cp -r dist "$stage/website"
cp "$repo/deploy/windows/web.config" "$stage/website/web.config"
cp "$repo/api/database/seed/articles.sql" "$stage/data/articles.sql"

# Lead API, framework-dependent for Windows x64 (the SDK also writes the IIS web.config for ASP.NET Core Module V2)
dotnet publish "$repo/api/src/ConbaseWeb.Api" -c Release -r win-x64 --self-contained false -o "$stage/api" --nologo -v quiet
rm -f "$stage/api/appsettings.Development.json"
if [ -e "$stage/api/appsettings.Production.json" ]; then echo "refusing to package appsettings.Production.json (secrets)" >&2; exit 1; fi
test -f "$stage/api/web.config" && test -f "$stage/api/ConbaseWeb.Api.dll"

# Installer and helpers
cp "$repo/deploy/windows/package/cai-dat.ps1" "$repo/deploy/windows/package/DOC-TRUOC.txt" "$stage/"
cp "$repo/deploy/windows/common.ps1" "$repo/deploy/windows/backup-db.ps1" "$stage/tools/"
printf '%s-%s\r\n' "${date//-/}" "$commit" > "$stage/version.txt"

# No secrets in the package: only the example placeholders may mention passwords
if grep -rIl -E 'Password=[^;"<]{3,}|SeedPassword"\s*:\s*"[^"<]' "$stage" --include='*.json' --include='*.config' --include='*.js' --include='*.html'; then
  echo "possible secret in the package" >&2; exit 1
fi
(cd "$out" && zip -qr "$name.zip" "$name")
echo "$out/$name.zip ($(du -h "$out/$name.zip" | cut -f1)), $(find "$stage/website" -name index.html | wc -l) pages"
