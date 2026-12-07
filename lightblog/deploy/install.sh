#!/usr/bin/env bash
# =============================================================================
#  lightblog 一键部署脚本（第一版）
#  - 自动检测公网 IPv4 / IPv6
#  - 支持三种域名形态：普通域名（灰云 / 直接 A 记录）、Cloudflare 小黄云、无域名（随机前缀 + nip.io）
#  - Rust 后端 + SQLite + Caddy 自动 HTTPS + systemd 守护
#
#  用法：
#    sudo bash install.sh                       # 交互式
#    sudo bash install.sh --domain blog.example.com
#    sudo bash install.sh --nip                 # 无域名，随机前缀 + nip.io
#    sudo bash install.sh --cf-origin-cert cert.pem --cf-origin-key key.pem
#    sudo bash install.sh --uninstall
#
#  常用参数见 `--help`。
# =============================================================================

set -Eeuo pipefail

readonly SCRIPT_VERSION="0.1.0"
readonly SERVICE_NAME="lightblog"
readonly SERVICE_USER="lightblog"
readonly INSTALL_DIR="/opt/lightblog"
readonly DATA_DIR="/var/lib/lightblog"
readonly ENV_FILE="/etc/lightblog/env"
readonly BACKEND_PORT_DEFAULT="8787"
readonly CADDYFILE="/etc/caddy/Caddyfile"
readonly ADMIN_INFO="/root/lightblog-admin.txt"
readonly DEFAULT_REPO="elysianki4225-png/Java"
readonly DEFAULT_REF="main"

# ----------------------------------------------------------------------------- 输出
if [[ -t 1 ]] && [[ -z "${NO_COLOR:-}" ]]; then
  C_RESET=$'\033[0m'; C_DIM=$'\033[2m'; C_B=$'\033[1m'
  C_RED=$'\033[31m'; C_GRN=$'\033[32m'; C_YEL=$'\033[33m'
  C_BLU=$'\033[34m'; C_MAG=$'\033[35m'; C_CYN=$'\033[36m'
else
  C_RESET=""; C_DIM=""; C_B=""; C_RED=""; C_GRN=""; C_YEL=""; C_BLU=""; C_MAG=""; C_CYN=""
fi

STEP_TOTAL=11
STEP_N=0

log()   { printf '%s\n' "$*"; }
info()  { printf '%s▸%s %s\n' "$C_BLU" "$C_RESET" "$*"; }
ok()    { printf '%s✓%s %s\n' "$C_GRN" "$C_RESET" "$*"; }
warn()  { printf '%s!%s %s\n' "$C_YEL" "$C_RESET" "$*" >&2; }
err()   { printf '%s✗%s %s\n' "$C_RED" "$C_RESET" "$*" >&2; }
die()   { err "$*"; exit 1; }

step() {
  STEP_N=$((STEP_N + 1))
  printf '\n%s[%d/%d]%s %s%s%s\n' "$C_MAG" "$STEP_N" "$STEP_TOTAL" "$C_RESET" "$C_B" "$*" "$C_RESET"
}

banner() {
  cat <<'EOF'
   __ _  __ __  ___  ____  _  _  ___  __
  |  | | |  |  |__  |__  | |  | |__  |  |
  |__| | |__|  |___ |___ | |__| |___ |__|
  lightblog · 轻量 Rust 博客部署脚本
EOF
  printf '  %sversion %s%s\n' "$C_DIM" "$SCRIPT_VERSION" "$C_RESET"
}

trap 'err "第 ${LINENO} 行执行失败：${BASH_COMMAND}"; exit 1' ERR

# ----------------------------------------------------------------------------- 参数
DOMAIN=""
EMAIL=""
MODE="auto"            # auto | plain | cf | nip | ip
NIP_PREFIX=""
NIP_PROVIDER="nip.io"
CF_CERT=""
CF_KEY=""
ASSUME_YES=0
NO_TLS=0
FORCE=0
BACKEND_PORT="$BACKEND_PORT_DEFAULT"
ADMIN_USER="admin"
ADMIN_PASSWORD=""
REPO="$DEFAULT_REPO"
REF="$DEFAULT_REF"
BINARY_URL=""
ACTION="install"
NO_FIREWALL=0
SKIP_HEALTH=0

