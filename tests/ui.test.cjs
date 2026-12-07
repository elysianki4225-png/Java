const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = path.join(__dirname, '..');
// Bundle the actual module graph for jsdom, which does not execute module scripts.
const { buildSync } = require('esbuild');
const scripts = buildSync({
  stdin: {
    contents: `import './assets/js/app.js';
      import { CHEAT } from './assets/js/content.js';
      import { CHEAT_DETAIL } from './assets/js/cheat-detail.js';
      import { Icons } from './assets/js/icons.js';
      window.__cheatMissing = CHEAT.flatMap(g => g.rows).filter(r => !CHEAT_DETAIL[r[0]]).map(r => r[0]);
      window.__cheatIconMissing = CHEAT.filter(g => !Icons.has(g.icon)).map(g => g.icon);`,
    resolveDir: root
  }, bundle: true, write: false, format: 'iife', platform: 'browser'
}).outputFiles[0].text;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitUntil(condition, timeout = 3000) {
  const end = Date.now() + timeout;
  while (!condition()) {
    if (Date.now() >= end) throw new Error('等待条件超时');
    await wait(20);
  }
}

async function setup(reducedMotion = false, beforeInit = () => {}) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (error) => errors.push(error));
  const dom = new JSDOM(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), {
    url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole
  });
  const { window } = dom;
  await new Promise((resolve) => window.document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  window.matchMedia = (query) => ({ matches: query.includes('reduced-motion') && reducedMotion });
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = () => {};
  let copied;
  Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async (text) => { copied = text; } } });
  beforeInit(window);
  window.eval(scripts);
  return { dom, window, errors, copied: () => copied, $: (selector) => window.document.querySelector(selector) };
}

test('速查按需创建，复制保留原文，离开后释放详情', async () => {
  const app = await setup();
  const { window, $ } = app;
  $('#navRail [data-view="cheatsheet"]').click();
  assert.equal(window.document.querySelectorAll('.cheat-head').length, 97);
  assert.equal(window.document.querySelectorAll('.cheat-sec').length, 0);
  $('.cheat-head').click();
  assert.equal($('.cheat-head').getAttribute('aria-expanded'), 'true');
  assert.equal(window.document.querySelectorAll('.cheat-sec').length, 7);
  const code = $('.cheat-detail pre code').textContent;
  $('.cheat-detail [data-copy-code]').click();
  await wait(0);
  assert.equal(app.copied(), code);
  $('#navRail [data-view="home"]').click();
  assert.equal($('#view-cheatsheet').children.length, 0);
  for (let i = 0; i < 3; i++) {
    $('#navRail [data-view="cheatsheet"]').click();
    assert.equal(window.document.querySelectorAll('.cheat-sec').length, 0);
    $('.cheat-head').click();
    $('#navRail [data-view="home"]').click();
  }
  assert.deepEqual(app.errors, []);
  app.dom.window.close();
});

test('批量展开可中断，搜索能展开匹配内容', async () => {
  const app = await setup();
  const { window, $ } = app;
  $('#navRail [data-view="cheatsheet"]').click();
  $('#cheatExpandAll').click();
  $('#cheatCollapseAll').click();
  await wait(80);
  assert.equal(window.document.querySelectorAll('.cheat-head[aria-expanded="true"]').length, 0);
  $('#cheatExpandAll').click();
  await waitUntil(() => window.document.querySelectorAll('.cheat-head[aria-expanded="true"]').length === 97);
  assert.equal(window.document.querySelectorAll('.cheat-head[aria-expanded="true"]').length, 97);
  $('#cheatCollapseAll').click();
  const search = $('#cheatSearch');
  search.value = '分号';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.match($('#cheatSearchStatus').textContent, /找到/);
  await wait(400);
  const visible = [...window.document.querySelectorAll('.cheat-item')].filter((item) => item.style.display !== 'none');
  assert.ok(visible.length > 0);
  assert.ok(visible.every((item) => item.querySelector('.cheat-head').getAttribute('aria-expanded') === 'true'));
  assert.deepEqual(app.errors, []);
  app.dom.window.close();
});

test('主题快速切换和减少动态效果', async () => {
  const app = await setup();
  const { window, $ } = app;
  $('#themeToggle').click();
  assert.equal(window.document.documentElement.dataset.theme, 'dark');
  assert.ok(window.document.documentElement.classList.contains('theme-changing'));
  $('#themeToggle').click();
  assert.equal(window.document.documentElement.dataset.theme, 'light');
  await wait(1050);
  assert.ok(!window.document.documentElement.classList.contains('theme-changing'));
  app.dom.window.close();

  const reduced = await setup(true);
  reduced.$('#themeToggle').click();
  assert.equal(reduced.window.document.documentElement.dataset.theme, 'dark');
  assert.ok(!reduced.window.document.documentElement.classList.contains('theme-changing'));
  reduced.dom.window.close();
});

