#!/usr/bin/env bash
# =============================================================================
#  生成纯静态的界面预览目录（用于 GitHub Pages 肉眼检查 UI，不是真实博客）
#
#  用法： bash preview-build.sh [输出目录，默认 build/lightblog-preview]
#
#  - 复制前端，去掉只在本地开发用的 dev-preview.html
#  - 在 index.html 头部注入 <base>，让 ./ 相对路径在 GitHub Pages 子路径下也正确
#  - 两个界面都会带“这是界面预览”的提示条（数据在浏览器内存里）
# =============================================================================
set -Eeuo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="$(cd "$HERE/.." && pwd)/web"
OUT="${1:-$(cd "$HERE/../.." && pwd)/build/lightblog-preview}"

[[ -d "$SRC" ]] || { echo "找不到前端目录：$SRC" >&2; exit 1; }

rm -rf "$OUT"
mkdir -p "$OUT"
cp -r "$SRC"/. "$OUT"/
rm -f "$OUT/dev-preview.html"

inject_base() {
  local file="$1" base="$2"
  if grep -q 'data-preview-base' "$file"; then return 0; fi
  python3 - "$file" "$base" <<'PY'
import sys
path, base = sys.argv[1], sys.argv[2]
with open(path, encoding="utf-8") as fh:
    html = fh.read()
marker = "<head>"
inject = f'{marker}\n    <base href="{base}" data-preview-base="1" />'
if marker in html and 'data-preview-base' not in html:
    html = html.replace(marker, inject, 1)
with open(path, "w", encoding="utf-8") as fh:
    fh.write(html)
PY
}

inject_base "$OUT/index.html" "./"
inject_base "$OUT/admin/index.html" "../"

# 让静态预览默认使用 mock 数据（不依赖 ?mock=1）
for f in "$OUT/index.html" "$OUT/admin/index.html"; do
  python3 - "$f" <<'PY'
import sys
path = sys.argv[1]
with open(path, encoding="utf-8") as fh:
    html = fh.read()
needle = '<script src="../assets/js/demo-mock.js"></script>' if '/admin/' in path else '<script src="assets/js/demo-mock.js"></script>'
if 'LB_DEMO = true' not in html:
    html = html.replace(needle, "<script>window.LB_DEMO = true;</script>\n    " + needle, 1)
with open(path, "w", encoding="utf-8") as fh:
    fh.write(html)
PY
done

echo "✓ 界面预览已生成：$OUT"
echo "  index.html        博客界面"
echo "  admin/index.html  管理后台"
echo "  （数据为浏览器内存 mock，仅供肉眼检查 UI）"
