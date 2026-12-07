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
      import { CHEAT, CHEAT_DETAIL } from './assets/js/content.js';
      import { Icons } from './assets/js/icons.js';
      window.__cheatMissing = CHEAT.flatMap(g => g.rows).filter(r => !CHEAT_DETAIL[r[0]]).map(r => r[0]);
      window.__cheatIconMissing = CHEAT.filter(g => !Icons.has(g.icon)).map(g => g.icon);`,
    resolveDir: root
  }, bundle: true, write: false, format: 'iife', platform: 'browser', external: ['esbuild-wasm/esbuild.wasm?url']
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
  // Keep ordinary UI tests independent of the host's wall clock; schedule tests override this.
  const NativeDate = window.Date, daytime = new NativeDate(2026, 2, 12, 10, 0, 0).getTime();
  window.Date = class extends NativeDate { constructor(...args) { super(...(args.length ? args : [daytime])); } static now() { return daytime; } };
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
  assert.equal(window.document.querySelectorAll('.cheat-head').length, 28);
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
  await waitUntil(() => window.document.querySelectorAll('.cheat-head[aria-expanded="true"]').length === 28);
  assert.equal(window.document.querySelectorAll('.cheat-head[aria-expanded="true"]').length, 28);
  $('#cheatCollapseAll').click();
  const search = $('#cheatSearch');
  search.value = 'DOM';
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
  assert.match(app.window.document.title, /前端学习手册/);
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

test('前端课程进度独立保存，各页面可导航', async () => {
  const app = await setup();
  const { window, $ } = app;
  $('#navRail [data-view="learn"]').click();
  assert.equal(window.document.querySelectorAll('#view-learn .lesson-row').length, 28);
  $('#view-learn .lesson-row').click();
  const lessonId = $('#view-learn [data-learn]').dataset.learn;
  $('#view-learn [data-learn]').click();
  assert.ok(JSON.parse(window.localStorage.getItem('frontend_learned')).includes(lessonId));
  for (const view of ['codelib', 'translator', 'playground', 'roadmap', 'about', 'home']) {
    $(`#navRail [data-view="${view}"]`).click();
    assert.equal($(`#view-${view}`).hidden, false);
    assert.ok($(`#view-${view}`).children.length > 0);
  }
  assert.deepEqual(app.errors, []);
  app.dom.window.close();
});