usage() {
  cat <<'EOF'
lightblog 部署脚本

用法：
  sudo bash install.sh [选项]

域名相关：
  --domain <域名>          使用这个域名（普通 DNS 或 Cloudflare 代理均可）
  --mode <auto|plain|cf|nip|ip>
                           auto   自动判断（默认）
                           plain  DNS 直接指向本机，灰云
                           cf     Cloudflare 小黄云（Orange Cloud）
                           nip    没有域名：随机前缀 + nip.io
                           ip     只用 IP + 端口，不申请证书
  --nip                    等价于 --mode nip
  --nip-prefix <前缀>      nip 模式的子域名前缀（默认随机）
  --nip-provider <域名>    nip.io（默认）或 sslip.io
  --cf-origin-cert <文件>  Cloudflare 源站证书（Full Strict 模式，强烈推荐）
  --cf-origin-key <文件>   Cloudflare 源站私钥
  --email <邮箱>           Let's Encrypt 账号邮箱（默认 admin@域名）

安装相关：
  --port <端口>            后端监听端口（默认 8787，仅监听 127.0.0.1）
  --admin-user <名字>      管理员用户名（默认 admin）
  --admin-password <密码>  管理员初始密码（默认随机生成并打印）
  --repo <owner/name>      从哪个仓库取源码（默认 elysianki4225-png/Java）
  --ref <分支/标签>        源码分支（默认 main）
  --binary <URL>           直接使用预编译的 lightblog 二进制
  --no-firewall            不修改防火墙规则
  --skip-health            跳过部署后的健康检查
  --public-ip <IPv4>       手动指定本机公网 IP（自动检测失败时使用）
  --yes                    全部使用默认值，不询问
  --no-tls                 不启用 HTTPS（等同 --mode ip）
  --uninstall              卸载 lightblog（保留数据库，除非加 --purge）
  --purge                  卸载时一并删除数据库与管理密码文件
  --help                   显示这段帮助

示例：
  sudo bash install.sh --domain blog.example.com --email me@example.com
  sudo bash install.sh --nip
  sudo bash install.sh --domain blog.example.com \
       --cf-origin-cert /root/origin.pem --cf-origin-key /root/origin.key
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain) DOMAIN="${2:-}"; shift 2 ;;
    --domain=*) DOMAIN="${1#*=}"; shift ;;
    --mode) MODE="${2:-}"; shift 2 ;;
    --mode=*) MODE="${1#*=}"; shift ;;
    --nip) MODE="nip"; shift ;;
    --nip-prefix) NIP_PREFIX="${2:-}"; shift 2 ;;
    --nip-provider) NIP_PROVIDER="${2:-}"; shift 2 ;;
    --cf-origin-cert) CF_CERT="${2:-}"; shift 2 ;;
    --cf-origin-key) CF_KEY="${2:-}"; shift 2 ;;
    --email) EMAIL="${2:-}"; shift 2 ;;
    --email=*) EMAIL="${1#*=}"; shift ;;
    --port) BACKEND_PORT="${2:-}"; shift 2 ;;
    --admin-user) ADMIN_USER="${2:-}"; shift 2 ;;
    --admin-password) ADMIN_PASSWORD="${2:-}"; shift 2 ;;
    --repo) REPO="${2:-}"; shift 2 ;;
    --ref) REF="${2:-}"; shift 2 ;;
    --binary) BINARY_URL="${2:-}"; shift 2 ;;
    --no-firewall) NO_FIREWALL=1; shift ;;
    --skip-health) SKIP_HEALTH=1; shift ;;
    --public-ip) LIGHTBLOG_PUBLIC_IP="${2:-}"; shift 2 ;;
    --yes|-y) ASSUME_YES=1; shift ;;
    --no-tls) NO_TLS=1; MODE="ip"; shift ;;
    --force) FORCE=1; shift ;;
    --uninstall) ACTION="uninstall"; shift ;;
    --purge) PURGE=1; shift ;;
    --help|-h) usage; exit 0 ;;
    *) warn "未知参数：$1"; usage; exit 1 ;;
  esac
done

PURGE="${PURGE:-0}"

# ----------------------------------------------------------------------------- 工具函数
have() { command -v "$1" >/dev/null 2>&1; }

require_root() {
  [[ "$(id -u)" -eq 0 ]] || die "请用 root 运行：sudo bash $0"
}

require_linux() {
  [[ "$(uname -s)" == "Linux" ]] || die "目前只支持 Linux（Debian/Ubuntu、RHEL 系）。"
}

http_get() {
  # http_get <url> [timeout]
  local url="$1" timeout="${2:-8}"
  if have curl; then
    curl -fsSL --max-time "$timeout" "$url" 2>/dev/null
  elif have wget; then
    wget -q -T "$timeout" -O - "$url" 2>/dev/null
  else
    return 1
  fi
}

ask() {
  # ask <提示> <默认值>；非交互时直接返回默认值
  local prompt="$1" def="${2:-}" answer=""
  if [[ "$ASSUME_YES" -eq 1 ]] || [[ ! -t 0 ]]; then
    printf '%s' "$def"
    return 0
  fi
  if [[ -n "$def" ]]; then
    read -r -p "$(printf '%s%s%s [%s]: ' "$C_CYN" "$prompt" "$C_RESET" "$def")" answer || true
    printf '%s' "${answer:-$def}"
  else
    read -r -p "$(printf '%s%s%s: ' "$C_CYN" "$prompt" "$C_RESET")" answer || true
    printf '%s' "$answer"
  fi
}

ask_yes_no() {
  # ask_yes_no <提示> <默认 y/n>
  local prompt="$1" def="${2:-y}" answer=""
  if [[ "$ASSUME_YES" -eq 1 ]] || [[ ! -t 0 ]]; then
    [[ "$def" == "y" ]] && return 0 || return 1
  fi
  read -r -p "$(printf '%s%s%s [%s]: ' "$C_CYN" "$prompt" "$C_RESET" "$def")" answer || true
  answer="${answer:-$def}"
  [[ "$answer" =~ ^[Yy1] ]]
}

# ----------------------------------------------------------------------------- 系统检测
PKG=""

detect_system() {
  if have apt-get; then PKG="apt"
  elif have dnf; then PKG="dnf"
  elif have yum; then PKG="yum"
  elif have pacman; then PKG="pacman"
  else die "无法识别的包管理器（支持 apt / dnf / yum / pacman）"
  fi
}

pkg_install() {
  local pkgs=("$@")
  [[ ${#pkgs[@]} -eq 0 ]] && return 0
  case "$PKG" in
    apt)
      DEBIAN_FRONTEND=noninteractive apt-get update -qq >/dev/null 2>&1 || true
      DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "${pkgs[@]}" >/dev/null
      ;;
    dnf) dnf install -y -q "${pkgs[@]}" >/dev/null ;;
    yum) yum install -y -q "${pkgs[@]}" >/dev/null ;;
    pacman) pacman -Sy --noconfirm --needed "${pkgs[@]}" >/dev/null ;;
  esac
}

