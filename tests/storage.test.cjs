const { test } = require('node:test');
const assert = require('node:assert/strict');
require('fake-indexeddb/auto');
global.localStorage = { getItem: () => null };

test('项目和文件独立保存、重命名、删除及全删后不自动重建', async () => {
  const s = await import('../assets/js/playground/storage.js');
  await s.initializeProjects();
  const [first] = await s.listProjects();
  const second = await s.createProject('另一个项目', [{ path: 'index.html', content: '第二个' }]);
  await s.writeFile(first.id, 'src/demo.js', '第一个', true);
  await s.writeFile(second, 'src/demo.js', '第二个', true);
  assert.equal(await s.readFile(first.id, 'src/demo.js'), '第一个');
  assert.equal(await s.readFile(second, 'src/demo.js'), '第二个');
  await assert.rejects(s.writeFile(first.id, 'src/demo.js', '', true), /已存在/);
  await assert.rejects(s.writeFile(first.id, '../evil.js', '', true));
  await s.renameFile(first.id, 'src/demo.js', 'src/new.js');
  assert.equal(await s.readFile(first.id, 'src/new.js'), '第一个');
  await s.renameProject(second, '重命名');
  assert.ok((await s.listProjects()).some(project => project.name === '重命名'));
  await s.deleteProjects([first.id]);
  assert.equal(await s.readFile(second, 'src/demo.js'), '第二个');
  await s.deleteProjects([second]);
  await s.initializeProjects();
  assert.deepEqual(await s.listProjects(), []);
});


test('并发修改通过文件版本拒绝覆盖，错误后保留已存内容', async () => {
  const s = await import('../assets/js/playground/storage.js');
  const id = await s.createProject('并发测试', [{ path: 'index.html', content: '原文' }]);
  const initial = await s.readFileRecord(id, 'index.html');
  await s.writeFile(id, 'index.html', '标签一', false, initial.version);
  await assert.rejects(s.writeFile(id, 'index.html', '标签二', false, initial.version), /其他标签页修改/);
  assert.equal(await s.readFile(id, 'index.html'), '标签一');
  await s.deleteProjects([id]);
});
