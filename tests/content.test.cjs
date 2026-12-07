const { test } = require('node:test');
const assert = require('node:assert/strict');

test('内容组装保留全部课程、唯一编号和速查详情', async () => {
  const { STAGES, CHEAT } = await import('../assets/js/content.js');
  const { CHEAT_DETAIL } = await import('../assets/js/cheat-detail.js');
  const lessons = STAGES.flatMap((stage) => stage.lessons);
  const rows = CHEAT.flatMap((group) => group.rows);
  assert.equal(STAGES.length, 10);
  assert.equal(lessons.length, 57);
  assert.equal(new Set(lessons.map((lesson) => lesson.id)).size, lessons.length);
  assert.ok(lessons.every((lesson) => lesson.sections.length > 0));
  assert.equal(rows.length, 97);
  assert.ok(rows.every(([code]) => CHEAT_DETAIL[code]));
});
