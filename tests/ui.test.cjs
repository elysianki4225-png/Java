const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = path.join(__dirname, '..');
const scripts = ['icons.js', 'data.js', 'nanny-new.js', 'nanny-extra.js', 'nanny-data.js', 'cheat-detail.js', 'app.js']
  .map((file) => fs.readFileSync(path.join(root, 'assets/js', file), 'utf8')).join('\n');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function setup(reducedMotion = false) {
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
  await wait(650);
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
