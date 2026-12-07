import { Icons } from "./icons.js";
import { localDateKey } from "./core/date.js";
import * as frontend from "./content.js";
import { $, $$, esc, LS, prefersReducedMotion } from "./core/dom.js";
import { codeBlock } from "./core/syntax.js";
import { initLanguage, normalizeSearch } from "./core/language.js";
import { renderGuides } from "./content/guides.js";
import { initLetters } from "./core/letters.js";
import { initStudyPet } from "./core/study-pet.js";
import { initTheme } from "./core/theme.js";
import { renderCheat } from "./core/cheatsheet.js";
import { renderTranslator } from "./core/translator.js";
import { renderPlayground, disposePlayground } from "./core/playground.js";

/* 前端学习手册的页面导航和交互。 */
(function () {
  "use strict";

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

  /* ---------- 学习方向与独立进度 ---------- */
  const TRACKS = {
    frontend: { label: '前端', title: '前端学习手册', key: 'frontend_learned', meta: 'HTML / CSS / JAVASCRIPT', file: 'INDEX.HTML', code: ['<h1>你好，世界！</h1>', '<p>从这里开始。</p>', '<button>开始学习</button>'], result: '你好，世界！', command: '在练习场编辑 index.html 并运行预览。' },
    java: { label: 'Java', title: 'Java 学习手册', key: 'java_learned', meta: 'JAVA / JDK / IDEA', file: 'MAIN.JAVA', code: ['public class Main {', '  public static void main(String[] args) {', '    System.out.println("你好，世界！");', '  }', '}'], result: '你好，世界！', command: '在本机安装 JDK，保存为 Main.java；运行 javac Main.java，再运行 java Main。' },
    c: { label: 'C 语言', title: 'C 语言学习手册', key: 'c_learned', meta: 'C / COMPILER / MEMORY', file: 'MAIN.C', code: ['#include <stdio.h>', 'int main(void) {', '  puts("Hello, world!");', '  return 0;', '}'], result: 'Hello, world!', command: '在本机安装 C 编译器，将代码保存为 main.c，编译后运行。' },
    rust: { label: 'Rust', title: 'Rust 学习手册', key: 'rust_learned', meta: 'RUST / CARGO / OWNERSHIP', file: 'MAIN.RS', code: ['fn main() {', '    println!("Hello, Rust!");', '}'], result: 'Hello, Rust!', command: '安装 Rust 工具链，在本机使用 rustc 或 Cargo 编译运行。' },
    go: { label: 'Go', title: 'Go 学习手册', key: 'go_learned', meta: 'GO / MODULES / CONCURRENCY', file: 'MAIN.GO', code: ['package main', 'import "fmt"', 'func main() {', '    fmt.Println("Hello, Go!")', '}'], result: 'Hello, Go!', command: '安装 Go 工具链，在本机用 go run main.go 运行。' },
    ai: { label: 'AI 编程', title: 'AI 编程学习手册', key: 'ai_learned', meta: 'AI / PROMPTS / VERIFICATION', file: 'PROMPT.TXT', code: ['请解释什么是变量。', '给出一个例子，', '并说明如何验证。'], result: '检查、运行、验证', command: '本站不连接 AI 服务；使用第三方工具前先了解隐私、权限与费用。' },
    python: { label: 'Python', title: 'Python 学习手册', key: 'python_learned', meta: 'PYTHON / SCRIPT / DATA', file: 'HELLO.PY', code: ['name = "世界"', 'print("你好，" + name + "！")'], result: '你好，世界！', command: '在本机安装 Python 3，将代码保存为 hello.py，再用 python hello.py 运行。' }
  };
  let trackId = 'frontend', data = frontend, STAGES = data.STAGES, CODE_LIB = data.CODE_LIB, GLOSSARY = data.GLOSSARY;
  let learned = readProgress(TRACKS[trackId].key);
  let state = { view: "home", stageId: null, lessonId: null };
  let ALL_LESSONS = [], TOTAL = 0;
  function readProgress(key) { const stored = LS.get(key, []); return new Set(Array.isArray(stored) ? stored : []); }
  function indexLessons() {
    ALL_LESSONS = STAGES.flatMap(s => s.lessons.map(l => Object.assign({ stageId: s.id, stageTitle: s.title }, l)));
    TOTAL = ALL_LESSONS.length;
  }
  indexLessons();
  async function selectTrack(id) {
    if (!TRACKS[id] || id === trackId) { $('#trackSwitch').open = false; return; }
    const menu = $('#trackSwitch');
    if (menu.dataset.loading) return;
    menu.dataset.loading = 'true';
    try {
      const next = id === 'frontend' ? frontend : id === 'java' ? (await import('./content/java/index.js')).track : ['c', 'python'].includes(id) ? (await import('./content/programming.js')).tracks[id] : (await import('./content/expanded-tracks.js')).tracks[id];
      if (state.view === 'playground' && !disposePlayground()) { snack('请先保存练习场的修改，再切换方向'); return; }
      trackId = id; data = next; STAGES = data.STAGES; CODE_LIB = data.CODE_LIB; GLOSSARY = data.GLOSSARY;
      learned = readProgress(TRACKS[id].key); indexLessons(); lessonSearchIndex = null;
      state.stageId = null; state.lessonId = null; LS.set('learning_track', id);
      $('#trackName').textContent = TRACKS[id].title;
      document.title = TRACKS[id].title + ' · 从零开始到进阶';
      document.querySelectorAll('[data-view=playground]').forEach(button => { button.hidden = id !== 'frontend'; });
      document.querySelectorAll('[data-track]').forEach(button => button.setAttribute('aria-current', String(button.dataset.track === id)));
      closeSearch(false); closeNav(false);
      const restoreFocus = menu.open && menu.contains(document.activeElement);
      menu.open = false; if (restoreFocus) menu.querySelector('summary').focus();
      showView('home');
    } catch (error) { snack('学习内容加载失败，请检查网络后重试'); console.error(error); }
    finally { delete menu.dataset.loading; }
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

  /* ---------- 导航 ---------- */
  function setActiveNav(view) {
    $$(".nav-item[data-view]").forEach((b) => {
      const active = b.dataset.view === view;
      b.classList.toggle("nav-item--active", active);
      if (active) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
  }
  const regionOptions = ['auto', 'all', 'mainland', 'taiwan', 'hongkong', 'macau'];
  let guideRegion = LS.get('guide_region', 'auto');
  if (!regionOptions.includes(guideRegion)) guideRegion = 'auto';
  function updateGuides(preserve = false, focusRegion = false) {
    const root = $('#view-guides');
    const open = preserve ? [...root.querySelectorAll('.guide-panel')].map(panel => panel.open) : null;
    const region = guideRegion === 'auto' ? (document.documentElement.lang === 'zh-Hant-TW' ? 'taiwan' : 'mainland') : guideRegion;
    root.innerHTML = renderGuides(trackId, TRACKS[trackId].label, region, guideRegion);
    if (open) root.querySelectorAll('.guide-panel').forEach((panel, index) => { panel.open = !!open[index]; });
    if (focusRegion) $('#guideRegion').focus({ preventScroll: true });
  }
  let disposeCheatView = null;
  function showView(view, options = {}) {
    if (disposeCheatView) { disposeCheatView(); disposeCheatView = null; }
    if (state.view === "playground" && !disposePlayground()) return;
    state.view = view;
    ["home", "learn", "codelib", "cheatsheet", "translator", "playground", "roadmap", "guides", "about"].forEach((v) => {
      $("#view-" + v).hidden = v !== view;
    });
    setActiveNav(view);
    if (!options.keepScroll) window.scrollTo({ top: 0, behavior: "auto" });
    if (view === "home") renderHome();
    if (view === "learn") renderLearn();
    if (view === "codelib") renderCodelib();
    if (view === "cheatsheet") disposeCheatView = renderCheat({ ...data, label: TRACKS[trackId].label });
    if (view === "translator") renderTranslator(data.ERRORS);
    if (view === "playground") renderPlayground();
    if (view === "roadmap") renderRoadmap();
    if (view === "guides") updateGuides();
    if (view === "about") renderAbout();
    animateView($("#view-" + view));
  }

  /* ---------- 首页 ---------- */
  function renderHome() {
    const track = TRACKS[trackId];
    function highlightHero(line) {
      const token = /("(?:[^"\\]|\\.)*"|<\/?[a-z][a-z0-9]*|\b(?:public|class|static|void|int|return|def|print|puts|include)\b)/gi;
      return line.split(token).map(part => {
        const escaped = esc(part);
        return part.startsWith('"') ? '<i>' + escaped + '</i>' : /^(?:<\/?[a-z]|public$|class$|static$|void$|int$|return$|def$|print$|puts$|include$)/i.test(part) ? '<b>' + escaped + '</b>' : escaped;
      }).join('');
    }
    const heroLines = track.code.map((line, i) => '<span class="line-num">' + String(i + 1).padStart(2, '0') + '</span><span>' + highlightHero(line) + '</span>').join('');
    const done = ALL_LESSONS.filter((lesson) => learned.has(lesson.id)).length;
    const pct = TOTAL ? Math.round(done / TOTAL * 100) : 0;
    const stagesHtml = STAGES.map((s, i) => {
      const sd = s.lessons.filter((l) => learned.has(l.id)).length;
      return '<button class="stage-card" data-stage="' + esc(s.id) + '">' +
        '<span class="stage-number">' + String(i + 1).padStart(2, "0") + '</span>' +
        '<span class="stage-card__body"><strong>' + esc(s.title) + '</strong><small>' + sd + ' / ' + s.lessons.length + ' 课已完成</small></span>' +
        '<span class="icon" data-icon="chevronRight"></span></button>';
    }).join("");
    const tools = [
      ["cheatsheet", "layers", "速查表", "语法忘了？点开就能查"],
      ["codelib", "code", "代码库", "照着例子，动手练习"],
      ["translator", "translate", "报错翻译", "把报错换成容易懂的话"],
      ...(trackId === "frontend" ? [["playground", "terminal", "前端练习场", "边写边看网页效果"]] : []),
      ["guides", "book", "资源与发展", "课程、工具与就业观察"]
    ].map((tool) => '<button class="tool-card" data-view="' + tool[0] + '"><span class="tool-card__icon icon" data-icon="' + tool[1] + '"></span><span><strong>' + tool[2] + '</strong><small>' + tool[3] + '</small></span><span class="tool-card__arrow icon" data-icon="chevronRight"></span></button>').join("");

    $("#view-home").innerHTML =
      '<div class="home-intro"><span class="eyebrow"><span class="status-dot"></span> 你的' + esc(track.label) + '学习工作台</span><span class="home-intro__meta">' + esc(track.meta) + '</span></div>' +
      '<section class="hero">' +
        '<div class="hero__content"><span class="hero__eyebrow">从零开始 · 一步一步来</span><h1>学' + esc(track.label) + '，<br><em>从看懂第一行开始。</em></h1>' +
        '<p>不用着急，也不需要基础。跟着课程学、照着例子练，遇到不懂的地方随时查。</p>' +
        '<div class="hero__cta"><button class="filled-button" data-view="learn"><span class="icon" data-icon="book"></span>开始学习 <span class="icon" data-icon="chevronRight"></span></button>' +
        '<button class="hero-link" data-view="cheatsheet">先看看速查表 <span aria-hidden="true">↗</span></button></div>' +
        '<div class="hero__foot"><span>零基础友好</span><span>逐行讲解</span><span>随学随查</span></div></div>' +
        '<div class="hero__visual" aria-hidden="true"><div class="hero-code"><div class="hero-code__top"><span class="code-dots"><i></i><i></i><i></i></span><span>第一段代码</span><span>' + esc(track.file) + '</span></div><div class="hero-code__body">' + heroLines + '</div><div class="hero-code__result"><span>运行结果示意</span><strong>' + esc(track.result) + '</strong></div></div><div class="hero-note"><span class="icon" data-icon="sparkles"></span><span><strong>从这里出发</strong><small>每一小步都算数</small></span></div></div>' +
      '</section>' +
      '<div class="home-section-heading"><div><span class="eyebrow">YOUR PROGRESS</span><h2>你的学习进度</h2></div><span class="section-hint">进度保存在当前浏览器</span></div>' +
      '<section class="home-progress"><div class="progress-summary"><div class="progress-summary__top"><div><span class="progress-label">课程完成情况</span><div class="progress-count">' + done + '<span> / ' + TOTAL + ' 课</span></div></div><span class="progress-percent">' + pct + '%</span></div><div class="progress-track" role="progressbar" aria-label="课程完成进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div><p>每学完一课，记得点击“我学会啦”。</p></div><div class="checkin-panel">' + renderCheckinCard() + '</div></section>' +
      '<div class="home-section-heading"><div><span class="eyebrow">QUICK ACCESS</span><h2>常用工具</h2></div><button class="text-action" data-view="guides">查看资源与发展 <span aria-hidden="true">↗</span></button></div>' +
      '<section class="tools-grid" aria-label="常用工具">' + tools + '</section>' +
      '<div class="home-section-heading"><div><span class="eyebrow">LEARNING PATH</span><h2>学习路线</h2></div><button class="text-action" data-view="learn">查看全部课程 <span aria-hidden="true">→</span></button></div>' +
      '<p class="home-section-description">从第一个阶段开始，按照自己的节奏，慢慢往前走。</p><section class="stages-grid" aria-label="学习路线">' + stagesHtml + '</section>';
    Icons.paint($("#view-home"));
  }

  function readCheckin() {
    const saved = LS.get('frontend_checkin', null);
    return {
      streak: saved && Number.isSafeInteger(saved.streak) && saved.streak >= 0 ? saved.streak : 0,
      last: saved && typeof saved.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.last) ? saved.last : null
    };
  }
  function renderCheckinCard() {
    const data = readCheckin();
    const today = localDateKey(new Date());
    const checked = data.last === today;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = localDateKey(d);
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
    const data = readCheckin();
    const today = localDateKey(new Date());
    const y = new Date(); y.setDate(y.getDate() - 1); const yKey = localDateKey(y);
    if (data.last === today) return;
    data.streak = data.last === yKey ? data.streak + 1 : 1;
    data.last = today;
    LS.set("frontend_checkin", data);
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
      '<p class="muted">从零开始，按顺序学习 ' + esc(TRACKS[trackId].label) + '。每课包含概念、关键词、代码拆解、动手练习、注意事项与小测验；进度保存在当前浏览器。</p>' +
      '<div class="callout callout--tip" style="margin-bottom:16px"><span class="icon" data-icon="bulb"></span><div><strong>运行前提：</strong>' + esc(TRACKS[trackId].command) + '</div></div>' +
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
          (trackId === 'frontend' ? '<button class="tonal-button" data-view="playground"><span class="icon" data-icon="play"></span>打开前端练习场</button>' : '') +
        "</div>" +
        '<div class="callout callout--tip" style="margin-top:14px"><span class="icon" data-icon="bulb"></span><div>' + esc(TRACKS[trackId].command) + '</div></div>' +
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
    LS.set(TRACKS[trackId].key, Array.from(learned));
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
          ${codeBlock(it.code, it.lang)}
        </div>`).join("");
      return '<div style="margin-bottom:26px"><div class="section-title"><span class="icon" data-icon="' + c.icon + '"></span><h2>' + esc(c.cat) + "</h2></div>" +
        '<div class="grid grid-2">' + items + "</div></div>";
    }).join("");

    $("#view-codelib").innerHTML =
      '<div class="section-title"><span class="icon" data-icon="code"></span><h2>代码库（示例）</h2></div>' +
      '<p class="muted">示例与课程同步，请根据课程说明运行。' + esc(TRACKS[trackId].command) + '</p>' +
      cats;
    Icons.paint($("#view-codelib"));
  }

  function renderRoadmap() {
    if (trackId !== 'frontend') {
      $('#view-roadmap').innerHTML = '<div class="section-title"><span class="icon" data-icon="compass"></span><h2>' + esc(TRACKS[trackId].label) + '学习路线</h2></div><p class="muted">先准备运行环境，再按阶段学习和练习。进度只保存在当前浏览器。</p><div class="card card--outlined">' + STAGES.map((stage, i) => '<h3>' + String(i + 1).padStart(2, '0') + ' · ' + esc(stage.title) + '</h3><p>' + stage.lessons.length + ' 节课：' + esc(stage.lessons.map(lesson => lesson.title).join('、')) + '</p>').join('') + '<button class="filled-button" data-view="learn">查看完整课程</button></div>';
      Icons.paint($('#view-roadmap')); return;
    }
    $("#view-roadmap").innerHTML =
      '<div class="section-title"><span class="icon" data-icon="compass"></span><h2>学习路线与项目建议</h2></div>' +
      '<p class="muted">从小项目开始，将结构、样式与交互连起来。每一步都不需要一次记住所有知识。</p>' +
      '<div class="card card--outlined"><h3>01 · 做一张个人介绍页</h3><p>用 HTML 标题、段落、列表和链接整理内容，再用 CSS 调整颜色与间距。检查图片替代文字和标题层级。</p>' +
      '<h3>02 · 制作响应式卡片</h3><p>使用 Grid、Flex 和媒体查询让布局适应窄屏；用键盘检查焦点，打开减少动态效果后检查动画。</p>' +
      '<h3>03 · 完成可交互的小工具</h3><p>用 DOM 和事件制作计数器或待办清单。先让新增和删除工作，再考虑空输入和错误提示。</p>' +
      '<h3>04 · 连接数据并整理项目</h3><p>学习异步请求、状态码和异常处理；将代码拆成模块，使用版本管理和自动化测试。网络数据需要检查与验证。</p>' +
      '<h3>05 · 进阶与发布</h3><p>选择一个框架学习组件和状态，理解 TypeScript、无障碍、安全与性能；构建后部署到静态托管，核对移动端和子路径。</p>' +
      '<button class="filled-button" data-view="learn">查看完整课程</button></div>';
    Icons.paint($("#view-roadmap"));
  }
  function renderAbout() {
    const track = TRACKS[trackId];
    const mobileQQ = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const qqLink = mobileQQ ? 'mqqwpa://im/chat?chat_type=wpa&amp;uin=3847857197&amp;version=1&amp;src_type=web&amp;web_src=wpa.qq.com' : 'tencent://message/?uin=3847857197&amp;site=qq&amp;menu=yes';
    $("#view-about").innerHTML = '<div class="section-title"><span class="icon" data-icon="info"></span><h2>关于' + esc(track.title) + '</h2></div>' +
      '<div class="card card--outlined"><h3>从零开始，逐步实践</h3><p>当前方向有 ' + STAGES.length + ' 个阶段、' + TOTAL + ' 节课程。每个方向的学习进度单独保存在当前浏览器。</p><p>' + esc(track.command) + '</p><p>前端练习场仅支持网页代码，不运行 Java、C、Python、Rust 或 Go。项目、学习进度和主题不会自动同步，请定期备份项目。</p><button class="outlined-button" id="resetProgress">重置当前方向学习进度</button></div>' +
      '<div class="card card--outlined site-contact"><h3>联系站长</h3><p>QQ：<a class="qq-direct" href="' + qqLink + '">3847857197</a> <span class="muted">（点击尝试唤起 QQ）</span> · <a href="https://wpa.qq.com/msgrd?v=3&amp;uin=3847857197&amp;site=qq&amp;menu=yes" target="_blank" rel="noopener noreferrer">网页方式</a></p><p>邮箱：<a href="mailto:mask16467@gmail.com">mask16467@gmail.com</a></p><p class="muted">如果无法唤起 QQ，请试试网页方式、手动搜索号码或使用邮箱；临时会话取决于 QQ 和浏览器设置。</p></div>';
    Icons.paint($("#view-about"));
    $("#resetProgress").addEventListener("click", () => { learned = new Set(); LS.set(track.key, []); snack(track.label + "学习进度已重置"); renderAbout(); });
  }

  let navTrigger = null;
  let searchOpen = false;
  let searchCloseTimer, searchFrame;
  function openNav(event) {
    document.dispatchEvent(new CustomEvent("closeletters"));
    if (searchOpen) closeSearch(false);
    navTrigger = event.currentTarget;
    $("#navRail").classList.add("nav-rail--open");
    $("#scrim").classList.add("show");
    $("#menuButton").setAttribute("aria-expanded", "true");
    $("#mobileMore").setAttribute("aria-expanded", "true");
    $("#navRail .nav-item").focus();
  }
  function closeNav(restoreFocus = true) {
    const rail = $("#navRail");
    const wasOpen = rail.classList.contains("nav-rail--open");
    rail.classList.remove("nav-rail--open");
    if (!searchOpen) $("#scrim").classList.remove("show");
    $("#menuButton").setAttribute("aria-expanded", "false");
    $("#mobileMore").setAttribute("aria-expanded", "false");
    if (wasOpen && restoreFocus && navTrigger && rail.contains(document.activeElement)) navTrigger.focus();
    navTrigger = null;
  }

  /* ---------- 搜索 ---------- */
  function openSearch() {
    document.dispatchEvent(new CustomEvent("closeletters"));
    closeNav(false);
    clearTimeout(searchCloseTimer);
    if (searchFrame) cancelAnimationFrame(searchFrame);
    const drawer = $("#searchDrawer");
    searchOpen = true;
    $("#searchButton").setAttribute("aria-expanded", "true");
    drawer.hidden = false;
    drawer.inert = false;
    drawer.getBoundingClientRect(); // 固定关闭位置，下一帧才能平滑进入。
    searchFrame = requestAnimationFrame(() => {
      drawer.classList.add("open");
      searchFrame = null;
      if (searchOpen) $("#searchInput").focus();
    });
    $("#scrim").classList.add("show");
    $("#searchInput").value = "";
    $("#searchStatus").textContent = "";
    $("#searchResults").innerHTML = '<p class="muted" style="padding:8px">搜索当前方向的课程、代码和术语。</p>';
  }
  function closeSearch(restoreFocus = true) {
    if (!searchOpen) return;
    const drawer = $("#searchDrawer");
    const focusInside = drawer.contains(document.activeElement);
    searchOpen = false;
    $("#searchButton").setAttribute("aria-expanded", "false");
    if (searchFrame) { cancelAnimationFrame(searchFrame); searchFrame = null; }
    drawer.classList.remove("open");
    if (!$("#navRail").classList.contains("nav-rail--open")) $("#scrim").classList.remove("show");
    if (restoreFocus && focusInside) $("#searchButton").focus();
    // 在退场时立即禁止交互；再次打开时及时恢复。
    drawer.inert = true;
    clearTimeout(searchCloseTimer);
    searchCloseTimer = setTimeout(() => { drawer.hidden = true; drawer.inert = false; }, prefersReducedMotion() ? 0 : 220);
  }
  function trapOverlayFocus(event, container) {
    if (event.key !== "Tab") return;
    const items = Array.from(container.querySelectorAll('button:not(:disabled), input:not(:disabled), [role="button"][tabindex="0"]'));
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
      event.preventDefault(); first.focus();
    }
  }
  // 首次搜索时生成索引，以后输入只做匹配，避免每次重复拼接全部课程内容。
  let lessonSearchIndex;
  function doSearch(kw) {
    kw = normalizeSearch(kw.trim()).toLowerCase();
    const box = $("#searchResults");
    if (!kw) { box.innerHTML = ""; $("#searchStatus").textContent = ""; return; }
    const res = [];
    if (!lessonSearchIndex) lessonSearchIndex = ALL_LESSONS.map((lesson) => {
      const secText = (lesson.sections || []).map((section) => {
        let text = section.c || "";
        if (section.code) text += " " + section.code;
        if (section.items) text += " " + section.items.join(" ");
        if (section.rows) text += " " + section.rows.map((row) => row.join(" ")).join(" ");
        if (section.head) text += " " + section.head.join(" ");
        return text;
      }).join(" ");
      return { lesson, text: (lesson.title + " " + lesson.summary + " " + lesson.level + " " + secText).toLowerCase() };
    });
    lessonSearchIndex.forEach(({ lesson: l, text }) => {
      if (text.includes(kw)) res.push({ src: "课程", title: l.title, sub: l.stageTitle + " · " + l.level, go: "lesson:" + l.stageId + "::" + l.id });
    });
    CODE_LIB.forEach((c) => c.items.forEach((it) => {
      if ((it.name + " " + it.desc + " " + it.code).toLowerCase().includes(kw))
        res.push({ src: "代码库 · " + c.cat, title: it.name, sub: it.desc, go: "codelib" });
    }));
    GLOSSARY.forEach((g) => {
      if ((g.zh + " " + g.en + " " + g.c).toLowerCase().includes(kw))
        res.push({ src: "术语", title: g.zh + " / " + g.en, sub: g.c, go: "cheatsheet" });
    });
    $("#searchStatus").textContent = res.length ? "找到 " + res.length + " 条结果" + (res.length > 40 ? "，显示前 40 条" : "") : "没有找到相关内容";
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
      if (viewBtn) {
        const wasOpen = $("#navRail").classList.contains("nav-rail--open");
        closeNav(false); showView(viewBtn.dataset.view);
        if (wasOpen) $("#content").focus({ preventScroll: true });
        return;
      }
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
        closeSearch(false);
        if (go.startsWith("lesson:")) { const [s, l] = go.slice("lesson:".length).split("::"); showView("learn"); openLesson(s, l); }
        else showView(go);
        $("#content").focus({ preventScroll: true });
        return;
      }
      if (t.closest("#searchClose") || t.closest("#searchButton")) {
        if (t.closest("#searchClose")) closeSearch(); else openSearch();
        return;
      }
    });

    $('#view-guides').addEventListener('change', e => {
      if (e.target.id !== 'guideRegion' || !regionOptions.includes(e.target.value)) return;
      guideRegion = e.target.value; LS.set('guide_region', guideRegion); updateGuides(true, true);
    });
    document.addEventListener('displaylanguagechange', () => { if (state.view === 'guides' && guideRegion === 'auto') updateGuides(true); });
    $('#trackSwitch').addEventListener('click', e => { const button = e.target.closest('[data-track]'); if (button) selectTrack(button.dataset.track); });
    document.addEventListener('pointerdown', e => { if (!$('#trackSwitch').contains(e.target)) $('#trackSwitch').open = false; });
    $('#trackSwitch').addEventListener('keydown', e => { if (e.key === 'Escape' && $('#trackSwitch').open) { e.preventDefault(); $('#trackSwitch').open = false; $('#trackSwitch summary').focus(); } });
    $("#searchInput").addEventListener("input", (e) => doSearch(e.target.value));
    $("#menuButton").addEventListener("click", openNav);
    $("#mobileMore").addEventListener("click", openNav);
    const desktop = window.matchMedia && window.matchMedia("(min-width: 861px)");
    if (desktop && desktop.addEventListener) desktop.addEventListener("change", (event) => {
      if (event.matches) closeNav(false);
    });
    $("#scrim").addEventListener("click", () => { closeSearch(); closeNav(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { closeSearch(); closeNav(); }
      if (searchOpen) trapOverlayFocus(e, $("#searchDrawer"));
      else if ($("#navRail").classList.contains("nav-rail--open")) trapOverlayFocus(e, $("#navRail"));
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
    initLanguage();
    initStudyPet();
    initLetters({ beforeOpen: () => { closeSearch(false); closeNav(false); } });
    bindGlobal();
    // 给导航项加 data-view（HTML 已写，但确保）
    Icons.paint(document);
    showView("home");
    const saved = LS.get('learning_track', 'frontend');
    if (TRACKS[saved] && saved !== 'frontend') selectTrack(saved);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
