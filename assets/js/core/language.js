import { LS } from './dom.js';
import { taiwanTerms, mainlandSearchTerms } from './locale-terms.js';

// 用戶內容、程式碼和命令一律保留；輸入欄位本身不轉換，只轉站方提供的提示屬性。
const excluded = 'pre, code, kbd, script, style, .hero-code__body, .hero-code__result strong, #editorMount .cm-content, #editorMount .cm-gutters, #editorMount .cm-completionLabel, #fileList, #activeFile, #playConsole, #inspectorResult, iframe, [contenteditable], [data-no-localize]';
const originals = new WeakMap();
const attrs = new WeakMap();
let convert, simplify, traditional = false, desired = false, observer;
const attributes = ['aria-label', 'aria-description', 'aria-valuetext', 'title', 'placeholder', 'alt'];
function protectedNode(node) {
  const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  return !el || !!el.closest(excluded) || (node.nodeType === Node.TEXT_NODE && !!el.closest('textarea, input, #projectSelect'));
}
function localize(value) { return taiwanTerms(convert(value)); }
function applyAttribute(node, name, changed = false) {
  if (protectedNode(node)) return;
  let saved = attrs.get(node);
  if (changed && saved) delete saved[name];
  if (!node.hasAttribute(name)) return;
  if (!saved) { saved = {}; attrs.set(node, saved); }
  if (!(name in saved)) saved[name] = node.getAttribute(name);
  const next = traditional ? localize(saved[name]) : saved[name];
  if (node.getAttribute(name) !== next) node.setAttribute(name, next);
}
function applyNode(node) {
  if (protectedNode(node)) return;
  if (node.nodeType === Node.TEXT_NODE) {
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    const value = originals.get(node);
    const next = traditional ? localize(value) : value;
    if (node.nodeValue !== next) node.nodeValue = next;
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    for (const name of attributes) applyAttribute(node, name);
    for (const child of node.childNodes) applyNode(child);
  }
}
function observe() { observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes }); }
function handleRecords(records) {
  // 一批记录可能多次涉及同一节点；先读取最终源值，再处理新增子树，避免把转换结果当成源文。
  const changedText = new Set(), changedAttributes = new Map(), added = [];
  for (const record of records) {
    if (record.type === 'characterData') changedText.add(record.target);
    else if (record.type === 'attributes') {
      if (!changedAttributes.has(record.target)) changedAttributes.set(record.target, new Set());
      changedAttributes.get(record.target).add(record.attributeName);
    } else if (traditional) added.push(...record.addedNodes);
  }
  for (const node of changedText) { originals.delete(node); if (traditional) applyNode(node); }
  for (const [node, names] of changedAttributes) for (const name of names) applyAttribute(node, name, true);
  for (const node of added) applyNode(node);
}
function refresh() {
  const pending = observer.takeRecords();
  observer.disconnect();
  handleRecords(pending);
  applyNode(document.documentElement);
  document.documentElement.lang = traditional ? 'zh-Hant-TW' : 'zh-CN';
  const button = document.getElementById('languageToggle');
  if (button) { button.textContent = traditional ? '简体' : '繁體'; button.setAttribute('aria-label', traditional ? '切換為大陸簡體中文' : '切换为台湾繁体中文'); }
  observe();
}
async function load() {
  if (convert) return;
  const opencc = await import('opencc-js');
  convert = opencc.Converter({ from: 'cn', to: 'twp' });
  simplify = opencc.Converter({ from: 'twp', to: 'cn' });
}
export function normalizeSearch(text) { return simplify ? simplify(mainlandSearchTerms(text)) : text; }
export function initLanguage() {
  observer = new MutationObserver(records => {
    observer.disconnect();
    handleRecords(records);
    observe();
  });
  observe();
  const button = document.getElementById('languageToggle');
  async function setLanguage(value) {
    desired = value;
    try {
      if (value) await load();
      if (desired !== value) return;
      traditional = value;
      LS.set('display_language', value ? 'traditional' : 'simplified');
      refresh();
      document.dispatchEvent(new CustomEvent('displaylanguagechange', { detail: { language: value ? 'traditional' : 'simplified' } }));
    } catch (error) { desired = traditional; console.error('语言资源加载失败', error); }
  }
  button.addEventListener('click', () => setLanguage(!desired));
  if (LS.get('display_language', 'simplified') === 'traditional') setLanguage(true);
}
