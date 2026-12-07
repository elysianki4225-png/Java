const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

test('打卡日期使用本地日历而非 UTC（香港跨日）', () => {
  const modulePath = new URL('../assets/js/core/date.js', `file://${__filename}`).href;
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', `import {localDateKey} from ${JSON.stringify(modulePath)}; console.log(localDateKey(new Date('2026-01-01T16:30:00Z')));`], { cwd: path.join(__dirname, '..'), env: { ...process.env, TZ: 'Asia/Hong_Kong' }, encoding: 'utf8' });
  assert.equal(out.trim(), '2026-01-02');
});