port_in_use() {
  local port="$1"
  if have ss; then
    ss -lntH 2>/dev/null | awk '{print $4}' | grep -qE "[:.]${port}$"
  else
    (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null && { exec 3>&-; return 0; } || return 1
  fi
}

# ----------------------------------------------------------------------------- 字体（可选）
setup_optional_fonts() {
  if [[ "${LIGHTBLOG_SKIP_FONTS:-0}" == "1" ]]; then return 0; fi
  if ! [[ "$PKG" =~ ^(apt|dnf|yum)$ ]]; then return 0; fi
  if [[ "$PKG" == "apt" ]]; then
    pkg_install fonts-noto-cjk 2>/dev/null && ok "已安装中文字体（Noto Sans CJK，图表/社交图不会出现方框）"
  else
    pkg_install google-noto-sans-cjk-fonts 2>/dev/null && ok "已安装中文字体"
  fi
  return 0
}

# ----------------------------------------------------------------------------- 网络检测
PUBLIC_IP4=""
PUBLIC_IP6=""

is_public_ipv4() {
  local ip="$1"
  [[ "$ip" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]] || return 1
  [[ "$ip" =~ ^10\. ]] && return 1
  [[ "$ip" =~ ^127\. ]] && return 1
  [[ "$ip" =~ ^0\. ]] && return 1
  [[ "$ip" =~ ^169\.254\. ]] && return 1
  [[ "$ip" =~ ^192\.168\. ]] && return 1
  [[ "$ip" =~ ^100\.(6[4-9]|[7-9][0-9]|1[0-1][0-9]|12[0-7])\. ]] && return 1
  if [[ "$ip" =~ ^172\.([0-9]{1,3})\. ]]; then
    local second="${BASH_REMATCH[1]}"
    (( second >= 16 && second <= 31 )) && return 1
  fi
  return 0
}

detect_public_ip() {
  # 手动指定优先（NAT / 检测失败 / 多网卡时很有用）
  if [[ -n "${LIGHTBLOG_PUBLIC_IP:-}" ]] && is_public_ipv4 "$LIGHTBLOG_PUBLIC_IP"; then
    PUBLIC_IP4="$LIGHTBLOG_PUBLIC_IP"
  fi
  local providers4=(https://api.ipify.org https://ifconfig.me/ip https://ipv4.icanhazip.com https://ipinfo.io/ip)
  local providers6=(https://v6.ident.me https://ipv6.icanhazip.com https://api64.ipify.org)
  local url ip

  for url in "${providers4[@]}"; do
    [[ -n "$PUBLIC_IP4" ]] && break
    ip="$(curl -4 -fsS --max-time 6 "$url" 2>/dev/null | tr -d '[:space:]' || true)"
    if is_public_ipv4 "$ip"; then PUBLIC_IP4="$ip"; break; fi
  done

  for url in "${providers6[@]}"; do
    ip="$(curl -6 -fsS --max-time 6 "$url" 2>/dev/null | tr -d '[:space:]' || true)"
    if [[ "$ip" == *:* ]]; then PUBLIC_IP6="$ip"; break; fi
  done

  if [[ -z "$PUBLIC_IP4" ]]; then
    local local_ip
    local_ip="$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{for(i=1;i<=NF;i++) if($i=="src"){print $(i+1); exit}}')"
    is_public_ipv4 "$local_ip" && PUBLIC_IP4="$local_ip" || PUBLIC_IP4=""
  fi
  if [[ -n "$PUBLIC_IP4" ]] && true; then :; fi
  return 0
}

dns_ips_of() {
  local host="$1"
  {
    getent ahosts "$host" 2>/dev/null | awk '{print $1}'
    if have dig; then dig +short A "$host" 2>/dev/null; dig +short AAAA "$host" 2>/dev/null; fi
  } | sort -u
}

domain_points_here() {
  local host="$1" ip
  while read -r ip; do
    [[ -z "$ip" ]] && continue
    [[ "$ip" == "$PUBLIC_IP4" ]] && return 0
    [[ -n "$PUBLIC_IP6" && "$ip" == "$PUBLIC_IP6" ]] && return 0
  done < <(dns_ips_of "$host" || true)
  return 1
}

domain_behind_cloudflare() {
  local host="$1" ns
  ns="$(curl -fsS --max-time 6 -H 'accept: application/dns-json' \
        "https://cloudflare-dns.com/dns-query?name=${host}&type=NS" 2>/dev/null || true)"
  if [[ -z "$ns" ]]; then
    ns="$(curl -fsS --max-time 6 "https://dns.google/resolve?name=${host}&type=NS" 2>/dev/null || true)"
  fi
  if [[ -n "$ns" ]] && grep -qi 'cloudflare' <<<"$ns"; then return 0; fi
  if have dig; then dig +short NS "$host" 2>/dev/null | grep -qi cloudflare && return 0; fi
  return 1
}

rand_token() {
  local n="${1:-24}"
  if have openssl; then
    openssl rand -base64 48 | tr -dc 'A-Za-z0-9' | head -c "$n"
  else
    head -c 256 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c "$n"
  fi
}

valid_domain() {
  [[ "$1" =~ ^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$ ]]
}

# ----------------------------------------------------------------------------- 域名决策
SITE_HOST=""
SITE_URL=""
USE_TLS=1
TLS_MODE="acme"      # acme | cf-origin | none

decide_site() {
  [[ "$NO_TLS" -eq 1 ]] && { MODE="ip"; USE_TLS=0; }

  if [[ "$MODE" == "auto" ]]; then
    if [[ -n "$DOMAIN" ]]; then
      MODE="plain"
      if domain_behind_cloudflare "$DOMAIN"; then MODE="cf"; fi
    else
      MODE=""
    fi
  fi

  if [[ -z "$MODE" && -z "$DOMAIN" ]]; then
    log ""
    log "${C_B}没有提供域名。${C_RESET}"
    [[ -n "$PUBLIC_IP4" ]] && log "  检测到公网 IPv4：${C_B}${PUBLIC_IP4}${C_RESET}"
    [[ -n "$PUBLIC_IP6" ]] && log "  检测到公网 IPv6：${C_B}${PUBLIC_IP6}${C_RESET}"
    log ""
    log "  1) 我有域名（普通域名 / Cloudflare 小黄云都支持）"
    log "  2) 没有域名，用「随机前缀 + IP + nip.io」自动拿 HTTPS（推荐）"
    log "  3) 没有域名，只用 IP + 端口，不折腾证书"
    local choice
    choice="$(ask "请选择" "2")"
    case "$choice" in
      1) DOMAIN="$(ask "请输入域名（例如 blog.example.com）" "")"
         [[ -z "$DOMAIN" ]] && die "没有输入域名"
         if domain_behind_cloudflare "$DOMAIN"; then MODE="cf"; else MODE="plain"; fi ;;
      3) MODE="ip" ;;
      *) MODE="nip" ;;
    esac
  fi

  case "$MODE" in
    plain)
      [[ -z "$DOMAIN" ]] && DOMAIN="$(ask "请输入域名" "")"
      valid_domain "$DOMAIN" || die "域名格式不正确：$DOMAIN"
      if domain_points_here "$DOMAIN"; then
        ok "DNS 已指向本机（$DOMAIN）"
      else
        local got
        got="$(dns_ips_of "$DOMAIN" | tr '\n' ' ')"
        warn "域名 $DOMAIN 目前解析到：${got:-<无记录>}，本机公网 IP 是 ${PUBLIC_IP4:-未知}"
        warn "请确认 A 记录已指向本机；否则证书申请会失败。"
        ask_yes_no "继续部署（稍后自己改 DNS）？" "y" || die "已取消"
      fi
      SITE_HOST="$DOMAIN"
      SITE_URL="https://$DOMAIN"
      TLS_MODE="acme"
      ;;
    cf)
      [[ -z "$DOMAIN" ]] && DOMAIN="$(ask "请输入 Cloudflare 上的域名" "")"
      valid_domain "$DOMAIN" || die "域名格式不正确：$DOMAIN"
      SITE_HOST="$DOMAIN"
      SITE_URL="https://$DOMAIN"
      if [[ -n "$CF_CERT" && -n "$CF_KEY" ]]; then
        [[ -f "$CF_CERT" ]] || die "找不到证书文件：$CF_CERT"
        [[ -f "$CF_KEY" ]] || die "找不到私钥文件：$CF_KEY"
        TLS_MODE="cf-origin"
        ok "使用 Cloudflare 源站证书（Full Strict）"
      else
        log ""
        log "${C_B}Cloudflare 小黄云模式${C_RESET}"
        log "  推荐：Cloudflare 面板 → SSL/TLS → 源服务器，创建「源站证书」，"
        log "  把 origin.pem / origin.key 放到本机，然后带上参数重跑："
        log "    sudo bash $0 --domain $DOMAIN --cf-origin-cert origin.pem --cf-origin-key origin.key"
        log ""
        log "  没有源站证书也可以：先把这条 DNS 记录点成灰色（DNS only），"
        log "  脚本用 Let's Encrypt 签好证书后，再点回橙色，并把 SSL/TLS 模式设为「完全（严格）」。"
        ask_yes_no "继续用 Let's Encrypt（需临时灰云）？" "y" || die "已取消。请准备源站证书后重跑。"
        TLS_MODE="acme"
        warn "证书签发阶段请确保该记录是灰云（DNS only），并放行 80 端口。"
      fi
      ;;
    nip)
      [[ -z "$PUBLIC_IP4" ]] && die "检测不到公网 IPv4，无法使用 nip.io。可改用 --mode ip 或手动指定域名。"
      if [[ -z "$NIP_PREFIX" ]]; then
        if [[ "$ASSUME_YES" -eq 1 ]] || [[ ! -t 0 ]]; then
          NIP_PREFIX="blog-$(rand_token 5 | tr 'A-Z' 'a-z')"
        else
          NIP_PREFIX="$(ask "子域名前缀（回车随机）" "blog-$(rand_token 5 | tr 'A-Z' 'a-z')")"
        fi
      fi
      NIP_PREFIX="$(printf '%s' "$NIP_PREFIX" | tr -c 'a-zA-Z0-9-' '-' | sed 's/^-*//; s/-*$//')"
      local ip_dash="${PUBLIC_IP4//./-}"
      SITE_HOST="${NIP_PREFIX}.${ip_dash}.${NIP_PROVIDER}"
      SITE_URL="https://${SITE_HOST}"
      TLS_MODE="acme"
      ok "将使用 ${SITE_URL}"
      domain_points_here "$SITE_HOST" \
        || warn "本机暂时解析不到 $SITE_HOST（可能只是 DNS 缓存）；证书失败时可换成 --nip-provider sslip.io。"
      ;;
    ip)
      SITE_HOST="${PUBLIC_IP4:-127.0.0.1}"
      SITE_URL="http://${SITE_HOST}:8080"
      TLS_MODE="none"
      USE_TLS=0
      ;;
    *) die "未知的 --mode：$MODE" ;;
  esac

  if [[ "$USE_TLS" -eq 1 && -z "$EMAIL" && "$TLS_MODE" == "acme" ]]; then
    local def="admin@${DOMAIN:-$SITE_HOST}"
    if [[ "$ASSUME_YES" -eq 1 ]] || [[ ! -t 0 ]]; then
      EMAIL="$def"
    else
      EMAIL="$(ask "Let's Encrypt 通知邮箱" "$def")"
    fi
  fi
}

