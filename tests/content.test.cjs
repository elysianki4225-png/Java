const { test } = require('node:test');
const assert = require('node:assert/strict');

test('前端课程内容完整、编号唯一，速查与代码库同步', async () => {
  const { STAGES, CHEAT, CHEAT_DETAIL, CODE_LIB } = await import('../assets/js/content.js');
  const lessons = STAGES.flatMap((stage) => stage.lessons);
  const rows = CHEAT.flatMap((group) => group.rows);
  assert.equal(STAGES.length, 7);
  assert.equal(lessons.length, 28);
  assert.equal(new Set(lessons.map((lesson) => lesson.id)).size, lessons.length);
  assert.ok(lessons.every((lesson) => lesson.reference.terms.length && lesson.reference.lines.length && lesson.reference.result && lesson.reference.practice && lesson.reference.pitfalls && lesson.quiz.length));
  assert.equal(rows.length, lessons.length);
  assert.ok(rows.every(([title]) => CHEAT_DETAIL[title]));
  assert.equal(CODE_LIB.flatMap((category) => category.items).length, lessons.length);
  const all = JSON.stringify(STAGES);
  for (const topic of ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', '无障碍', '安全', '部署']) assert.ok(all.includes(topic), topic);
});
