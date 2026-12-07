import { parse, parseFragment, serialize } from 'parse5';
import { previewHead } from './preview.js';
import * as esbuild from 'esbuild-wasm/esm/browser';
import wasmURL from 'esbuild-wasm/esbuild.wasm?url';

let initialized, activeBuilds = 0, stopRequested = false;
async function ensureCompiler() {
  if (!initialized) initialized = esbuild.initialize({ wasmURL, worker: true }).catch(error => { initialized = null; throw error; });
  return initialized;
}
export function stopCompiler() {
  stopRequested = true;
  if (initialized && activeBuilds === 0) { esbuild.stop(); initialized = null; }
}

function resolvePath(base, relative, files) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|\/|#)/i.test(relative) || /[?#\\]/.test(relative)) throw new Error('只支持项目内的相对路径：' + relative);
  const segments = base ? base.split('/').slice(0, -1) : [];
  for (const part of relative.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') { if (!segments.length) throw new Error('路径不能超出当前项目：' + relative); segments.pop(); }
    else segments.push(part);
  }
  const target = segments.join('/');
  const possible = [target, ...['.js', '.ts', '.mjs', '.json', '.css', '.txt', '/index.js', '/index.ts'].map(ext => target + ext)];
  const found = possible.find(path => files.has(path));
  if (!found) throw new Error('找不到文件：' + relative + (base ? '（引用自 ' + base + '）' : ''));
  return found;
}
function loaderFor(path) {
  const ext = path.split('.').pop().toLowerCase();
  return ({ js: 'js', mjs: 'js', ts: 'ts', css: 'css', json: 'json', txt: 'text' })[ext];
}
function attr(node, name) { return node.attrs?.find(item => item.name === name)?.value; }
function replaceAttr(node, name, value) { node.attrs = node.attrs.filter(item => item.name !== name); if (value != null) node.attrs.push({ name, value }); }
function visit(node, result) { if (node.tagName === 'script' && attr(node, 'src')) result.push(node); if (node.tagName === 'link' && (attr(node, 'rel') || '').toLowerCase().split(/\s+/).includes('stylesheet') && attr(node, 'href')) result.push(node); for (const child of node.childNodes || []) visit(child, result); }

async function buildProjectInner(records, token) {
  const files = new Map(records.map(file => [file.path, file.content]));
  if (!files.has('index.html')) throw new Error('找不到入口 index.html。请创建一个 index.html 文件后再运行。');
  if (records.length > 1000 || records.reduce((total, file) => total + file.content.length, 0) > 5_000_000) throw new Error('项目过大：预览最多处理 1000 个文件、共 500 万字符。请拆分项目。');
  const doc = parse(files.get('index.html'));
  const root = doc.childNodes.find(node => node.tagName === 'html');
  const head = root.childNodes.find(node => node.tagName === 'head');
  const nodes = []; visit(doc, nodes);
  if (nodes.length) await ensureCompiler();
  const plugin = { name: 'project-files', setup(build) {
    build.onResolve({ filter: /.*/ }, args => {
      try {
        const path = args.kind === 'entry-point' ? args.path : resolvePath(args.importer, args.path, files);
        if (!files.has(path)) throw new Error('找不到文件：' + path);
        return { path, namespace: 'project' };
      } catch (error) { return { errors: [{ text: error.message }] }; }
    });
    build.onLoad({ filter: /.*/, namespace: 'project' }, args => {
      const loader = loaderFor(args.path);
      if (!loader) return { errors: [{ text: '不能在脚本或样式中导入此类型：' + args.path }] };
      return { contents: files.get(args.path), loader, resolveDir: '/' };
    });
  }};
  for (const node of nodes) {
    const isScript = node.tagName === 'script';
    const path = resolvePath('index.html', attr(node, isScript ? 'src' : 'href'), files);
    const loader = loaderFor(path);
    if (isScript && !['js', 'ts'].includes(loader)) throw new Error('脚本引用必须是 JS 或 TS 文件：' + path);
    if (!isScript && loader !== 'css') throw new Error('样式表引用必须是 CSS 文件：' + path);
    const result = await esbuild.build({ entryPoints: [path], bundle: true, write: false, outdir: '/out', format: 'iife', platform: 'browser', target: 'es2020', plugins: [plugin], logLevel: 'silent' });
    if (isScript) {
      const js = result.outputFiles.find(file => file.path.endsWith('.js'));
      const css = result.outputFiles.find(file => file.path.endsWith('.css'));
      if (css) {
        const style = parseFragment('<style></style>').childNodes[0];
        style.childNodes = [{ nodeName: '#text', value: css.text.replace(/<\/style/gi, '<\\/style'), parentNode: style }];
        style.parentNode = head; head.childNodes.push(style);
      }
      replaceAttr(node, 'src', null);
      // 保留 module 的延迟执行行为，避免在 head 中访问尚未解析的 body。
      if (attr(node, 'defer') !== undefined) replaceAttr(node, 'type', 'module');
      node.childNodes = [{ nodeName: '#text', value: js.text.replace(/<\/script/gi, '<\\/script'), parentNode: node }];
    } else {
      const css = result.outputFiles.find(file => file.path.endsWith('.css'));
      node.tagName = 'style'; node.nodeName = 'style'; node.attrs = [];
      node.childNodes = [{ nodeName: '#text', value: css.text.replace(/<\/style/gi, '<\\/style'), parentNode: node }];
    }
  }
  if (token) {
    const protection = parseFragment(previewHead(token)).childNodes;
    for (const node of protection) node.parentNode = head;
    head.childNodes.unshift(...protection);
  }
  return serialize(doc);
}

export async function buildProject(records, token) {
  activeBuilds++; stopRequested = false;
  try { return await buildProjectInner(records, token); }
  finally { activeBuilds--; if (stopRequested && activeBuilds === 0 && initialized) { esbuild.stop(); initialized = null; } }
}