test('练习场沙箱隔离与切换页面时销毁预览', async () => {
  const app = await setup();
  const { window, $ } = app;
  $('#navRail [data-view="playground"]').click();
  assert.equal($('#previewFrame').getAttribute('sandbox'), 'allow-scripts');
  assert.ok($('#editorMount'));
  $('#navRail [data-view="home"]').click();
  assert.equal($('#view-playground').children.length, 0);
  await wait(50); // 等待被取消的异步编辑器加载，不应重新挂载。
  assert.equal($('#view-playground').children.length, 0);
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
  $('#searchInput').value = 'HTML';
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

test('左上角切换方向后课程、速查和进度互不覆盖', async () => {
  const app = await setup();
  const { window, $ } = app;
  async function switchTo(id, title) {
    $('#trackSwitch summary').click();
    $(`[data-track="${id}"]`).click();
    await waitUntil(() => $('#trackName').textContent === title);
  }
  await switchTo('java', 'Java 学习手册');
  assert.match($('#view-home h1').textContent, /Java/);
  $('#navRail [data-view="learn"]').click();
  assert.ok(window.document.querySelectorAll('#view-learn .lesson-row').length > 40);
  $('#view-learn .lesson-row').click();
  const javaId = $('#view-learn [data-learn]').dataset.learn;
  $('#view-learn [data-learn]').click();
  assert.ok(JSON.parse(window.localStorage.getItem('java_learned')).includes(javaId));
  assert.equal(window.localStorage.getItem('frontend_learned'), null);
  await switchTo('c', 'C 语言学习手册');
  $('#navRail [data-view="learn"]').click();
  assert.equal(window.document.querySelectorAll('#view-learn .lesson-row').length, 12);
  $('#view-learn .lesson-row').click();
  $('#view-learn [data-learn]').click();
  assert.ok(JSON.parse(window.localStorage.getItem('c_learned')).includes('c-first'));
  await switchTo('python', 'Python 学习手册');
  $('#navRail [data-view="cheatsheet"]').click();
  assert.match($('#view-cheatsheet h2').textContent, /Python/);
  assert.equal(window.document.querySelectorAll('.cheat-head').length, 12);
  $('.cheat-head').click();
  assert.match($('.cheat-detail').textContent, /print/);
  await switchTo('frontend', '前端学习手册');
  $('#navRail [data-view="learn"]').click();
  assert.equal(window.document.querySelectorAll('#view-learn .lesson-row').length, 28);
  assert.equal(window.localStorage.getItem('frontend_learned'), null);
  assert.equal(JSON.parse(window.localStorage.getItem('learning_track')), 'frontend');
  assert.deepEqual(app.errors, []);
  app.dom.window.close();
});

test('桌宠鼓励、休息、键盘移动和收起状态可操作并独立保存', async () => {
  const app = await setup();
  const { window, $ } = app;
  const pet = $('#studyPet');
  const character = $('#petCharacter');
  assert.ok(pet);
  assert.match($('#petClock').textContent, /本地时间/);
  const initial = $('#petMessage').textContent;
  $('#petComfort').click();
  assert.notEqual($('#petMessage').textContent, initial);
  $('#petSleep').click();
  assert.ok(pet.classList.contains('is-sleeping'));
  assert.match($('#petMessage').textContent, /休息/);
  $('#petSleep').click();
  assert.ok(!pet.classList.contains('is-sleeping'));
  character.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  let state = JSON.parse(window.localStorage.getItem('study_pet'));
  assert.equal(state.seen, true);
  assert.equal(state.collapsed, false);
  assert.ok(Number.isFinite(state.x));
  $('#petHide').click();
  state = JSON.parse(window.localStorage.getItem('study_pet'));
  assert.equal(state.collapsed, true);
  assert.equal(character.hidden, true);
  assert.equal(window.document.activeElement.id, 'petRestore');
  $('#petRestore').click();
  assert.equal(character.hidden, false);
  assert.equal($('#petBubble').hidden, false);
  assert.equal(window.document.activeElement, character);
  assert.deepEqual(app.errors, []);
  window.close();
});

test('桌宠收起状态重载后仍可唤回', async () => {
  const app = await setup(false, window => window.localStorage.setItem('study_pet', JSON.stringify({ seen: true, collapsed: true, x: .5, y: .5 })));
  const { $ } = app;
  assert.equal($('#petCharacter').hidden, true);
  assert.equal($('#petRestore').hidden, false);
  $('#petRestore').click();
  assert.equal($('#petCharacter').hidden, false);
  assert.deepEqual(app.errors, []);
  app.window.close();
});

test('桌宠使用所选素材，减少动态效果和休息状态使用静态图', async () => {
  const app = await setup(true, window => window.localStorage.setItem('study_pet', JSON.stringify({ seen: true, character: 'ruoxi' })));
  const { $, window } = app;
  assert.match($('#petArt').src, /pet\/ruoxi-still\.png$/);
  assert.match($('#studyPet .pet-credit a').href, /github\.com\/SherlockYzz\/anime-desktop-pet/);
  $('#petSleep').click();
  assert.match($('#petArt').src, /pet\/ruoxi-sleep\.png$/);
  $('#petSleep').click();
  assert.match($('#petArt').src, /pet\/ruoxi-still\.png$/);
  assert.deepEqual(app.errors, []);
  window.close();
});

test('十个桌宠可切换并保存，休息和收起时不丢失选择', async () => {
  const app = await setup();
  const { $, window } = app;
  const select = $('#petSelect');
  const ids = ['ruoxi', 'miku', 'katou', 'umaru', 'megumin', 'rem', 'yukino', 'zerotwo', 'takagi', 'reimu'];
  assert.deepEqual(Array.from(select.options, option => option.value), ids);
  for (const id of ids) {
    select.value = id;
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
    assert.equal(JSON.parse(window.localStorage.getItem('study_pet')).character, id);
    assert.match($('#petArt').src, id === 'ruoxi' ? /ruoxi\.gif$/ : id === 'reimu' ? /reimu\.png$/ : new RegExp(`${id}\\.webp$`));
    assert.match($('#petMode').textContent, id === 'ruoxi' ? /动图预览/ : id === 'reimu' ? /Q 版表情与动作/ : /头像互动版/);
    assert.match($('#petCharacter').getAttribute('aria-label'), new RegExp(select.selectedOptions[0].textContent));
  }
  $('#petSleep').click();
  assert.match($('#petSleep').textContent, /博丽灵梦/);
  assert.equal($('#petCreditUpstream').hidden, true);
  assert.equal($('#petCreditGenerated').hidden, false);
  assert.ok(!$('#studyPet').classList.contains('is-portrait'));
  $('#petHide').click();
  assert.equal(JSON.parse(window.localStorage.getItem('study_pet')).character, 'reimu');
  $('#petRestore').click();
  assert.equal(select.value, 'reimu');
  assert.deepEqual(app.errors, []);
  window.close();
});

test('恢复保存的角色并对未知角色安全回退', async () => {
  for (const [saved, expected] of [['rem', 'rem'], ['reimu', 'reimu'], ['unknown', 'reimu']]) {
    const app = await setup(false, window => window.localStorage.setItem('study_pet', JSON.stringify({ seen: true, character: saved })));
    assert.equal(app.$('#petSelect').value, expected);
    assert.match(app.$('#petMessage').textContent, new RegExp(app.$('#petName').textContent));
    assert.deepEqual(app.errors, []);
    app.window.close();
  }
});

test('台湾繁体用词、动态文字和提示属性切换；用户内容与代码不变', async () => {
  const app = await setup();
  const { $, window } = app;
  $('#languageToggle').click();
  await waitUntil(() => window.document.documentElement.lang === 'zh-Hant-TW');
  assert.match($('#navRail [data-view="codelib"]').textContent, /程式碼庫/);
  assert.match($('#navRail [data-view="translator"]').textContent, /錯誤訊息翻譯/);
  assert.match($('#searchInput').placeholder, /程式碼/);
  assert.equal($('#searchInput').getAttribute('aria-label'), '搜尋學習手冊');
  assert.equal(JSON.parse(window.localStorage.getItem('display_language')), 'traditional');
  const root = window.document.createElement('section');
  root.innerHTML = '<span id="testText">拖拽文件，查看报错和简历</span><span id="testSource">智联招聘的招聘信息</span><input id="testInput" placeholder="搜索文件" value="我的文件"><pre id="testCode">报错 文件</pre><div contenteditable="true" id="testUser">我的文件</div><button id="testButton" aria-label="选择项目">按钮</button>';
  window.document.body.append(root);
  await waitUntil(() => $('#testText').textContent.includes('拖曳'));
  assert.match($('#testText').textContent, /檔案.*錯誤訊息.*履歷/);
  assert.equal($('#testSource').textContent, '智聯招聘的徵才資訊');
  assert.match($('#testInput').placeholder, /搜尋檔案/);
  assert.equal($('#testInput').value, '我的文件');
  assert.equal($('#testCode').textContent, '报错 文件');
  assert.equal($('#testUser').textContent, '我的文件');
  $('#testButton').setAttribute('aria-label', '选择文件');
  $('#testButton').setAttribute('aria-label', '新建文件');
  await waitUntil(() => $('#testButton').getAttribute('aria-label').includes('檔案'));
  assert.equal($('#testButton').getAttribute('aria-label'), '新建檔案');
  $('#languageToggle').click();
  await waitUntil(() => window.document.documentElement.lang === 'zh-CN');
  assert.equal($('#testText').textContent, '拖拽文件，查看报错和简历');
  assert.equal($('#testButton').getAttribute('aria-label'), '新建文件');
  assert.equal($('#testInput').placeholder, '搜索文件');
  assert.equal($('#testInput').value, '我的文件');
  assert.deepEqual(app.errors, []);
  window.close();
});

test('繁体偏好重载，台湾用词可用于速查和全站搜索', async () => {
  const app = await setup(false, window => window.localStorage.setItem('display_language', JSON.stringify('traditional')));
  const { $, window } = app;
  await waitUntil(() => window.document.documentElement.lang === 'zh-Hant-TW');
  $('#navRail [data-view="cheatsheet"]').click();
  const input = $('#cheatSearch');
  input.value = '事件';
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  await waitUntil(() => $('#cheatSearchStatus').textContent.includes('找到'));
  assert.ok([...window.document.querySelectorAll('.cheat-item')].some(item => item.style.display !== 'none'));
  $('#searchButton').click();
  $('#searchInput').value = '變數';
  $('#searchInput').dispatchEvent(new window.Event('input', { bubbles: true }));
  await waitUntil(() => $('#searchResults .search-result'));
  assert.ok($('#searchResults .search-result'));
  assert.deepEqual(app.errors, []);
  window.close();
});

test('灵梦是默认角色：自动时间气泡可手动保留及关闭，并保存偏好', async () => {
  const app = await setup(false, window => {
    const timeout = window.setTimeout.bind(window), interval = window.setInterval.bind(window);
    window.setTimeout = (fn, ms, ...args) => timeout(fn, ms === 3500 ? 20 : ms === 12000 ? 100 : ms, ...args);
    window.setInterval = (fn, ms, ...args) => {
      if (ms === 300000) { window.__announcePetTime = fn; return 0; }
      return interval(fn, ms, ...args);
    };
  });
  const { $, window } = app;
  assert.equal($('#petSelect').value, 'reimu');
  await waitUntil(() => !$('#petBubble').hidden);
  assert.match($('#petMessage').textContent, /现在是.*陪你一起学习/);
  assert.match($('#petClock').textContent, /本地时间/);
  $('#petBubble').dispatchEvent(new window.Event('focusin', { bubbles: true }));
  await wait(150);
  assert.equal($('#petBubble').hidden, false);
  $('#petBubbleClose').click();
  $('#petAuto').checked = false;
  $('#petAuto').dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(JSON.parse(window.localStorage.getItem('study_pet')).autoBubble, false);
  window.__announcePetTime();
  assert.equal($('#petBubble').hidden, true);
  $('#petAuto').checked = true;
  $('#petAuto').dispatchEvent(new window.Event('change', { bubbles: true }));
  window.__announcePetTime();
  assert.equal($('#petBubble').hidden, false);
  await waitUntil(() => $('#petBubble').hidden);
  assert.deepEqual(app.errors, []);
  window.close();
});

test('灵梦互动表情、休息和减少动态效果', async () => {
  const app = await setup();
  const { $, window } = app;
  assert.match($('#petArt').src, /reimu\.png$/);
  $('#petCharacter').click();
  assert.match($('#petArt').src, /reimu-happy\.png$/);
  assert.match($('#petMessage').textContent, /[～♡✧]|\(/);
  $('#petSleep').click();
  assert.match($('#petArt').src, /reimu-bed\.png$/);
  $('#petCharacter').click();
  assert.match($('#petArt').src, /reimu-sit\.png$/);
  assert.deepEqual(app.errors, []);
  window.close();
  const reduced = await setup(true);
  reduced.$('#petCharacter').click();
  assert.match(reduced.$('#petArt').src, /reimu\.png$/);
  reduced.$('#petSleep').click();
  assert.match(reduced.$('#petArt').src, /reimu-bed\.png$/);
  reduced.window.close();
});

test('灵梦夜间被窝、揉眼起床、五分钟再睡及早晨自动醒来', async () => {
  const app = await setup(false, window => {
    const NativeDate = window.Date;
    window.__time = new NativeDate(2026, 2, 12, 20, 59, 0).getTime();
    window.Date = class extends NativeDate { constructor(...args) { super(...(args.length ? args : [window.__time])); } static now() { return window.__time; } };
    const interval = window.setInterval.bind(window), timeout = window.setTimeout.bind(window);
    window.setInterval = (fn, ms, ...args) => { if (ms === 30000) { window.__tickPet = fn; return 0; } return interval(fn, ms, ...args); };
    window.setTimeout = (fn, ms, ...args) => { if (ms === 300000) { window.__resleepPet = fn; return 0; } return timeout(fn, ms === 1100 ? 20 : ms === 2300 ? 50 : ms, ...args); };
  });
  const { $, window } = app;
  assert.ok(!$('#studyPet').classList.contains('is-sleeping'));
  window.__time += 60000; window.__tickPet();
  assert.ok($('#studyPet').classList.contains('is-sleeping'));
  assert.match($('#petArt').src, /reimu-bed\.png$/);
  $('#petCharacter').click();
  assert.match($('#petArt').src, /reimu-sit\.png$/);
  assert.match($('#petMessage').textContent, /揉揉眼睛/);
  await waitUntil(() => $('#petArt').src.endsWith('reimu-rub.png'));
  await waitUntil(() => $('#petArt').src.endsWith('reimu.png'));
  window.__time += 299999; window.__tickPet();
  assert.ok(!$('#studyPet').classList.contains('is-sleeping'));
  window.__time += 1; window.__resleepPet();
  assert.ok($('#studyPet').classList.contains('is-sleeping'));
  window.__time = new window.Date(2026, 2, 13, 6, 0, 0).getTime(); window.__tickPet();
  assert.ok(!$('#studyPet').classList.contains('is-sleeping'));
  assert.match($('#petMessage').textContent, /早安/);
  assert.deepEqual(app.errors, []);
  window.close();
});

test('白天长时间未操作才问候，操作后重置并遵守开关', async () => {
  const app = await setup(false, window => {
    const NativeDate = window.Date;
    window.__time = new NativeDate(2026, 2, 12, 10, 0, 0).getTime();
    window.Date = class extends NativeDate { constructor(...args) { super(...(args.length ? args : [window.__time])); } static now() { return window.__time; } };
    const interval = window.setInterval.bind(window);
    window.setInterval = (fn, ms, ...args) => { if (ms === 30000) { window.__tickPet = fn; return 0; } return interval(fn, ms, ...args); };
  });
  const { $, window } = app;
  window.__time += 9 * 60000; window.__tickPet();
  assert.equal($('#petBubble').hidden, true);
  window.__time += 60000; window.__tickPet();
  assert.match($('#petMessage').textContent, /你还在吗/);
  $('#petBubbleClose').click();
  window.__time += 4 * 60000; window.__tickPet();
  assert.equal($('#petBubble').hidden, true);
  window.__time += 60000; window.__tickPet();
  assert.equal($('#petBubble').hidden, false);
  $('#petBubbleClose').click();
  window.document.dispatchEvent(new window.Event('pointerdown', { bubbles: true }));
  window.__time += 9 * 60000; window.__tickPet();
  assert.equal($('#petBubble').hidden, true);
  $('#petAuto').checked = false; $('#petAuto').dispatchEvent(new window.Event('change', { bubbles: true }));
  window.__time += 20 * 60000; window.__tickPet();
  assert.equal($('#petBubble').hidden, true);
  assert.deepEqual(app.errors, []);
  window.close();
});

test('桌宠左键仅对话，右键和键盘打开独立功能菜单', async () => {
  const app = await setup();
  const { $, window } = app;
  const character = $('#petCharacter');
  character.click();
  assert.equal($('#petBubble').hidden, false);
  assert.equal($('#petMenu').hidden, true);
  assert.equal($('#petBubble #petSleep'), null);
  const context = new window.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
  character.dispatchEvent(context);
  assert.equal(context.defaultPrevented, true);
  assert.equal($('#petBubble').hidden, true);
  assert.equal($('#petMenu').hidden, false);
  $('#petSelect').value = 'rem';
  $('#petSelect').dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.match($('#petMenuStatus').textContent, /蕾姆/);
  $('#petMenuClose').click();
  character.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'F10', shiftKey: true, bubbles: true, cancelable: true }));
  assert.equal($('#petMenu').hidden, false);
  assert.equal(window.document.activeElement.id, 'petMenuClose');
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal($('#petMenu').hidden, true);
  assert.equal(window.document.activeElement, character);
  assert.deepEqual(app.errors, []);
  window.close();
});

