import { basicSetup } from 'codemirror';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { json } from '@codemirror/lang-json';
import { javascript, javascriptLanguage, typescriptLanguage } from '@codemirror/lang-javascript';
import { snippet, startCompletion } from '@codemirror/autocomplete';
import { syntaxTree, syntaxHighlighting, HighlightStyle } from '@codemirror/language';
import { linter, lintGutter } from '@codemirror/lint';
import { indentWithTab, undo, redo } from '@codemirror/commands';
import { openSearchPanel } from '@codemirror/search';
import { tags } from '@lezer/highlight';

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.modifier, tags.controlKeyword], color: 'var(--editor-purple)' },
  { tag: [tags.tagName, tags.propertyName], color: 'var(--editor-blue)' },
  { tag: [tags.string, tags.attributeValue], color: 'var(--editor-green)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--editor-orange)' },
  { tag: [tags.comment], color: 'var(--editor-muted)', fontStyle: 'italic' },
  { tag: [tags.attributeName, tags.variableName], color: 'var(--editor-text)' },
  { tag: [tags.function(tags.variableName)], color: 'var(--editor-blue)' }
]);

// 为常见浏览器 API 提供可插入、可继续编辑的补全；局部变量仍由编辑器默认补全。
function browserCompletions(context) {
  const word = context.matchBefore(/[\w$]*/);
  const prefix = context.state.sliceDoc(Math.max(0, word.from - 30), word.from);
  let options;
  if (/document\.$/.test(prefix)) {
    options = [
      { label: 'querySelector', type: 'method', detail: '查找元素', apply: snippet('querySelector("${selector}")') },
      { label: 'querySelectorAll', type: 'method', detail: '查找多个元素', apply: snippet('querySelectorAll("${selector}")') },
      { label: 'createElement', type: 'method', detail: '创建元素', apply: snippet('createElement("${tag}")') },
      { label: 'getElementById', type: 'method', detail: '按 id 查找', apply: snippet('getElementById("${id}")') }
    ];
  } else if (/console\.$/.test(prefix)) {
    options = ['log', 'warn', 'error', 'info'].map(label => ({ label, type: 'method', detail: '控制台输出', apply: snippet(label + '(${value})') }));
  } else if (/\.$/.test(prefix)) {
    options = [
      { label: 'addEventListener', type: 'method', detail: '监听事件', apply: snippet('addEventListener("${event}", () => {\n  ${}\n})') },
      { label: 'textContent', type: 'property', detail: '文本内容' },
      { label: 'classList', type: 'property', detail: '元素的类名列表' },
      { label: 'value', type: 'property', detail: '输入值' }
    ];
  } else {
    if (!context.explicit && word.from === word.to) return null;
    options = [
      { label: 'document', type: 'variable', detail: '当前页面' },
      { label: 'console', type: 'variable', detail: '浏览器控制台' },
      { label: 'const', type: 'keyword', detail: '声明常量' },
      { label: 'let', type: 'keyword', detail: '声明变量' },
      { label: 'function', type: 'keyword', detail: '声明函数' }
    ];
  }
  return { from: word.from, options, validFor: /^[\w$]*$/ };
}

function extension(file) { return file.split('.').pop().toLowerCase(); }
function languageFor(file) {
  const ext = extension(file);
  if (ext === 'html') return html();
  if (ext === 'css') return css();
  if (ext === 'json') return json();
  if (ext === 'js' || ext === 'mjs' || ext === 'ts') return javascript({ typescript: ext === 'ts' });
  return [];
}

// Lezer 语法树只提示可能的语法问题，不宣称完整类型或语义检查。
function syntaxIssues(view) {
  const errors = [];
  syntaxTree(view.state).iterate({ enter(node) {
    if (node.type.isError && errors.length < 50) {
      const from = Math.min(node.from, view.state.doc.length);
      errors.push({ from, to: Math.min(Math.max(node.to, from + 1), view.state.doc.length), severity: 'error', message: '可能存在语法问题，请检查附近的标点、括号或代码结构。' });
    }
  }});
  return errors;
}

function createEditor({ parent, file: initialFile, content, onChange, onRun, onCursor }) {
  const language = new Compartment();
  const label = new Compartment();
  const tabKey = new Compartment();
  const editable = new Compartment();
  const readOnly = new Compartment();
  const states = new Map();
  let file = initialFile, tabIndent = false;
  function makeState(name, text) {
    return EditorState.create({ doc: text, extensions: [
      basicSetup, javascriptLanguage.data.of({ autocomplete: browserCompletions }), typescriptLanguage.data.of({ autocomplete: browserCompletions }), EditorState.phrases.of({
        'Find': '查找', 'Replace': '替换', 'next': '下一个', 'previous': '上一个', 'all': '全选',
        'match case': '区分大小写', 'regexp': '正则表达式', 'by word': '全词匹配',
        'replace': '替换', 'replace all': '全部替换', 'close': '关闭', 'Go to line': '跳转到行',
        'go': '跳转', 'Completions': '代码补全', 'Diagnostics': '问题', 'No diagnostics': '没有发现语法问题'
      }), language.of(languageFor(name)),
      label.of(EditorView.contentAttributes.of({ 'aria-label': name + ' 代码编辑区' })),
      tabKey.of(tabIndent ? keymap.of([indentWithTab]) : []), editable.of(EditorView.editable.of(true)), readOnly.of(EditorState.readOnly.of(false)), syntaxHighlighting(highlight), lintGutter(), linter(syntaxIssues, { delay: 700 }),
      EditorView.lineWrapping,
      keymap.of([{ key: 'Mod-Enter', run: () => { onRun(); return true; } }]),
      EditorView.updateListener.of(update => {
        if (update.docChanged) onChange(file, update.state.doc.toString());
        if (update.docChanged || update.selectionSet) reportCursor(update.state);
      })
    ] });
  }
  function reportCursor(state) {
    const pos = state.selection.main.head, line = state.doc.lineAt(pos);
    onCursor(line.number, pos - line.from + 1);
  }
  const view = new EditorView({ state: makeState(file, content), parent });
  return {
    view,
    switchFile(name, text) {
      if (name === file) return;
      states.delete(file); states.set(file, view.state);
      while (states.size > 4) states.delete(states.keys().next().value);
      file = name;
      const cached = states.get(file);
      view.setState(cached && cached.doc.toString() === text ? cached : makeState(file, text));
      view.dispatch({ effects: [language.reconfigure(languageFor(file)), tabKey.reconfigure(tabIndent ? keymap.of([indentWithTab]) : [])] });
      reportCursor(view.state);
    },
    replace(text) { view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } }); },
    reset(name, text) { states.clear(); file = name; view.setState(makeState(file, text)); reportCursor(view.state); },
    setTabIndent(enabled) { tabIndent = enabled; view.dispatch({ effects: tabKey.reconfigure(enabled ? keymap.of([indentWithTab]) : []) }); },
    setEditable(enabled) { view.dispatch({ effects: [editable.reconfigure(EditorView.editable.of(enabled)), readOnly.reconfigure(EditorState.readOnly.of(!enabled))] }); },
    undo() { undo(view); }, redo() { redo(view); }, search() { openSearchPanel(view); },
    complete() { view.focus(); startCompletion(view); },
    destroy() { states.clear(); view.destroy(); }
  };
}
export { createEditor };