test('运行器首次使用时加载 CheerpJ，加载失败后可重试', async () => {
  const app = await setup();
  const { window, $ } = app;
  assert.equal(window.document.querySelectorAll('script[src*="cheerpj"]').length, 0);
  const head = window.document.head;
  const originalAppend = head.appendChild.bind(head);
  let attempts = 0;
  head.appendChild = (node) => {
    const result = originalAppend(node);
    if (node.src && node.src.includes('cheerpj')) {
      attempts++;
      if (attempts === 1) setTimeout(() => node.onerror(), 0);
      else setTimeout(() => {
        window.cheerpjInit = async () => {};
        window.cheerpjAddStringFile = () => {};
        window.cheerpjRunMain = async () => {};
        node.onload();
      }, 0);
    }
    return result;
  };
  $('[data-run-pg]').click();
  await wait(30);
  assert.equal($('#pgStatus').textContent, '运行环境不可用');
  assert.equal(window.document.querySelectorAll('script[src*="cheerpj"]').length, 0);
  $('#pgRun').click();
  await wait(30);
  assert.equal($('#pgStatus').textContent, '运行完成');
  assert.equal(attempts, 2);
  assert.deepEqual(app.errors, []);
  app.dom.window.close();
});


test('主题扩散支持连续切换，过期回调不会覆盖最新状态', async () => {
  const calls = [];
  const app = await setup(false, (window) => {
    window.document.startViewTransition = (update) => {
      let finish;
      const transition = {
        ready: Promise.resolve(),
        finished: new Promise((resolve) => { finish = resolve; }),
        skipTransition() { transition.skipped = true; }
      };
      calls.push({ update, transition, finish: () => finish() });
      return transition;
    };
  });
  const { window, $ } = app;
  $('#themeToggle').click();
  $('#themeToggle').click();
  assert.equal(calls.length, 2);
  assert.equal(calls[0].transition.skipped, true);
  assert.equal(window.document.documentElement.classList.contains('theme-reveal'), true);
  assert.ok(parseFloat(window.document.documentElement.style.getPropertyValue('--theme-radius')) > 0);
  calls[1].update();
  calls[0].update();
  assert.equal(window.document.documentElement.dataset.theme, 'light');
  calls[0].finish();
  await wait(0);
  assert.equal(window.document.documentElement.classList.contains('theme-reveal'), true);
  calls[1].finish();
  await wait(0);
  assert.equal(window.document.documentElement.classList.contains('theme-reveal'), false);
  assert.equal(window.document.documentElement.style.getPropertyValue('--theme-radius'), '');
  app.dom.window.close();
});

test('网站名称统一，所有速查条目仍有详情', async () => {
  const app = await setup();
  assert.match(app.window.document.title, /Java 学习手册/);
  assert.doesNotMatch(scripts + fs.readFileSync(path.join(root, 'index.html'), 'utf8'), /27\s*岁|走路java科技大挂|傻瓜|外挂/);
  assert.deepEqual(Array.from(app.window.__cheatMissing), []);
  assert.deepEqual(Array.from(app.window.__cheatIconMissing), []);
  app.dom.window.close();
});


test('扩散 API 不可用时仍可切换主题', async () => {
  const app = await setup(false, (window) => {
    window.document.startViewTransition = () => { throw new Error('不可用'); };
  });
  app.$('#themeToggle').click();
  assert.equal(app.window.document.documentElement.dataset.theme, 'dark');
  assert.ok(app.window.document.documentElement.classList.contains('theme-changing'));
  assert.ok(!app.window.document.documentElement.classList.contains('theme-reveal'));
  assert.equal(app.window.document.documentElement.style.getPropertyValue('--theme-radius'), '');
  assert.deepEqual(app.errors, []);
  app.dom.window.close();
});

test('速查详情快速反向操作会取消旧动画并延续当前透明度', async () => {
  const animations = [];
  const app = await setup(false, (window) => {
    const originalStyle = window.getComputedStyle.bind(window);
    window.getComputedStyle = (element, ...args) => {
      if (element.classList.contains('cheat-detail')) return { opacity: '0.4' };
      return originalStyle(element, ...args);
    };
    window.HTMLElement.prototype.animate = function (frames, options) {
      const animation = { target: this, frames, options, canceled: false, cancel() { this.canceled = true; } };
      animations.push(animation);
      return animation;
    };
  });
  app.$('#navRail [data-view="cheatsheet"]').click();
  const head = app.$('.cheat-head');
  const detail = app.$('.cheat-detail');
  head.click();
  const opening = animations.filter((a) => a.target === detail).at(-1);
  assert.equal(opening.options.duration, 200);
  head.click();
  const closing = animations.filter((a) => a.target === detail).at(-1);
  assert.equal(opening.canceled, true);
  assert.equal(closing.options.duration, 150);
  assert.equal(closing.frames[0].opacity, '0.4');
  closing.onfinish();
  assert.equal(detail.hidden, true);
  assert.equal(head.getAttribute('aria-expanded'), 'false');
  app.dom.window.close();
});

