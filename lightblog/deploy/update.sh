#!/usr/bin/env bash
# =============================================================================
#  lightblog 更新脚本：拉取新代码 → 重新编译 → 重启服务 → 自检
#  用法： sudo bash update.sh [--ref main]
# =============================================================================
set -Eeuo pipefail

REPO="${LIGHTBLOG_REPO:-elysianki4225-png/Java}"
REF="main"
INSTALL_DIR="/opt/lightblog"
SERVICE_NAME="lightblog"
PORT="$(grep '^LIGHTBLOG_ADDR=' /etc/lightblog/env | cut -d: -f3 || echo 8787)"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --ref) REF="${2:-main}"; shift 2 ;;
    --repo) REPO="${2:-}"; shift 2 ;;
    *) echo "未知参数 $1"; exit 1 ;;
  esac
done

[[ "$(id -u)" -eq 0 ]] || { echo "请用 root 运行" >&2; exit 1; }
[[ -d "$INSTALL_DIR" ]] || { echo "未安装 lightblog（$INSTALL_DIR 不存在）" >&2; exit 1; }

export PATH="/root/.cargo/bin:$PATH"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "▸ 下载源码 ${REPO}@${REF}"
curl -fsSL "https://codeload.github.com/${REPO}/tar.gz/refs/heads/${REF}" -o "$tmp/src.tgz"
tar -xzf "$tmp/src.tgz" -C "$tmp" --strip-components=1

echo "▸ 编译后端"
(cd "$tmp/lightblog/backend" && cargo build --release)

echo "▸ 停服务并替换二进制"
systemctl stop "$SERVICE_NAME"
cp "$tmp/lightblog/backend/target/release/lightblog" "$INSTALL_DIR/bin/lightblog.new"
chmod +x "$INSTALL_DIR/bin/lightblog.new"
mv "$INSTALL_DIR/bin/lightblog.new" "$INSTALL_DIR/bin/lightblog"

echo "▸ 更新前端"
rm -rf "$INSTALL_DIR/web.new"
cp -r "$tmp/lightblog/web" "$INSTALL_DIR/web.new"
rm -f "$INSTALL_DIR/web.new/dev-preview.html"
chown -R lightblog:lightblog "$INSTALL_DIR/web.new" 2>/dev/null || true
rm -rf "$INSTALL_DIR/web.old"
[[ -d "$INSTALL_DIR/web" ]] && mv "$INSTALL_DIR/web" "$INSTALL_DIR/web.old"
mv "$INSTALL_DIR/web.new" "$INSTALL_DIR/web"
rm -rf "$INSTALL_DIR/web.old"

echo "▸ 启动服务"
systemctl start "$SERVICE_NAME"

for i in $(seq 1 20); do
  if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
    echo "✓ 更新完成，后端健康"
    exit 0
  fi
  sleep 1
done

echo "✗ 后端未响应，最近日志：" >&2
journalctl -u "$SERVICE_NAME" -n 40 --no-pager >&2
exit 1
