// 预览脚本运行在不具备同源权限的 iframe 中；消息仅作为文本展示。
function previewHead(token) {
  const csp = token ? '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">' : '';
  const bridge = token ? `<script>
    (function () {
      const token = ${JSON.stringify(token)};
      const send = (level, text) => parent.postMessage({source:'frontend-playground', token, level, text:String(text).slice(0,14000)}, '*');
      const show = (value) => { try { if (typeof value === 'string') return value; if (value instanceof Error) return value.name + ': ' + value.message; return JSON.stringify(value) ?? String(value); } catch { return String(value); } };
      ['log','info','warn','error'].forEach((level) => {
        const original = console[level].bind(console);
        console[level] = (...args) => { send(level, args.map(show).join(' ')); original(...args); };
      });
      let picking = false;
      window.addEventListener('message', e => {
        if (e.source === parent && e.data && e.data.source === 'frontend-playground-host' && e.data.token === token && e.data.action === 'pick') picking = true;
      });
      document.addEventListener('click', e => {
        if (!picking) return;
        picking = false; e.preventDefault(); e.stopImmediatePropagation();
        const node = e.target;
        if (!(node instanceof Element)) return;
        const styles = getComputedStyle(node);
        const names = ['display','position','width','height','margin','padding','color','background-color','font-size','line-height','border','box-sizing'];
        const css = names.map(name => name + ': ' + styles.getPropertyValue(name) + ';').join('\\n');
        send('inspect', JSON.stringify({ html: node.outerHTML.slice(0, 1000), css }));
      }, true);
      window.addEventListener('error', e => send('error', e.message + (e.lineno ? '（预览文档第 ' + e.lineno + ' 行）' : '')));
      window.addEventListener('unhandledrejection', e => send('error', '未处理的异步错误：' + show(e.reason)));
      window.addEventListener('load', () => send('ready', '预览已更新'));
    })();
  <\/script>` : '';
  return csp + bridge;
}
function makeDocument({ html, css, js }, token = null) {
  const safeCss = css.replace(/<\/style/gi, '<\\/style');
  const safeJs = js.replace(/<\/script/gi, '<\\/script');
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' + previewHead(token) +
    '<style>' + safeCss + '</style></head><body>' + html + '<script>' + safeJs + '<\/script></body></html>';
}
export { makeDocument, previewHead };
