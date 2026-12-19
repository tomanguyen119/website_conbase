#!/usr/bin/env bash
# Full backup of the website database (leads, admin accounts, articles). Installed as /usr/local/bin/conbase-backup-db,
# run daily by conbase-backup.timer. Copy $HOST_BACKUP_DIR to another machine or storage regularly.
set -euo pipefail
SQLCMD=${SQLCMD:-/opt/mssql-tools18/bin/sqlcmd}
file="${SQL_DATABASE}-$(TZ=Asia/Ho_Chi_Minh date +%Y%m%d-%H%M).bak"
# CHECKSUM verifies every page while writing. (RESTORE VERIFYONLY would need CREATE DATABASE, which the website
# login deliberately lacks; test a real restore to a scratch database once a month – docs/DEPLOYMENT.md §10.)
"$SQLCMD" -C -S "$SQL_SERVER" -U "$SQL_USER" -b -Q \
  "BACKUP DATABASE [$SQL_DATABASE] TO DISK = N'$SQL_BACKUP_DIR/$file' WITH INIT, CHECKSUM;"
find "$HOST_BACKUP_DIR" -name "${SQL_DATABASE}-*.bak" -mtime +"${BACKUP_KEEP_DAYS:-14}" -delete
echo "backup $file written"
