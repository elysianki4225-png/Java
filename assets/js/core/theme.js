import { Icons } from "../icons.js";
import { $, LS, prefersReducedMotion } from "./dom.js";

/* ---------- 主题 ---------- */
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  $("meta[name=theme-color]").setAttribute("content", t === "dark" ? "#1b2230" : "#ffffff");
  const button = $("#themeToggle");
  const nextLabel = t === "dark" ? "切换到亮色主题" : "切换到暗色主题";
  button.setAttribute("aria-label", nextLabel);
  button.title = nextLabel;
  const ic = $("#themeToggle .icon");
  if (ic) { ic.dataset.icon = t === "dark" ? "sun" : "moon"; delete ic.dataset.painted; }
  LS.set("frontend_theme", t);
  Icons.paint($("#themeToggle"));
}
let themeTimer;
let themeTransition;
let themeRequest = 0;
function initTheme() {
  const saved = LS.get("frontend_theme", null);
  const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  let requestedTheme = saved === "dark" || saved === "light" ? saved : (sysDark ? "dark" : "light");
  applyTheme(requestedTheme);
  const root = document.documentElement;
  const button = $("#themeToggle");
  function clearThemeReveal() {
    root.classList.remove("theme-reveal");
    root.style.removeProperty("--theme-origin-x");
    root.style.removeProperty("--theme-origin-y");
    root.style.removeProperty("--theme-radius");
  }

  // 不支持 View Transitions 时沿用颜色过渡；动画结束或兜底超时后清理。
  document.body.addEventListener("transitionend", (event) => {
    if (event.target === document.body && event.propertyName === "background-color") {
      clearTimeout(themeTimer);
      root.classList.remove("theme-changing");
    }
  });
  button.addEventListener("click", () => {
    requestedTheme = requestedTheme === "dark" ? "light" : "dark";
    const nextTheme = requestedTheme;
    const request = ++themeRequest;
    clearTimeout(themeTimer);
    if (themeTransition) {
      themeTransition.skipTransition();
      themeTransition = null;
    }
    root.classList.remove("theme-changing");

    if (prefersReducedMotion()) {
      clearThemeReveal();
      applyTheme(nextTheme);
      return;
    }
    if (typeof document.startViewTransition === "function") {
      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.style.setProperty("--theme-origin-x", x + "px");
      root.style.setProperty("--theme-origin-y", y + "px");
      root.style.setProperty("--theme-radius", Math.ceil(radius) + "px");
      root.classList.add("theme-reveal");
      let transition;
      try {
        transition = document.startViewTransition(() => {
          // 被更晚的点击取代时，旧回调不能覆盖新主题。
          if (request === themeRequest) applyTheme(nextTheme);
        });
      } catch (error) {
        // 某些嵌入环境可能暴露 API 却拒绝启动，仍需保证主题可切换。
        clearThemeReveal();
        root.classList.add("theme-changing");
        getComputedStyle(document.body).backgroundColor;
        applyTheme(nextTheme);
        themeTimer = setTimeout(() => root.classList.remove("theme-changing"), 1000);
        return;
      }
      themeTransition = transition;
      transition.ready.catch(() => {}); // 被快速点击中断时 ready 可能拒绝。
      const finish = () => {
        if (themeTransition !== transition) return;
        themeTransition = null;
        clearThemeReveal();
      };
      transition.finished.then(finish, finish);
    } else {
      clearThemeReveal();
      root.classList.add("theme-changing");
      getComputedStyle(document.body).backgroundColor;
      applyTheme(nextTheme);
      themeTimer = setTimeout(() => root.classList.remove("theme-changing"), 1000);
    }
  });
}


export { initTheme };