# ----------------------------------------------------------------------------- 安装步骤
install_base_packages() {
  step "安装基础依赖"
  local need=()
  have curl || need+=(curl)
  have tar || need+=(tar)
  have openssl || need+=(openssl)
  if ! have ss; then
    case "$PKG" in apt) need+=(iproute2) ;; dnf|yum) need+=(iproute) ;; esac
  fi
  if ! have getent; then
    case "$PKG" in apt) need+=(libc-bin) ;; dnf|yum) need+=(glibc-common) ;; esac
  fi
  if [[ ${#need[@]} -gt 0 ]]; then
    info "安装：${need[*]}"
    pkg_install "${need[@]}"
  fi
  ok "基础依赖就绪"

  if [[ "$PKG" == "apt" ]] && ! have gcc; then
    info "安装编译工具链"
    pkg_install build-essential pkg-config 2>/dev/null || warn "编译工具安装不完整，构建失败时请手动安装 build-essential"
  fi
}

install_rust() {
  if have cargo; then
    ok "已检测到 cargo：$(cargo --version)"
    return 0
  fi
  if [[ -x /root/.cargo/bin/cargo ]]; then
    export PATH="/root/.cargo/bin:$PATH"
    ok "已检测到 cargo：$(cargo --version)"
    return 0
  fi
  info "安装 Rust 工具链（rustup，约 2 分钟）"
  curl --proto '=https' --tlsv1.2 -fsSL https://sh.rustup.rs -o /tmp/rustup-init.sh
  sh /tmp/rustup-init.sh -y --profile minimal >/dev/null 2>&1 || die "Rust 安装失败"
  export PATH="/root/.cargo/bin:$PATH"
  ok "Rust 安装完成：$(cargo --version)"
}

ARCH=""
detect_arch() {
  case "$(uname -m)" in
    x86_64|amd64) ARCH="amd64" ;;
    aarch64|arm64) ARCH="arm64" ;;
    armv7l|armv6l) ARCH="armv7" ;;
    *) die "暂不支持的架构：$(uname -m)" ;;
  esac
}

