/* lightblog · 共享前端工具（博客与管理后台共用） */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ------------------------------ 路由模式 ------------------------------ */

  // 后端托管时用真实路径（/post/slug），纯静态托管（GitHub Pages、?mock=1、file://）时退回 hash 路由（#/post/slug）
  const STATIC_MODE =
    new URLSearchParams(location.search).has("mock") ||
    location.protocol === "file:" ||
    /\/index\.html$/.test(location.pathname) ||
    location.hash.startsWith("#/") ||
    /\/(demo|preview|lightblog-preview)\b/.test(location.pathname);

  function navHref(path) {
    return STATIC_MODE ? `#${path}` : path;
  }

  function currentRoutePath() {
    if (location.hash.startsWith("#/")) return location.hash.slice(1);
    return decodeURIComponent(location.pathname).replace(/\/index\.html$/, "/");
  }

  /* ------------------------------ 主题 ------------------------------ */

  const THEME_KEY = "lb-theme";

  function preferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme, animate) {
    const root = document.documentElement;
    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("theme-animating");
      window.setTimeout(() => root.classList.remove("theme-animating"), 480);
    }
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    $$("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? "切换到亮色主题" : "切换到暗色主题",
      );
      btn.setAttribute("aria-pressed", String(theme === "dark"));
    });
    document.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next, true);
  }

  applyTheme(preferredTheme(), false);

  /* ------------------------------ 动效 ------------------------------ */

  function bindRipples(scope = document) {
    scope.addEventListener(
      "pointerdown",
      (e) => {
        const target = e.target.closest(".btn, .icon-btn, .chip, .nav-item, .tab");
        if (!target || target.dataset.noRipple === "true") return;
        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ink = document.createElement("span");
        ink.className = "ripple";
        ink.style.width = ink.style.height = `${size}px`;
        ink.style.left = `${e.clientX - rect.left - size / 2}px`;
        ink.style.top = `${e.clientY - rect.top - size / 2}px`;
        if (getComputedStyle(target).position === "static") target.style.position = "relative";
        target.style.overflow = "hidden";
        target.appendChild(ink);
        window.setTimeout(() => ink.remove(), 640);
      },
      { passive: true },
    );
  }

  let revealObserver = null;
  function observeReveals(scope = document) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      $$(".reveal", scope).forEach((el) => el.classList.add("is-in"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
    }
    $$(".reveal:not(.is-in)", scope).forEach((el, i) => {
      if (!el.style.getPropertyValue("--reveal-delay") && i > 0) {
        el.style.setProperty("--reveal-delay", `${Math.min(i, 8) * 65}ms`);
      }
      revealObserver.observe(el);
    });
  }

  /* ------------------------------ 提示 ------------------------------ */

  let toastStack = null;

  function toast(message, kind = "info", timeout = 3200) {
    if (!toastStack) {
      toastStack = document.createElement("div");
      toastStack.className = "toast-stack";
      toastStack.setAttribute("role", "status");
      toastStack.setAttribute("aria-live", "polite");
      document.body.appendChild(toastStack);
    }
    const el = document.createElement("div");
    el.className = `toast${kind === "error" ? " is-error" : ""}`;
    el.innerHTML = `<span class="spacer"></span>`;
    el.firstChild.textContent = message;
    toastStack.appendChild(el);
    const kill = () => {
      el.classList.add("is-out");
      window.setTimeout(() => el.remove(), 260);
    };
    const timer = window.setTimeout(kill, timeout);
    el.addEventListener("click", () => {
      window.clearTimeout(timer);
      kill();
    });
    return el;
  }

  /* ------------------------------ 对话框 ------------------------------ */

  function confirmDialog({
    title = "确认操作",
    body = "",
    confirmText = "确定",
    cancelText = "取消",
    danger = false,
  } = {}) {
    return new Promise((resolve) => {
      const backdrop = document.createElement("div");
      backdrop.className = "dialog-backdrop";
      backdrop.innerHTML = `
        <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="lb-dialog-title">
          <h2 id="lb-dialog-title"></h2>
          <p></p>
          <div class="actions">
            <button class="btn btn-text" data-act="cancel"></button>
            <button class="btn ${danger ? "btn-danger" : "btn-filled"}" data-act="ok"></button>
          </div>
        </div>`;
      $("h2", backdrop).textContent = title;
      $("p", backdrop).textContent = body;
      $('[data-act="cancel"]', backdrop).textContent = cancelText;
      $('[data-act="ok"]', backdrop).textContent = confirmText;
      const prevFocus = document.activeElement;

      const close = (value) => {
        document.removeEventListener("keydown", onKey);
        backdrop.style.animation = "fade-in 160ms reverse forwards";
        window.setTimeout(() => backdrop.remove(), 160);
        if (prevFocus && prevFocus.focus) prevFocus.focus();
        resolve(value);
      };
      const onKey = (e) => {
        if (e.key === "Escape") close(false);
        if (e.key === "Enter") close(true);
      };

      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) close(false);
        const act = e.target.closest("[data-act]");
        if (act) close(act.dataset.act === "ok");
      });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(backdrop);
      $('[data-act="ok"]', backdrop).focus();
    });
  }

  /* ------------------------------ 时间 ------------------------------ */

  const rtf = (() => {
    try {
      return new Intl.RelativeTimeFormat("zh-CN", { numeric: "auto" });
    } catch {
      return null;
    }
  })();

  function formatDate(iso, style = "short") {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    if (style === "relative" && rtf) {
      const diff = (date.getTime() - Date.now()) / 1000;
      const abs = Math.abs(diff);
      if (abs < 60) return "刚刚";
      if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
      if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
      if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
    }
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  }

  /* ------------------------------ 请求 ------------------------------ */

  async function api(path, { method = "GET", body, headers = {} } = {}) {
    const opts = {
      method,
      credentials: "same-origin",
      headers: { Accept: "application/json", ...headers },
    };
    if (body !== undefined) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    if (typeof window.LB_MOCK === "function") {
      // 本地静态预览：用内存模拟后端（仅在 ?mock=1 时注入）
      return window.LB_MOCK(path, { method, body });
    }
    let res;
    try {
      res = await fetch(`/api${path}`, opts);
    } catch {
      throw new Error("网络连接失败，请检查后端是否在运行");
    }
    const text = await res.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }
    if (!res.ok) {
      const err = new Error((data && data.error) || `请求失败（${res.status}）`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  /* ------------------------------ 演示提示 ------------------------------ */

  if (new URLSearchParams(location.search).has("mock") || window.LB_DEMO_ON) {
    document.addEventListener("DOMContentLoaded", () => {
      const banner = document.getElementById("demo-banner");
      if (banner) banner.hidden = false;
    });
  }

  /* ------------------------------ 其他 ------------------------------ */

  function escapeHtml(text) {
    return String(text ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[ch]);
  }

  function debounce(fn, wait = 220) {
    let t;
    return (...args) => {
      window.clearTimeout(t);
      t = window.setTimeout(() => fn(...args), wait);
    };
  }

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-theme-toggle]")) toggleTheme();
  });

  window.LB = {
    $,
    $$,
    STATIC_MODE,
    navHref,
    currentRoutePath,
    api,
    toast,
    confirmDialog,
    formatDate,
    escapeHtml,
    debounce,
    observeReveals,
    bindRipples,
    applyTheme,
    toggleTheme,
    prefersReducedMotion,
  };

  document.addEventListener("DOMContentLoaded", () => {
    bindRipples();
    observeReveals();
  });
})();
