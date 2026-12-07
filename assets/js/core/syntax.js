import { esc } from './escape.js';

// 保留原始代码文本。不同语言不混用错误的词法规则；复制时直接读取文本。
/** @param {string} code @param {string} [lang] @param {string} [cap] */
function codeBlock(code, lang = 'text', cap) {
  return '<div class="code-block">' +
    '<div class="code-block__bar"><span class="lang">' + esc(lang) + '</span>' +
    '<button class="copy-btn" data-copy-code><span class="icon" data-icon="copy"></span>复制</button></div>' +
    '<pre><code>' + esc(code) + '</code></pre>' +
    (cap ? '<div class="code-block__bar" style="background:transparent;border-top:1px solid var(--md-sys-color-outline-variant)"><span>' + esc(cap) + '</span></div>' : '') +
    '</div>';
}
export { codeBlock };
