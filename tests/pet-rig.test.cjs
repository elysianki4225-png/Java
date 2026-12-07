const { test } = require('node:test');
const assert = require('node:assert/strict');

test('桌宠分片动画能停止并在不支持画布时安全回退', async () => {
  const { createPetRig } = await import('../assets/js/core/pet-rig.js');
  const old = { window: global.window, requestAnimationFrame: global.requestAnimationFrame, cancelAnimationFrame: global.cancelAnimationFrame };
  try {
    global.window = {};
    assert.doesNotThrow(() => createPetRig({}, {}, () => true).sync());
    let next = 0, queue = new Map(), draws = 0, enabled = true;
    global.window.CanvasRenderingContext2D = function () {};
    global.requestAnimationFrame = fn => { const id = ++next; queue.set(id, fn); return id; };
    global.cancelAnimationFrame = id => queue.delete(id);
    const classes = new Set();
    const canvas = { hidden: true, parentElement: { classList: { add: c => classes.add(c), remove: c => classes.delete(c) } }, getContext: () => ({ clearRect() {}, drawImage() { draws++; }, save() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, clip() {}, transform() {}, restore() {} }) };
    const image = { complete: true, naturalWidth: 600, naturalHeight: 760, addEventListener() {} };
    const rig = createPetRig(canvas, image, () => enabled);
    rig.sync(); assert.equal(queue.size, 1);
    const run = (time) => { const [id, fn] = queue.entries().next().value; queue.delete(id); fn(time); };
    run(100); assert.equal(draws, 12 * 20 * 2, '不绘制未变形底图，避免边缘重影'); assert.equal(canvas.width, 600); assert.equal(canvas.height, 760); assert.equal(canvas.hidden, false); assert.ok(classes.has('has-rig'));
    enabled = false; run(150); assert.equal(canvas.hidden, true); assert.equal(classes.has('has-rig'), false); assert.equal(queue.size, 0);
    enabled = true; rig.sync(); rig.stop(); assert.equal(queue.size, 0);
  } finally { Object.assign(global, old); }
});
