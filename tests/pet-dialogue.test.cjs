const { test } = require('node:test');
const assert = require('node:assert/strict');

test('中日及混合对话的组合覆盖数千条，场景内不重复且有语言标记', async () => {
  const { dialogueCapacity, createDialoguePicker } = await import('../assets/js/core/pet-dialogue.js');
  let total = 0;
  for (const scene of ['pat', 'comfort', 'idle']) for (const lang of ['zh', 'ja', 'mixed']) {
    const count = dialogueCapacity(scene, lang), picker = createDialoguePicker(), lines = new Set();
    total += count;
    for (let i = 0; i < count; i++) {
      const parts = picker(scene, lang);
      assert.equal(parts.length, 3);
      assert.ok(parts.every(p => typeof p.text === 'string' && p.text.length > 0));
      if (lang === 'mixed') assert.deepEqual(parts.map(p => p.lang), ['ja', 'zh', 'zh']);
      lines.add(parts.map(p => p.text).join(''));
    }
    assert.equal(lines.size, count, `${scene}/${lang} has duplicates`);
  }
  assert.equal(total, 7632);
  const picker = createDialoguePicker();
  assert.deepEqual(['zh', 'ja', 'mixed'].map(() => picker('pat', 'all')[0].lang), ['zh', 'ja', 'ja']);
});
