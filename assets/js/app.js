/* =========================================================
   全站交互逻辑
   - 主题（亮/暗）切换与记忆
   - 视图导航、课程渲染、语法高亮、进度打卡
   - 代码库 / 速查表 / 术语 / 版本
   - 报错翻译器、模板生成器
   - 浏览器内运行 Java（CheerpJ）
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 小工具 ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  const prefersReducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 进入动画只装饰内容，不延迟页面或交互；连续切换时取消旧动画。
  let viewAnimation;
  function animateView(view) {
    if (viewAnimation) { viewAnimation.cancel(); viewAnimation = null; }
    if (!view || prefersReducedMotion() || typeof view.animate !== "function") return;
    const animation = view.animate([
      { opacity: 0.75, transform: "translateY(9px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], { duration: 220, easing: "cubic-bezier(.16, 1, .3, 1)" });
    viewAnimation = animation;
    animation.onfinish = () => { if (viewAnimation === animation) viewAnimation = null; };
  }

  /* ---------- 状态 ---------- */
  let learned = new Set(LS.get("java_learned", []));
  let state = { view: "home", stageId: null, lessonId: null, genTpl: "hello" };

  const ALL_LESSONS = [];
  STAGES.forEach((s) => s.lessons.forEach((l) => ALL_LESSONS.push(Object.assign({ stageId: s.id, stageTitle: s.title }, l))));
  const TOTAL = ALL_LESSONS.length;

  /* ---------- 代码高亮（简易词法） ---------- */
  const JAVA_KW = new Set(("public private protected static final void int double float long short byte char boolean " +
    "class interface extends implements new if else for while do switch case default break continue return " +
    "import package this super try catch finally throw throws abstract enum record var null true false " +
    "instanceof yield synchronized volatile transient native strictfp const goto").split(" "));
  const JAVA_TYPE = new Set(("String System Scanner ArrayList HashMap List Map Set Integer Double Float Long " +
    "Boolean Character Object Math LocalDate LocalTime LocalDateTime Path Paths Files Period Duration Stream " +
    "Optional Runnable Thread Executor Executors Random StringBuilder").split(" "));

  function highlightJava(code) {
    let out = "", i = 0; const n = code.length;
    while (i < n) {
      const c = code[i];
      if (c === "/" && code[i + 1] === "/") { let j = code.indexOf("\n", i); if (j < 0) j = n; out += '<span class="tok-com">' + esc(code.slice(i, j)) + "</span>"; i = j; continue; }
      if (c === "/" && code[i + 1] === "*") { let j = code.indexOf("*/", i + 2); j = j < 0 ? n : j + 2; out += '<span class="tok-com">' + esc(code.slice(i, j)) + "</span>"; i = j; continue; }
      if (c === '"') { let j = i + 1; while (j < n && code[j] !== '"') { if (code[j] === "\\") j++; j++; } j = Math.min(j + 1, n); out += '<span class="tok-str">' + esc(code.slice(i, j)) + "</span>"; i = j; continue; }
      if (c === "'") { let j = i + 1; while (j < n && code[j] !== "'") { if (code[j] === "\\") j++; j++; } j = Math.min(j + 1, n); out += '<span class="tok-str">' + esc(code.slice(i, j)) + "</span>"; i = j; continue; }
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(code[i + 1] || ""))) { let j = i + 1; while (j < n && /[0-9._a-fA-FxX]/.test(code[j])) j++; out += '<span class="tok-num">' + esc(code.slice(i, j)) + "</span>"; i = j; continue; }
      if (/[A-Za-z_$]/.test(c)) { let j = i + 1; while (j < n && /[A-Za-z0-9_$]/.test(code[j])) j++; const w = code.slice(i, j);
        if (JAVA_KW.has(w)) out += '<span class="tok-key">' + w + "</span>";
        else if (JAVA_TYPE.has(w)) out += '<span class="tok-type">' + w + "</span>";
        else out += esc(w); i = j; continue; }
      out += esc(c); i++;
    }
    return out;
  }

  function codeBlock(code, lang, cap) {
    return '<div class="code-block">' +
      '<div class="code-block__bar"><span class="lang">' + (lang || "java") + '</span>' +
      '<button class="copy-btn" data-copy-code><span class="icon" data-icon="copy"></span>复制</button></div>' +
      '<pre><code>' + highlightJava(code) + "</code></pre>" +
      (cap ? '<div class="code-block__bar" style="background:transparent;border-top:1px solid var(--md-sys-color-outline-variant)"><span>' + esc(cap) + "</span></div>" : "") +
      "</div>";
  }

  /* ---------- 提示条 ---------- */
  let snackTimer, snackHideTimer, snackFrame;
  function snack(msg) {
    const el = $("#snackbar");
    clearTimeout(snackTimer); clearTimeout(snackHideTimer);
    if (snackFrame) cancelAnimationFrame(snackFrame);
    el.textContent = msg;
    el.hidden = false;
    // 建立显示前的样式，再进入，确保首次也有过渡。
    if (!el.classList.contains("show")) el.getBoundingClientRect();
    if (prefersReducedMotion()) el.classList.add("show");
    else snackFrame = requestAnimationFrame(() => { el.classList.add("show"); snackFrame = null; });
    snackTimer = setTimeout(() => {
      el.classList.remove("show");
      snackHideTimer = setTimeout(() => (el.hidden = true), prefersReducedMotion() ? 0 : 200);
    }, 2200);
  }

  /* ---------- 主题 ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    const ic = $("#themeToggle .icon");
    if (ic) { ic.dataset.icon = t === "dark" ? "sun" : "moon"; delete ic.dataset.painted; }
    LS.set("java_theme", t);
    Icons.paint($("#themeToggle"));
  }
  let themeTimer;
  let themeTransition;
  let themeRequest = 0;
  function initTheme() {
    const saved = LS.get("java_theme", null);
    const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    let requestedTheme = saved || (sysDark ? "dark" : "light");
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

  /* ---------- 导航 ---------- */
  function setActiveNav(view) {
    $$(".nav-item[data-view]").forEach((b) => {
      const active = b.dataset.view === view;
      b.classList.toggle("nav-item--active", active);
      if (active) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
  }
  let disposeCheatView = null;
  function showView(view, options = {}) {
    if (disposeCheatView) { disposeCheatView(); disposeCheatView = null; }
    state.view = view;
    ["home", "learn", "codelib", "cheatsheet", "translator", "generator", "genius", "versions", "about"].forEach((v) => {
      $("#view-" + v).hidden = v !== view;
    });
    setActiveNav(view);
    if (!options.keepScroll) window.scrollTo({ top: 0, behavior: "auto" });
    if (view === "home") renderHome();
    if (view === "learn") renderLearn();
    if (view === "codelib") renderCodelib();
    if (view === "cheatsheet") renderCheat();
    if (view === "translator") renderTranslator();
    if (view === "generator") renderGenerator();
    if (view === "genius") renderGenius();
    if (view === "versions") renderVersions();
    if (view === "about") renderAbout();
    animateView($("#view-" + view));
  }

  /* ---------- 首页 ---------- */
  function renderHome() {
    const done = ALL_LESSONS.filter((lesson) => learned.has(lesson.id)).length;
    const pct = TOTAL ? Math.round(done / TOTAL * 100) : 0;
    const stagesHtml = STAGES.map((s, i) => {
      const sd = s.lessons.filter((l) => learned.has(l.id)).length;
      return '<button class="stage-card" data-stage="' + esc(s.id) + '">' +
        '<span class="stage-number">' + String(i).padStart(2, "0") + '</span>' +
        '<span class="stage-card__body"><strong>' + esc(s.title) + '</strong><small>' + sd + ' / ' + s.lessons.length + ' 课已完成</small></span>' +
        '<span class="icon" data-icon="chevronRight"></span></button>';
    }).join("");
    const tools = [
      ["cheatsheet", "layers", "速查表", "语法忘了？点开就能查"],
      ["codelib", "code", "代码库", "照着例子，动手练习"],
      ["translator", "translate", "报错翻译", "把报错换成容易懂的话"],
      ["genius", "brain", "自然语言生成", "根据描述生成代码"]
    ].map((tool) => '<button class="tool-card" data-view="' + tool[0] + '"><span class="tool-card__icon icon" data-icon="' + tool[1] + '"></span><span><strong>' + tool[2] + '</strong><small>' + tool[3] + '</small></span><span class="tool-card__arrow icon" data-icon="chevronRight"></span></button>').join("");

    $("#view-home").innerHTML =
      '<div class="home-intro"><span class="eyebrow"><span class="status-dot"></span> 你的 Java 学习工作台</span><span class="home-intro__meta">JAVA 27 <span> / </span> IDEA 2026.3.1</span></div>' +
      '<section class="hero">' +
        '<div class="hero__content"><span class="hero__eyebrow">从零开始 · 一步一步来</span><h1>学 Java，<br><em>从看懂第一行开始。</em></h1>' +
        '<p>不用着急，也不需要基础。跟着课程学、照着例子练，遇到不懂的地方随时查。</p>' +
        '<div class="hero__cta"><button class="filled-button" data-view="learn"><span class="icon" data-icon="book"></span>开始学习 <span class="icon" data-icon="chevronRight"></span></button>' +
        '<button class="hero-link" data-view="cheatsheet">先看看速查表 <span aria-hidden="true">↗</span></button></div>' +
        '<div class="hero__foot"><span>零基础友好</span><span>逐行讲解</span><span>随学随查</span></div></div>' +
        '<div class="hero__visual" aria-hidden="true"><div class="hero-code"><div class="hero-code__top"><span class="code-dots"><i></i><i></i><i></i></span><span>第一行 Java</span><span>MAIN.JAVA</span></div><div class="hero-code__body"><span class="line-num">01</span><span><b>void</b> main() {</span><span class="line-num">02</span><span>&nbsp;&nbsp;IO.println(<i>"你好，世界！"</i>);</span><span class="line-num">03</span><span>}</span></div><div class="hero-code__result"><span>运行结果</span><strong>你好，世界！</strong></div></div><div class="hero-note"><span class="icon" data-icon="sparkles"></span><span><strong>从这里出发</strong><small>每一小步都算数</small></span></div></div>' +
      '</section>' +
      '<div class="home-section-heading"><div><span class="eyebrow">YOUR PROGRESS</span><h2>你的学习进度</h2></div><span class="section-hint">进度保存在当前浏览器</span></div>' +
      '<section class="home-progress"><div class="progress-summary"><div class="progress-summary__top"><div><span class="progress-label">课程完成情况</span><div class="progress-count">' + done + '<span> / ' + TOTAL + ' 课</span></div></div><span class="progress-percent">' + pct + '%</span></div><div class="progress-track" role="progressbar" aria-label="课程完成进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div><p>每学完一课，记得点击“我学会啦”。</p></div><div class="checkin-panel">' + renderCheckinCard() + '</div></section>' +
      '<div class="home-section-heading"><div><span class="eyebrow">QUICK ACCESS</span><h2>常用工具</h2></div><button class="text-action" data-run-pg="1">打开代码运行器 <span aria-hidden="true">↗</span></button></div>' +
      '<section class="tools-grid" aria-label="常用工具">' + tools + '</section>' +
      '<div class="home-section-heading"><div><span class="eyebrow">LEARNING PATH</span><h2>学习路线</h2></div><button class="text-action" data-view="learn">查看全部课程 <span aria-hidden="true">→</span></button></div>' +
      '<p class="home-section-description">从阶段零开始，按照自己的节奏，慢慢往前走。</p><section class="stages-grid" aria-label="学习路线">' + stagesHtml + '</section>';
    Icons.paint($("#view-home"));
  }

  function heroArt() {
    return '<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="100" cy="100" r="80" fill="currentColor" opacity="0.15"/>' +
      '<rect x="55" y="55" width="90" height="90" rx="14" fill="currentColor" opacity="0.9"/>' +
      '<path d="M100 70c-12 0-20 6-20 16 0 4 1 7 2 10l-7 22c-2 6 2 12 8 12h34c6 0 10-6 8-12l-7-22c1-3 2-6 2-10 0-10-8-16-20-16z" fill="#fff"/>' +
      '<circle cx="90" cy="92" r="3.5" fill="currentColor"/><circle cx="110" cy="92" r="3.5" fill="currentColor"/>' +
      '<path d="M92 104c3 3 13 3 16 0" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }

  function renderCheckinCard() {
    const data = LS.get("java_checkin", { streak: 0, last: null });
    const today = new Date().toISOString().slice(0, 10);
    const checked = data.last === today;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push('<div class="day-pip ' + (key === data.last ? "on" : "") + '">' + d.getDate() + "</div>");
    }
    return '<div class="streak-card"><div class="streak-num">' + (checked ? data.streak : data.streak) + '</div>' +
      '<div style="flex:1"><strong>连续学习天数</strong><div class="days-row" style="margin-top:6px">' + days.join("") + "</div></div>" +
      (checked
        ? '<button class="tonal-button" disabled><span class="icon" data-icon="check"></span>今日已打卡</button>'
        : '<button class="filled-button" data-checkin="1"><span class="icon" data-icon="fire"></span>打卡</button>') +
      "</div>";
  }
  function doCheckin() {
    const data = LS.get("java_checkin", { streak: 0, last: null });
    const today = new Date().toISOString().slice(0, 10);
    const y = new Date(); y.setDate(y.getDate() - 1); const yKey = y.toISOString().slice(0, 10);
    if (data.last === today) return;
    data.streak = data.last === yKey ? data.streak + 1 : 1;
    data.last = today;
    LS.set("java_checkin", data);
    snack("打卡成功！连续 " + data.streak + " 天，加油！");
    renderHome();
  }

  /* ---------- 学习页 ---------- */
  function renderLearn() {
    const stagesHtml = STAGES.map((s) => {
      const rows = s.lessons.map((l) => {
        const done = learned.has(l.id);
        return '<div role="button" tabindex="0" class="lesson-row ' + (done ? "done" : "") + '" data-lesson="' + s.id + "::" + l.id + '">' +
          '<span class="lesson-row__check"><span class="icon" data-icon="check"></span></span>' +
          '<span class="lesson-row__body"><div class="lesson-row__title">' + esc(l.title) + "</div>" +
          '<div class="lesson-row__meta"><span class="tag">' + esc(l.level) + "</span><span><span class=\"icon\" data-icon=\"clock\" style=\"width:13px;height:13px;vertical-align:-2px\"></span> " + esc(l.duration) + "</span></div></span>" +
          '<span class="icon lesson-row__go" data-icon="chevronRight"></span></div>';
      }).join("");
      return '<div class="stage-block" id="stage-' + esc(s.id) + '" style="margin-bottom:24px">' +
        '<div class="stage-head"><span class="stage-icon" data-icon="' + s.icon + '"></span><h2 style="margin:0;font-size:1.25rem">' + esc(s.title) + "</h2></div>" +
        '<div class="lesson-list">' + rows + "</div></div>";
    }).join("");

    $("#view-learn").innerHTML =
      '<div class="section-title"><span class="icon" data-icon="book"></span><h2>课程总览（详细版）</h2></div>' +
      '<p class="muted">面向零基础学习者，围绕 IntelliJ IDEA 2026.3.1 和 Java 27 编写。按顺序一集一集看：每课都有“每个词什么意思、逐行拆解、在IDEA里怎么做、照抄模板、运行结果、避坑清单”，看完立刻在IDEA里抄一遍跑一遍。看懂就点“我学会啦”打勾，进度自动保存。</p>' +
      '<div class="callout callout--tip" style="margin-bottom:16px"><span class="icon" data-icon="bulb"></span><div><strong>学习顺序：</strong>先看<strong>阶段零</strong>（IDEA装JDK27、跑通第一行代码），再按阶段一到九顺序看。学完阶段九，你就是Java 27主流玩家了。</div></div>' +
      stagesHtml;
    Icons.paint($("#view-learn"));
  }

  function openLesson(stageId, lessonId) {
    const stage = STAGES.find((s) => s.id === stageId);
    const lesson = stage && stage.lessons.find((l) => l.id === lessonId);
    if (!lesson) return;
    state.stageId = stageId; state.lessonId = lessonId;
    const done = learned.has(lessonId);

    // 上一课 / 下一课（跨阶段）
    const flat = [];
    STAGES.forEach((s) => s.lessons.forEach((l) => flat.push({ stageId: s.id, id: l.id, title: l.title })));
    const idx = flat.findIndex((x) => x.id === lessonId);
    const prev = idx > 0 ? flat[idx - 1] : null;
    const next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;
    const navHtml = '<div class="lesson-nav">' +
      (prev ? '<button class="outlined-button" data-lesson="' + prev.stageId + "::" + prev.id + '"><span class="icon" data-icon="arrowLeft"></span>上一课：' + esc(prev.title) + "</button>" : '<span></span>') +
      (next ? '<button class="filled-button" data-lesson="' + next.stageId + "::" + next.id + '">下一课：' + esc(next.title) + '<span class="icon" data-icon="chevronRight"></span></button>' : '<span></span>') +
      "</div>";

    const sections = lesson.sections.map(renderSection).join("");
    const quizHtml = (lesson.quiz && lesson.quiz.length)
      ? '<div class="section-title"><span class="icon" data-icon="help"></span><h2>小测验</h2></div>' +
        lesson.quiz.map((q, qi) => renderQuiz(q, qi)).join("")
      : "";

    $("#view-learn").innerHTML =
      '<div class="lesson-header">' +
        '<div class="breadcrumb"><button class="chip-button" data-view="learn" style="padding:2px 10px"><span class="icon" data-icon="arrowLeft"></span>返回课程</button></div>' +
        '<h1>' + esc(lesson.title) + "</h1>" +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><span class="tag">' + esc(lesson.level) + "</span>" +
        '<span class="tag"><span class="icon" data-icon="clock" style="width:14px;height:14px;vertical-align:-3px"></span> ' + esc(lesson.duration) + "</span>" +
        '<span class="tag">' + esc(stage.title) + "</span></div>" +
        '<p class="muted" style="margin-top:10px">' + esc(lesson.summary) + "</p>" +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">' +
          '<button class="filled-button" data-learn="' + lessonId + '">' +
            (done ? '<span class="icon" data-icon="check"></span> 已学会（点取消）' : '<span class="icon" data-icon="school"></span> 我学会啦') +
          "</button>" +
          '<button class="tonal-button" data-run-pg="1"><span class="icon" data-icon="play"></span>在网站运行器跑传统版</button>' +
        "</div>" +
        '<div class="callout callout--tip" style="margin-top:14px"><span class="icon" data-icon="bulb"></span><div><strong>在你的 IDEA 2026.3.1 里：</strong>JDK选27、语言级别选27。图快用紧凑版 <code>void main(){ IO.println(...); }</code>，网站运行器用传统版 <code>public class Main</code>。每课末尾有“在IDEA里怎么做”，照着点就行。</div></div>' +
      "</div>" +
      '<div class="lesson-body">' + sections + "</div>" + quizHtml + navHtml;
    Icons.paint($("#view-learn"));
    window.scrollTo({ top: 0, behavior: "auto" });
    animateView($("#view-learn"));
  }

  function renderSection(sec) {
    switch (sec.t) {
      case "text": return '<div style="margin:8px 0">' + sec.c + "</div>";
      case "callout": {
        const cls = sec.k === "warn" ? "callout--warn" : sec.k === "tip" ? "callout--tip" : "";
        const ic = sec.k === "warn" ? "warning" : sec.k === "tip" ? "bulb" : "info";
        return '<div class="callout ' + cls + '"><span class="icon" data-icon="' + ic + '"></span><div>' + sec.c + "</div></div>";
      }
      case "code": return codeBlock(sec.code, sec.lang, sec.cap);
      case "steps": return '<ol class="steps">' + sec.items.map((it) => "<li>" + it + "</li>").join("") + "</ol>";
      case "list": return "<ul>" + sec.items.map((it) => "<li>" + it + "</li>").join("") + "</ul>";
      case "note": return '<div class="callout callout--tip"><span class="icon" data-icon="info"></span><div>' + sec.c + "</div></div>";
      case "table":
        return '<div class="table-wrap"><table><thead><tr>' + sec.head.map((h) => "<th>" + esc(h) + "</th>").join("") +
          "</tr></thead><tbody>" + sec.rows.map((r) => "<tr>" + r.map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
      default: return "";
    }
  }

  function renderQuiz(q, qi) {
    const opts = q.opts.map((o, oi) =>
      '<button class="quiz__opt" data-quiz="' + qi + '" data-opt="' + oi + '">' + esc(o) + "</button>").join("");
    return '<div class="quiz" data-qindex="' + qi + '">' +
      '<div class="quiz__q">' + (qi + 1) + ". " + esc(q.q) + "</div>" +
      '<div class="quiz__options">' + opts + "</div>" +
      '<div class="quiz__explain" hidden></div></div>';
  }

  function answerQuiz(qi, oi, card) {
    const lesson = ALL_LESSONS.find((l) => l.stageId === state.stageId && l.id === state.lessonId);
    const q = lesson && lesson.quiz[qi];
    if (!q) return;
    const opts = $$(".quiz__opt", card);
    opts.forEach((b, i) => {
      b.disabled = true;
      if (i === q.ans) b.classList.add("correct");
      if (i === oi && i !== q.ans) b.classList.add("wrong");
    });
    const ex = $(".quiz__explain", card);
    ex.hidden = false;
    ex.innerHTML = (oi === q.ans ? '<strong style="color:var(--md-sys-color-primary)">答对了！</strong> ' : '<strong style="color:var(--md-sys-color-error)">再想想～</strong> ') + esc(q.ex);
  }

  function toggleLearned(id) {
    if (learned.has(id)) learned.delete(id); else learned.add(id);
    LS.set("java_learned", Array.from(learned));
    // 重新渲染当前课程页
    const lesson = ALL_LESSONS.find((l) => l.id === id);
    if (lesson) openLesson(lesson.stageId, id);
    snack(learned.has(id) ? "已标记为学会，进度已保存" : "已取消标记");
  }

  /* ---------- 代码库 ---------- */
  function renderCodelib() {
    const cats = CODE_LIB.map((c, ci) => {
      const items = c.items.map((it, ii) =>
        `<div class="card card--outlined" style="padding:14px">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
            <strong>${esc(it.name)}</strong>
            <button class="icon-button" data-copy-lib="${ci}::${ii}" aria-label="复制"><span class="icon" data-icon="copy"></span></button>
          </div>
          <p class="muted" style="font-size:.85rem;margin:4px 0 10px">${esc(it.desc)}</p>
          ${codeBlock(it.code, "java")}
        </div>`).join("");
      return '<div style="margin-bottom:26px"><div class="section-title"><span class="icon" data-icon="' + c.icon + '"></span><h2>' + esc(c.cat) + "</h2></div>" +
        '<div class="grid grid-2">' + items + "</div></div>";
    }).join("");

    $("#view-codelib").innerHTML =
      '<div class="section-title"><span class="icon" data-icon="code"></span><h2>代码库（复制即用）</h2></div>' +
      '<p class="muted">每个例子都能直接复制，也能粘到「代码模板生成」页右上角“去运行器”里跑起来（需要联网加载浏览器 Java 环境）。</p>' +
      cats;
    Icons.paint($("#view-codelib"));
  }

  /* ---------- 速查表（点开每个都有详细说明） ---------- */
  function cheatDetailFor(code, short) {
    if (typeof CHEAT_DETAIL !== "undefined" && CHEAT_DETAIL[code]) return CHEAT_DETAIL[code];
    return {
      what: short,
      how: "公式：" + code,
      parts: [[code, short]],
      example: code,
      idea: "粘贴到 main 里，点绿色三角运行，看底部 Run 窗输出。",
      result: "（运行后看输出）",
      pitfalls: ["少分号会报错", "中文标点要换英文"]
    };
  }
  function cheatDetailText(d) {
    return [d.what, d.how, d.idea, d.result, (d.parts || []).map((x) => x.join(" ")).join(" "), (d.pitfalls || []).join(" ")].join(" ").toLowerCase();
  }
  // 仅为展开的条目构建详情，避免进入速查表时一次创建数千个节点。
  function renderCheatDetail(d) {
    const partsHtml = (d.parts || []).map((x) =>
      "<tr><td><code>" + esc(x[0]) + "</code></td><td>" + esc(x[1]) + "</td></tr>").join("");
    const pitfallsHtml = (d.pitfalls || []).map((x) => "<li>" + esc(x) + "</li>").join("");
    return '<div class="cheat-sec"><h4>这是什么</h4><p>' + esc(d.what) + "</p></div>" +
      '<div class="cheat-sec"><h4>怎么用（拼句子公式）</h4><p>' + esc(d.how) + "</p></div>" +
      '<div class="cheat-sec"><h4>符号拆分（每个符号什么意思）</h4><div class="table-wrap"><table><tbody>' + partsHtml + "</tbody></table></div></div>" +
      '<div class="cheat-sec"><h4>完整能跑的例子（复制到 IDEA 就能用）</h4>' + codeBlock(d.example, d.lang || "java", "完整例子") + "</div>" +
      '<div class="cheat-sec"><h4>在 IDEA 2026.3.1 里怎么做</h4><p>' + esc(d.idea) + "</p></div>" +
      '<div class="cheat-sec"><h4>运行结果长什么样</h4>' + codeBlock(d.result, "bash", "运行结果") + "</div>" +
      '<div class="cheat-sec"><h4>初学者避坑</h4><ul>' + pitfallsHtml + "</ul></div>";
  }
  function renderCheat() {
    const groups = CHEAT.map((g, gi) => {
      const items = g.rows.map((r, ri) => {
        const d = cheatDetailFor(r[0], r[1]);
        const searchText = (g.group + " " + r[0] + " " + r[1] + " " + d.example + " " + cheatDetailText(d)).toLowerCase();
        return '<div class="cheat-item" data-group="' + gi + '" data-row="' + ri + '" data-search="' + esc(searchText) + '">' +
          '<button class="cheat-head" aria-expanded="false" aria-controls="cheat-detail-' + gi + '-' + ri + '">' +
            '<code>' + esc(r[0]) + '</code><span class="cheat-short">' + esc(r[1]) + '</span>' +
            '<span class="icon cheat-arrow" data-icon="chevronDown"></span></button>' +
          '<div class="cheat-detail" id="cheat-detail-' + gi + '-' + ri + '" hidden></div></div>';
      }).join("");
      return '<div class="cheat-group"><div class="section-title"><span class="icon" data-icon="' + g.icon + '"></span><h2>' + esc(g.group) + '</h2><span class="tag">' + g.rows.length + " 条 · 点开看详解</span></div>" +
        '<div class="cheat-list">' + items + "</div></div>";
    }).join("");

    $("#view-cheatsheet").innerHTML =
      '<div class="section-title cheat-page-title"><span class="icon" data-icon="layers"></span><h2>Java 速查表</h2></div>' +
      '<p class="muted">按关键词查找语法或工具，展开条目查看用法、示例、IDEA 操作与注意事项。</p>' +
      '<div class="filter-bar cheat-toolbar">' +
        '<input type="search" id="cheatSearch" aria-label="搜索速查表" placeholder="搜索语法、关键词或符号，例如 for、分号">' +
        '<button class="chip-button" id="cheatExpandAll"><span class="icon" data-icon="chevronDown"></span>全部展开</button>' +
        '<button class="chip-button" id="cheatCollapseAll"><span class="icon" data-icon="chevronRight"></span>全部收起</button>' +
      "</div>" +
      '<p id="cheatSearchStatus" class="cheat-search-status muted" role="status" hidden></p>' +
      '<div id="cheatBody">' + groups + "</div>";
    Icons.paint($("#view-cheatsheet"));

    // 单条展开才播放过渡；批量创建分帧完成，避免阻塞输入。
    const detailAnimations = new WeakMap();
    let batchFrame = null;
    let pendingItems = new Set();
    function cancelBatch() {
      if (batchFrame !== null) cancelAnimationFrame(batchFrame);
      batchFrame = null;
      pendingItems.clear();
    }
    function openInBatches(items) {
      cancelBatch();
      pendingItems = new Set(items);
      function nextBatch() {
        batchFrame = null;
        for (let i = 0; i < 6 && pendingItems.size; i++) {
          const item = pendingItems.values().next().value;
          pendingItems.delete(item);
          setCheatOpen(item, true);
        }
        if (pendingItems.size) batchFrame = requestAnimationFrame(nextBatch);
      }
      nextBatch();
    }
    disposeCheatView = () => {
      cancelBatch();
      $("#view-cheatsheet").replaceChildren();
    };
    function setCheatOpen(item, open, animated = false) {
      const head = $(".cheat-head", item);
      const detail = $(".cheat-detail", item);
      if (!head || !detail) return;
      if (open && !detail.dataset.loaded) {
        const row = CHEAT[+item.dataset.group].rows[+item.dataset.row];
        detail.innerHTML = renderCheatDetail(cheatDetailFor(row[0], row[1]));
        detail.dataset.loaded = "1";
        Icons.paint(detail);
      }
      const shouldAnimate = animated && !prefersReducedMotion() && typeof detail.animate === "function";
      const previous = detailAnimations.get(detail);
      const wasHidden = detail.hidden;
      const fromHeight = shouldAnimate && !wasHidden ? detail.getBoundingClientRect().height : 0;
      const fromOpacity = previous ? getComputedStyle(detail).opacity : (wasHidden ? 0 : 1);
      if (previous) { previous.cancel(); detailAnimations.delete(detail); }
      head.setAttribute("aria-expanded", open ? "true" : "false");
      item.classList.toggle("open", open);
      if (!open && detail.contains(document.activeElement)) head.focus();
      detail.inert = !open;
      if (!shouldAnimate) {
        detail.hidden = !open;
        detail.style.overflow = "";
        return;
      }
      detail.hidden = false;
      detail.style.overflow = "hidden";
      const targetHeight = open ? detail.scrollHeight + 1 : 0;
      const animation = detail.animate([
        { height: fromHeight + "px", opacity: fromOpacity },
        { height: targetHeight + "px", opacity: open ? 1 : 0 }
      ], { duration: open ? 200 : 150, easing: open ? "cubic-bezier(.2, .8, .2, 1)" : "cubic-bezier(.4, 0, 1, 1)", fill: "both" });
      detailAnimations.set(detail, animation);
      animation.onfinish = () => {
        if (detailAnimations.get(detail) !== animation) return;
        detailAnimations.delete(detail);
        detail.hidden = !open;
        detail.style.overflow = "";
        animation.cancel();
      };
    }
    // 事件委托：一组条目只需一个监听器，重新渲染时随容器一起释放。
    $("#cheatBody").addEventListener("click", (event) => {
      const head = event.target.closest(".cheat-head");
      if (head) {
        const item = head.closest(".cheat-item");
        pendingItems.delete(item); // 不覆盖用户对单条条目的最新操作。
        setCheatOpen(item, head.getAttribute("aria-expanded") !== "true", true);
      }
    });
    $("#cheatExpandAll").addEventListener("click", () => openInBatches($$("#cheatBody .cheat-item")));
    $("#cheatCollapseAll").addEventListener("click", () => {
      cancelBatch();
      $$("#cheatBody .cheat-item").forEach((it) => setCheatOpen(it, false));
    });

    $("#cheatSearch").addEventListener("input", (e) => {
      const kw = e.target.value.trim().toLowerCase();
      let count = 0;
      const matches = [];
      cancelBatch();
      $$("#cheatBody .cheat-group").forEach((grp) => {
        let anyVisible = false;
        $$(".cheat-item", grp).forEach((item) => {
          const hit = !kw || item.dataset.search.includes(kw);
          item.style.display = hit ? "" : "none";
          if (hit) {
            anyVisible = true;
            count++;
            if (kw) matches.push(item);
          }
        });
        grp.style.display = anyVisible ? "" : "none";
      });
      if (kw) openInBatches(matches);
      const status = $("#cheatSearchStatus");
      status.hidden = !kw;
      status.textContent = count ? "找到 " + count + " 条相关内容" : "没有找到相关内容，换个关键词试试。";
    });
  }

  /* ---------- 报错翻译 ---------- */
  function renderTranslator() {
    const examples = ERRORS.slice(0, 6).map((e, i) =>
      '<button class="chip-button example-err" data-err="' + i + '"><span class="icon" data-icon="bug"></span>' + esc(e.name) + "</button>").join("");

    $("#view-translator").innerHTML =
      '<div class="section-title"><span class="icon" data-icon="translate"></span><h2>报错翻译器</h2></div>' +
      '<p class="muted">粘贴完整报错信息，查看常见原因与处理建议。</p>' +
      '<div class="translator-grid">' +
        '<div><div class="field"><label>把报错贴在这里（可整段粘贴）：</label>' +
          '<textarea id="errInput" placeholder="例如：Exception in thread main java.lang.NullPointerException: Cannot invoke ..."></textarea></div>' +
          '<button class="filled-button" id="errBtn"><span class="icon" data-icon="translate"></span>翻译这段报错</button>' +
          '<div style="margin-top:12px"><strong>常见报错，点一下自动填入：</strong><div class="filter-bar" style="margin-top:6px">' + examples + "</div></div>" +
        "</div>" +
        '<div class="translator-out" id="errOut"><h4><span class="icon" data-icon="bulb"></span>翻译结果</h4><p class="muted">翻译结果会显示在这里。先粘一段报错，或点左边的常见报错试试。</p></div>' +
      "</div>";
    Icons.paint($("#view-translator"));

    $("#errBtn").addEventListener("click", () => translateError($("#errInput").value));
    $$(".example-err").forEach((b) => b.addEventListener("click", () => {
      $("#errInput").value = "Exception in thread \"main\" " + ERRORS[+b.dataset.err].name + ": (示例报错文本，粘贴你自己的效果更好)";
      translateError($("#errInput").value);
    }));
  }

  function translateError(text) {
    const out = $("#errOut");
    if (!text || !text.trim()) { out.innerHTML = '<h4><span class="icon" data-icon="warning"></span>还没内容</h4><p class="muted">请先把报错粘贴到左边框里。</p>'; Icons.paint(out); return; }
    const low = text.toLowerCase();

    // 抽取异常类名
    const m = text.match(/([A-Za-z]+Exception|[A-Za-z]+Error)/g) || [];
    const found = ERRORS.filter((e) => e.keys.some((k) => low.includes(k)));

    let html = '<h4><span class="icon" data-icon="bulb"></span>翻译结果</h4>';
    if (m.length) html += '<p>检测到的异常类型：' + m.map((x) => '<span class="error-tag">' + esc(x) + "</span>").join("") + "</p>";

    if (found.length) {
      html += found.map((e) =>
        '<div class="card card--outlined" style="margin-bottom:12px;padding:14px">' +
        '<strong style="color:var(--md-sys-color-error)">' + esc(e.name) + "</strong>" +
        '<p style="margin:8px 0">' + esc(e.human) + "</p>" +
        '<div class="callout callout--tip" style="margin:0"><span class="icon" data-icon="check"></span><div><strong>怎么改：</strong>' + esc(e.fix) + "</div></div>" +
        "</div>").join("");
    } else {
      html += '<div class="card card--outlined" style="padding:14px"><p>没匹配到具体类型，先看看这几个通用排错思路：</p>' +
        '<ul style="margin:6px 0 0">' +
        "<li>看报错最上面那行，找出异常名字（xxxException / xxxError）。</li>" +
        "<li>看紧跟其后的“at 类名.方法(文件:行号)”，那就是出错位置。</li>" +
        "<li>是不是少了分号 <code>;</code> 或括号 <code>()</code> <code>{}</code> 没成对？</li>" +
        "<li>是不是把中文标点当成英文用了？</li>" +
        "<li>把那一行贴到「速查表」或本页搜索，往往能找到对应解释。</li>" +
        "</ul></div>";
    }
    out.innerHTML = html;
    Icons.paint(out);
  }

  /* ---------- 模板生成器 ---------- */
  const TEMPLATES = {
    hello: { label: "Hello World（打印一句话）", inputs: [], gen: () =>
      'public class Main {\n    public static void main(String[] args) {\n        System.out.println("你好，世界！");\n    }\n}' },
    compact: { label: "紧凑版Hello（IDEA+JDK27，3行）", inputs: [], gen: () =>
      'void main() {\n    IO.println("你好，世界！");\n}' },
    idea27: { label: "Java 27项目第一个文件（紧凑版）", inputs: [], gen: () =>
      'void main() {\n    IO.println("我的Java 27项目跑起来了！");\n}' },
    forloop: { label: "for 循环（重复 N 次）", inputs: [{ id: "n", label: "重复次数", def: "5" }], gen: (v) =>
      'public class Main {\n    public static void main(String[] args) {\n        int n = ' + (v.n || 5) + ';\n        for (int i = 1; i <= n; i++) {\n            System.out.println("第 " + i + " 次");\n        }\n    }\n}' },
    ifelse: { label: "if 判断（及格/不及格）", inputs: [{ id: "s", label: "分数", def: "75" }], gen: (v) =>
      'public class Main {\n    public static void main(String[] args) {\n        int score = ' + (v.s || 0) + ';\n        if (score >= 60) {\n            System.out.println("及格");\n        } else {\n            System.out.println("不及格");\n        }\n    }\n}' },
    array: { label: "数组（创建并求和）", inputs: [], gen: () =>
      'public class Main {\n    public static void main(String[] args) {\n        int[] a = {3, 7, 2, 9, 1};\n        int sum = 0;\n        for (int n : a) sum += n;\n        System.out.println("总和=" + sum);\n    }\n}' },
    arraylist: { label: "ArrayList（增删查）", inputs: [], gen: () =>
      'import java.util.ArrayList;\n\npublic class Main {\n    public static void main(String[] args) {\n        ArrayList<String> list = new ArrayList<>();\n        list.add("苹果");\n        list.add("香蕉");\n        list.remove("苹果");\n        System.out.println(list);\n        System.out.println("包含香蕉? " + list.contains("香蕉"));\n    }\n}' },
    method: { label: "方法（带返回值）", inputs: [{ id: "a", label: "数字 a", def: "5" }, { id: "b", label: "数字 b", def: "9" }], gen: (v) =>
      'public class Main {\n    public static void main(String[] args) {\n        System.out.println("最大=" + max(' + (v.a || 0) + ', ' + (v.b || 0) + '));\n    }\n    static int max(int a, int b) {\n        return a > b ? a : b;\n    }\n}' },
    clazz: { label: "类与对象", inputs: [{ id: "nm", label: "名字", def: "小明" }, { id: "sc", label: "分数", def: "95" }], gen: (v) =>
      'class Student {\n    private String name;\n    private int score;\n    Student(String n, int s) { name = n; score = s; }\n    void show() { System.out.println(name + " 考了 " + score + " 分"); }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Student st = new Student("' + (v.nm || "小明") + '", ' + (v.sc || 0) + ');\n        st.show();\n    }\n}' },
    record: { label: "record 记录类", inputs: [], gen: () =>
      'record Point(int x, int y) {}\n\npublic class Main {\n    public static void main(String[] args) {\n        Point p = new Point(3, 4);\n        System.out.println(p.x() + "," + p.y());\n    }\n}' },
    switchx: { label: "switch 表达式（新写法）", inputs: [{ id: "d", label: "星期数字 1-7", def: "2" }], gen: (v) =>
      'public class Main {\n    public static void main(String[] args) {\n        int day = ' + (v.d || 1) + ';\n        String name = switch (day) {\n            case 1 -> "周一";\n            case 2 -> "周二";\n            case 3 -> "周三";\n            default -> "其它";\n        };\n        System.out.println(name);\n    }\n}' },
    stream: { label: "Stream 统计偶数", inputs: [], gen: () =>
      'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> nums = List.of(1,2,3,4,5,6,7,8,9,10);\n        long even = nums.stream().filter(n -> n % 2 == 0).count();\n        System.out.println("偶数个数=" + even);\n    }\n}' },
    fileio: { label: "文件读写", inputs: [], gen: () =>
      'import java.nio.file.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Files.writeString(Path.of("note.txt"), "今天学会了文件读写！");\n        String content = Files.readString(Path.of("note.txt"));\n        System.out.println(content);\n    }\n}' },
    vthread: { label: "虚拟线程（Java 21+）", inputs: [], gen: () =>
      'public class Main {\n    public static void main(String[] args) throws Exception {\n        try (var executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {\n            for (int i = 0; i < 5; i++) {\n                int id = i;\n                executor.submit(() -> {\n                    System.out.println("任务 " + id + " 运行中");\n                    return null;\n                });\n            }\n        }\n    }\n}' }
  };

  function renderGenerator() {
    const opts = Object.keys(TEMPLATES).map((k) => '<option value="' + k + '">' + esc(TEMPLATES[k].label) + "</option>").join("");
    $("#view-generator").innerHTML =
      '<div class="section-title"><span class="icon" data-icon="template"></span><h2>代码模板生成器</h2></div>' +
      '<p class="muted">不会写？选一个模板，填几个数字，一键生成可运行的代码。传统版点“去运行器”在浏览器里跑；紧凑版（void main）请复制到IDEA+JDK27里跑。</p>' +
      '<div class="card" style="margin-bottom:18px">' +
        '<div class="field"><label>选择要生成的模板</label><select id="tplSelect">' + opts + "</select></div>" +
        '<div id="tplInputs" class="grid grid-3"></div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">' +
          '<button class="filled-button" id="genBtn"><span class="icon" data-icon="sparkles"></span>生成代码</button>' +
          '<button class="tonal-button" id="runGenBtn"><span class="icon" data-icon="play"></span>去运行器运行</button>' +
        "</div>" +
      "</div>" +
      '<div id="genOut"></div>';
    Icons.paint($("#view-generator"));
    buildTplInputs();
    $("#tplSelect").addEventListener("change", (e) => { state.genTpl = e.target.value; buildTplInputs(); });
    $("#genBtn").addEventListener("click", generateTpl);
    // “去运行器运行”由全局委托处理（见 bindGlobal），避免重复触发
  }

  function buildTplInputs() {
    const t = TEMPLATES[state.genTpl];
    $("#tplInputs").innerHTML = t.inputs.map((inp) =>
      '<div class="field"><label>' + esc(inp.label) + '</label><input type="text" data-inp="' + inp.id + '" value="' + esc(inp.def) + '"></div>').join("");
  }

  let lastGenCode = "";
  function generateTpl() {
    const t = TEMPLATES[state.genTpl];
    const vals = {};
    $$("#tplInputs [data-inp]").forEach((el) => (vals[el.dataset.inp] = el.value));
    lastGenCode = t.gen(vals);
    $("#genOut").innerHTML = codeBlock(lastGenCode, "java", "生成的代码（点右上角复制，或“去运行器运行”）");
    Icons.paint($("#genOut"));
  }

  /* ---------- 版本特性 ---------- */
  function renderVersions() {
    const rows = VERSIONS.rows.map((r) => {
      const cells = r.map((c, i) => {
        if (i === 0) return "<td><strong>" + esc(c) + "</strong></td>";
        const ok = /正式|推荐|增强|改进|有|具备/.test(c) && !/无|搁置/.test(c);
        const no = /无|搁置|有限/.test(c);
        return '<td class="' + (ok ? "badge-yes" : no ? "badge-no" : "") + '">' + esc(c) + "</td>";
      }).join("");
      return "<tr>" + cells + "</tr>";
    }).join("");
    $("#view-versions").innerHTML =
      '<div class="section-title"><span class="icon" data-icon="sparkles"></span><h2>Java 版本特性对比（Java 27 主流）</h2></div>' +
      '<p class="muted">本网站以 <strong>Java 27（2026年9月15日正式版）</strong> 为主流，专为 IntelliJ IDEA 2026.3.1 定制。Java 27 有9个新特性：4个正式版（G1默认GC、抗量子TLS、紧凑对象头、JFR脱敏）对初学者代码零影响，自动生效；4个预览版+1个孵化版初学者先别碰。初学者核心学的还是 var、record、文本块、switch表达式、虚拟线程、Stream、紧凑源文件这些主流写法。</p>' +
      '<div class="table-wrap"><table><thead><tr>' + VERSIONS.cols.map((c) => "<th>" + esc(c) + "</th>").join("") +
      "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
      '<div class="callout callout--tip" style="margin-top:16px"><span class="icon" data-icon="info"></span><div>' +
      "<strong>怎么选版本？</strong> 本网站主流是 <strong>Java 27</strong>：IDEA里 Project Structure → SDK选27、语言级别选27（不带Preview）。Java 21/25的写法在27里都能跑，27的新运行时优化自动生效。网站运行器（CheerpJ）用传统版代码，IDEA里可用紧凑版 <code>void main(){ IO.println(...); }</code>。</div></div>";
    Icons.paint($("#view-versions"));
  }

  /* ---------- 关于 ---------- */
  function renderAbout() {
    const done = learned.size;
    $("#view-about").innerHTML =
      '<div class="section-title"><span class="icon" data-icon="info"></span><h2>关于这个网站</h2></div>' +
      '<div class="card" style="margin-bottom:18px">' +
        '<h3 style="margin-top:0">Java 学习手册：从基础知识到实践应用</h3>' +
        "<p>你不需要任何基础，不需要会英语。这里把 Java 拆成 10 大阶段、" + TOTAL + " 节课，每节都是<strong>每个词都翻译、每行代码都拆解、在IDEA里怎么做、照抄模板、运行结果、避坑清单</strong> + 小测验。专为 <strong>IntelliJ IDEA 2026.3.1 + Java 27主流</strong> 定制。还有：</p>" +
        '<ul>' +
        "<li><strong>自然语言生成器</strong>：用自然语言描述需求，根据关键词生成 Java 示例并查看说明。</li>" +
        "<li><strong>拼句子模板库（代码库）</strong>：打印/判断/循环/数组/类……照抄改数字就能用。</li>" +
        "<li><strong>速查表</strong>：拼句子公式、IDEA快捷键、Java 27写法、英文速记，一查就有。</li>" +
        "<li><strong>报错翻译器</strong>：粘贴报错信息，查看原因和修复建议。</li>" +
        "<li><strong>模板生成器</strong>：选模板填数字，自动生成代码。</li>" +
        "<li><strong>浏览器运行器</strong>：直接在网页里跑 Java 传统版（需联网）；紧凑版请在IDEA+JDK27里跑。</li>" +
        "</ul>" +
        "<p>进度会自动存在你这个浏览器里（本地存储），换个设备不会同步，但同一台电脑关掉再打开还在。</p>" +
      "</div>" +
      '<div class="card card--outlined" style="margin-bottom:18px"><h3 style="margin-top:0">我的进度</h3>' +
        '<p>已完成 <strong>' + done + " / " + TOTAL + "</strong> 节课。" +
        (done < TOTAL ? " 继续加油，慢慢来，不着急。" : " 你已学完全部课程，可以去折腾自己的项目啦！") + "</p>" +
        '<button class="outlined-button" id="resetProgress"><span class="icon" data-icon="refresh"></span>重置我的学习进度</button>' +
      "</div>" +
      '<div class="card card--outlined"><h3 style="margin-top:0">小提示</h3>' +
        "<ul>" +
        "<li>亮色/暗色点右上角图标切换，会记住你的偏好。</li>" +
        "<li>右上角放大镜可以全局搜索课程、代码、术语。</li>" +
        "<li>代码里的 <code>Scanner</code>（键盘输入）在浏览器运行器里无法交互，请在IDEA里跑。</li>" +
        "<li>遇到看不懂的词，到「速查表」或「报错翻译」页查。</li>" +
        "<li>IDEA里先学5个工具：<code>psvm</code>、<code>sout</code>、<code>fori</code>、<code>Ctrl+Space</code>、<code>Alt+Enter</code>。</li>" +
        "<li>紧凑版（<code>void main</code>）只能在IDEA+JDK27跑，网站运行器用传统版。</li>" +
        "</ul></div>";
    Icons.paint($("#view-about"));
    $("#resetProgress").addEventListener("click", () => {
      learned = new Set(); LS.set("java_learned", []);
      snack("学习进度已重置");
      renderAbout();
    });
  }

  /* ---------- 自然语言代码生成器（核心工具） ---------- */
  function cnToNum(s) {
    const d = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
    const u = { 十: 10, 百: 100, 千: 1000, 万: 10000 };
    let total = 0, cur = 0, wan = 0;
    for (const ch of s) {
      if (d[ch] !== undefined) cur = d[ch];
      else if (u[ch]) {
        if (u[ch] === 10000) { wan = (total + cur) * 10000; total = 0; cur = 0; }
        else { total += (cur === 0 ? 1 : cur) * u[ch]; cur = 0; }
      }
    }
    return wan + total + cur;
  }
  function cnReplace(text) {
    return text.replace(/[零一二两三四五六七八九十百千万]+/g, (m) => String(cnToNum(m)));
  }
  function extractNums(t) {
    let start = 1, end = 10, count = 5, n = 10, score = 85, a = 5, b = 3, hasRange = false;
    if (/九九|乘法表/.test(t)) n = 9;
    let m = t.match(/(\d+)\s*(?:到|至|-|~)\s*(\d+)/);
    if (m) { start = +m[1]; end = +m[2]; hasRange = true; }
    else {
      const m2 = t.match(/(\d+)\s*以内/);
      if (m2) { start = 1; end = +m2[1]; hasRange = true; }
    }
    const mc = t.match(/(\d+)\s*(?:次|个|行|层|遍|项|条)/);
    if (mc) count = +mc[1];
    const mf = t.match(/前\s*(\d+)\s*个/);
    if (mf) n = +mf[1];
    const mg = t.match(/(\d+)\s*分/);
    if (mg) score = +mg[1];
    const all = (t.match(/\d+/g) || []).map(Number);
    if (all.length >= 2 && !hasRange) { start = all[0]; end = all[1]; hasRange = true; }
    if (all.length >= 1) n = all[0];
    if (all.length >= 2) { a = all[0]; b = all[1]; }
    return { start, end, count, n, score, a, b, hasRange };
  }
  function geniusParse(text) {
    const t = cnReplace(text.toLowerCase());
    const params = extractNums(t);
    let best = null, bestScore = 0;
    GENIUS.tasks.forEach((tk) => {
      let s = 0;
      tk.keys.forEach((k) => { if (t.includes(k.toLowerCase())) s++; });
      if (s > bestScore) { bestScore = s; best = tk; }
    });
    if (!best) best = GENIUS.tasks[GENIUS.tasks.length - 1];
    return { task: best, params };
  }
  function renderGenius() {
    const ex = GENIUS.examples.map((e) =>
      '<button class="chip-button genius-ex" data-prompt="' + esc(e) + '">' + esc(e) + "</button>").join("");
    $("#view-genius").innerHTML =
      '<div class="section-title"><span class="icon" data-icon="brain"></span><h2>自然语言代码生成器</h2></div>' +
      '<div class="card" style="margin-bottom:18px">' +
        '<p class="muted">用<strong>自然语言</strong>描述需求。生成器根据<strong>关键词</strong>和<strong>数字</strong>匹配模板，生成 Java 示例并提供说明。例如：“打印 1 到 100 里所有的偶数”。</p>' +
        '<div class="field"><label>你想让电脑做什么？（随便说，越口语越好）</label>' +
          '<textarea id="geniusInput" rows="3" placeholder="例如：打印 1 到 100 里所有的偶数"></textarea></div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">' +
          '<button class="filled-button" id="geniusBtn"><span class="icon" data-icon="sparkles"></span>一键生成代码</button>' +
          '<button class="tonal-button" id="geniusClear"><span class="icon" data-icon="refresh"></span>清空</button>' +
        '</div>' +
        '<div class="filter-bar" style="margin-top:16px"><strong style="font-size:.85rem">或者直接点例子：</strong></div>' +
        '<div class="filter-bar">' + ex + "</div>" +
      "</div>" +
      '<div id="geniusOut"></div>';
    Icons.paint($("#view-genius"));
    $("#geniusBtn").addEventListener("click", () => geniusGo($("#geniusInput").value));
    $("#geniusClear").addEventListener("click", () => { $("#geniusInput").value = ""; $("#geniusOut").innerHTML = ""; });
    $$(".genius-ex").forEach((b) => b.addEventListener("click", () => { $("#geniusInput").value = b.dataset.prompt; geniusGo(b.dataset.prompt); }));
  }
  function geniusGo(text) {
    const out = $("#geniusOut");
    if (!text || !text.trim()) { out.innerHTML = '<div class="callout callout--warn"><span class="icon" data-icon="warning"></span><div>先在上面写点什么，或者点下面的例子～</div></div>'; Icons.paint(out); return; }
    const { task, params } = geniusParse(text);
    const code = task.build(params);
    const explain = task.explain(params);
    const note = task.desc ? task.desc(params) : task.label;
    out.innerHTML =
      '<div class="callout callout--tip" style="margin-bottom:14px"><span class="icon" data-icon="bulb"></span>' +
        '<div><strong>我听懂了：</strong>' + esc(note) + "。" +
        (task.input ? '<br><span style="color:var(--md-sys-color-error)">注意：这个需要键盘输入，网页运行器会卡住，建议在你自己电脑上跑（复制代码即可）。</span>' : "") +
        "</div></div>" +
      codeBlock(code, "java", "生成的 Java（点右上角复制，或“去运行器运行”）") +
      '<div class="card card--outlined" style="margin-top:14px"><h4 style="margin-top:0"><span class="icon" data-icon="info" style="vertical-align:-3px"></span>代码说明</h4>' +
        '<p class="muted" style="margin:0">' + esc(explain) + "</p></div>" +
      '<div style="display:flex;gap:10px;margin-top:12px"><button class="filled-button" id="geniusRun"><span class="icon" data-icon="play"></span>去运行器运行</button>' +
        '<button class="tonal-button" id="geniusAgain"><span class="icon" data-icon="sparkles"></span>再生成一个</button></div>';
    Icons.paint(out);
    $("#geniusRun").addEventListener("click", () => runInPlayground(code));
    $("#geniusAgain").addEventListener("click", () => { $("#geniusInput").focus(); });
  }

  /* ---------- 浏览器内运行 Java（CheerpJ） ---------- */
  let cjReady = null;
  function ensureCJ() {
    if (cjReady) return cjReady;
    // 运行器第一次使用时才下载环境；失败后清理脚本，允许用户重试。
    cjReady = (async () => {
      if (typeof window.cheerpjInit !== "function") {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdn.jsdelivr.net/npm/cheerpj3@3.0.2/dist/cheerpj.js";
          script.async = true;
          const timer = setTimeout(() => finish(false), 15000);
          function finish(ok) {
            clearTimeout(timer);
            script.onload = script.onerror = null;
            if (!ok || typeof window.cheerpjInit !== "function") {
              script.remove();
              reject(new Error("NO_CJ"));
            } else resolve();
          }
          script.onload = () => finish(true);
          script.onerror = () => finish(false);
          document.head.appendChild(script);
        });
      }
      await window.cheerpjInit();
      return true;
    })().catch((error) => { cjReady = null; throw error; });
    return cjReady;
  }
  function extractMainClass(src) {
    let m = src.match(/public\s+class\s+([A-Za-z_$][A-Za-z0-9_$]*)/);
    if (m) return m[1];
    m = src.match(/class\s+([A-Za-z_$][A-Za-z0-9_$]*)/);
    return m ? m[1] : null;
  }
  async function runJava(source, outEl, statusEl) {
    statusEl.textContent = "正在准备……";
    let cls = extractMainClass(source);
    if (!cls) {
      outEl.innerHTML = '<span class="err">找不到可运行的类。请确保代码里有一个包含 `public static void main` 的类（建议类名 Main）。</span>';
      statusEl.textContent = "无法运行";
      return;
    }
    try {
      statusEl.textContent = "首次运行需联网加载 Java 运行环境，稍等几秒……";
      await ensureCJ();
    } catch (e) {
      outEl.innerHTML = '<span class="err">无法加载浏览器内的 Java 运行环境（CheerpJ）。\n请确认电脑已联网；或者把代码复制到本地 JDK 运行。\n（你依然可以随时复制本页任何代码。）</span>';
      statusEl.textContent = "运行环境不可用";
      return;
    }
    cheerpjAddStringFile("/app/" + cls + ".java", source);
    const origLog = console.log, origErr = console.error, origWarn = console.warn;
    const lines = [];
    const sink = function () { lines.push(Array.prototype.map.call(arguments, String).join(" ")); };
    console.log = sink; console.error = sink; console.warn = sink;
    outEl.textContent = "";
    statusEl.textContent = "运行中……";
    try {
      await cheerpjRunMain(cls, "/app/");
    } catch (e) {
      lines.push("运行出错：" + (e && e.message ? e.message : String(e)));
    } finally {
      console.log = origLog; console.error = origErr; console.warn = origWarn;
    }
    const txt = lines.join("\n");
    outEl.textContent = txt || "（程序没有输出。如果用了 Scanner 读键盘，浏览器里无法输入，请改用不需要输入的例子。）";
    statusEl.textContent = "运行完成";
  }

  /* ---------- 代码运行器（Playground） ---------- */
  function renderPlayground() {
    const defaultCode = 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("你好，我是浏览器里跑起来的 Java！");\n        int sum = 0;\n        for (int i = 1; i <= 5; i++) sum += i;\n        System.out.println("1 到 5 的和 = " + sum);\n    }\n}';
    const wrap = document.createElement("div");
    wrap.innerHTML =
      '<div class="section-title"><span class="icon" data-icon="terminal"></span><h2>代码运行器（在浏览器里跑 Java）</h2></div>' +
      '<p class="muted">在这里写 Java，点“运行”，结果直接显示在下面。首次运行需要联网加载运行环境。类名请用 <code>Main</code>，入口方法用标准写法。</p>' +
      '<p class="callout callout--warn" style="margin-top:10px"><span class="icon" data-icon="warning"></span><div>注意：用到 <code>Scanner</code> 读键盘的程序在浏览器里<strong>无法输入会卡住</strong>，请改用不需要键盘输入的例子（如循环、数组、打印类）。</div></p>' +
      '<div class="playground">' +
        '<div class="playground__editor"><textarea id="pgCode" spellcheck="false">' + esc(defaultCode) + "</textarea></div>" +
        '<div class="playground__run">' +
          '<button class="filled-button" id="pgRun"><span class="icon" data-icon="play"></span>运行</button>' +
          '<button class="tonal-button" id="pgClear"><span class="icon" data-icon="refresh"></span>清空</button>' +
          '<button class="outlined-button" id="pgSample"><span class="icon" data-icon="sparkles"></span>换成示例</button>' +
          '<span class="run-status" id="pgStatus">就绪</span>' +
        "</div>" +
        '<div class="playground__out" id="pgOut">// 运行结果会显示在这里</div>' +
      "</div>";
    return wrap;
  }
  // 运行器作为浮层（可随时打开），也嵌入部分页面
  let pgMounted = false;
  function openPlayground() {
    let host = $("#playgroundHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "playgroundHost";
      host.className = "card";
      host.style.cssText = "position:fixed;right:16px;bottom:84px;width:min(560px,92vw);max-height:80vh;overflow:auto;z-index:55;box-shadow:var(--md-sys-elevation-3)";
      document.body.appendChild(host);
    }
    if (pgMounted) { host.hidden = false; return; }
    pgMounted = true;
    host.innerHTML = "";
    const inner = renderPlayground();
    // 加关闭按钮
    const head = document.createElement("div");
    head.style.cssText = "display:flex;justify-content:space-between;align-items:center";
    head.innerHTML = '<strong style="display:flex;gap:8px;align-items:center"><span class="icon" data-icon="terminal"></span>代码运行器</strong>' +
      '<button class="icon-button" id="pgClose"><span class="icon" data-icon="close"></span></button>';
    host.appendChild(head);
    host.appendChild(inner);
    Icons.paint(host);
    $("#pgClose").addEventListener("click", () => (host.hidden = true));
    $("#pgRun").addEventListener("click", () => runJava($("#pgCode").value, $("#pgOut"), $("#pgStatus")));
    $("#pgClear").addEventListener("click", () => ($("#pgCode").value = ""));
    $("#pgSample").addEventListener("click", () => {
      $("#pgCode").value = 'public class Main {\n    public static void main(String[] args) {\n        for (int i = 1; i <= 9; i++) {\n            for (int j = 1; j <= i; j++) {\n                System.out.print(j + "x" + i + "=" + (i*j) + "  ");\n            }\n            System.out.println();\n        }\n    }\n}';
    });
  }

  function runInPlayground(code) {
    openPlayground();
    const host = $("#playgroundHost");
    host.hidden = false;
    if (code) $("#pgCode").value = code;
    runJava($("#pgCode").value, $("#pgOut"), $("#pgStatus"));
  }

  function openNav() {
    $("#navRail").classList.add("nav-rail--open");
    $("#scrim").classList.add("show");
    $("#menuButton").setAttribute("aria-expanded", "true");
    $("#mobileMore").setAttribute("aria-expanded", "true");
  }
  function closeNav() {
    $("#navRail").classList.remove("nav-rail--open");
    $("#scrim").classList.remove("show");
    $("#menuButton").setAttribute("aria-expanded", "false");
    $("#mobileMore").setAttribute("aria-expanded", "false");
  }

  /* ---------- 搜索 ---------- */
  let searchCloseTimer, searchFrame;
  function openSearch() {
    clearTimeout(searchCloseTimer);
    if (searchFrame) cancelAnimationFrame(searchFrame);
    const drawer = $("#searchDrawer");
    drawer.hidden = false;
    drawer.getBoundingClientRect(); // 固定关闭位置，下一帧才能平滑进入。
    searchFrame = requestAnimationFrame(() => { drawer.classList.add("open"); searchFrame = null; });
    $("#scrim").classList.add("show");
    $("#searchInput").value = "";
    $("#searchResults").innerHTML = '<p class="muted" style="padding:8px">输入关键词，例如：循环、数组、NullPointerException、record……</p>';
    setTimeout(() => { if (!drawer.hidden && drawer.classList.contains("open")) $("#searchInput").focus(); }, 50);
  }
  function closeSearch() {
    const drawer = $("#searchDrawer");
    if (searchFrame) { cancelAnimationFrame(searchFrame); searchFrame = null; }
    drawer.classList.remove("open");
    $("#scrim").classList.remove("show");
    clearTimeout(searchCloseTimer);
    searchCloseTimer = setTimeout(() => (drawer.hidden = true), prefersReducedMotion() ? 0 : 220);
  }
  function doSearch(kw) {
    kw = kw.trim().toLowerCase();
    const box = $("#searchResults");
    if (!kw) { box.innerHTML = ""; return; }
    const res = [];
    ALL_LESSONS.forEach((l) => {
      const secText = (l.sections || []).map((s) => {
        let t = s.c || "";
        if (s.code) t += " " + s.code;
        if (s.items) t += " " + s.items.join(" ");
        if (s.rows) t += " " + s.rows.map((r) => r.join(" ")).join(" ");
        if (s.head) t += " " + s.head.join(" ");
        return t;
      }).join(" ");
      const hay = (l.title + " " + l.summary + " " + l.level + " " + secText).toLowerCase();
      if (hay.includes(kw)) res.push({ src: "课程", title: l.title, sub: l.stageTitle + " · " + l.level, go: "lesson:" + l.stageId + "::" + l.id });
    });
    CODE_LIB.forEach((c) => c.items.forEach((it) => {
      if ((it.name + " " + it.desc + " " + it.code).toLowerCase().includes(kw))
        res.push({ src: "代码库 · " + c.cat, title: it.name, sub: it.desc, go: "codelib" });
    }));
    GLOSSARY.forEach((g) => {
      if ((g.zh + " " + g.en + " " + g.c).toLowerCase().includes(kw))
        res.push({ src: "术语", title: g.zh + " / " + g.en, sub: g.c, go: "cheatsheet" });
    });
    if (!res.length) { box.innerHTML = '<p class="muted" style="padding:8px">没找到相关内容，换个词试试。</p>'; return; }
    box.innerHTML = res.slice(0, 40).map((r) =>
      '<div role="button" tabindex="0" class="search-result" data-go="' + esc(r.go) + '"><span class="src">' + esc(r.src) + "</span><h4>" + esc(r.title) + "</h4><p>" + esc(r.sub) + "</p></div>").join("");
  }

  // 可感知的触点反馈，完全不阻塞原本的点击/键盘行为。
  const pressableSelector = ".filled-button, .tonal-button, .outlined-button, .chip-button, .icon-button, .copy-btn, .nav-item, .tool-card, .stage-card, .cheat-head, .lesson-row, .quiz__opt, .search-result";
  function showPressFeedback(target, clientX, clientY) {
    if (prefersReducedMotion() || !target || target.disabled) return;
    const bounds = target.getBoundingClientRect();
    const size = Math.max(bounds.width, bounds.height) * 1.6;
    const wave = document.createElement("span");
    wave.className = "press-wave";
    wave.setAttribute("aria-hidden", "true");
    wave.style.width = wave.style.height = size + "px";
    wave.style.left = (clientX == null ? bounds.width / 2 : clientX - bounds.left) + "px";
    wave.style.top = (clientY == null ? bounds.height / 2 : clientY - bounds.top) + "px";
    target.classList.add("motion-pressable");
    target.appendChild(wave);
    wave.addEventListener("animationend", () => wave.remove(), { once: true });
    setTimeout(() => wave.remove(), 550);
  }

  /* ---------- 全局事件委托 ---------- */
  function bindGlobal() {
    document.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.target.closest) return;
      showPressFeedback(e.target.closest(pressableSelector), e.clientX, e.clientY);
    });
    document.addEventListener("keydown", (e) => {
      if (!e.repeat && (e.key === "Enter" || e.key === " ") && e.target.matches(pressableSelector)) {
        showPressFeedback(e.target, null, null);
      }
    });
    document.addEventListener("click", (e) => {
      const t = e.target;
      const copyLib = t.closest("[data-copy-lib]");
      if (copyLib) {
        const [ci, ii] = copyLib.dataset.copyLib.split("::").map(Number);
        copyText(CODE_LIB[ci].items[ii].code); return;
      }
      const copyBtn = t.closest("[data-copy-code]");
      if (copyBtn) {
        const code = $("pre code", copyBtn.closest(".code-block"));
        if (code) copyText(code.textContent);
        return;
      }
      const stageBtn = t.closest("[data-stage]");
      if (stageBtn) {
        showView("learn", { keepScroll: true });
        const stage = document.getElementById("stage-" + stageBtn.dataset.stage);
        if (stage) stage.scrollIntoView({ behavior: "auto", block: "start" });
        return;
      }
      const viewBtn = t.closest("[data-view]");
      if (viewBtn) { closeNav(); showView(viewBtn.dataset.view); return; }
      const lessonBtn = t.closest("[data-lesson]");
      if (lessonBtn) { const [s, l] = lessonBtn.dataset.lesson.split("::"); openLesson(s, l); return; }
      const learnBtn = t.closest("[data-learn]");
      if (learnBtn) { toggleLearned(learnBtn.dataset.learn); return; }
      const checkinBtn = t.closest("[data-checkin]");
      if (checkinBtn) { doCheckin(); return; }
      const quizOpt = t.closest(".quiz__opt");
      if (quizOpt && !quizOpt.disabled) {
        const card = quizOpt.closest(".quiz");
        answerQuiz(+card.dataset.qindex, +quizOpt.dataset.opt, card); return;
      }
      const sr = t.closest(".search-result");
      if (sr) {
        const go = sr.dataset.go;
        closeSearch();
        if (go.startsWith("lesson:")) { const [s, l] = go.slice("lesson:".length).split("::"); showView("learn"); openLesson(s, l); }
        else showView(go);
        return;
      }
      if (t.closest("#searchClose") || t.closest("#searchButton")) {
        if (t.closest("#searchClose")) closeSearch(); else openSearch();
        return;
      }
      if (t.closest("#pgClose")) { $("#playgroundHost").hidden = true; return; }
      if (t.closest("[data-run-pg]")) { runInPlayground(""); return; }
    });

    // 运行器：模板“去运行器”
    document.addEventListener("click", (e) => {
      if (e.target.closest("#runGenBtn")) {
        generateTpl();
        runInPlayground(lastGenCode);
      }
    });

    $("#searchInput").addEventListener("input", (e) => doSearch(e.target.value));
    $("#menuButton").addEventListener("click", openNav);
    $("#mobileMore").addEventListener("click", openNav);
    $("#scrim").addEventListener("click", () => { closeSearch(); closeNav(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { closeSearch(); closeNav(); }
      if ((e.key === "Enter" || e.key === " ") && e.target.matches('[role="button"]')) {
        e.preventDefault(); e.target.click();
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => snack("已复制到剪贴板")).catch(() => fallbackCopy(text));
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); snack("已复制到剪贴板"); } catch (e) { snack("复制失败，请手动选择"); }
    document.body.removeChild(ta);
  }

  /* ---------- 启动 ---------- */
  function init() {
    initTheme();
    bindGlobal();
    // 给导航项加 data-view（HTML 已写，但确保）
    Icons.paint(document);
    showView("home");
    // 暴露一个“运行器”入口：在首页工具区已可点；这里加全局快捷键 Ctrl/Cmd+Enter 也可
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