test('桌宠触屏菜单按钮能打开菜单并在收起后隐藏', async () => {
  const app = await setup();
  const { $, window } = app;
  $('#petMenuToggle').click();
  assert.equal($('#petMenu').hidden, false);
  $('#petHide').click();
  assert.equal($('#petMenu').hidden, true);
  assert.equal($('#petMenuToggle').hidden, true);
  $('#petRestore').click();
  assert.equal($('#petMenuToggle').hidden, false);
  assert.deepEqual(app.errors, []);
  window.close();
});

test('损坏的打卡数据不会阻止首页载入，可重新打卡', async () => {
  const app = await setup(false, window => window.localStorage.setItem('frontend_checkin', JSON.stringify(null)));
  const { $, window } = app;
  assert.ok($('#view-home [data-checkin]'));
  $('#view-home [data-checkin]').click();
  const saved = JSON.parse(window.localStorage.getItem('frontend_checkin'));
  assert.equal(saved.streak, 1);
  assert.equal(saved.last, '2026-03-12');
  assert.deepEqual(app.errors, []);
  window.close();
});

test('桌宠图层自带尺寸边界，首页代码卡片背景不旋转', async () => {
  const app = await setup();
  const { $ } = app;
  assert.equal($('.pet-stage').style.position, 'relative');
  for (const id of ['petArt', 'petRig', 'petTransition']) {
    assert.equal($('#' + id).style.width, '100%');
    assert.equal($('#' + id).style.height, '100%');
  }
  assert.equal($('#petTransition').style.opacity, '0');
  const css = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
  const pseudo = css.match(/\.hero-code::before\s*\{([^}]*)\}/);
  assert.ok(pseudo);
  assert.doesNotMatch(pseudo[1], /rotate\(/);
  assert.deepEqual(app.errors, []);
  app.window.close();
});

