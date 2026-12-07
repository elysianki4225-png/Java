# lightblog · 轻量 Rust 博客 + 一键部署脚本

一个跑在 VPS 上的自托管博客：

- **后端**：Rust（axum + rusqlite + pulldown-cmark），单文件二进制，数据就是一份 SQLite。
- **前端**：Google Material 3 色彩令牌 + 毛玻璃表面，博客前台与管理后台是**两套独立界面**。
- **部署**：一条命令搞定系统依赖、编译、systemd、Caddy 自动 HTTPS、防火墙。
- **域名**：自动检测公网 IPv4/IPv6；支持普通域名、Cloudflare 小黄云、以及没有域名时的「随机前缀 + IP + nip.io」。

---

## 目录结构

```
lightblog/
├── backend/                 Rust 后端（axum + SQLite）
│   ├── Cargo.toml
│   └── src/{main,api,auth,http,store}.rs
├── web/                     前端（会原样复制到服务器）
│   ├── index.html           博客前台
│   ├── admin/index.html     管理后台
│   ├── dev-preview.html     本地界面自检页（部署时自动删除）
│   └── assets/{css,js,img}
└── deploy/
    ├── install.sh           一键部署（核心）
    ├── update.sh            拉新代码 + 重编译 + 重启
    ├── backup.sh            SQLite 一致性备份
    └── cloudflare-setup.md  域名 / 小黄云 / 证书排查
```

---

## 快速开始

```bash
# 交互式：会问你有没有域名
sudo bash deploy/install.sh

# 有域名（灰云 / 直接 A 记录）
sudo bash deploy/install.sh --domain blog.example.com --email me@example.com

# Cloudflare 小黄云 + 源站证书（Full Strict，推荐）
sudo bash deploy/install.sh --domain blog.example.com \
     --cf-origin-cert /root/origin.pem --cf-origin-key /root/origin.key

# 没有域名：随机前缀 + IP + nip.io
sudo bash deploy/install.sh --nip

# 只开 IP:8080，不折腾证书
sudo bash deploy/install.sh --mode ip

# 卸载（保留数据）
sudo bash deploy/install.sh --uninstall
sudo bash deploy/install.sh --uninstall --purge   # 连数据库一起删
```

脚本会依次完成：

1. 识别发行版与架构（Debian/Ubuntu、RHEL 系、Arch）
2. 安装基础依赖（curl / openssl / iproute2 等），可选装中文字体
3. 检测公网 IPv4 / IPv6（`--public-ip` 可手动指定，NAT 环境有用）
4. 域名决策（见下一节）
5. 取源码：优先本地目录，否则从 GitHub tarball 下载
6. 编译 release 二进制（首次 3–6 分钟；也可 `--binary` 直接用预编译文件）
7. 建系统用户 `lightblog`、数据目录 `/var/lib/lightblog`
8. 写 `/etc/lightblog/env` 与 systemd 单元（沙箱加固）
9. 安装 Caddy 并生成 Caddyfile（自动 HTTPS + 安全响应头 + 静态资源缓存）
10. 放行防火墙（ufw / firewalld / iptables）
11. 健康检查，打印后台地址与初始密码（同时写入 `/root/lightblog-admin.txt`）

装完：

- 博客：`https://你的域名/`
- 后台：`https://你的域名/admin/`
- 密码：`/root/lightblog-admin.txt`（第一次登录后请立刻在「设置 → 修改密码」里换掉）

---

## 域名三种模式

| 模式 | 触发方式 | 证书 | 说明 |
| --- | --- | --- | --- |
| 普通域名 | `--domain` / `--mode plain` | Let's Encrypt 自动 | DNS 直接指向本机，需放行 80/443 |
| Cloudflare 小黄云 | `--domain` 自动识别 NS，或 `--mode cf` | 源站证书（推荐）或 LE | 橙云会终止 TLS，详见 `deploy/cloudflare-setup.md` |
| nip.io | `--nip` / `--mode nip` | Let's Encrypt 自动 | 没有域名时的零成本 HTTPS，域名形如 `blog-k3f9q.156-246-95-165.nip.io` |
| 纯 IP | `--mode ip` | 无 | `http://IP:8080`，仅建议内网/测试 |

脚本会自动读 `NS` 记录判断是不是 Cloudflare 托管的域名，再决定要不要走源站证书流程。

---

## 后台功能（第一版）

