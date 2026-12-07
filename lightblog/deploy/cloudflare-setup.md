# 域名与 Cloudflare 配置备忘

部署脚本的 `--mode` 有三种玩法，下面把每种需要做的事写清楚。

---

## 1. 普通域名（灰云 / DNS only）

```
A     blog.example.com   ->  156.246.95.165      (TTL Auto)
AAAA  blog.example.com   ->  你的 IPv6（可选）
```

```bash
sudo bash install.sh --domain blog.example.com --email me@example.com
```

- Caddy 会自动向 Let's Encrypt 申请证书（HTTP-01），**部署前必须放行 80 和 443**。
- 云厂商的安全组也要放行，`ufw` / `firewalld` 脚本会自动处理。
- 证书续期由 Caddy 自动完成，无需 cron。

---

## 2. Cloudflare 小黄云（Orange Cloud）

橙云会终止 TLS，所以源站要么有证书，要么只能靠 CF 回源。

### 方案 A：源站证书（推荐，Full Strict）

1. Cloudflare 面板 → **SSL/TLS → 源服务器 → 创建证书**，得到 `origin.pem` / `origin.key`。
2. 把两个文件传到服务器，例如 `/root/origin.pem`、`/root/origin.key`。
3. 部署：

```bash
sudo bash install.sh \
  --domain blog.example.com \
  --cf-origin-cert /root/origin.pem \
  --cf-origin-key  /root/origin.key
```

4. Cloudflare → **SSL/TLS → 概述**：加密模式选 **完全（严格）**。
5. 打开 **Always Use HTTPS**；可选开 Brotli、Rocket Loader（不建议）、WAF。

源站证书有效期 15 年，脚本会安装到 `/etc/lightblog/tls/origin.{pem,key}`。

### 方案 B：临时灰云签 Let's Encrypt

如果暂时没有源站证书：

1. 先把这条 A 记录的云朵点成灰色（DNS only），等 1–2 分钟。
2. `sudo bash install.sh --domain blog.example.com`，等证书签发成功。
3. 把云朵点回橙色。
4. SSL/TLS 模式设为 **完全（严格）**。

> 不要让 CF 用「灵活」模式：那会造成 HTTPS 回源到 HTTP，登录 Cookie 的 Secure 标记和 HSTS 都会出问题。

### 缓存建议

| 路径 | 建议 |
| --- | --- |
| `/assets/*` | 可以长缓存（Caddy 已带 `Cache-Control: immutable`） |
| `/admin/*`、`/api/*` | **不要**加缓存规则，登录态和写操作会被代理缓存搞坏 |

Cloudflare → 规则 → 缓存规则，可以加一条 `URI Path starts with /admin` → Bypass cache。

---

## 3. 没有域名：nip.io / sslip.io

```bash
sudo bash install.sh --nip          # 随机前缀，如 blog-k3f9q.156-246-95-165.nip.io
sudo bash install.sh --nip --nip-prefix myblog
sudo bash install.sh --nip --nip-provider sslip.io   # nip.io 抽风时的备选
```

- 原理：DNS 里把 IP 编进域名，`myblog.156-246-95-165.nip.io` 会解析到 `156.246.95.165`。
- 免费、即时生效，可以正常签 Let's Encrypt 证书。
- 缺点：域名丑；依赖第三方 DNS 的可用性；换 IP 后要重新部署。

### 只用 IP + 端口

```bash
sudo bash install.sh --mode ip
```

站点会在 `http://<IP>:8080`，没有 HTTPS。适合内网或临时测试。**不要**在这种模式下输入重要密码。

---

## 4. 常见问题

**证书一直申请不下来**

```bash
journalctl -u caddy -n 100 --no-pager
curl -I http://你的域名/.well-known/acme-challenge/test
```

依次检查：80 端口是否放行 → 域名是否解析到本机 → 是否被 CF 橙云挡住 → 是否有别的 web server 占着 80。

**部署完页面 502**

```bash
systemctl status lightblog
journalctl -u lightblog -n 50 --no-pager
cat /etc/lightblog/env          # 端口 / 数据目录
```

**忘了后台密码**

```bash
sudo -i
systemctl stop lightblog
sqlite3 /var/lib/lightblog/lightblog.db "DELETE FROM users; DELETE FROM sessions;"
systemctl start lightblog
# 然后重新部署脚本会打印新的初始密码：
sudo bash install.sh --force --mode ip   # 注意不要覆盖数据库目录
```

或者直接修改 `/etc/lightblog/env` 里的 `LIGHTBLOG_BOOTSTRAP_ADMIN` 后删库重来（会丢失文章，谨慎）。

**换 IP 了**

重新跑 `sudo bash install.sh --nip`，会生成新的 nip.io 域名；或者改域名 A 记录后 `systemctl reload caddy`。
