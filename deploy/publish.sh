#!/usr/bin/env bash
# Builds the website from the latest commit of $CONBASE_BRANCH and switches to it atomically, then loads the
# articles that are due today into SQL. Installed as /usr/local/bin/conbase-publish; run by conbase-publish.timer
# every morning (scheduled articles appear on their date) and by hand after each website change:
#   sudo systemctl start conbase-publish && journalctl -u conbase-publish -n 30
# A failed build changes nothing: the site keeps serving the previous release.
set -euo pipefail
ROOT=${CONBASE_ROOT:-/srv/conbase}
BRANCH=${CONBASE_BRANCH:-main}
KEEP=${CONBASE_KEEP_RELEASES:-5}
SQLCMD=${SQLCMD:-/opt/mssql-tools18/bin/sqlcmd}
# Publication date in Vietnam time (the build would otherwise use the UTC date, a day behind before 07:00).
export PUBLISH_DATE=${PUBLISH_DATE:-$(TZ=Asia/Ho_Chi_Minh date +%F)}

cd "$ROOT/repo"
git fetch --quiet origin "$BRANCH"
git reset --quiet --hard "origin/$BRANCH"    # the server never edits this checkout
commit=$(git rev-parse --short HEAD)
cp "$ROOT/shared/web.env.production" web/.env.production

cd web
npm ci --no-audit --no-fund --loglevel=error
npm run build
npm run articles:sql

rel="$ROOT/releases/$(date +%Y%m%d-%H%M%S)-$commit"
mkdir -p "$rel"
cp -a dist/. "$rel/"
for f in index.html vi/index.html en/index.html sitemap.xml robots.txt 404.html admin/index.html; do
  [ -s "$rel/$f" ] || { echo "release is missing $f – not switching" >&2; rm -rf "$rel"; exit 1; }
done
ln -sfn "$rel" "$ROOT/current.new"
mv -T "$ROOT/current.new" "$ROOT/current"     # atomic switch; nginx serves the new files at once

if [ -n "${SQL_SERVER:-}" ]; then
  "$SQLCMD" -C -S "$SQL_SERVER" -d "$SQL_DATABASE" -U "$SQL_USER" -b -i ../api/database/seed/articles.sql > /dev/null
fi

ls -1dt "$ROOT"/releases/*/ | tail -n +$((KEEP + 1)) | xargs -r rm -rf
echo "published $(basename "$rel") for $PUBLISH_DATE: $(grep -c '<loc>' "$rel/sitemap.xml") URLs in sitemap"