SRC_DIR=""
fetch_sources() {
  local src_root=""
  if [[ -n "${LIGHTBLOG_SRC:-}" && -d "${LIGHTBLOG_SRC}/backend" ]]; then
    src_root="$LIGHTBLOG_SRC"
  elif [[ -d "$(dirname "$0")/../backend" ]]; then
    src_root="$(cd "$(dirname "$0")/.." && pwd)"
  elif [[ -d "/tmp/lightblog-src/backend" ]]; then
    src_root="/tmp/lightblog-src"
  fi

  if [[ -n "$src_root" ]]; then
    ok "使用本地源码：$src_root"
    SRC_DIR="$src_root"
    return 0
  fi

  info "从 GitHub 下载源码（${REPO}@${REF}）"
  rm -rf /tmp/lightblog-src /tmp/lightblog-src.tar.gz
  mkdir -p /tmp/lightblog-src
  local url="https://codeload.github.com/${REPO}/tar.gz/refs/heads/${REF}"
  if ! http_get "$url" 90 > /tmp/lightblog-src.tar.gz; then
    url="https://codeload.github.com/${REPO}/tar.gz/refs/tags/${REF}"
    http_get "$url" 90 > /tmp/lightblog-src.tar.gz || die "源码下载失败。请确认仓库 / 分支名，或用 --binary 指定二进制。"
  fi
  tar -xzf /tmp/lightblog-src.tar.gz -C /tmp/lightblog-src --strip-components=1
  [[ -d /tmp/lightblog-src/lightblog/backend ]] || die "源码包结构不符合预期（找不到 lightblog/backend）"
  SRC_DIR="/tmp/lightblog-src/lightblog"
  ok "源码已下载"
}

install_web() {
  step "安装前端静态文件"
  local dest="${INSTALL_DIR}/web"
  local src="${SRC_DIR}/web"
  [[ -d "$src" ]] || die "找不到前端目录：$src"
  rm -rf "$dest"
  mkdir -p "$dest"
  cp -r "$src"/. "$dest"/
  rm -f "$dest/dev-preview.html"
  chown -R "$SERVICE_USER:$SERVICE_USER" "$dest" 2>/dev/null || true
  ok "前端已复制到 $dest"
}

install_backend() {
  step "安装 Rust 后端"
  local dest="${INSTALL_DIR}/bin/lightblog"
  mkdir -p "${INSTALL_DIR}/bin"

  if [[ -n "$BINARY_URL" ]]; then
    info "下载预编译二进制：$BINARY_URL"
    http_get "$BINARY_URL" 180 > "$dest" || die "二进制下载失败"
    chmod +x "$dest"
    ok "二进制已就位"
  else
    install_rust
    local backend_src="${SRC_DIR}/backend"
    [[ -d "$backend_src" ]] || die "找不到后端源码：$backend_src"
    info "编译 release 版本（首次约 3–6 分钟）"
    local build_log
    build_log="$(mktemp)"
    if ! (
      cd "$backend_src"
      export PATH="/root/.cargo/bin:$PATH"
      export CARGO_NET_RETRY=3
      cargo build --release
    ) >"$build_log" 2>&1; then
      tail -n 30 "$build_log" >&2
      die "cargo build 失败（完整日志：$build_log）"
    fi
    tail -n 2 "$build_log"
    [[ -f "${backend_src}/target/release/lightblog" ]] || die "构建产物不存在"
    cp "${backend_src}/target/release/lightblog" "$dest"
    chmod +x "$dest"
    ok "后端已编译：$(du -h "$dest" | cut -f1)"
  fi
}

setup_user_and_dirs() {
  step "准备系统用户与目录"
  if ! id "$SERVICE_USER" >/dev/null 2>&1; then
    useradd --system --home "$INSTALL_DIR" --shell /usr/sbin/nologin "$SERVICE_USER" 2>/dev/null \
      || useradd --system --home "$INSTALL_DIR" --shell /sbin/nologin "$SERVICE_USER"
    ok "创建系统用户 $SERVICE_USER"
  fi
  mkdir -p "$DATA_DIR" "${INSTALL_DIR}/web" "$(dirname "$ENV_FILE")"
  chown -R "$SERVICE_USER:$SERVICE_USER" "$DATA_DIR" "$INSTALL_DIR"
  chmod 750 "$DATA_DIR"
  ok "目录就绪：$INSTALL_DIR / $DATA_DIR"
}

