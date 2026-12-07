/* lightblog · 演示用内存后端（仅在 ?mock=1 或 window.LB_DEMO 时生效）
   用于不需要 Rust 后端就能检查界面的场景：本地自检页、GitHub Pages 预览。
   生产环境不要把这个脚本引入页面即可。 */
(function () {
  "use strict";

  const enabled =
    window.LB_DEMO === true ||
    new URLSearchParams(location.search).has("mock") ||
    /(^|\/)(demo|lightblog-preview)(\/|$)/.test(location.pathname);
  if (!enabled) return;

  window.LB_DEMO_ON = true;
  document.documentElement.dataset.demo = "1";

  const iso = (daysAgo) => new Date(Date.now() - 86400000 * daysAgo).toISOString();

  const SAMPLE_MD = `在 VPS 上自托管一个博客，最容易陷入的误区是先装一堆东西：Node、Postgres、Nginx 插件、一大堆 npm 依赖。

其实一个**个人博客**需要的东西非常少：

## 只保留三样

1. 一个能持久化的数据库 —— SQLite 足够；
2. 一个能渲染 Markdown 的小程序 —— Rust + \`pulldown-cmark\`；
3. 一个能拿到证书的反向代理 —— Caddy 自动 HTTPS。

> 如果没有域名，nip.io 这类泛解析服务可以让 \`1.2.3.4.nip.io\` 直接指向你的 IP。

### 一小段代码

\`\`\`rust
#[tokio::main]
async fn main() {
    let app = Router::new().route("/api/health", get(health));
    let listener = TcpListener::bind("127.0.0.1:8787").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
\`\`\`

| 项目 | 大小 | 说明 |
| --- | --- | --- |
| 二进制 | 约 4 MB | 静态编译 |
| 数据库 | 一次性创建 | WAL 模式 |

最后，记得把备份做起来。
`;

  const posts = [
    {
      id: 1,
      slug: "hello-lightblog",
      title: "用 Rust 写一个跑在 VPS 上的轻量博客",
      summary:
        "从 Axum 路由、SQLite 存储到毛玻璃前端，记录一次周末级别的自托管折腾，顺便聊聊为什么最后只留下了五个依赖。",
      content: SAMPLE_MD,
      tags: ["Rust", "部署", "折腾"],
      published: true,
      pinned: true,
      created_at: iso(1),
      updated_at: iso(1),
      reading_minutes: 6,
    },
    {
      id: 2,
      slug: "m3-glassmorphism",
      title: "Material 3 与毛玻璃：如何让界面既通透又不脏",
      summary:
        "玻璃感的关键不是把透明度拉到最低，而是分层、饱和度和边界高光。本文给出一组可以直接复用的 CSS 变量。",
      content:
        "玻璃表面之所以容易显得脏，通常是因为背景太杂、模糊半径太小。\n\n## 三个参数\n\n- 模糊半径 24–32px\n- 饱和度 160% 左右\n- 1px 高光描边\n\n> 剩下的交给留白。\n",
      tags: ["设计", "CSS"],
      published: true,
      pinned: false,
      created_at: iso(4),
      updated_at: iso(3),
      reading_minutes: 9,
    },
    {
      id: 3,
      slug: "nip-io-notes",
      title: "没有域名怎么办：nip.io 与 Cloudflare 小黄云",
      summary: "把 A 记录指向 nip.io 风格的泛解析域名，零成本拿到 TLS；以及橙色云会带来哪些坑。",
      content:
        "## nip.io 是什么\n\n它把 IP 编进域名里：`1.2.3.4.nip.io` 永远解析到 `1.2.3.4`。\n\n## 小黄云注意\n\n- SSL/TLS 模式选 **完全（严格）**\n- 源站也要有证书\n- 开启 80 端口以便 HTTP-01 验证\n",
      tags: ["网络", "部署"],
      published: true,
      pinned: false,
      created_at: iso(9),
      updated_at: iso(9),
      reading_minutes: 5,
    },
    {
      id: 4,
      slug: "draft-notes",
      title: "草稿：关于响应式侧栏的十个小决定",
      summary: "手机上侧栏做成抽屉，桌面维持高密度双栏。记录下取舍过程。",
      content: "手机上抽屉 + 桌面固定侧栏。\n\n1. 断点放 1024px\n2. 抽屉要能 ESC 关闭\n3. 记住滚动位置\n",
      tags: ["前端"],
      published: false,
      pinned: false,
      created_at: iso(12),
      updated_at: iso(2),
      reading_minutes: 4,
    },
  ];

  const settings = {
    site_title: "林间小站",
    site_subtitle: "写点代码，也写点生活",
    site_description: "一个用 Rust 自托管的小博客，记录折腾与想法。",
    site_author: "阿林",
    site_avatar: "",
    footer_text: "Powered by lightblog · 演示数据",
  };

  const user = { id: 1, username: "admin", display_name: "站长", created_at: iso(30) };
  let nextId = 100;

  const summaryOf = (p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    tags: p.tags,
    cover: p.cover || "",
    published: p.published,
    pinned: p.pinned,
    created_at: p.created_at,
    updated_at: p.updated_at,
    reading_minutes: p.reading_minutes,
  });

  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  window.LB_MOCK = async function (path, { method = "GET", body } = {}) {
    await delay(120);
    const [route, query] = path.split("?");
    const params = new URLSearchParams(query || "");

    if (route === "/health") return { ok: true, demo: true };
    if (route === "/setup") return { needs_setup: false };
    if (route === "/auth/me") return { user };
    if (route === "/auth/login") return { user };
    if (route === "/auth/logout") return { ok: true };
    if (route === "/auth/password") return { ok: true };
    if (route === "/site") return { settings };
    if (route === "/admin/settings") return { settings };
    if (route.startsWith("/admin/settings/")) {
      const key = decodeURIComponent(route.split("/").pop());
      if (body && typeof body.value === "string") settings[key] = body.value;
      return { ok: true, key, value: body?.value };
    }

    if (route === "/tags") {
      const map = new Map();
      posts
        .filter((p) => p.published)
        .forEach((p) => p.tags.forEach((t) => map.set(t, (map.get(t) || 0) + 1)));
      return { tags: [...map].map(([tag, count]) => ({ tag, count })), total_posts: posts.filter((p) => p.published).length };
    }

    if (route === "/posts") {
      const q = (params.get("q") || "").toLowerCase();
      const tag = params.get("tag");
      const items = posts.filter(
        (p) =>
          p.published &&
          (!q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q)) &&
          (!tag || p.tags.some((t) => t.toLowerCase() === tag.toLowerCase())),
      );
      const page = Number(params.get("page") || 1);
      const per = 6;
      return {
        items: items.slice((page - 1) * per, page * per).map(summaryOf),
        total: items.length,
        page,
        per_page: per,
        pages: Math.max(1, Math.ceil(items.length / per)),
      };
    }

    if (route.startsWith("/posts/")) {
      const slug = decodeURIComponent(route.slice(7));
      const p = posts.find((x) => x.slug === slug);
      if (!p) throw Object.assign(new Error("文章不存在"), { status: 404 });
      return { post: { ...p, html: md(p.content) } };
    }

    if (route === "/preview" || route === "/admin/preview") {
      return { html: md(body?.markdown || "") };
    }

    if (route === "/admin/overview") {
      const map = new Map();
      posts.forEach((p) => p.tags.forEach((t) => map.set(t, (map.get(t) || 0) + 1)));
      return {
        stats: {
          posts: posts.length,
          published: posts.filter((p) => p.published).length,
          drafts: posts.filter((p) => !p.published).length,
          tags: map.size,
        },
        top_tags: [...map].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count),
        recent: posts.slice(0, 5).map(summaryOf),
        user,
      };
    }

    if (route === "/admin/export") return { exported_at: new Date().toISOString(), settings, posts };

    if (route === "/admin/posts" && method === "GET") return { items: posts.map(summaryOf) };
    if (route === "/admin/posts" && method === "POST") {
      const p = {
        id: nextId++,
        slug: body.slug || slugify(body.title),
        title: body.title,
        summary: body.summary || (body.content || "").slice(0, 80),
        content: body.content || "",
        tags: body.tags || [],
        cover: body.cover || "",
        published: !!body.published,
        pinned: !!body.pinned,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        reading_minutes: Math.max(1, Math.ceil((body.content || "").length / 400)),
      };
      posts.unshift(p);
      return { post: { ...p, html: md(p.content) } };
    }

    const m = route.match(/^\/admin\/posts\/(\d+)$/);
    if (m) {
      const p = posts.find((x) => x.id === Number(m[1]));
      if (!p) throw Object.assign(new Error("文章不存在"), { status: 404 });
      if (method === "DELETE") {
        posts.splice(posts.indexOf(p), 1);
        return { ok: true };
      }
      if (method === "PUT") {
        Object.assign(p, body, { updated_at: new Date().toISOString() });
        if (!p.slug) p.slug = slugify(p.title);
        p.reading_minutes = Math.max(1, Math.ceil((p.content || "").length / 400));
        return { post: { ...p, html: md(p.content) } };
      }
      return { post: { ...p, html: md(p.content) } };
    }

    throw Object.assign(new Error(`演示模式未模拟该接口：${path}`), { status: 404 });
  };

  function slugify(text) {
    return (
      (text || "")
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
        .replace(/^-|-$/g, "") || `post-${Date.now()}`
    );
  }

  /* 极简 Markdown 渲染，仅演示用；真实渲染在后端 pulldown-cmark */
  function md(src) {
    const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
    const inline = (s) =>
      esc(s)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>")
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    const lines = String(src).split("\n");
    let html = "";
    let inCode = false;
    let inTable = false;
    let list = null;
    let firstRow = false;
    for (const line of lines) {
      if (line.startsWith("```")) {
        if (inCode) html += "</code></pre>";
        else html += "<pre><code>";
        inCode = !inCode;
        continue;
      }
      if (inCode) {
        html += esc(line) + "\n";
        continue;
      }
      if (/^\|/.test(line)) {
        if (!inTable) {
          html += "<table>";
          inTable = true;
          firstRow = true;
        }
        if (/^\|\s*-{2,}/.test(line)) {
          firstRow = false;
          continue;
        }
        const cells = line.split("|").slice(1, -1);
        const tag = firstRow ? "th" : "td";
        html += "<tr>" + cells.map((c) => `<${tag}>${inline(c.trim())}</${tag}>`).join("") + "</tr>";
        firstRow = false;
        continue;
      }
      if (inTable) {
        html += "</table>";
        inTable = false;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        if (list !== "ul") {
          if (list) html += `</${list}>`;
          html += "<ul>";
          list = "ul";
        }
        html += `<li>${inline(line.replace(/^\s*[-*]\s+/, ""))}</li>`;
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        if (list !== "ol") {
          if (list) html += `</${list}>`;
          html += "<ol>";
          list = "ol";
        }
        html += `<li>${inline(line.replace(/^\s*\d+\.\s+/, ""))}</li>`;
        continue;
      }
      if (list) {
        html += `</${list}>`;
        list = null;
      }
      const h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) {
        html += `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
        continue;
      }
      if (/^>\s?/.test(line)) {
        html += `<blockquote><p>${inline(line.replace(/^>\s?/, ""))}</p></blockquote>`;
        continue;
      }
      if (/^---+$/.test(line.trim())) {
        html += "<hr>";
        continue;
      }
      if (line.trim()) html += `<p>${inline(line)}</p>`;
    }
    if (list) html += `</${list}>`;
    if (inCode) html += "</code></pre>";
    if (inTable) html += "</table>";
    return html;
  }

  window.LB_MOCK_MARKDOWN = md;
})();
