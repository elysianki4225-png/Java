import { esc } from "./escape.js";

/* ---------- 代码高亮（简易词法） ---------- */
const JAVA_KW = new Set(("public private protected static final void int double float long short byte char boolean " +
  "class interface extends implements new if else for while do switch case default break continue return " +
  "import package this super try catch finally throw throws abstract enum record var null true false " +
  "instanceof yield synchronized volatile transient native strictfp const goto").split(" "));
const JAVA_TYPE = new Set(("String System Scanner ArrayList HashMap List Map Set Integer Double Float Long " +
  "Boolean Character Object Math LocalDate LocalTime LocalDateTime Path Paths Files Period Duration Stream " +
  "Optional Runnable Thread Executor Executors Random StringBuilder").split(" "));

/** @param {string} code */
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

/** @param {string} code @param {string} [lang] @param {string} [cap] */
function codeBlock(code, lang, cap) {
  return '<div class="code-block">' +
    '<div class="code-block__bar"><span class="lang">' + (lang || "java") + '</span>' +
    '<button class="copy-btn" data-copy-code><span class="icon" data-icon="copy"></span>复制</button></div>' +
    '<pre><code>' + highlightJava(code) + "</code></pre>" +
    (cap ? '<div class="code-block__bar" style="background:transparent;border-top:1px solid var(--md-sys-color-outline-variant)"><span>' + esc(cap) + "</span></div>" : "") +
    "</div>";
}


export { highlightJava, codeBlock };