write_env_and_unit() {
  step "写入配置与 systemd 服务"

  if [[ -f "$ENV_FILE" ]] && [[ "$FORCE" -ne 1 ]]; then
    ok "保留已有环境配置：$ENV_FILE"
  else
    [[ -z "$ADMIN_PASSWORD" ]] && ADMIN_PASSWORD="$(rand_token 16)"
    cat > "$ENV_FILE" <<EOF
# lightblog 环境变量（由 install.sh 生成）
LIGHTBLOG_ADDR=127.0.0.1:${BACKEND_PORT}
LIGHTBLOG_DATA=${DATA_DIR}
LIGHTBLOG_WEB=${INSTALL_DIR}/web
LIGHTBLOG_TRUST_PROXY=1
LIGHTBLOG_ADMIN_USER=${ADMIN_USER}
LIGHTBLOG_BOOTSTRAP_ADMIN=${ADMIN_PASSWORD}
RUST_LOG=lightblog=info
EOF
    chmod 640 "$ENV_FILE"
    ok "环境文件已写入 $ENV_FILE"
  fi

  cat > "/etc/systemd/system/${SERVICE_NAME}.service" <<EOF
[Unit]
Description=lightblog (Rust blog backend)
Documentation=https://github.com/${REPO}
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=${SERVICE_USER}
Group=${SERVICE_USER}
EnvironmentFile=${ENV_FILE}
WorkingDirectory=${INSTALL_DIR}
ExecStart=${INSTALL_DIR}/bin/lightblog
Restart=always
RestartSec=2
NoNewPrivileges=true
PrivateTmp=true
PrivateDevices=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=${DATA_DIR}
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectControlGroups=true
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX
RestrictNamespaces=true
LockPersonality=true
LimitNOFILE=8192

[Install]
WantedBy=multi-user.target
EOF

  systemctl daemon-reload
  systemctl enable "$SERVICE_NAME" >/dev/null 2>&1 || true
  systemctl restart "$SERVICE_NAME"
  ok "服务已启动：$SERVICE_NAME"
}

install_caddy() {
  step "安装并配置 Caddy"
  if have caddy; then
    ok "已安装 caddy：$(caddy version | head -n1)"
  else
    detect_arch
    local ver="2.8.4" url
    url="https://github.com/caddyserver/caddy/releases/download/v${ver}/caddy_${ver}_linux_${ARCH}.tar.gz"
    info "下载 Caddy v${ver}"
    if http_get "$url" 180 > /tmp/caddy.tar.gz && tar -xzf /tmp/caddy.tar.gz -C /tmp caddy 2>/dev/null; then
      install -m 0755 /tmp/caddy /usr/local/bin/caddy
      setcap cap_net_bind_service=+ep /usr/local/bin/caddy 2>/dev/null || true
      ok "Caddy 安装到 /usr/local/bin/caddy"
    elif http_get "https://caddyserver.com/api/download?os=linux&arch=${ARCH}" 180 > /tmp/caddy.bin; then
      install -m 0755 /tmp/caddy.bin /usr/local/bin/caddy
      ok "Caddy 已从官方 API 安装到 /usr/local/bin/caddy"
    else
      warn "GitHub 下载失败，尝试发行版仓库"
      if [[ "$PKG" == "apt" ]]; then
        pkg_install debian-keyring debian-archive-keyring apt-transport-https gnupg 2>/dev/null || true
        curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key 2>/dev/null \
          | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg 2>/dev/null || true
        curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt 2>/dev/null \
          > /etc/apt/sources.list.d/caddy-stable.list || true
        pkg_install caddy || die "Caddy 安装失败，请手动安装后重跑"
      else
        die "Caddy 安装失败，请手动安装后重跑"
      fi
    fi
  fi

  mkdir -p /etc/lightblog/tls
  local tls_block="" site_block=""

  if [[ "$TLS_MODE" == "cf-origin" ]]; then
    install -m 0644 "$CF_CERT" /etc/lightblog/tls/origin.pem
    install -m 0600 "$CF_KEY" /etc/lightblog/tls/origin.key
    tls_block="$(printf '\ttls /etc/lightblog/tls/origin.pem /etc/lightblog/tls/origin.key')"
  fi

  if [[ "$USE_TLS" -eq 1 ]]; then
    site_block="https://${SITE_HOST}"
  else
    site_block=":8080"
  fi

  mkdir -p /etc/caddy
  if [[ -f "$CADDYFILE" ]] && ! grep -q "lightblog: managed by install.sh" "$CADDYFILE" && [[ "$FORCE" -ne 1 ]]; then
    cp "$CADDYFILE" "${CADDYFILE}.bak.$(date +%Y%m%d%H%M%S)"
    warn "已备份原有 Caddyfile"
  fi

  {
    echo "# lightblog: managed by install.sh"
    echo
    echo "{"
    echo -e "\temail ${EMAIL:-admin@${SITE_HOST}}"
    echo -e "\tadmin off"
    echo "}"
    echo
    echo "${site_block} {"
    echo -e "\tencode zstd gzip"
    [[ -n "$tls_block" ]] && echo "$tls_block"
    echo
    echo -e "\theader {"
    echo -e "\t\t-Server"
    echo -e "\t\tX-Content-Type-Options nosniff"
    echo -e "\t\tX-Frame-Options SAMEORIGIN"
    echo -e "\t\tReferrer-Policy strict-origin-when-cross-origin"
    echo -e "\t\tPermissions-Policy \"geolocation=(), microphone=(), camera=()\""
    [[ "$USE_TLS" -eq 1 ]] && echo -e "\t\tStrict-Transport-Security \"max-age=31536000; includeSubDomains\""
    echo -e "\t}"
    echo
    echo -e "\t@static path /assets/*"
    echo -e "\theader @static Cache-Control \"public, max-age=604800, immutable\""
    echo
    echo -e "\treverse_proxy 127.0.0.1:${BACKEND_PORT} {"
    echo -e "\t\theader_up X-Real-IP {remote_host}"
    echo -e "\t\theader_up X-Forwarded-Proto {scheme}"
    echo -e "\t}"
    echo
    echo -e "\tlog {"
    echo -e "\t\toutput file /var/log/caddy/lightblog-access.log {"
    echo -e "\t\t\troll_size 10MiB"
    echo -e "\t\t\troll_keep 5"
    echo -e "\t\t}"
    echo -e "\t}"
    echo "}"
  } > "$CADDYFILE"

  mkdir -p /var/log/caddy
  if getent group caddy >/dev/null 2>&1; then chown -R caddy:caddy /var/log/caddy 2>/dev/null || true; fi

  caddy fmt --overwrite "$CADDYFILE" 2>/dev/null || true
  if ! caddy validate --config "$CADDYFILE" --adapter caddyfile >/tmp/caddy-validate.log 2>&1; then
    cat /tmp/caddy-validate.log >&2
    die "Caddyfile 校验失败"
  fi

  if systemctl list-unit-files 2>/dev/null | grep -q '^caddy.service'; then
    systemctl enable caddy >/dev/null 2>&1 || true
    systemctl reload caddy 2>/dev/null || systemctl restart caddy
  else
    cat > /etc/systemd/system/caddy.service <<'UNIT'
[Unit]
Description=Caddy web server
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=root
ExecStart=/usr/local/bin/caddy run --environ --config /etc/caddy/Caddyfile --adapter caddyfile
ExecReload=/usr/local/bin/caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
TimeoutStopSec=10s
LimitNOFILE=1048576
Restart=on-abnormal

[Install]
WantedBy=multi-user.target
UNIT
    systemctl daemon-reload
    systemctl enable caddy >/dev/null 2>&1 || true
    systemctl restart caddy
  fi
  ok "Caddy 已启动，站点：${SITE_URL}"
}