- 概览：文章/已发布/草稿/标签统计、最近文章、标签分布
- 文章：列表、搜索、按状态筛选、置顶、草稿、删除
- 编辑器：Markdown + 实时预览、工具栏、`⌘/Ctrl+S` 保存、slug/摘要/标签/封面
- 标签：标签云 + 按标签筛文章
- 设置：站点标题/副标题/描述/作者/头像/页脚、修改密码、导出 JSON

## 前台功能

- 首页：Hero + 搜索（标题/摘要/标签）+ 排序 + 分页
- 文章页：阅读进度条、Markdown 渲染、代码块、表格、脚注、复制链接
- 标签页 / 关于页
- 亮暗主题（跟随系统，可手动切换并记忆）、`prefers-reduced-motion` 支持

## 交互与响应式

- 手机（<1024px）：顶栏 + 抽屉式**侧边栏**，遮罩点击/`Esc` 关闭
- 桌面：左侧固定玻璃侧栏 + 右侧**高密度**内容区
- 全站 M3 组件：填充/ tonal / 描边按钮、开关、芯片、徽标、Dialog、Toast
- 动效：页面进场、卡片指针光斑、按钮涟漪、主题切换过渡、阅读进度；全部走 `cubic-bezier` 弹性曲线，并尊重减少动态效果设置

---

## 本地开发 / 只看界面

**只检查界面**（不需要 Rust）：

```bash
cd lightblog/web && python3 -m http.server 8000
# 打开 http://localhost:8000/dev-preview.html?target=admin
# 打开 http://localhost:8000/dev-preview.html
# 或在任意页面加 ?mock=1，用内置内存 mock 数据渲染
```

`dev-preview.html` 与 `?mock=1` 都只在浏览器内存里跑，不会写任何数据。

**跑真后端**（需要 Rust 1.75+）：

```bash
cd lightblog/backend
LIGHTBLOG_DATA=./data LIGHTBLOG_WEB=../web \
LIGHTBLOG_BOOTSTRAP_ADMIN=devpassword cargo run
# http://127.0.0.1:8787/       博客
# http://127.0.0.1:8787/admin/ 后台（admin / devpassword）
```

---

## API 速查

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查 |
| GET | `/api/site` | 站点公开设置 |
| GET | `/api/posts?page=&q=&tag=` | 文章列表（分页 6 条/页） |
| GET | `/api/posts/{slug}` | 文章详情（含渲染后的 HTML） |
| GET | `/api/tags` | 标签及计数 |
| GET | `/api/setup` | 是否需要初始化管理员 |
| POST | `/api/setup` | 创建首个管理员 |
| POST | `/api/auth/login` / `logout` | 登录 / 退出（HttpOnly Cookie 会话） |
| GET | `/api/auth/me` | 当前用户 |
| PUT | `/api/auth/password` | 修改密码 |
| POST | `/api/preview` | Markdown 预览 |
| GET | `/api/admin/overview` | 后台统计 |
| GET/POST | `/api/admin/posts` | 后台文章列表 / 新建 |
| GET/PUT/DELETE | `/api/admin/posts/{id}` | 读取 / 更新 / 删除 |
| GET | `/api/admin/settings` | 读取设置 |
| PUT | `/api/admin/settings/{key}` | 更新单项设置 |
| GET | `/api/admin/export` | 导出 JSON 备份 |

安全要点：会话是 HttpOnly + SameSite=Lax Cookie；密码 PBKDF2-HMAC-SHA256（12 万次迭代）；
登录失败按 IP+用户名限速；静态文件路径做了 `..` 过滤；写接口有 4 MB 请求体上限。

---

## 运维

```bash
systemctl status lightblog          # 后端状态
journalctl -u lightblog -f          # 后端日志
journalctl -u caddy -f              # 证书 / 访问日志
sudo bash deploy/update.sh          # 更新到 main 最新
sudo bash deploy/backup.sh          # 备份到 /var/backups/lightblog
```

定时备份：

```cron
30 4 * * * /usr/bin/bash /opt/lightblog/bin/backup.sh >/dev/null 2>&1
```

> 部署脚本当前版本会把 `backup.sh` 之外的运维脚本留在仓库里，需要时手动拷到服务器（或直接 `sudo bash deploy/backup.sh`）。

---

## 已知限制（第一版刻意留白）

- 单用户单实例，没有多作者/评论/图片上传（封面用外链 URL）。
- 标签统计在服务端即时聚合，文章量上万后需要改成单独索引表。
- 搜索是简单的子串匹配，没有全文索引。
- 主题色种子固定为 M3 紫（`#6750A4`），后续可加设置项。
- 没有 RSS / sitemap / 站点地图（下一版补）。
