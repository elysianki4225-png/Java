import { $, esc } from './dom.js';
import { Icons } from '../icons.js';

const defaults = {
  html: '<main>\n  <h1>你好，前端！</h1>\n  <p>这是我亲手制作的网页。</p>\n  <button id="add" type="button">点击次数：0</button>\n</main>',
  css: 'body { font-family: system-ui, sans-serif; padding: 24px; }\nh1 { color: #4264ce; }\nbutton { padding: 10px 16px; cursor: pointer; }',
  js: 'const button = document.querySelector("#add");\nlet count = 0;\nbutton.addEventListener("click", () => {\n  count += 1;\n  button.textContent = "点击次数：" + count;\n});'
};
let draft = { ...defaults };

function makeDocument({ html, css, js }) {
  // 代码只在没有同源权限的沙箱 iframe 中执行；限制常规网络请求和表单提交，但不能阻止所有导航或资源耗尽。
  const safeCss = css.replace(/<\/style/gi, '<\\/style');
  const safeJs = js.replace(/<\/script/gi, '<\\/script');
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">' +
    '<style>' + safeCss + '</style></head><body>' + html +
    '<script>window.addEventListener("error",function(e){var p=document.createElement("pre");p.textContent="运行错误："+e.message;p.style.color="#b00020";document.body.appendChild(p)});<\/script>' +
    '<script>' + safeJs + '<\/script></body></html>';
}
function renderPlayground() {
  const host = $('#view-playground');
  host.innerHTML = '<div class="section-title"><span class="icon" data-icon="terminal"></span><h2>前端练习场</h2></div>' +
    '<p class="muted">HTML 写内容，CSS 写样式，JavaScript 写交互。修改后点击“运行预览”；示例中的 console 输出可在浏览器开发者工具查看。</p>' +
    '<div class="callout callout--tip"><span class="icon" data-icon="info"></span><div>预览运行在隔离的沙箱中，常规网络请求和表单提交受到限制；只运行可信的简单示例，不支持 JSX、TypeScript 或多文件项目。页面导航或无限循环仍可能产生影响，请勿运行陌生代码。</div></div>' +
    '<div class="editor-grid">' + ['html', 'css', 'js'].map((key) =>
      '<div class="field"><label for="editor-' + key + '">' + (key === 'js' ? 'JavaScript' : key.toUpperCase()) + '</label>' +
      '<textarea id="editor-' + key + '" class="play-editor" spellcheck="false">' + esc(draft[key]) + '</textarea></div>').join('') + '</div>' +
    '<div class="play-actions"><button class="filled-button" id="previewRun"><span class="icon" data-icon="play"></span>运行预览</button>' +
    '<button class="outlined-button" id="previewReset"><span class="icon" data-icon="refresh"></span>恢复示例</button></div>' +
    '<div class="preview-heading"><h3>预览结果</h3><span class="muted">独立沙箱</span></div>' +
    '<iframe id="previewFrame" title="前端代码预览" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>';
  Icons.paint(host);
  const editors = ['html', 'css', 'js'];
  function update() {
    for (const key of editors) draft[key] = $('#editor-' + key).value;
    $('#previewFrame').srcdoc = makeDocument(draft);
  }
  for (const key of editors) $('#editor-' + key).addEventListener('input', (event) => { draft[key] = event.target.value; });
  $('#previewRun').addEventListener('click', update);
  $('#previewReset').addEventListener('click', () => {
    draft = { ...defaults };
    for (const key of editors) $('#editor-' + key).value = draft[key];
    update();
  });
  update();
}
function disposePlayground() {
  // 丢弃 iframe 后，预览中的脚本和事件监听器也随之销毁。
  $('#view-playground').replaceChildren();
}
export { renderPlayground, disposePlayground };
