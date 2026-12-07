#!/usr/bin/env bash
# =============================================================================
#  lightblog 备份脚本
#  用法： sudo bash backup.sh [备份目录，默认 /var/backups/lightblog]
#  建议加到 crontab：
#    30 4 * * *  /usr/bin/bash /opt/lightblog/bin/backup.sh >/dev/null 2>&1
# =============================================================================
set -Eeuo pipefail

DATA_DIR="${LIGHTBLOG_DATA:-/var/lib/lightblog}"
DEST="${1:-/var/backups/lightblog}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP="$(date +%Y%m%d-%H%M%S)"

[[ "$(id -u)" -eq 0 ]] || { echo "请用 root 运行" >&2; exit 1; }
[[ -f "$DATA_DIR/lightblog.db" ]] || { echo "找不到数据库：$DATA_DIR/lightblog.db" >&2; exit 1; }

mkdir -p "$DEST"

# 用 sqlite3 .backup 保持一致性；没有 sqlite3 时退回文件拷贝（WAL 模式下需连同 -wal）
if command -v sqlite3 >/dev/null 2>&1; then
  sqlite3 "$DATA_DIR/lightblog.db" ".backup '$DEST/lightblog-$STAMP.db'"
else
  cp "$DATA_DIR/lightblog.db" "$DEST/lightblog-$STAMP.db"
  for ext in -wal -shm; do
    [[ -f "$DATA_DIR/lightblog.db$ext" ]] && cp "$DATA_DIR/lightblog.db$ext" "$DEST/lightblog-$STAMP.db$ext" || true
  done
fi

tar -czf "$DEST/lightblog-$STAMP.tgz" \
  -C "$(dirname "$DATA_DIR")" "$(basename "$DATA_DIR")" \
  -C /etc lightblog/env 2>/dev/null || true

find "$DEST" -type f -name 'lightblog-*' -mtime "+$KEEP_DAYS" -delete

echo "已备份到 $DEST（保留 $KEEP_DAYS 天）"
ls -lh "$DEST" | tail -n 5