test('课程进度持久化、各页面可导航，生成器选择与输入一致', async () => {
  const app = await setup();
  const { window, $ } = app;
  $('#navRail [data-view="learn"]').click();
  assert.equal(window.document.querySelectorAll('#view-learn .lesson-row').length, 57);
  $('#view-learn .lesson-row').click();
  const learnButton = $('#view-learn [data-learn]');
  const lessonId = learnButton.dataset.learn;
  learnButton.click();
  assert.ok(JSON.parse(window.localStorage.getItem('java_learned')).includes(lessonId));
  for (const view of ['codelib', 'translator', 'generator', 'genius', 'versions', 'about', 'home']) {
    $(`#navRail [data-view="${view}"]`).click();
    assert.equal($(`#view-${view}`).hidden, false);
    assert.ok($(`#view-${view}`).children.length > 0);
  }
  $('#navRail [data-view="generator"]').click();
  $('#tplSelect').value = 'forloop';
  $('#tplSelect').dispatchEvent(new window.Event('change', { bubbles: true }));
  $('#genBtn').click();
  assert.match($('#genOut').textContent, /for/);
  $('#navRail [data-view="home"]').click();
  $('#navRail [data-view="generator"]').click();
  assert.equal($('#tplSelect').value, 'forloop');
  assert.ok($('#tplInputs [data-inp="n"]'));
  assert.deepEqual(app.errors, []);
  app.dom.window.close();
});

test('浏览器主题色、原生配色与主题按钮标签同步', async () => {
  const app = await setup(true);
  const { $ } = app;
  assert.equal($('meta[name="theme-color"]').content, '#ffffff');
  assert.equal($('#themeToggle').getAttribute('aria-label'), '切换到暗色主题');
  $('#themeToggle').click();
  assert.equal($('meta[name="theme-color"]').content, '#1b2230');
  assert.equal($('#themeToggle').getAttribute('aria-label'), '切换到亮色主题');
  $('#themeToggle').click();
  assert.equal($('meta[name="theme-color"]').content, '#ffffff');
  app.dom.window.close();
});

test('搜索面板提供焦点循环、状态播报和安全的快速重开', async () => {
  const app = await setup();
  const { window, $ } = app;
  const key = (name, options = {}) => new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...options });
  $('#searchButton').focus();
  $('#searchButton').click();
  assert.equal($('#searchButton').getAttribute('aria-expanded'), 'true');
  await waitUntil(() => window.document.activeElement === $('#searchInput'));
  $('#searchInput').value = '循环';
  $('#searchInput').dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.match($('#searchStatus').textContent, /找到/);
  assert.ok($('.search-result'));
  $('#searchInput').dispatchEvent(key('Tab', { shiftKey: true }));
  assert.equal(window.document.activeElement, [...window.document.querySelectorAll('.search-result')].at(-1));
  window.document.activeElement.dispatchEvent(key('Tab'));
  assert.equal(window.document.activeElement, $('#searchInput'));
  $('#searchInput').dispatchEvent(key('Escape'));
  assert.equal(window.document.activeElement, $('#searchButton'));
  assert.equal($('#searchButton').getAttribute('aria-expanded'), 'false');
  $('#searchButton').click();
  await wait(260);
  assert.equal($('#searchDrawer').hidden, false);
  assert.equal($('#searchDrawer').inert, false);
  assert.equal(window.document.activeElement, $('#searchInput'));
  $('#searchInput').value = '不可能匹配的查询词abcxyz';
  $('#searchInput').dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.match($('#searchStatus').textContent, /没有找到/);
  assert.deepEqual(app.errors, []);
  app.dom.window.close();
});

test('移动导航打开、焦点循环及关闭后恢复焦点', async () => {
  const app = await setup();
  const { window, $ } = app;
  const trigger = $('#mobileMore');
  trigger.focus(); trigger.click();
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  assert.equal(window.document.activeElement, $('#navRail .nav-item'));
  const keyboard = (key, options = {}) => new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options });
  window.document.activeElement.dispatchEvent(keyboard('Tab', { shiftKey: true }));
  assert.equal(window.document.activeElement, [...window.document.querySelectorAll('#navRail .nav-item')].at(-1));
  window.document.activeElement.dispatchEvent(keyboard('Escape'));
  assert.equal(window.document.activeElement, trigger);
  assert.equal(trigger.getAttribute('aria-expanded'), 'false');
  trigger.click();
  $('#navRail [data-view="learn"]').click();
  assert.equal(window.document.activeElement, $('#content'));
  assert.equal($('#view-learn').hidden, false);
  assert.deepEqual(app.errors, []);
  app.dom.window.close();
});