configure_firewall() {
  step "配置防火墙"
  if [[ "$NO_FIREWALL" -eq 1 ]]; then
    ok "按要求跳过防火墙配置"
    return 0
  fi
  local ports=(80 443)
  [[ "$USE_TLS" -eq 0 ]] && ports=(8080)

  if have ufw && ufw status 2>/dev/null | grep -q "Status: active"; then
    for p in "${ports[@]}"; do ufw allow "$p"/tcp >/dev/null 2>&1 || true; done
    ok "ufw 已放行：${ports[*]}"
  elif have firewall-cmd && firewall-cmd --state >/dev/null 2>&1; then
    for p in "${ports[@]}"; do firewall-cmd --permanent --add-port="$p"/tcp >/dev/null 2>&1 || true; done
    firewall-cmd --reload >/dev/null 2>&1 || true
    ok "firewalld 已放行：${ports[*]}"
  elif have iptables && iptables -L >/dev/null 2>&1; then
    local changed=0
    for p in "${ports[@]}"; do
      if ! iptables -C INPUT -p tcp --dport "$p" -j ACCEPT 2>/dev/null; then
        iptables -I INPUT -p tcp --dport "$p" -j ACCEPT && changed=1
      fi
    done
    if [[ "$changed" -eq 1 ]] && have netfilter-persistent; then
      netfilter-persistent save >/dev/null 2>&1 || true
    fi
    ok "iptables 已放行：${ports[*]}（云厂商安全组也要放行）"
  else
    warn "未检测到启用的防火墙。如果连不上，请在云厂商安全组放行：${ports[*]}"
  fi
}

health_check() {
  step "部署后自检"
  if [[ "$SKIP_HEALTH" -eq 1 ]]; then
    ok "已跳过（--skip-health）"
    return 0
  fi

  local tries=0
  until curl -fsS "http://127.0.0.1:${BACKEND_PORT}/api/health" >/dev/null 2>&1; do
    tries=$((tries + 1))
    if [[ "$tries" -ge 30 ]]; then
      err "后端没有响应，最近日志："
      journalctl -u "$SERVICE_NAME" -n 40 --no-pager 2>/dev/null || true
      die "部署未完成"
    fi
    sleep 1
  done
  ok "后端健康检查通过（127.0.0.1:${BACKEND_PORT}）"

  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 12 "${SITE_URL}/" || true)"
  case "$code" in
    200|301|302) ok "站点可访问：${SITE_URL}（HTTP $code）" ;;
    *)
      warn "访问 ${SITE_URL} 返回 ${code:-超时}"
      if [[ "$TLS_MODE" == "acme" ]]; then
        warn "证书可能还在签发中（通常 10–60 秒），跟踪日志：journalctl -u caddy -f"
        warn "常见原因：80/443 未放行、域名未解析到本机、Cloudflare 仍是橙云。"
      else
        warn "请检查 Caddy 日志：journalctl -u caddy -n 50"
      fi
      ;;
  esac
}

