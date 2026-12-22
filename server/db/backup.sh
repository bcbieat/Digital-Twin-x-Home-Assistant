#!/bin/sh
# Daily PostgreSQL backup for the Village Twin database (run by the "backup" service in docker-compose.yml).
#   env: PGHOST PGUSER PGPASSWORD PGDATABASE · BACKUP_AT (HH:MM, local time, default 02:30) · BACKUP_KEEP_DAYS (14) · TZ
#   files: /backups/iv_twin_YYYY-MM-DD_HHMM.sql.gz  (server/backups on the host)
#   backup now:  docker compose exec backup sh /backup.sh now
#   restore:     gunzip -c backups/<file>.sql.gz | docker compose exec -T db psql -U iv -d iv_twin
set -u
AT="${BACKUP_AT:-02:30}"; KEEP="${BACKUP_KEEP_DAYS:-14}"; DIR="${BACKUP_PATH:-/backups}"
mkdir -p "$DIR"

run() {
  f="$DIR/iv_twin_$(date +%Y-%m-%d_%H%M).sql.gz"; tmp="$f.part"
  if pg_dump --no-owner --clean --if-exists | gzip -9 > "$tmp" && [ -s "$tmp" ]; then
    mv "$tmp" "$f"; echo "$(date '+%F %T') backup ok: $(basename "$f") ($(du -h "$f" | cut -f1))"
  else
    rm -f "$tmp"; echo "$(date '+%F %T') backup FAILED" >&2; return 1
  fi
  find "$DIR" -name 'iv_twin_*.sql.gz' -mtime +"$KEEP" -exec rm -f {} \; 2>/dev/null
  return 0
}

if [ "${1:-}" = "now" ]; then run; exit $?; fi

echo "backup service: every day at $AT ($(date +%Z)), keep $KEEP days, into server/backups"
# a fresh install (or a long stop) gets a backup right away, once per day
ls "$DIR"/iv_twin_"$(date +%Y-%m-%d)"_*.sql.gz >/dev/null 2>&1 || { sleep 10; run || true; }
last="$(date +%F)"
while :; do
  if [ "$(date +%H:%M)" = "$AT" ] && [ "$last" != "$(date +%F)_done" ]; then run || true; last="$(date +%F)_done"; fi
  sleep 30
done
