/* lightblog · 博客前台 */
(function () {
  "use strict";

  const { $, $$, api, toast, formatDate, escapeHtml, debounce, observeReveals, navHref, currentRoutePath, STATIC_MODE } = window.LB;
  const icon = window.icon;

  const state = {
    site: {},
    route: { name: "home", arg: "" },
    posts: [],
    total: 0,
    page: 1,
    pages: 1,
    search: "",
    sort: "new",
    tags: [],
  };

  const main = $("#main");
  const REDUCED = window.LB.prefersReducedMotion();

  /* ------------------------------ 站点信息 ------------------------------ */

  function applySite(settings) {
    state.site = settings || {};
    const title = state.site.site_title || "轻博客";
    const sub = state.site.site_subtitle || "";
    document.title = `${title}`;
    $("#brand-title").textContent = title;
    $("#top-brand-title").textContent = title;
    $("#brand-sub").textContent = sub;
    $("#footer-text").textContent = state.site.footer_text || "Powered by lightblog";
    const mark = $("#brand-mark");
    const topMark = $("#top-brand-mark");
    const letter = (title || "B").trim().charAt(0).toUpperCase();
    const avatar = state.site.site_avatar || "";
    if (avatar) {
      mark.innerHTML = `<img src="${escapeHtml(avatar)}" alt="">`;
      topMark.innerHTML = `<img src="${escapeHtml(avatar)}" alt="">`;
    } else {
      mark.textContent = letter;
      topMark.textContent = letter;
    }
    const desc = document.querySelector('meta[name="description"]');
    if (desc && state.site.site_description) desc.setAttribute("content", state.site.site_description);
  }

  /* ------------------------------ 路由 ------------------------------ */

  function parseRoute() {
    const raw = currentRoutePath() || "/";
    const [pathPart, queryPart] = raw.split("?");
    const params = new URLSearchParams(queryPart || location.search);
    const path = pathPart.replace(/\/+$/, "") || "/";
    if (path === "/" || path === "" || path.endsWith("/index.html")) return { name: "home", arg: "" };
    if (path === "/tags") return { name: "tags", arg: params.get("tag") || "" };
    if (path === "/about") return { name: "about", arg: "" };
    const postMatch = path.match(/^\/post\/(.+)$/);
    if (postMatch) return { name: "post", arg: decodeURIComponent(postMatch[1]) };
    return { name: "home", arg: "" };
  }

  // 项目内路径 -> 实际 href（静态托管时会变成 #/xxx）
  const link = (path) => navHref(path);

  function navigate(href, replace = false) {
    const target = link(href);
    if (STATIC_MODE) {
      if (location.hash === target && !replace) return;
      if (replace) history.replaceState({}, "", target);
      else location.hash = target.slice(1);
      render();
      return;
    }
    if (replace) history.replaceState({}, "", target);
    else history.pushState({}, "", target);
    render();
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-link]");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(link.href, location.origin);
    if (url.origin !== location.origin) return;
    e.preventDefault();
    closeNav();
    if (url.hash.startsWith("#/")) {
      if (location.hash === url.hash) return;
      location.hash = url.hash.slice(1);
      render();
      return;
    }
    if (url.pathname + url.search === location.pathname + location.search) return;
    navigate(url.pathname + url.search);
  });

  window.addEventListener("popstate", render);
  window.addEventListener("hashchange", () => {
    if (STATIC_MODE) render();
  });

  /* ------------------------------ 导航 ------------------------------ */

  const sidebar = $("#sidebar");
  const scrim = $("#scrim");
  const navToggle = $("#nav-toggle");
  const navClose = $("#nav-close");
  let lastFocus = null;

  function openNav() {
    lastFocus = document.activeElement;
    document.body.classList.add("nav-open");
    scrim.hidden = false;
    navToggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    window.setTimeout(() => navClose.focus({ preventScroll: true }), 120);
  }
  function closeNav(restore = true) {
    if (!document.body.classList.contains("nav-open")) return;
    document.body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      scrim.hidden = true;
    }, 300);
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  navToggle.addEventListener("click", openNav);
  navClose.addEventListener("click", () => closeNav());
  scrim.addEventListener("click", () => closeNav());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
    if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      const box = $("#search-input");
      if (box) box.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1024) closeNav(false);
  });

  function setActiveNav(name) {
    $$("[data-nav]").forEach((el) => {
      if (el.dataset.nav === name) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
  }

  function setSideTags(tags) {
    const box = $("#side-tags");
    state.tags = tags || [];
    if (!tags || !tags.length) {
      box.innerHTML = `<span style="font-size:11.5px;color:var(--on-surface-variant);padding:0 6px">暂无标签</span>`;
      return;
    }
    box.innerHTML = tags
      .slice(0, 10)
      .map(
        (t) =>
          `<button class="chip" data-tag="${escapeHtml(t.tag)}">${escapeHtml(t.tag)}<b style="opacity:.55;font-size:10px">${t.count}</b></button>`,
      )
      .join("");
  }

  document.addEventListener("click", (e) => {
    const tagBtn = e.target.closest("[data-tag]");
    if (tagBtn) {
      navigate(`/tags?tag=${encodeURIComponent(tagBtn.dataset.tag)}`);
    }
  });

  /* ------------------------------ 视图 ------------------------------ */

  function skeletons(n = 4) {
    return `<div class="grid">${Array.from({ length: n })
      .map(
        () => `
      <div class="card" style="padding:18px 20px;display:flex;flex-direction:column;gap:10px">
        <div class="skeleton" style="height:19px;width:78%"></div>
        <div class="skeleton" style="height:19px;width:52%"></div>
        <div class="skeleton" style="height:13px;width:100%"></div>
        <div class="skeleton" style="height:13px;width:88%"></div>
        <div class="skeleton" style="height:13px;width:34%;margin-top:6px"></div>
      </div>`,
      )
      .join("")}</div>`;
  }

  function renderHome() {
    const total = state.tags.reduce((sum, t) => sum + t.count, 0);
    main.innerHTML = `
      <section class="hero card view-enter">
        <p class="hero-eyebrow"><span class="pulse"></span>${escapeHtml(state.site.site_author || "站长")} 的博客</p>
        <h1>${escapeHtml(state.site.site_title || "轻博客")}</h1>
        <p>${escapeHtml(state.site.site_subtitle || "记录想法、笔记与折腾。")}</p>
        <div class="hero-stats">
          <div class="stat"><b id="stat-posts">—</b><span>篇文章</span></div>
          <div class="stat"><b id="stat-tags">—</b><span>个标签</span></div>
          <div class="stat"><b id="stat-words">—</b><span>累计标签引用</span></div>
        </div>
      </section>

      <div class="search card" role="search">
        ${icon("search", 19)}
        <input id="search-input" type="search" placeholder="搜索文章标题、摘要或标签…" autocomplete="off" aria-label="搜索文章" />
        <kbd>/</kbd>
      </div>

      <div class="toolbar">
        <h2>最新文章</h2>
        <div class="spacer"></div>
        <div class="seg" role="group" aria-label="排序">
          <button data-sort="new" aria-pressed="true">最新</button>
          <button data-sort="old" aria-pressed="false">最早</button>
        </div>
      </div>

      <div id="post-list">${skeletons(4)}</div>
      <div id="pager"></div>
      <footer class="site-footer">
        <span>© ${new Date().getFullYear()} ${escapeHtml(state.site.site_author || "站长")}</span>
        <span class="dot-sep"></span>
        <span id="foot-extra">${escapeHtml(state.site.site_description || "")}</span>
        <span class="spacer"></span>
        <a href="${link("/admin/")}" data-link>管理后台</a>
      </footer>
    `;

    $("#stat-posts").textContent = String(state.total);
    $("#stat-tags").textContent = String(state.tags.length);
    $("#stat-words").textContent = String(total);

    const input = $("#search-input");
    if (state.search) input.value = state.search;
    input.addEventListener(
      "input",
      debounce(() => {
        state.search = input.value.trim();
        state.page = 1;
        loadPosts();
      }, 260),
    );

    $$("[data-sort]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.sort === state.sort));
      btn.addEventListener("click", () => {
        state.sort = btn.dataset.sort;
        $$("[data-sort]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        state.page = 1;
        loadPosts();
      });
    });

    loadPosts();
  }

  function postCard(p, i) {
    const tags = (p.tags || [])
      .slice(0, 3)
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join("");
    return `
      <a class="card post-card reveal" href="${link(`/post/${encodeURIComponent(p.slug)}`)}" data-link
         style="--reveal-delay:${Math.min(i, 8) * 55}ms" data-card>
        ${p.pinned ? `<span class="pin-mark" title="置顶">${icon("pin", 13)}</span>` : ""}
        ${!p.published ? `<span class="badge">草稿</span>` : ""}
        <h3>${escapeHtml(p.title)}</h3>
        <p class="excerpt">${escapeHtml(p.summary || "暂无摘要")}</p>
        ${tags ? `<div class="tags">${tags}</div>` : ""}
        <div class="meta">
          <span>${formatDate(p.created_at, "relative")}</span>
          <span class="dot-sep"></span>
          <span>${p.reading_minutes} 分钟</span>
        </div>
      </a>`;
  }

  function bindCardGlow() {
    $$("[data-card]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (REDUCED) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  async function loadPosts() {
    const box = $("#post-list");
    if (!box) return;
    const params = new URLSearchParams();
    params.set("page", String(state.page));
    if (state.search) params.set("q", state.search);
    const sortOld = state.sort === "old";
    try {
      const data = await api(`/posts?${params.toString()}`);
      state.total = data.total;
      state.pages = Math.max(1, data.pages);
      state.page = Math.min(data.page, state.pages);
      let items = data.items || [];
      if (sortOld) items = items.slice().reverse();
      const statPosts = $("#stat-posts");
      if (statPosts) statPosts.textContent = String(state.total);

      if (!items.length) {
        box.innerHTML = `<div class="card empty">
          ${icon("search", 48)}
          <h3>${state.search ? "没有匹配的文章" : "还没有文章"}</h3>
          <p>${state.search ? "换个关键词试试，或清空搜索。" : "登录管理后台，写下第一篇文章吧。"}</p>
        </div>`;
        $("#pager").innerHTML = "";
        return;
      }
      box.innerHTML = `<div class="grid">${items.map(postCard).join("")}</div>`;
      bindCardGlow();
      observeReveals(box);
      renderPager();
    } catch (err) {
      box.innerHTML = `<div class="card empty">${icon("info", 48)}<h3>加载失败</h3><p>${escapeHtml(err.message)}</p>
        <button class="btn btn-tonal" onclick="location.reload()">重试</button></div>`;
    }
  }

  function renderPager() {
    const pager = $("#pager");
    if (!pager) return;
    if (state.pages <= 1) {
      pager.innerHTML = "";
      return;
    }
    pager.innerHTML = `
      <div class="pager">
        <button class="btn btn-outline btn-sm" ${state.page <= 1 ? "disabled" : ""} data-page="${state.page - 1}">
          ${icon("arrowLeft", 16)} 上一页
        </button>
        <span class="page-info">${state.page} / ${state.pages}</span>
        <button class="btn btn-outline btn-sm" ${state.page >= state.pages ? "disabled" : ""} data-page="${state.page + 1}">
          下一页 ${icon("arrowRight", 16)}
        </button>
      </div>`;
    $$("[data-page]", pager).forEach((btn) =>
      btn.addEventListener("click", () => {
        state.page = Number(btn.dataset.page);
        loadPosts();
        window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" });
      }),
    );
  }

  function renderArticle(p) {
    document.title = `${p.title} · ${state.site.site_title || "轻博客"}`;
    const tags = (p.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
    main.innerHTML = `
      <article class="card article view-enter">
        <header class="article-head">
          <div class="article-meta">
            <span>${formatDate(p.created_at)}</span>
            <span class="dot-sep"></span>
            <span>${icon("clock", 13)} ${p.reading_minutes} 分钟阅读</span>
            ${!p.published ? `<span class="badge" style="position:static">草稿</span>` : ""}
          </div>
          <h1>${escapeHtml(p.title)}</h1>
          ${tags ? `<div class="tags" style="display:flex;gap:6px;flex-wrap:wrap">${tags}</div>` : ""}
          ${p.summary ? `<p class="article-summary">${escapeHtml(p.summary)}</p>` : ""}
        </header>
        <div class="prose" id="prose">${p.html}</div>
        <footer class="article-foot">
          <div class="tags">${tags}</div>
          <span class="spacer"></span>
          <button class="btn btn-outline btn-sm" id="copy-link">${icon("link", 15)} 复制链接</button>
          <a class="btn btn-tonal btn-sm" href="${link("/")}" data-link>${icon("home", 15)} 返回首页</a>
        </footer>
      </article>
      <button class="back-fab" id="back-fab" aria-label="返回">${icon("arrowLeft", 20)}</button>
    `;

    $("#copy-link").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        toast("链接已复制");
      } catch {
        toast("复制失败，请手动复制地址栏", "error");
      }
    });
    $("#back-fab").addEventListener("click", () => navigate("/"));

    // 外部链接新窗口打开
    $$("#prose a").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (/^https?:/i.test(href)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
    });

    // 阅读进度
    updateProgress();
    observeReveals(main);
  }

  function updateProgress() {
    const bar = $(".reading-progress i");
    if (!bar) return;
    if (!document.querySelector(".article")) {
      bar.style.width = "0";
      return;
    }
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    bar.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  function renderTags(tag) {
    document.title = `标签 · ${state.site.site_title || "轻博客"}`;
    const chips = state.tags.length
      ? state.tags
          .map(
            (t) =>
              `<button class="chip ${tag && tag === t.tag ? "is-active" : ""}" data-tag="${escapeHtml(t.tag)}">${escapeHtml(t.tag)}<span class="dot"></span>${t.count}</button>`,
          )
          .join("")
      : "";
    main.innerHTML = `
      <section class="card hero view-enter">
        <p class="hero-eyebrow">${icon("tag", 13)} 标签</p>
        <h1>按照标签浏览</h1>
        <p>共 ${state.tags.length} 个标签。点击任意标签筛选文章。</p>
      </section>
      <div class="chip-row">${chips}${tag ? `<button class="chip" id="clear-tag">清除筛选</button>` : ""}</div>
      <div class="toolbar"><h2>${tag ? `标签：${escapeHtml(tag)}` : "全部文章"}</h2></div>
      <div id="post-list">${skeletons(3)}</div>
    `;
    const clear = $("#clear-tag");
    if (clear) clear.addEventListener("click", () => navigate("/tags"));
    loadTagPosts(tag);
  }

  async function loadTagPosts(tag) {
    const box = $("#post-list");
    if (!box) return;
    try {
      const params = new URLSearchParams({ page: "1" });
      if (tag) params.set("tag", tag);
      const data = await api(`/posts?${params.toString()}`);
      const items = data.items || [];
      if (!items.length) {
        box.innerHTML = `<div class="card empty">${icon("file", 48)}<h3>没有相关文章</h3><p>换一个标签看看。</p></div>`;
        return;
      }
      box.innerHTML = `<div class="grid">${items.map(postCard).join("")}</div>`;
      bindCardGlow();
      observeReveals(box);
    } catch (err) {
      box.innerHTML = `<div class="card empty">${icon("info", 48)}<h3>加载失败</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }

  function renderAbout() {
    document.title = `关于 · ${state.site.site_title || "轻博客"}`;
    const s = state.site;
    main.innerHTML = `
      <section class="card about view-enter">
        <p class="hero-eyebrow">${icon("info", 13)} 关于本站</p>
        <h1>关于 ${escapeHtml(s.site_title || "轻博客")}</h1>
        <p>${escapeHtml(s.site_description || "这里还没有简介，去后台设置里填写吧。")}</p>
        <dl class="kv">
          <div><dt>作者</dt><dd>${escapeHtml(s.site_author || "站长")}</dd></div>
          <div><dt>文章数</dt><dd>${state.total}</dd></div>
          <div><dt>标签数</dt><dd>${state.tags.length}</dd></div>
          <div><dt>技术栈</dt><dd>Rust · Axum · SQLite</dd></div>
        </dl>
        <div style="margin-top:22px;display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-filled" href="${link("/")}" data-link>${icon("home", 16)} 回到首页</a>
          <a class="btn btn-outline" href="${STATIC_MODE ? "#" : "/api/posts"}" target="_blank" rel="noopener">${icon("code", 16)} 公开 API</a>
        </div>
      </section>
      <footer class="site-footer">
        <span>${escapeHtml(s.footer_text || "Powered by lightblog")}</span>
        <span class="spacer"></span>
        <a href="${link("/admin/")}" data-link>管理后台</a>
      </footer>
    `;
  }

  function renderNotFound() {
    main.innerHTML = `<div class="card empty view-enter">${icon("search", 48)}
      <h3>页面不存在</h3><p>链接可能已失效。</p>
      <a class="btn btn-tonal" href="${link("/")}" data-link>回到首页</a></div>`;
  }

  /* ------------------------------ 渲染入口 ------------------------------ */

  async function render() {
    state.route = parseRoute();
    setActiveNav(state.route.name);
    const r = state.route;
    if (r.name === "home") renderHome();
    else if (r.name === "tags") renderTags(r.arg);
    else if (r.name === "about") renderAbout();
    else if (r.name === "post") {
      main.innerHTML = `<div class="card article view-enter"><div class="skeleton" style="height:30px;width:60%"></div><div class="skeleton" style="height:16px;margin-top:18px"></div></div>`;
      try {
        const { post } = await api(`/posts/${encodeURIComponent(r.arg)}`);
        renderArticle(post);
      } catch (err) {
        if (err.status === 404) renderNotFound();
        else
          main.innerHTML = `<div class="card empty">${icon("info", 48)}<h3>加载失败</h3><p>${escapeHtml(err.message)}</p></div>`;
      }
      updateProgress();
    } else renderNotFound();

    if (r.name !== "post") document.title = `${state.site.site_title || "轻博客"}${r.name === "home" ? "" : " · " + (r.name === "tags" ? "标签" : "关于")}`;
    main.classList.remove("view-enter");
    void main.offsetWidth;
  }

  async function boot() {
    $$("[data-icon]").forEach((el) => {
      el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon, 22));
    });
    try {
      const [{ settings }, list] = await Promise.all([
        api("/site"),
        api("/posts?page=1"),
      ]);
      applySite(settings);
      state.total = list.total;
      // 标签汇总来自后端公开的 /api/tags（不与文章分页耦合）。
      const { tags } = await api("/tags").catch(() => ({ tags: [] }));
      state.tags = tags || [];
      $("#nav-count-posts").textContent = String(list.total);
      $("#nav-count-tags").textContent = String(state.tags.length);
      setSideTags(state.tags);
    } catch (err) {
      toast(err.message || "站点信息加载失败", "error");
    }
    await render();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
