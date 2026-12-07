import { openDB } from 'idb';
import { examples } from './examples.js';

const DB_NAME = 'frontend-playground-projects';
const LEGACY_KEY = 'frontend_playground_v2';
let dbPromise;

export function normalizeFileName(name) {
  const path = name.trim();
  if (!path || path.length > 200 || /[\\\\\u0000-\u001f?#:]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..')) throw new Error('请使用相对路径，例如 src/app.js；不要使用空目录名、.. 或特殊字符。');
  if (!/\.(html|css|js|mjs|ts|json|txt)$/i.test(path)) throw new Error('支持的文件类型：.html、.css、.js、.mjs、.ts、.json、.txt。');
  return path;
}
function validateName(name) {
  const value = name.trim();
  if (!value || value.length > 80) throw new Error('项目名不能为空，最多 80 个字符。');
  return value;
}
function starterFiles(example) {
  const script = example.mode === 'typescript' ? 'script.ts' : 'script.js';
  return [
    { path: 'index.html', content: '<!doctype html>\n<html lang="zh-CN">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <link rel="stylesheet" href="./style.css">\n  <title>我的网页</title>\n</head>\n<body>\n' + example.html + '\n  <script type="module" src="./' + script + '"></script>\n</body>\n</html>' },
    { path: 'style.css', content: example.css }, { path: script, content: example.js }
  ];
}
function id() { return globalThis.crypto.randomUUID(); }
export async function getDB() {
  if (!dbPromise) dbPromise = openDB(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore('projects', { keyPath: 'id' });
      db.createObjectStore('files', { keyPath: ['projectId', 'path'] });
      db.createObjectStore('settings');
    },
    blocking() { if (dbPromise) dbPromise.then(db => db.close()); dbPromise = null; },
    terminated() { dbPromise = null; }
  }).catch(error => { dbPromise = null; throw error; });
  return dbPromise;
}
export async function initializeProjects() {
  const db = await getDB();
  // 初始化标志和默认项目同一事务写入。删除所有项目之后不自动重建。
  const tx = db.transaction(['projects', 'files', 'settings'], 'readwrite');
  const settings = tx.objectStore('settings');
  if (!await settings.get('initialized')) {
    let initial = examples.hello;
    try {
      const old = JSON.parse(localStorage.getItem(LEGACY_KEY));
      if (old && ['html', 'css', 'js'].every(key => typeof old[key] === 'string') && ['typescript', 'javascript'].includes(old.mode)) initial = old;
    } catch { /* 无旧草稿时使用示例 */ }
    const projectId = id(), time = Date.now();
    await tx.objectStore('projects').add({ id: projectId, name: '我的第一个项目', createdAt: time, updatedAt: time });
    for (const file of starterFiles(initial)) await tx.objectStore('files').add({ ...file, projectId, version: 1 });
    await settings.put(true, 'initialized');
  }
  await tx.done;
}
export async function listProjects() {
  const db = await getDB();
  return (await db.getAll('projects')).sort((a, b) => b.updatedAt - a.updatedAt || a.name.localeCompare(b.name));
}
export async function createProject(name, files = starterFiles(examples.hello)) {
  const cleanName = validateName(name);
  if (!Array.isArray(files) || files.length > 1000) throw new Error('项目文件数量不能超过 1000。');
  const clean = files.map(file => {
    const path = normalizeFileName(file.path);
    if (typeof file.content !== 'string' || file.content.length > 2_000_000) throw new Error('单个文件不能超过 200 万字符。');
    return { path, content: file.content };
  });
  if (new Set(clean.map(file => file.path)).size !== clean.length) throw new Error('项目里存在重名文件。');
  const projectId = id(), time = Date.now(), db = await getDB();
  const tx = db.transaction(['projects', 'files'], 'readwrite');
  await tx.objectStore('projects').add({ id: projectId, name: cleanName, createdAt: time, updatedAt: time });
  for (const file of clean) await tx.objectStore('files').add({ ...file, projectId, version: 1 });
  await tx.done; return projectId;
}
export async function renameProject(projectId, name) {
  const cleanName = validateName(name);
  const db = await getDB(), tx = db.transaction('projects', 'readwrite'), store = tx.store;
  const project = await store.get(projectId); if (!project) { await tx.done; throw new Error('项目不存在。'); }
  project.name = cleanName; project.updatedAt = Date.now(); await store.put(project); await tx.done;
}
export async function listFiles(projectId) {
  const db = await getDB();
  const keys = await db.getAllKeys('files', IDBKeyRange.bound([projectId, ''], [projectId, '\uffff']));
  return keys.map(key => key[1]);
}
export async function readFileRecord(projectId, path) {
  const db = await getDB(); const record = await db.get('files', [projectId, path]);
  if (!record) throw new Error('文件不存在，可能已被删除。');
  return { content: record.content, version: record.version || 1 };
}
export async function readFile(projectId, path) { return (await readFileRecord(projectId, path)).content; }
export async function writeFile(projectId, path, content, create = false, expectedVersion = null) {
  normalizeFileName(path);
  if (typeof content !== 'string' || content.length > 2_000_000) throw new Error('单个文件不能超过 200 万字符，请拆分或导出备份。');
  const db = await getDB(), tx = db.transaction(['projects', 'files'], 'readwrite');
  const projects = tx.objectStore('projects'), files = tx.objectStore('files');
  const project = await projects.get(projectId); if (!project) { tx.abort(); await tx.done.catch(() => {}); throw new Error('项目不存在，无法保存。'); }
  const existing = await files.get([projectId, path]);
  if (create && existing) { tx.abort(); await tx.done.catch(() => {}); throw new Error('文件名已存在。'); }
  if (create && await files.count(IDBKeyRange.bound([projectId, ''], [projectId, '\uffff'])) >= 1000) { tx.abort(); await tx.done.catch(() => {}); throw new Error('项目文件数量不能超过 1000。'); }
  if (!create && !existing) { tx.abort(); await tx.done.catch(() => {}); throw new Error('文件不存在，无法保存。'); }
  if (!create && expectedVersion !== null && (existing.version || 1) !== expectedVersion) { tx.abort(); await tx.done.catch(() => {}); throw new Error('文件已在其他标签页修改，当前内容尚未保存。请先复制备份，再重新打开项目。'); }
  const version = existing ? (existing.version || 1) + 1 : 1;
  await files.put({ projectId, path, content, version }); project.updatedAt = Date.now(); await projects.put(project); await tx.done; return version;
}
export async function renameFile(projectId, oldPath, newPath) {
  newPath = normalizeFileName(newPath);
  const db = await getDB(), tx = db.transaction('files', 'readwrite'), store = tx.store;
  const old = await store.get([projectId, oldPath]); if (!old) { tx.abort(); await tx.done.catch(() => {}); throw new Error('文件不存在。'); }
  if (await store.get([projectId, newPath])) { tx.abort(); await tx.done.catch(() => {}); throw new Error('文件名已存在。'); }
  await store.add({ ...old, path: newPath }); await store.delete([projectId, oldPath]); await tx.done;
}
export async function deleteFile(projectId, path) { const db = await getDB(); await db.delete('files', [projectId, path]); }
export async function deleteProjects(projectIds) {
  const db = await getDB(), tx = db.transaction(['projects', 'files'], 'readwrite');
  const files = tx.objectStore('files'), projects = tx.objectStore('projects');
  for (const projectId of projectIds) {
    let cursor = await files.openKeyCursor(IDBKeyRange.bound([projectId, ''], [projectId, '\uffff']));
    while (cursor) { await files.delete(cursor.primaryKey); cursor = await cursor.continue(); }
    await projects.delete(projectId);
  }
  await tx.done;
}
export async function getProjectFiles(projectId) {
  const db = await getDB();
  return (await db.getAll('files', IDBKeyRange.bound([projectId, ''], [projectId, '\uffff']))).map(({ path, content }) => ({ path, content }));
}
export { starterFiles };