save_admin_info() {
  if [[ -f "$ENV_FILE" ]]; then
    ADMIN_PASSWORD="$(grep '^LIGHTBLOG_BOOTSTRAP_ADMIN=' "$ENV_FILE" | cut -d= -f2- || true)"
    ADMIN_USER="$(grep '^LIGHTBLOG_ADMIN_USER=' "$ENV_FILE" | cut -d= -f2- || true)"
  fi
  [[ -z "${ADMIN_PASSWORD:-}" ]] && return 0
  cat > "$ADMIN_INFO" <<EOF
lightblog 管理员信息
====================
后台地址: ${SITE_URL}/admin/
用户名:   ${ADMIN_USER:-admin}
初始密码: ${ADMIN_PASSWORD}

提示：
- 首次登录后请到「设置 → 修改密码」更换密码。
- 这份文件仅 root 可读。
EOF
  chmod 600 "$ADMIN_INFO"
}

print_summary() {
  local sep="────────────────────────────────────────────────────────"
  log ""
  log "${C_GRN}${C_B}${sep}${C_RESET}"
  log "${C_GRN}${C_B}  部署完成 🎉${C_RESET}"
  log "${C_GRN}${C_B}${sep}${C_RESET}"
  log ""
  log "  博客首页   ${C_B}${SITE_URL}/${C_RESET}"
  log "  管理后台   ${C_B}${SITE_URL}/admin/${C_RESET}"
  log "  管理员     ${C_B}${ADMIN_USER:-admin}${C_RESET}"
  log "  初始密码   ${C_B}${ADMIN_PASSWORD:-（沿用已有数据库，见 $ADMIN_INFO）}${C_RESET}"
  log "  密码文件   ${ADMIN_INFO}"
  log ""
  log "  服务管理   systemctl status|restart ${SERVICE_NAME}"
  log "  实时日志   journalctl -u ${SERVICE_NAME} -f"
  log "  Caddy 日志 journalctl -u caddy -f"
  log "  数据目录   ${DATA_DIR}/lightblog.db（WAL 模式，记得备份）"
  log ""

  case "$MODE" in
    nip)
      log "  ${C_YEL}nip.io 说明${C_RESET}"
      log "  ${SITE_HOST} 指向 ${PUBLIC_IP4}，证书由 Let's Encrypt 自动签发。"
      log "  换 IP 后重新执行 --nip 会生成新的随机前缀。"
      ;;
    cf)
      log "  ${C_YEL}Cloudflare 收尾清单${C_RESET}"
      if [[ "$TLS_MODE" == "cf-origin" ]]; then
        log "  1. SSL/TLS → 加密模式：完全（严格）"
        log "  2. 源站证书已装在 /etc/lightblog/tls/origin.pem"
      else
        log "  1. 证书签发完成后，把 DNS 记录的云朵点回橙色"
        log "  2. SSL/TLS → 加密模式：完全（严格）"
      fi
      log "  3. 建议开启 Always Use HTTPS、Brotli，并给 /admin/ 加速率限制"
      ;;
    plain)
      log "  ${C_YEL}DNS 检查清单${C_RESET}"
      log "  确保 ${DOMAIN} 的 A 记录指向 ${PUBLIC_IP4}${PUBLIC_IP6:+，AAAA 指向 ${PUBLIC_IP6}}"
      ;;
  esac
  log ""
  log "  备份：tar -czf lightblog-\$(date +%F).tgz ${DATA_DIR} ${ENV_FILE}"
  log ""
}

# ----------------------------------------------------------------------------- 卸载
uninstall() {
  require_root
  info "停止并删除服务"
  systemctl disable --now "$SERVICE_NAME" >/dev/null 2>&1 || true
  rm -f "/etc/systemd/system/${SERVICE_NAME}.service"
  systemctl daemon-reload

  if [[ -f "$CADDYFILE" ]] && grep -q "lightblog: managed by install.sh" "$CADDYFILE"; then
    info "移除 Caddyfile 中的 lightblog 配置"
    printf '# lightblog 已卸载\n{\n\tadmin off\n}\n' > "$CADDYFILE"
    systemctl reload caddy 2>/dev/null || true
  fi

  rm -rf "$INSTALL_DIR" "$ENV_FILE" "$ADMIN_INFO"
  if [[ "$PURGE" -eq 1 ]]; then
    warn "删除数据目录 $DATA_DIR"
    rm -rf "$DATA_DIR"
  else
    ok "保留数据目录：$DATA_DIR（加 --purge 可一并删除）"
  fi
  id "$SERVICE_USER" >/dev/null 2>&1 && userdel "$SERVICE_USER" 2>/dev/null || true
  ok "卸载完成"
  exit 0
}

# ----------------------------------------------------------------------------- 主流程
main() {
  banner
  require_root
  require_linux
  [[ "$ACTION" == "uninstall" ]] && uninstall

  detect_system

  step "检测系统环境"
  detect_arch
  info "系统：$(. /etc/os-release 2>/dev/null && echo "${PRETTY_NAME:-unknown}") / ${ARCH}"
  info "内存：$(awk '/MemTotal/{printf "%.1f GB", $2/1024/1024}' /proc/meminfo)  磁盘可用：$(df -h / | awk 'NR==2{print $4}')"
  install_base_packages
  setup_optional_fonts

  step "检测公网 IP"
  detect_public_ip
  [[ -n "$PUBLIC_IP4" ]] && ok "公网 IPv4：$PUBLIC_IP4" || warn "未检测到公网 IPv4"
  [[ -n "$PUBLIC_IP6" ]] && ok "公网 IPv6：$PUBLIC_IP6"
  if port_in_use 80 || port_in_use 443; then
    warn "80/443 已被占用，可能已有 Nginx/Apache。Caddy 会尝试接管，失败请先停掉旧服务。"
  fi

  decide_site
  [[ "$ADMIN_USER" == "admin" ]] && ADMIN_USER="$(ask "管理员用户名" "admin")"

  step "获取源码"
  fetch_sources

  install_web
  install_backend

  setup_user_and_dirs
  write_env_and_unit
  install_caddy
  configure_firewall
  health_check
  save_admin_info
  print_summary
}

main "$@"
