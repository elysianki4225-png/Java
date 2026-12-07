const { test } = require('node:test');
const assert = require('node:assert/strict');

test('TypeScript 转换和各语言格式化保留可运行代码', async () => {
  const { compileScript, formatCode } = await import('../assets/js/playground/compiler.js');
  const output = await compileScript('const count: number = 1; console.log(count);', 'typescript');
  assert.doesNotMatch(output, /: number/);
  assert.match(output, /console\.log\(count\)/);
  await assert.rejects(compileScript('const x: = ;', 'typescript'));
  assert.match(await formatCode('const x=1;', 'js', 'javascript'), /const x = 1;/);
  assert.match(await formatCode('const x:number=1;', 'js', 'typescript'), /const x: number = 1;/);
  assert.match(await formatCode('<main><p>hi</p></main>', 'html', 'javascript'), /<p>hi<\/p>/);
  assert.match(await formatCode('p{color:red}', 'css', 'javascript'), /color: red/);
});

test('预览文档限制普通资源请求，下载文档不携带沙箱监听器', async () => {
  const { makeDocument } = await import('../assets/js/playground/preview.js');
  const source = { html: '<h1>示例</h1>', css: 'h1 {color:red}', js: 'console.log("ok")' };
  const preview = makeDocument(source, 'test-token');
  assert.match(preview, /default-src 'none'/);
  assert.match(preview, /form-action 'none'/);
  assert.match(preview, /frontend-playground/);
  assert.match(preview, /test-token/);
  const download = makeDocument(source);
  assert.doesNotMatch(download, /frontend-playground/);
  assert.doesNotMatch(download, /Content-Security-Policy/);
  assert.match(download, /console\.log/);
});


test('预览桥脚本可解析，元素检查仅在沙箱消息中输出文本', async () => {
  const { previewHead } = await import('../assets/js/playground/preview.js');
  const bridge = previewHead('token').match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => new Function(bridge));
  assert.match(bridge, /e.source === parent/);
  assert.match(bridge, /send\('inspect'/);
});