test('灵梦对话语言可选择并保存，繁体转换不会修改日语', async () => {
  const app = await setup();
  const { $, window } = app;
  $('#languageToggle').click();
  await waitUntil(() => window.document.documentElement.lang === 'zh-Hant-TW');
  $('#petCharacter').dispatchEvent(new window.MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
  $('#petLanguage').value = 'mixed';
  $('#petLanguage').dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(JSON.parse(window.localStorage.getItem('study_pet')).chatLanguage, 'mixed');
  $('#petCharacter').click();
  await waitUntil(() => $('#petMessage span[lang="ja"]'));
  const japanese = $('#petMessage span[lang="ja"]').textContent;
  assert.equal(japanese, 'なでなで、ありがとう！');
  await waitUntil(() => $('#petMessage').textContent.includes('節奏'));
  $('#languageToggle').click();
  await waitUntil(() => window.document.documentElement.lang === 'zh-CN');
  assert.equal($('#petMessage span[lang="ja"]').textContent, japanese);
  assert.match($('#petMessage').textContent, /节奏/);
  assert.deepEqual(app.errors, []);
  window.close();
  const saved = await setup(false, w => w.localStorage.setItem('study_pet', JSON.stringify({ seen: true, character: 'reimu', chatLanguage: 'ja' })));
  assert.equal(saved.$('#petLanguage').value, 'ja');
  assert.ok(saved.$('#petMessage span[lang="ja"]'));
  saved.window.close();
});

test('关于页提供可点击 QQ 和邮箱，重置进度后仍可联系', async () => {
  const app = await setup();
  const { $, window } = app;
  $('#navRail [data-view="about"]').click();
  const qq = $('.site-contact .qq-direct');
  assert.equal(qq.textContent, '3847857197');
  assert.equal(new URL(qq.href).searchParams.get('uin'), '3847857197');
  assert.equal(new URL(qq.href).protocol, 'tencent:');
  assert.equal(new URL($('.site-contact a[href^="https://wpa.qq.com/"]').href).searchParams.get('uin'), '3847857197');
  assert.equal($('.site-contact a[href^="mailto:"]').getAttribute('href'), 'mailto:mask16467@gmail.com');
  $('#resetProgress').click();
  assert.ok($('.site-contact a[href^="https://wpa.qq.com/"]'));
  assert.deepEqual(app.errors, []);
  window.close();
});

test('灵梦待机时轮流眨眼和微笑，减少动态时不自动变换', async () => {
  for (const reduced of [false, true]) {
    const intervals = [];
    const app = await setup(reduced, w => {
      const original = w.setInterval.bind(w);
      w.setInterval = (fn, ms, ...args) => { intervals.push({ fn, ms }); return original(fn, ms, ...args); };
    });
    const tick = intervals.find(i => i.ms === 5000);
    assert.ok(tick);
    tick.fn();
    assert.match(app.$('#petArt').src, reduced ? /reimu\.png$/ : /reimu-blink\.png$/);
    tick.fn(); tick.fn();
    assert.match(app.$('#petArt').src, reduced ? /reimu\.png$/ : /reimu-happy\.png$/);
    assert.deepEqual(app.errors, []);
    app.window.close();
  }
});

test('资源地区随界面语言切换，也能手动选择并保存，保持折叠状态和焦点', async () => {
  const app = await setup();
  const { $, window } = app;
  $('#navRail [data-view="guides"]').click();
  assert.equal($('#guideRegion').value, 'auto');
  assert.match($('#view-guides').textContent, /中国大陆 · 先分清自考和软考/);
  assert.ok(!$('#view-guides').textContent.includes('台湾 · 训练与求职准备'));
  window.document.querySelectorAll('.guide-panel')[2].open = true;
  window.document.querySelectorAll('.guide-panel')[4].open = true;
  $('#languageToggle').click();
  await waitUntil(() => window.document.documentElement.lang === 'zh-Hant-TW');
  await waitUntil(() => $('#view-guides').textContent.includes('臺灣 · 訓練與求職準備'));
  assert.ok(window.document.querySelectorAll('.guide-panel')[2].open);
  assert.ok(window.document.querySelectorAll('.guide-panel')[4].open);
  assert.ok(!$('#view-guides').textContent.includes('先分清自考和軟考'));
  $('#guideRegion').value = 'hongkong';
  $('#guideRegion').dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(JSON.parse(window.localStorage.getItem('guide_region')), 'hongkong');
  assert.equal(window.document.activeElement, $('#guideRegion'));
  assert.ok(window.document.querySelectorAll('.guide-panel')[4].open);
  assert.ok($('#view-guides a[href*="erb.org"]'));
  $('#languageToggle').click();
  await waitUntil(() => window.document.documentElement.lang === 'zh-CN');
  assert.equal($('#guideRegion').value, 'hongkong');
  assert.ok($('#view-guides a[href*="erb.org"]'));
  assert.deepEqual(app.errors, []);
  window.close();
  const saved = await setup(false, w => w.localStorage.setItem('guide_region', JSON.stringify('macau')));
  saved.$('#navRail [data-view="guides"]').click();
  assert.equal(saved.$('#guideRegion').value, 'macau');
  assert.ok(saved.$('#view-guides a[href*="dsal.gov.mo"]'));
  saved.window.close();
});

test('纸笺侧栏独立可开关，收起桌宠后从侧栏恢复，并支持键盘和繁体', async () => {
  const app = await setup();
  const { window, $ } = app;
  assert.equal(window.document.querySelectorAll('.letter-paper').length, 18);
  $('#lettersTab').click();
  assert.equal($('#lettersOverlay').hidden, false);
  assert.equal(window.document.activeElement.id, 'lettersClose');
  assert.equal($('#lettersTab').getAttribute('aria-expanded'), 'true');
  assert.equal($('#lettersPet').hidden, true);
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal($('#lettersOverlay').hidden, true);
  $('#petHide').click();
  assert.equal($('#lettersOverlay').hidden, false);
  assert.equal($('#lettersPet').hidden, false);
  assert.equal(window.document.activeElement.id, 'petRestore');
  $('#petRestore').click();
  assert.equal($('#lettersOverlay').hidden, true);
  assert.equal($('#petCharacter').hidden, false);
  assert.equal(window.document.activeElement.id, 'petCharacter');
  $('#languageToggle').click();
  await waitUntil(() => window.document.documentElement.lang === 'zh-Hant-TW');
  $('#lettersTab').click();
  await waitUntil(() => $('#lettersTitle').textContent.includes('給你的一封信'));
  assert.equal($('#lettersOverlay').hidden, false);
  $('#lettersClose').click();
  assert.deepEqual(app.errors, []);
  window.close();
  const saved = await setup(false, w => w.localStorage.setItem('study_pet', JSON.stringify({ seen: true, collapsed: true })));
  assert.equal(saved.$('#lettersOverlay').hidden, true);
  saved.$('#lettersTab').click();
  assert.equal(saved.$('#lettersPet').hidden, false);
  saved.$('#petRestore').click();
  assert.equal(saved.$('#petCharacter').hidden, false);
  saved.window.close();
});

test('离开速查表时取消未完成的详情动画', async () => {
  const animations = [];
  const app = await setup(false, w => {
    w.HTMLElement.prototype.animate = function () {
      const animation = { canceled: false, onfinish: null, cancel() { this.canceled = true; } };
      if (this.classList.contains('cheat-detail')) animations.push(animation);
      return animation;
    };
  });
  app.$('#navRail [data-view="cheatsheet"]').click();
  app.$('.cheat-head').click();
  assert.equal(animations.length, 1);
  app.$('#navRail [data-view="home"]').click();
  assert.equal(animations[0].canceled, true);
  assert.equal(app.$('#view-cheatsheet').children.length, 0);
  app.window.close();
});

test('练习场反复进入退出不累积全局监听', async () => {
  let tracked;
  const app = await setup(false, w => {
    tracked = new Map();
    for (const [target, type] of [[w.document, 'pointerdown'], [w, 'message'], [w, 'beforeunload']]) {
      const listeners = new Set(); tracked.set(type, listeners);
      const add = target.addEventListener, remove = target.removeEventListener;
      target.addEventListener = function (name, listener, options) { if (name === type) listeners.add(listener); return add.call(this, name, listener, options); };
      target.removeEventListener = function (name, listener, options) { if (name === type) listeners.delete(listener); return remove.call(this, name, listener, options); };
    }
  });
  const baseline = [...tracked.values()].map(listeners => listeners.size);
  for (let i = 0; i < 5; i++) {
    app.$('#navRail [data-view="playground"]').click();
    assert.deepEqual([...tracked.values()].map(listeners => listeners.size), baseline.map(size => size + 1));
    app.$('#navRail [data-view="home"]').click();
    assert.deepEqual([...tracked.values()].map(listeners => listeners.size), baseline);
  }
  app.window.close();
});
