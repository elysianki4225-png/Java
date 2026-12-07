/* lightblog · 管理后台 */
(function () {
  "use strict";

  const { $, $$, api, toast, confirmDialog, formatDate, escapeHtml, debounce } = window.LB;
  const icon = window.icon;

  const state = {
    user: null,
    overview: null,
    posts: [],
    settings: {},
    filter: "all",
    search: "",
    tagFilter: "",
    editing: null, // 当前编辑的文章（null = 新建）
    dirty: false,
    view: "dashboard",
  };

  /* ============================== 视图切换 ============================== */

  const VIEW_TITLES = {
    dashboard: "概览",
    posts: "文章",
    editor: "写文章",
    tags: "标签",
    settings: "设置",
  };

  function showView(name) {
    if (!VIEW_TITLES[name]) name = "dashboard";
    state.view = name;
    $$("[data-view-panel]").forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.viewPanel === name);
    });
    $$("[data-view]").forEach((btn) => {
      if (btn.dataset.view === name) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    $("#top-title").textContent = VIEW_TITLES[name];
    closeNav();
    window.scrollTo({ top: 0, behavior: "instant" in window ? "auto" : "auto" });
    if (location.hash !== `#${name}`) history.replaceState({}, "", `#${name}`);

    if (name === "dashboard") loadOverview();
    if (name === "posts") loadAdminPosts();
    if (name === "editor" && !state.editing) newPost(false);
    if (name === "tags") renderTagsView();
    if (name === "settings") loadSettings();
  }

  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-view], [data-goto]");
    if (!nav) return;
    const target = nav.dataset.view || nav.dataset.goto;
    if (target === "editor" && state.view === "editor") {
      // 已经在编辑器里：点“写文章”表示新建，避免误清空自动保存的内容
      if (state.editing || state.dirty) newPostWithConfirm();
      return;
    }
    if (target === "editor" && (state.editing || state.dirty)) {
      newPostWithConfirm();
      return;
    }
    showView(target);
  });

  async function newPostWithConfirm() {
    const ok = await confirmDialog({
      title: "开始写新文章？",
      body: "编辑区里未保存的修改会丢失。保存当前文章请先点“保存”。",
      confirmText: "新建",
    });
    if (ok) newPost(true);
  }

  window.addEventListener("hashchange", () => {
    const name = location.hash.replace("#", "") || "dashboard";
    if (name !== state.view) showView(name);
  });

  /* ============================== 移动端侧栏 ============================== */

  const scrim = $("#scrim");
  const navToggle = $("#nav-toggle");
  const navClose = $("#nav-close");

  function openNav() {
    document.body.classList.add("nav-open");
    scrim.hidden = false;
    navToggle.setAttribute("aria-expanded", "true");
  }
  function closeNav() {
    if (!document.body.classList.contains("nav-open")) return;
    document.body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    window.setTimeout(() => (scrim.hidden = true), 300);
  }
  navToggle.addEventListener("click", openNav);
  navClose.addEventListener("click", closeNav);
  scrim.addEventListener("click", closeNav);
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 900) closeNav();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && state.view === "editor") {
      e.preventDefault();
      savePost();
    }
  });

  /* ============================== 图标注入 ============================== */

  function hydrateIcons(scope = document) {
    $$("[data-icon]", scope).forEach((el) => {
      if (el.querySelector("svg")) return;
      el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon, el.classList.contains("icon-btn") ? 20 : 18));
    });
    $$("[data-icon-btn]", scope).forEach((el) => {
      if (el.querySelector("svg")) return;
      el.insertAdjacentHTML("afterbegin", icon(el.dataset.iconBtn, 16));
    });
  }

  /* ============================== 登录 ============================== */

  function authScreen(mode) {
    const isSetup = mode === "setup";
    const auth = $("#auth");
    auth.hidden = false;
    auth.innerHTML = `
      <form class="auth-card card glass-strong" id="auth-form" novalidate>
        <div class="logo" data-icon="sparkle"></div>
        <h1>${isSetup ? "初始化管理后台" : "欢迎回来"}</h1>
        <p class="sub">${isSetup ? "第一次使用，先创建一个管理员账号。" : "登录以管理文章与站点设置。"}</p>
        <div class="auth-form">
          <label class="field">
            <span class="field-label">用户名</span>
            <input class="input" name="username" autocomplete="username" required ${isSetup ? 'value="admin"' : ""} />
          </label>
          <label class="field">
            <span class="field-label">密码</span>
            <input class="input" name="password" type="password" autocomplete="${isSetup ? "new-password" : "current-password"}" required minlength="${isSetup ? 8 : 1}" />
          </label>
          ${
            isSetup
              ? `<label class="field">
                  <span class="field-label">确认密码</span>
                  <input class="input" name="confirm" type="password" autocomplete="new-password" required minlength="8" />
                </label>`
              : ""
          }
          <p class="field-error" id="auth-error" role="alert"></p>
          <button class="btn btn-filled btn-block" type="submit" id="auth-submit">
            ${isSetup ? "创建账号并登录" : "登录"}
          </button>
        </div>
        <p class="auth-note">${isSetup ? "密码至少 8 位，创建后可在设置中修改。" : "忘记密码？在服务器上删除 data/lightblog.db 中的 users 表记录，或重新运行部署脚本。"}</p>
      </form>`;
    hydrateIcons(auth);
    $("#auth").querySelector("[data-icon]")?.insertAdjacentHTML("afterbegin", icon("sparkle", 28));

    const form = $("#auth-form");
    const error = $("#auth-error");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      error.textContent = "";
      const data = Object.fromEntries(new FormData(form));
      if (!data.username || !data.password) {
        error.textContent = "请填写用户名和密码";
        return;
      }
      if (isSetup && data.password.length < 8) {
        error.textContent = "密码至少 8 位";
        return;
      }
      if (isSetup && data.password !== data.confirm) {
        error.textContent = "两次输入的密码不一致";
        return;
      }
      const btn = $("#auth-submit");
      btn.disabled = true;
      btn.textContent = "请稍候…";
      try {
        const res = await api(isSetup ? "/setup" : "/auth/login", {
          method: "POST",
          body: { username: data.username, password: data.password },
        });
        state.user = res.user;
        auth.hidden = true;
        await enterApp();
        toast(isSetup ? "管理员账号已创建" : "登录成功");
      } catch (err) {
        error.textContent = err.message;
        btn.disabled = false;
        btn.textContent = isSetup ? "创建账号并登录" : "登录";
      }
    });
  }

  function markUser() {
    if (!state.user) return;
    $("#user-name").textContent = state.user.display_name || state.user.username;
    $("#user-avatar").textContent = (state.user.display_name || state.user.username || "A").charAt(0);
    $("#dash-greeting").textContent = greet();
  }

  function greet() {
    const h = new Date().getHours();
    const part = h < 6 ? "夜深了" : h < 11 ? "早上好" : h < 14 ? "中午好" : h < 18 ? "下午好" : "晚上好";
    return `${part}，${state.user ? state.user.display_name || state.user.username : ""}。今天也写点什么吧。`;
  }

  /* ============================== 概览 ============================== */

  async function loadOverview() {
    try {
      const data = await api("/admin/overview");
      state.overview = data;
      if (data.user) state.user = data.user;
      markUser();
      const s = data.stats;
      $("#nav-posts").textContent = String(s.posts);
      $("#dash-stats").innerHTML = [
        statCard("file", "总文章", s.posts, 100, "var(--primary)"),
        statCard("eye", "已发布", s.published, s.posts ? (s.published / s.posts) * 100 : 0, "var(--primary)"),
        statCard("edit", "草稿", s.drafts, s.posts ? (s.drafts / s.posts) * 100 : 0, "var(--tertiary)"),
        statCard("tag", "标签", s.tags, 70, "var(--secondary)"),
      ].join("");
      hydrateIcons($("#dash-stats"));

      const recent = data.recent || [];
      const box = $("#dash-recent");
      if (!recent.length) {
        box.innerHTML = `<div class="empty">${icon("file", 40)}<h3>还没有文章</h3><p>点击“写新文章”记录第一条想法。</p></div>`;
      } else {
        box.innerHTML = recent.map(recentRow).join("");
        $$("[data-edit]", box).forEach((btn) =>
          btn.addEventListener("click", () => openEditor(Number(btn.dataset.edit))),
        );
      }

      const tags = data.top_tags || [];
      $("#dash-tags").innerHTML = tags.length
        ? tags
            .map(
              (t) =>
                `<button class="tag-pill" data-tag="${escapeHtml(t.tag)}">${escapeHtml(t.tag)}<b>${t.count}</b></button>`,
            )
            .join("")
        : `<span style="font-size:12.5px;color:var(--on-surface-variant)">暂无标签</span>`;
      $$("[data-tag]", $("#dash-tags")).forEach((b) =>
        b.addEventListener("click", () => {
          state.tagFilter = b.dataset.tag;
          showView("tags");
        }),
      );
    } catch (err) {
      if (err.status === 401) return signOut(true);
      toast(err.message, "error");
    }
  }

  function statCard(ic, label, value, pct, color) {
    return `<div class="stat-card card">
      <div class="k">${icon(ic, 15)} ${label}</div>
      <p class="v">${value}</p>
      <div class="bar"><i style="--w:${Math.max(4, Math.min(100, pct))}%;background:${color}"></i></div>
    </div>`;
  }

  function recentRow(p) {
    return `<button class="row-item" data-edit="${p.id}">
      <span class="thumb">${escapeHtml((p.title || "?").charAt(0))}</span>
      <span class="body">
        <b>${escapeHtml(p.title)}</b>
        <span>${formatDate(p.updated_at, "relative")} · ${p.reading_minutes} 分钟</span>
      </span>
      <span class="side">
        <span class="status-dot ${p.published ? "live" : "draft"}">${p.published ? "已发布" : "草稿"}</span>
      </span>
    </button>`;
  }

  /* ============================== 文章列表 ============================== */

  async function loadAdminPosts() {
    const table = $("#posts-table");
    try {
      const data = await api("/admin/posts");
      state.posts = data.items || [];
      renderPostsTable();
      $("#nav-posts").textContent = String(state.posts.length);
    } catch (err) {
      if (err.status === 401) return signOut(true);
      table.innerHTML = `<div class="empty">${icon("info", 40)}<h3>加载失败</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }

  function renderPostsTable() {
    const table = $("#posts-table");
    let items = state.posts.slice();
    if (state.filter === "published") items = items.filter((p) => p.published);
    if (state.filter === "draft") items = items.filter((p) => !p.published);
    if (state.search) {
      const q = state.search.toLowerCase();
      items = items.filter(
        (p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q),
      );
    }
    $("#posts-count").textContent = `${items.length} 篇`;

    if (!items.length) {
      table.innerHTML = `<div class="empty">${icon("file", 44)}<h3>${
        state.search || state.filter !== "all" ? "没有符合条件的文章" : "还没有文章"
      }</h3><p>${state.search || state.filter !== "all" ? "试试调整筛选条件。" : "点击右上角“写新文章”开始。"}</p></div>`;
      return;
    }

    table.innerHTML = items
      .map(
        (p) => `
      <div class="post-row" data-row="${p.id}">
        <div class="t">
          <b>${p.pinned ? "📌 " : ""}${escapeHtml(p.title)}</b>
          <div class="sub">
            <span class="status-dot ${p.published ? "live" : "draft"}">${p.published ? "已发布" : "草稿"}</span>
            <span>${formatDate(p.updated_at)}</span>
            <span>·</span>
            <span>${p.reading_minutes} 分钟</span>
            ${(p.tags || []).slice(0, 3).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
          </div>
        </div>
        <div class="ops">
          <button class="icon-btn" data-act="preview" data-id="${p.id}" title="查看" aria-label="查看">${icon("eye", 17)}</button>
          <button class="icon-btn" data-act="edit" data-id="${p.id}" title="编辑" aria-label="编辑">${icon("edit", 17)}</button>
          <button class="icon-btn danger" data-act="delete" data-id="${p.id}" title="删除" aria-label="删除">${icon("trash", 17)}</button>
        </div>
      </div>`,
      )
      .join("");

    $$("[data-act]", table).forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.id);
        const post = state.posts.find((p) => p.id === id);
        if (btn.dataset.act === "edit") openEditor(id);
        else if (btn.dataset.act === "preview") window.open(window.LB.STATIC_MODE ? `#/post/${encodeURIComponent(post.slug)}` : `/post/${encodeURIComponent(post.slug)}`, "_blank", "noopener");
        else if (btn.dataset.act === "delete") removePost(post);
      });
    });
    $$("[data-row]", table).forEach((row) =>
      row.addEventListener("click", (e) => {
        if (e.target.closest(".ops")) return;
        openEditor(Number(row.dataset.row));
      }),
    );
  }

  $("#posts-search")?.addEventListener(
    "input",
    debounce((e) => {
      state.search = e.target.value.trim();
      renderPostsTable();
    }, 200),
  );

  $$("[data-filter]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderPostsTable();
    }),
  );

  async function removePost(post) {
    const ok = await confirmDialog({
      title: "删除文章？",
      body: `《${post.title}》将被永久删除，无法恢复。`,
      confirmText: "删除",
      danger: true,
    });
    if (!ok) return;
    try {
      await api(`/admin/posts/${post.id}`, { method: "DELETE" });
      toast("已删除");
      state.posts = state.posts.filter((p) => p.id !== post.id);
      renderPostsTable();
      if (state.editing && state.editing.id === post.id) newPost(false);
    } catch (err) {
      toast(err.message, "error");
    }
  }

  /* ============================== 编辑器 ============================== */

  const fields = {
    title: () => $("#editor-title"),
    slug: () => $("#editor-slug"),
    summary: () => $("#editor-summary"),
    tags: () => $("#editor-tags"),
    cover: () => $("#editor-cover"),
    body: () => $("#editor-body"),
    published: () => $("#editor-published"),
    pinned: () => $("#editor-pinned"),
  };

  function newPost(switchView = true) {
    state.editing = null;
    Object.values(fields).forEach((get) => {
      const el = get();
      if (el.type === "checkbox") el.checked = el.id === "editor-published";
      else el.value = "";
    });
    $("#view-editor-title").textContent = "写文章";
    $("#editor-delete").hidden = true;
    setDirty(false);
    updatePreview();
    if (switchView) showView("editor");
  }

  async function openEditor(id) {
    try {
      const { post } = await api(`/admin/posts/${id}`);
      state.editing = post;
      fields.title().value = post.title;
      fields.slug().value = post.slug;
      fields.summary().value = post.summary;
      fields.tags().value = (post.tags || []).join(", ");
      fields.cover().value = post.cover || "";
      fields.body().value = post.content;
      fields.published().checked = post.published;
      fields.pinned().checked = post.pinned;
      $("#view-editor-title").textContent = "编辑文章";
      $("#editor-delete").hidden = false;
      setDirty(false);
      updatePreview();
      showView("editor");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  function setDirty(dirty) {
    state.dirty = dirty;
    const el = $("#save-state");
    if (!el) return;
    el.classList.toggle("is-dirty", dirty);
    el.querySelector("span:last-child").textContent = dirty ? "未保存" : "已保存";
  }

  let previewTimer = null;
  function updatePreview() {
    window.clearTimeout(previewTimer);
    previewTimer = window.setTimeout(async () => {
      const src = fields.body().value;
      const box = $("#editor-preview");
      if (!src.trim()) {
        box.innerHTML = `<p style="opacity:.5">预览会显示在这里</p>`;
        return;
      }
      try {
        const html = await api("/preview", { method: "POST", body: { markdown: src } });
        box.innerHTML = html.html;
      } catch {
        box.innerHTML = `<pre>${escapeHtml(src)}</pre>`;
      }
    }, 220);
  }

  Object.values(fields).forEach((get) => {
    const el = get();
    if (!el) return;
    el.addEventListener("input", () => {
      setDirty(true);
      if (el === fields.body()) updatePreview();
    });
    el.addEventListener("change", () => setDirty(true));
  });

  $$("[data-md]").forEach((btn) =>
    btn.addEventListener("click", () => applyMarkdown(btn.dataset.md)),
  );

  function applyMarkdown(kind) {
    const ta = fields.body();
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const value = ta.value;
    const selected = value.slice(start, end);
    const wrap = (before, after, placeholder) => {
      const text = selected || placeholder;
      ta.value = value.slice(0, start) + before + text + after + value.slice(end);
      ta.focus();
      ta.selectionStart = start + before.length;
      ta.selectionEnd = start + before.length + text.length;
    };
    switch (kind) {
      case "bold":
        wrap("**", "**", "粗体");
        break;
      case "italic":
        wrap("*", "*", "斜体");
        break;
      case "h2":
        ta.value = value.slice(0, start) + "\n## " + (selected || "标题") + "\n" + value.slice(end);
        break;
      case "link":
        wrap("[", "](https://)", "链接文字");
        break;
      case "code":
        wrap("`", "`", "代码");
        break;
      case "list":
        ta.value = value.slice(0, start) + "\n- " + (selected || "列表项") + "\n" + value.slice(end);
        break;
      case "quote":
        ta.value = value.slice(0, start) + "\n> " + (selected || "引用") + "\n" + value.slice(end);
        break;
      case "image":
        wrap("![", "](https://)", "图片描述");
        break;
      case "hr":
        ta.value = value.slice(0, start) + "\n\n---\n\n" + value.slice(end);
        break;
    }
    setDirty(true);
    updatePreview();
  }

  $("#editor-preview-toggle").addEventListener("click", (e) => {
    const split = $("#editor-split");
    split.classList.toggle("is-preview-only");
    const on = split.classList.contains("is-preview-only");
    e.currentTarget.dataset.mode = on ? "edit" : "preview";
    toast(on ? "已切换到预览模式" : "已回到双栏模式");
    updatePreview();
  });

  $("#editor-save").addEventListener("click", savePost);
  $("#editor-delete").addEventListener("click", () => state.editing && removePost(state.editing));

  async function savePost() {
    const title = fields.title().value.trim();
    if (!title) {
      toast("请填写标题", "error");
      fields.title().focus();
      return;
    }
    const payload = {
      title,
      slug: fields.slug().value.trim(),
      summary: fields.summary().value.trim(),
      content: fields.body().value,
      tags: fields.tags()
        .value.split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean),
      cover: fields.cover().value.trim(),
      published: fields.published().checked,
      pinned: fields.pinned().checked,
    };
    const btn = $("#editor-save");
    btn.disabled = true;
    try {
      const res = state.editing
        ? await api(`/admin/posts/${state.editing.id}`, { method: "PUT", body: payload })
        : await api("/admin/posts", { method: "POST", body: payload });
      state.editing = res.post;
      fields.slug().value = res.post.slug;
      setDirty(false);
      $("#editor-delete").hidden = false;
      $("#view-editor-title").textContent = "编辑文章";
      toast(payload.published ? "已发布" : "已保存为草稿");
      loadAdminPosts();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      btn.disabled = false;
    }
  }

  /* ============================== 标签 ============================== */

  async function renderTagsView() {
    const cloud = $("#tags-cloud");
    const list = $("#tags-posts");
    try {
      const data = await api("/admin/posts");
      state.posts = data.items || [];
      const map = new Map();
      state.posts.forEach((p) =>
        (p.tags || []).forEach((t) => {
          const key = t.toLowerCase();
          const prev = map.get(key);
          if (prev) prev.count += 1;
          else map.set(key, { tag: t, count: 1 });
        }),
      );
      const tags = Array.from(map.values()).sort((a, b) => b.count - a.count);
      cloud.innerHTML = tags.length
        ? tags
            .map(
              (t) =>
                `<button class="tag-pill ${state.tagFilter === t.tag ? "is-active" : ""}" data-tag="${escapeHtml(t.tag)}"
                  style="${state.tagFilter === t.tag ? "background:var(--secondary-container);border-color:transparent" : ""}">
                  ${escapeHtml(t.tag)}<b>${t.count}</b></button>`,
            )
            .join("")
        : `<span style="font-size:12.5px;color:var(--on-surface-variant)">还没有标签，写文章时在“标签”里填写即可。</span>`;

      $$("[data-tag]", cloud).forEach((b) =>
        b.addEventListener("click", () => {
          state.tagFilter = state.tagFilter === b.dataset.tag ? "" : b.dataset.tag;
          renderTagsView();
        }),
      );

      const items = state.tagFilter
        ? state.posts.filter((p) => (p.tags || []).some((t) => t.toLowerCase() === state.tagFilter.toLowerCase()))
        : state.posts;
      $("#tags-detail-title").textContent = state.tagFilter ? `标签：${state.tagFilter}` : "全部文章";
      $("#tags-clear").hidden = !state.tagFilter;
      list.innerHTML = items.length
        ? items.map(recentRow).join("")
        : `<div class="empty">${icon("tag", 40)}<h3>没有文章</h3><p>该标签下还没有内容。</p></div>`;
      $$("[data-edit]", list).forEach((btn) =>
        btn.addEventListener("click", () => openEditor(Number(btn.dataset.edit))),
      );
    } catch (err) {
      if (err.status === 401) return signOut(true);
      toast(err.message, "error");
    }
  }
  $("#tags-clear").addEventListener("click", () => {
    state.tagFilter = "";
    renderTagsView();
  });

  /* ============================== 设置 ============================== */

  async function loadSettings() {
    try {
      const { settings } = await api("/admin/settings");
      state.settings = settings || {};
      const form = $("#site-form");
      Object.entries(state.settings).forEach(([key, value]) => {
        const input = form.elements[key];
        if (input) input.value = value;
      });
    } catch (err) {
      if (err.status === 401) return signOut(true);
      toast(err.message, "error");
    }
  }

  $("#site-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const entries = Object.entries(state.settings).map(([key]) => [key, form.elements[key]?.value ?? ""]);
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      for (const [key, value] of entries) {
        await api(`/admin/settings/${encodeURIComponent(key)}`, { method: "PUT", body: { value } });
      }
      toast("站点设置已保存");
      state.settings = Object.fromEntries(entries);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  $("#password-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const errBox = $("#password-error");
    errBox.textContent = "";
    if (data.next.length < 8) {
      errBox.textContent = "新密码至少 8 位";
      return;
    }
    if (data.next !== data.confirm) {
      errBox.textContent = "两次输入的新密码不一致";
      return;
    }
    try {
      await api("/auth/password", { method: "PUT", body: { current: data.current, next: data.next } });
      toast("密码已更新，请重新登录");
      form.reset();
      window.setTimeout(() => signOut(false), 900);
    } catch (err) {
      errBox.textContent = err.message;
    }
  });

  $("#settings-logout").addEventListener("click", () => signOut(false));

  document.addEventListener("click", async (e) => {
    const link = e.target.closest("a[data-download]");
    if (!link) return;
    e.preventDefault();
    downloadExport();
  });

  async function downloadExport() {
    if (window.LB.STATIC_MODE) {
      const data = await api("/admin/export").catch(() => null);
      if (!data) {
        toast("预览模式没有真实数据", "error");
        return;
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lightblog-demo-export.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("已导出（预览数据）");
      return;
    }
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/export", { credentials: "same-origin" });
      if (!res.ok) throw new Error("导出失败");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lightblog-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("已导出备份");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  $("#export-link").addEventListener("click", (e) => {
    e.preventDefault();
    downloadExport();
  });

  /* ============================== 登录态 ============================== */

  async function signOut(silent) {
    if (!silent) {
      const ok = await confirmDialog({
        title: "退出登录？",
        body: "下次需要重新输入密码。",
        confirmText: "退出",
      });
      if (!ok) return;
    }
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {}
    state.user = null;
    $("#app").hidden = true;
    authScreen("login");
  }

  $("#logout-btn").addEventListener("click", () => signOut(false));

  async function enterApp() {
    $("#app").hidden = false;
    hydrateIcons();
    markUser();
    const initial = location.hash.replace("#", "") || "dashboard";
    showView(initial);
  }

  async function boot() {
    hydrateIcons();
    const splash = $("#boot");
    try {
      const setup = await api("/setup");
      if (setup.needs_setup) {
        splash.classList.add("is-done");
        authScreen("setup");
        return;
      }
      const { user } = await api("/auth/me");
      state.user = user;
      splash.classList.add("is-done");
      await enterApp();
    } catch (err) {
      splash.classList.add("is-done");
      if (err.status === 401) authScreen("login");
      else {
        $("#auth").hidden = false;
        $("#auth").innerHTML = `
          <div class="auth-card card glass-strong">
            <div class="logo">${icon("info", 28)}</div>
            <h1>无法连接后端</h1>
            <p class="sub">${escapeHtml(err.message)}</p>
            <button class="btn btn-filled btn-block" onclick="location.reload()">重试</button>
          </div>`;
      }
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
