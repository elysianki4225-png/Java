import { $, esc } from './dom.js';
import { Icons } from '../icons.js';
import { askDialog } from './dialog.js';

const LAST_PROJECT = 'frontend_playground_active_project';
let dispose = null;

function renderPlayground() {
  const host = $('#view-playground');
  host.innerHTML = `
    <div class="workbench-heading"><div><span class="workbench-eyebrow">FRONTEND PLAYGROUND</span><h2>前端练习场</h2><p>创建项目和文件，一边写代码，一边预览网页。</p></div><span class="workbench-save" id="saveStatus" role="status">正在打开本地工作区…</span></div>
    <div class="workbench-help"><span class="icon" data-icon="bulb"></span><span><strong>第一次使用？</strong>项目就像文件夹，左侧是里面的文件；点文件即可编辑。<code>index.html</code> 是预览入口。编辑后点“运行预览”，也可以在编辑区按 <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>Enter</kbd>。</span></div>
    <div class="workbench-toolbar project-toolbar"><label for="projectSelect">当前项目</label><select id="projectSelect" aria-label="选择项目" disabled><option>正在加载…</option></select><button class="chip-button" id="projectNew">新建项目</button><button class="chip-button" id="projectRename">重命名</button><button class="chip-button" id="projectDelete">删除项目</button><button class="chip-button danger-action" id="projectDeleteAll">删除全部</button></div>
    <div class="workbench-toolbar action-toolbar"><label for="exampleSelect">示例</label><select id="exampleSelect" aria-label="选择示例"><option value="hello">入门 · 第一张网页</option><option value="cards">布局 · 响应式卡片</option><option value="typescript">进阶 · TypeScript 计数器</option></select><button class="chip-button" id="loadExample">创建示例项目</button><span class="toolbar-spacer"></span><button class="chip-button" id="projectExport">导出项目</button><button class="chip-button" id="projectImport">导入项目</button><input type="file" id="projectFile" accept=".json,application/json" hidden><button class="filled-button" id="previewRun"><span class="icon" data-icon="play"></span>运行预览</button></div>
    <div class="workbench-layout">
      <section class="workbench-editor" aria-label="代码编辑器">
        <div class="workspace-area"><aside class="file-sidebar" aria-label="项目文件"><div class="files-heading"><strong>项目文件</strong><button class="editor-action" id="fileNew" title="新建文件">＋ 新建</button></div><p class="file-hint">用 / 分目录，如 src/app.js</p><div class="file-list" id="fileList"></div><div class="file-actions"><button class="editor-action" id="fileRename">重命名</button><button class="editor-action" id="fileDelete">删除文件</button></div></aside>
          <div class="editor-panel"><div class="active-file"><span class="file-mark html-mark">&lt;/&gt;</span><strong id="activeFile">未选择文件</strong><button class="editor-action" id="saveNow">保存</button></div>
            <div class="editor-toolbar"><div class="editor-tools"><button class="editor-action" id="editorUndo">撤销</button><button class="editor-action" id="editorRedo">重做</button><button class="editor-action" id="editorSearch">查找</button><button class="editor-action" id="editorComplete">补全</button><button class="editor-action" id="editorFormat">格式化</button><button class="editor-action" id="editorCopy">复制文件</button></div></div>
            <div id="editorMount" class="editor-mount"><p class="muted">正在加载工作区…</p></div>
            <div class="editor-status"><span id="cursorStatus">第 1 行 · 第 1 列</span><span id="languageStatus">未选择文件</span><label><input type="checkbox" id="tabIndent"> Tab 缩进</label></div>
          </div></div>
      </section>
      <section class="workbench-output" aria-label="运行结果"><div class="output-header"><div><strong>预览</strong><span id="runStatus" role="status">准备运行</span></div><div class="output-tools"><button class="editor-action active" data-size="desktop" aria-pressed="true">宽屏</button><button class="editor-action" data-size="tablet" aria-pressed="false">平板</button><button class="editor-action" data-size="mobile" aria-pressed="false">手机</button><button class="editor-action" id="previewStop">停止</button></div></div><div class="preview-stage" id="previewStage"><iframe id="previewFrame" title="前端代码预览" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe></div><div class="console-heading"><div class="devtools-tabs"><button class="editor-action active" id="consoleTab" aria-pressed="true">控制台</button><button class="editor-action" id="elementsTab" aria-pressed="false">元素检查</button></div><button class="editor-action" id="clearConsole">清空</button><button class="editor-action" id="inspectPick" hidden>选择预览元素</button></div><div class="play-console" id="playConsole" role="log" aria-label="预览控制台" aria-live="polite"><p class="console-placeholder">运行结果、console 输出和错误会显示在这里。</p></div><div class="inspector-panel" id="inspectorPanel" hidden><p>点“选择预览元素”，再点预览里的内容，查看 HTML 和计算后的常用样式。</p><pre id="inspectorResult">尚未选择元素</pre></div></section>
    </div>
    <p class="preview-note">手机 / 平板模式调整预览宽度，用于检查响应式布局；不会模拟手机浏览器的设备身份、触摸、像素密度或系统功能。请用真实设备或浏览器设备模拟器进一步测试。</p><div class="workbench-bottom"><label><input type="checkbox" id="autoRun"> 自动预览 <span class="muted">（停止输入后更新，大项目建议关闭）</span></label><button class="chip-button" id="downloadHtml">下载预览 HTML</button></div>
    <details class="workbench-notes"><summary>新手说明、保存与安全限制</summary><p><strong>文件怎么连接？</strong>在 index.html 中用 <code>&lt;link rel="stylesheet" href="./style.css"&gt;</code> 引入 CSS；用 <code>&lt;script type="module" src="./script.js"&gt;&lt;/script&gt;</code> 引入脚本。可以新建如 <code>src/app.js</code> 的文件，并在脚本中使用相对路径 import。</p><p>文件名支持 .html、.css、.js、.mjs、.ts、.json 和 .txt。预览会打包项目内相对引用；不支持安装 npm 包、JSX 或外部资源。TypeScript 只转换语法，不进行类型检查。语法提示和补全不能发现所有错误。</p><p>项目只存在当前浏览器的 IndexedDB，浏览器清理数据、隐私模式或存储空间不足可能导致丢失；请定期导出备份。不同设备不会自动同步。相同文件在多个标签页同时编辑会提示冲突，请先复制未保存的内容。</p><p>预览运行在不允许同源访问的沙箱中，常规网络请求和表单提交受到限制；它不能阻止所有页面导航、无限循环或资源耗尽。请勿运行陌生代码。下载的 HTML 不带沙箱限制。</p><p>代码补全、查找、格式化及撤销可通过编辑器工具栏使用。Tab 默认切换焦点，勾选“Tab 缩进”可用于缩进。</p></details>`;
  Icons.paint(host);
  let alive = true, store, editorModule, editor, compiler, projectId = '', currentFile = '', fileVersion = 0;
  let busy = false, dirty = false, saving = null, revision = 0, runSequence = 0, token = '', logCount = 0, currentText = '';
  let saveTimer, autoTimer;
  // 原生 select 仍保存选中值；可见菜单使用站内样式，并保留键盘可操作性。
  function customSelect(select) {
    select.hidden = true;
    const details = document.createElement('details'); details.className = 'workspace-select';
    const summary = document.createElement('summary'); summary.setAttribute('aria-label', select.getAttribute('aria-label'));
    const menu = document.createElement('div'); menu.className = 'workspace-select-menu';
    details.append(summary, menu); select.after(details);
    function setOptionText(target, option) {
      target.replaceChildren();
      const text = document.createElement('span');
      if (select.id === 'projectSelect' && option?.value) text.setAttribute('data-no-localize', '');
      text.textContent = option?.textContent || '请选择';
      target.append(text);
    }
    function sync() {
      setOptionText(summary, select.selectedOptions[0]);
      summary.setAttribute('aria-disabled', String(select.disabled));
      menu.replaceChildren();
      for (const option of select.options) {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'workspace-select-option';
        setOptionText(button, option); button.setAttribute('aria-current', String(option.selected));
        button.addEventListener('click', () => { select.value = option.value; details.open = false; summary.focus(); select.dispatchEvent(new Event('change', { bubbles: true })); sync(); });
        menu.append(button);
      }
    }
    summary.addEventListener('click', event => { if (select.disabled) event.preventDefault(); });
    details.addEventListener('keydown', event => { if (event.key === 'Escape' && details.open) { event.preventDefault(); details.open = false; summary.focus(); } });
    return { details, sync };
  }
  const projectMenu = customSelect($('#projectSelect')), exampleMenu = customSelect($('#exampleSelect'));
  exampleMenu.sync(); projectMenu.sync();
  function closeMenus(event) { for (const menu of [projectMenu, exampleMenu]) if (!menu.details.contains(event.target)) menu.details.open = false; }
  document.addEventListener('pointerdown', closeMenus);
  const saveStatus = $('#saveStatus'), runStatus = $('#runStatus'), frame = $('#previewFrame'), consoleBox = $('#playConsole');
  const active = () => alive && host.isConnected;
  function sayError(error) { if (active()) { saveStatus.textContent = '操作失败：' + (error.message || String(error)); } }
  function beforeUnload(event) { if (dirty || saving) { event.preventDefault(); event.returnValue = ''; } }
  window.addEventListener('beforeunload', beforeUnload);
  function setBusy(value) { busy = value; editor?.setEditable(!value); if (active()) { host.classList.toggle('workspace-busy', value); host.querySelectorAll('.workspace-area, .project-toolbar, .action-toolbar').forEach(element => { element.inert = value; }); } }
  function persistActive(id) { try { localStorage.setItem(LAST_PROJECT, id); } catch { /* 仅为方便恢复，文件不依赖此设置 */ } }
  function clearConsole() { consoleBox.replaceChildren(); logCount = 0; }
  function addLog(level, text) {
    if (logCount >= 150) return;
    const line = document.createElement('div');
    line.className = 'console-line console-line--' + (['log', 'info', 'warn', 'error'].includes(level) ? level : 'info');
    line.textContent = String(text).slice(0, 4000); consoleBox.appendChild(line); logCount++;
    if (logCount === 150) { const notice = document.createElement('div'); notice.className = 'console-line'; notice.textContent = '输出已达到上限，请清空后继续。'; consoleBox.appendChild(notice); }
    consoleBox.scrollTop = consoleBox.scrollHeight;
  }
  function onMessage(event) {
    const data = event.data;
    if (!active() || !token || event.source !== frame.contentWindow || !data || data.source !== 'frontend-playground' || data.token !== token || typeof data.text !== 'string') return;
    if (data.level === 'ready') runStatus.textContent = '预览已更新';
    else if (data.level === 'inspect') {
      try { const info = JSON.parse(data.text); if (typeof info.html === 'string' && typeof info.css === 'string') $('#inspectorResult').textContent = 'HTML（最多 1000 字符）\n' + info.html.slice(0, 1000) + '\n\n计算后的样式\n' + info.css.slice(0, 3000); } catch { /* 预览消息不可信 */ }
    } else addLog(data.level, data.text);
  }
  window.addEventListener('message', onMessage);
  function stopPreview() { runSequence++; token = ''; clearTimeout(autoTimer); frame.srcdoc = ''; if (active()) { runStatus.textContent = '预览已停止'; $('#inspectorResult').textContent = '尚未选择元素'; } }
  function flush() {
    clearTimeout(saveTimer);
    if (saving) return saving.then(() => dirty ? flush() : undefined);
    if (!dirty) return Promise.resolve();
    const snapshot = { projectId, currentFile, currentText, revision, fileVersion };
    if (active()) saveStatus.textContent = '正在保存…';
    saving = store.writeFile(snapshot.projectId, snapshot.currentFile, snapshot.currentText, false, snapshot.fileVersion)
      .then(version => { fileVersion = version; if (snapshot.revision === revision) dirty = false; if (active() && !dirty) saveStatus.textContent = '文件已保存在本机'; })
      .catch(error => { sayError(error); throw error; }).finally(() => { saving = null; });
    return saving.then(() => dirty ? flush() : undefined);
  }
  function changed(path, text) {
    if (!alive || path !== currentFile) return;
    currentText = text; dirty = true; revision++; runSequence++;
    saveStatus.textContent = '有未保存的修改…'; runStatus.textContent = '代码已修改，等待运行';
    clearTimeout(saveTimer); saveTimer = setTimeout(() => { flush().catch(() => {}); }, 500);
    clearTimeout(autoTimer); if ($('#autoRun').checked) autoTimer = setTimeout(run, 900);
  }
  async function refreshProjects(selectId = projectId) {
    const projects = await store.listProjects(); if (!active()) return [];
    const select = $('#projectSelect');
    select.innerHTML = projects.length ? projects.map(project => '<option value="' + esc(project.id) + '">' + esc(project.name) + '</option>').join('') : '<option value="">暂无项目，请新建</option>';
    select.disabled = !projects.length;
    const chosen = projects.find(project => project.id === selectId) || projects[0];
    select.value = chosen?.id || ''; projectMenu.sync(); return projects;
  }
  async function refreshFiles() {
    const files = projectId ? await store.listFiles(projectId) : []; if (!active()) return [];
    const list = $('#fileList');
    list.innerHTML = files.length ? files.map(path => '<button class="file-entry' + (path === currentFile ? ' active' : '') + '" data-path="' + esc(path) + '" title="' + esc(path) + '">' + esc(path) + '</button>').join('') : '<p class="file-empty">还没有文件。点“新建”开始。</p>';
    return files;
  }
  function updateFileLabel() {
    $('#activeFile').textContent = currentFile || '未选择文件';
    $('#languageStatus').textContent = currentFile ? currentFile.split('.').pop().toUpperCase() : '未选择文件';
  }
  async function openFile(path, reset = false) {
    if (!path) { currentFile = ''; currentText = ''; fileVersion = 0; editor?.destroy(); editor = null; $('#editorMount').innerHTML = '<p class="muted">新建一个文件开始编写。</p>'; updateFileLabel(); await refreshFiles(); return; }
    const record = await store.readFileRecord(projectId, path); if (!active()) return;
    currentFile = path; currentText = record.content; fileVersion = record.version; dirty = false;
    if (!editor) {
      editorModule ||= await import('../playground/editor.js'); if (!active()) return;
      const mount = $('#editorMount'); mount.replaceChildren();
      editor = editorModule.createEditor({ parent: mount, file: path, content: currentText, onChange: changed, onRun: run,
        onCursor: (line, column) => { if (active()) $('#cursorStatus').textContent = '第 ' + line + ' 行 · 第 ' + column + ' 列'; } });
      editor.setTabIndent($('#tabIndent').checked); editor.setEditable(!busy);
    } else if (reset) editor.reset(path, currentText); else editor.switchFile(path, currentText);
    editor.setEditable(!busy); updateFileLabel(); await refreshFiles();
  }
  async function openProject(id) {
    stopPreview(); clearConsole(); projectId = id; persistActive(id); currentFile = ''; currentText = ''; fileVersion = 0;
    editor?.destroy(); editor = null;
    const files = await refreshFiles(); if (!active()) return;
    await openFile(files.includes('index.html') ? 'index.html' : files[0], true);
    if (active()) { await refreshProjects(id); saveStatus.textContent = id ? '项目已打开，本机保存' : '暂无项目，请先新建'; }
  }
  async function operation(task) {
    if (!store || busy) return;
    setBusy(true);
    try { await flush(); if (active()) await task(); }
    catch (error) { sayError(error); if (active()) { $('#projectSelect').value = projectId; projectMenu.sync(); } }
    finally { if (active()) setBusy(false); }
  }
  async function run() {
    if (!store || !projectId || !alive || busy) return;
    const seq = ++runSequence; clearTimeout(autoTimer);
    runStatus.textContent = '正在保存并构建项目…';
    try {
      await flush(); if (!active() || seq !== runSequence) return;
      const version = revision;
      const files = await store.getProjectFiles(projectId);
      if (!active() || seq !== runSequence || version !== revision) return;
      compiler ||= await import('../playground/project-compiler.js');
      // 离开页面或触发新一轮运行时，不要在异步加载完成后启动废弃的编译器 worker。
      if (!active() || seq !== runSequence || version !== revision) return;
      const nextToken = 'run-' + seq + '-' + Math.random().toString(36).slice(2);
      const output = await compiler.buildProject(files, nextToken);
      if (!active() || seq !== runSequence || version !== revision) return;
      clearConsole(); token = nextToken; frame.srcdoc = output;
    } catch (error) {
      if (!active() || seq !== runSequence) return;
      clearConsole(); runStatus.textContent = '构建失败，预览未更新'; addLog('error', error.message || String(error));
    }
  }
  $('#projectSelect').addEventListener('change', event => { const next = event.target.value; operation(() => openProject(next)); });
  $('#projectNew').addEventListener('click', () => operation(async () => {
    const name = await askDialog({ title: '新建项目', description: '创建一个包含入门示例的独立项目。', value: '我的前端项目', confirmText: '创建项目' }); if (name === null) return;
    const id = await store.createProject(name); await openProject(id);
  }));
  $('#loadExample').addEventListener('click', () => operation(async () => {
    const { examples } = await import('../playground/examples.js');
    const example = examples[$('#exampleSelect').value];
    const name = await askDialog({ title: '创建示例项目', description: '示例会作为新项目创建，不会覆盖现有项目。', value: example.label, confirmText: '创建项目' }); if (name === null) return;
    const id = await store.createProject(name, store.starterFiles(example)); await openProject(id);
  }));
  $('#projectRename').addEventListener('click', () => operation(async () => {
    if (!projectId) return;
    const name = await askDialog({ title: '重命名项目', description: '项目内的文件不会改变。', value: $('#projectSelect').selectedOptions[0].textContent, confirmText: '保存名称' }); if (name === null) return;
    await store.renameProject(projectId, name); await refreshProjects(); saveStatus.textContent = '项目已重命名';
  }));
  $('#projectDelete').addEventListener('click', () => operation(async () => {
    if (!projectId || !await askDialog({ title: '删除项目？', description: '项目及其中的所有文件将被永久删除，无法撤销。建议先导出备份。', confirmText: '删除项目', danger: true })) return;
    await store.deleteProjects([projectId]); projectId = ''; const projects = await refreshProjects(''); await openProject(projects[0]?.id || '');
  }));
  $('#projectDeleteAll').addEventListener('click', () => operation(async () => {
    const projects = await store.listProjects(); if (!projects.length) return;
    if (await askDialog({ title: '删除全部项目？', description: '所有项目和文件都会被永久删除，无法撤销。建议先逐个导出备份。', requiredText: '删除全部', confirmText: '永久删除', danger: true }) !== '删除全部') return;
    await store.deleteProjects(projects.map(project => project.id)); await refreshProjects(''); await openProject('');
  }));
  $('#fileList').addEventListener('click', event => {
    const button = event.target.closest('[data-path]'); if (!button || button.dataset.path === currentFile) return;
    operation(() => openFile(button.dataset.path));
  });
  $('#fileNew').addEventListener('click', () => operation(async () => {
    if (!projectId) throw new Error('请先创建项目。');
    const name = await askDialog({ title: '新建文件', description: '输入相对路径，例如 src/app.js。斜杠表示目录。', value: 'new.js', confirmText: '创建文件' }); if (name === null) return;
    const path = store.normalizeFileName(name); await store.writeFile(projectId, path, '', true); await openFile(path);
  }));
  $('#fileRename').addEventListener('click', () => operation(async () => {
    if (!currentFile) return;
    const name = await askDialog({ title: '重命名文件', description: '修改文件名或路径后，引用此文件的代码不会自动更新。', value: currentFile, confirmText: '保存名称' }); if (name === null || name === currentFile) return;
    const path = store.normalizeFileName(name); await store.renameFile(projectId, currentFile, path); await openFile(path, true);
  }));
  $('#fileDelete').addEventListener('click', () => operation(async () => {
    if (!currentFile || !await askDialog({ title: '删除文件？', description: ['文件“', { literal: currentFile }, '”将被永久删除，引用它的代码可能需要修改。'], confirmText: '删除文件', danger: true })) return;
    await store.deleteFile(projectId, currentFile); currentFile = ''; const files = await refreshFiles(); await openFile(files[0] || '', true);
  }));
  $('#saveNow').addEventListener('click', () => { if (store) flush().catch(() => {}); });
  $('#previewRun').addEventListener('click', run);
  $('#autoRun').addEventListener('change', event => { clearTimeout(autoTimer); if (event.target.checked) run(); });
  $('#previewStop').addEventListener('click', stopPreview); $('#clearConsole').addEventListener('click', clearConsole);
  host.querySelectorAll('[data-size]').forEach(button => button.addEventListener('click', () => {
    $('#previewStage').classList.toggle('mobile', button.dataset.size === 'mobile');
    $('#previewStage').classList.toggle('tablet', button.dataset.size === 'tablet');
    host.querySelectorAll('[data-size]').forEach(item => { const selected = item === button; item.classList.toggle('active', selected); item.setAttribute('aria-pressed', String(selected)); });
  }));
  function setToolsTab(elements) {
    $('#playConsole').hidden = elements; $('#inspectorPanel').hidden = !elements;
    $('#clearConsole').hidden = elements; $('#inspectPick').hidden = !elements;
    for (const [id, selected] of [['#consoleTab', !elements], ['#elementsTab', elements]]) { $(id).classList.toggle('active', selected); $(id).setAttribute('aria-pressed', String(selected)); }
  }
  $('#consoleTab').addEventListener('click', () => setToolsTab(false));
  $('#elementsTab').addEventListener('click', () => setToolsTab(true));
  $('#inspectPick').addEventListener('click', () => {
    if (!token) { $('#inspectorResult').textContent = '请先运行预览。'; return; }
    $('#inspectorResult').textContent = '现在请点击预览中的一个元素。';
    frame.contentWindow.postMessage({ source: 'frontend-playground-host', token, action: 'pick' }, '*');
  });
  $('#tabIndent').addEventListener('change', event => editor?.setTabIndent(event.target.checked));
  $('#editorUndo').addEventListener('click', () => editor?.undo()); $('#editorRedo').addEventListener('click', () => editor?.redo());
  $('#editorSearch').addEventListener('click', () => editor?.search()); $('#editorComplete').addEventListener('click', () => editor?.complete());
  $('#editorCopy').addEventListener('click', async () => {
    try { if (!navigator.clipboard?.writeText) throw new Error('clipboard'); await navigator.clipboard.writeText(currentText); if (active()) runStatus.textContent = '当前文件已复制'; }
    catch { if (active()) runStatus.textContent = '复制失败，请手动选中复制'; }
  });
  $('#editorFormat').addEventListener('click', async () => {
    if (!editor || busy) return;
    const version = revision, path = currentFile, ext = path.split('.').pop().toLowerCase();
    if (!['html', 'css', 'js', 'mjs', 'ts'].includes(ext)) { runStatus.textContent = '该文件类型暂不支持格式化'; return; }
    runStatus.textContent = '正在格式化…';
    try {
      const { formatCode } = await import('../playground/compiler.js');
      const result = await formatCode(currentText, ext === 'html' ? 'html' : ext === 'css' ? 'css' : 'js', ext === 'ts' ? 'typescript' : 'javascript');
      if (!active() || path !== currentFile || version !== revision) return;
      editor.replace(result); runStatus.textContent = '格式化完成，等待运行';
    } catch (error) { if (active() && version === revision) { runStatus.textContent = '格式化失败'; addLog('error', error.message); } }
  });
  function download(text, name, type) {
    const url = URL.createObjectURL(new Blob([text], { type })); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $('#projectExport').addEventListener('click', () => operation(async () => {
    if (!projectId) throw new Error('请先选择项目。');
    const files = await store.getProjectFiles(projectId); const name = $('#projectSelect').selectedOptions[0].textContent;
    download(JSON.stringify({ format: 'frontend-project-v2', name, files }, null, 2), 'frontend-project.json', 'application/json'); runStatus.textContent = '项目已准备导出';
  }));
  $('#projectImport').addEventListener('click', () => { if (!busy) $('#projectFile').click(); });
  $('#projectFile').addEventListener('change', event => {
    const input = event.target, selected = input.files[0]; input.value = ''; if (!selected) return;
    operation(async () => {
      if (selected.size > 8 * 1024 * 1024) throw new Error('导入文件最大为 8 MB。');
      const imported = JSON.parse(await selected.text()); let files;
      if (imported.format === 'frontend-project-v2') files = imported.files;
      else if (imported.format === 'frontend-playground-v1' && ['html', 'css', 'js'].every(key => typeof imported[key] === 'string')) files = store.starterFiles(imported);
      else throw new Error('不是支持的项目文件。');
      const name = await askDialog({ title: '导入项目', description: '导入为新项目，不会覆盖现有项目。', value: typeof imported.name === 'string' ? imported.name : '导入的项目', confirmText: '导入项目' }); if (name === null) return;
      const id = await store.createProject(name, files); await openProject(id);
    });
  });
  $('#downloadHtml').addEventListener('click', () => operation(async () => {
    if (!projectId) throw new Error('请先选择项目。');
    runStatus.textContent = '正在构建下载文件…';
    const files = await store.getProjectFiles(projectId); compiler ||= await import('../playground/project-compiler.js');
    const output = await compiler.buildProject(files, null);
    if (active()) { download(output, 'index.html', 'text/html'); runStatus.textContent = 'HTML 已准备下载'; }
  }));
  Promise.all([import('../playground/storage.js')]).then(async ([module]) => {
    if (!active()) return; store = module; setBusy(true); await store.initializeProjects();
    let last = ''; try { last = localStorage.getItem(LAST_PROJECT) || ''; } catch { /* 无法记住选择时打开首个项目 */ }
    const projects = await refreshProjects(last); if (active()) await openProject(projects.find(project => project.id === last)?.id || projects[0]?.id || '');
  }).catch(error => { if (active()) { sayError(error); $('#editorMount').textContent = '无法打开本地存储。请检查浏览器设置或退出隐私模式后重试；现有数据不会被清除。'; } })
    .finally(() => { if (active()) setBusy(false); });
  dispose = () => {
    if (busy) { saveStatus.textContent = '操作正在进行，请完成或取消后再离开。'; return false; }
    if (dirty || saving) { saveStatus.textContent = '正在保存，请稍后再离开；保存失败时请先复制备份。'; flush().catch(() => {}); return false; }
    alive = false; runSequence++; token = ''; clearTimeout(autoTimer); clearTimeout(saveTimer);
    document.removeEventListener('pointerdown', closeMenus);
    window.removeEventListener('message', onMessage); window.removeEventListener('beforeunload', beforeUnload);
    editor?.destroy(); compiler?.stopCompiler(); frame.srcdoc = ''; host.replaceChildren(); return true;
  };
}
function disposePlayground() { if (dispose && !dispose()) return false; dispose = null; return true; }
export { renderPlayground, disposePlayground };
