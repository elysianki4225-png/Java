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

test('WebGL 桌宠复用顶点缓冲、释放 shader，动画暂停后无帧排队', async () => {
  const { createPetRig } = await import('../assets/js/core/pet-rig.js');
  const old = { window: global.window, requestAnimationFrame: global.requestAnimationFrame, cancelAnimationFrame: global.cancelAnimationFrame };
  try {
    let next = 0, enabled = true, allocations = 0, deleted = 0, draws = 0;
    const queue = new Map(), uploads = [], events = {};
    global.window = { WebGLRenderingContext: function () {} };
    global.requestAnimationFrame = fn => { queue.set(++next, fn); return next; };
    global.cancelAnimationFrame = id => queue.delete(id);
    const gl = {
      VERTEX_SHADER: 1, FRAGMENT_SHADER: 2, COMPILE_STATUS: 3, LINK_STATUS: 4, ARRAY_BUFFER: 5, ELEMENT_ARRAY_BUFFER: 6, STATIC_DRAW: 7, DYNAMIC_DRAW: 8, FLOAT: 9, TEXTURE_2D: 10, TEXTURE_MIN_FILTER: 11, TEXTURE_MAG_FILTER: 12, LINEAR: 13, TEXTURE_WRAP_S: 14, TEXTURE_WRAP_T: 15, CLAMP_TO_EDGE: 16, UNPACK_PREMULTIPLY_ALPHA_WEBGL: 17, BLEND: 18, ONE: 19, ONE_MINUS_SRC_ALPHA: 20, RGBA: 21, UNSIGNED_BYTE: 22, COLOR_BUFFER_BIT: 23, TRIANGLES: 24, UNSIGNED_SHORT: 25,
      createShader: () => ({}), shaderSource() {}, compileShader() {}, getShaderParameter: () => true, deleteShader() { deleted++; },
      createProgram: () => ({}), attachShader() {}, linkProgram() {}, getProgramParameter: () => true, deleteProgram() {}, useProgram() {},
      createBuffer: () => ({}), createTexture: () => ({}), bindBuffer() {}, bufferData() { allocations++; }, bufferSubData(target, offset, value) { uploads.push(value); },
      getAttribLocation: () => 0, enableVertexAttribArray() {}, vertexAttribPointer() {}, bindTexture() {}, texParameteri() {}, pixelStorei() {}, enable() {}, blendFunc() {}, viewport() {}, texImage2D() {}, clearColor() {}, clear() {}, drawElements() { draws++; }
    };
    const classes = new Set();
    const canvas = { hidden: true, parentElement: { classList: { add: c => classes.add(c), remove: c => classes.delete(c) } }, addEventListener(name, handler) { events[name] = handler; }, getContext: () => gl, getBoundingClientRect: () => ({ left: 0 }) };
    const image = { complete: true, naturalWidth: 600, naturalHeight: 760, currentSrc: 'pet.png', addEventListener() {} };
    const rig = createPetRig(canvas, image, () => enabled);
    assert.equal(deleted, 2); assert.equal(allocations, 3);
    rig.sync();
    const run = time => { const [id, fn] = queue.entries().next().value; queue.delete(id); fn(time); };
    run(100); const first = [...uploads[0]]; run(130);
    assert.equal(draws, 2); assert.equal(uploads[0], uploads[1], '复用同一个顶点缓冲');
    assert.notDeepEqual([...uploads[1]], first, '动画位置随时间变化');
    assert.equal(allocations, 3, '每帧不重新分配 GPU 缓冲');
    events.webglcontextlost({ preventDefault() {} });
    rig.sync(); assert.equal(queue.size, 0, '上下文丢失期间不能重新排队');
    events.webglcontextrestored(); assert.equal(queue.size, 1, '恢复后继续动画');
    enabled = false; rig.sync(); assert.equal(queue.size, 0); assert.equal(canvas.hidden, true);
  } finally { Object.assign(global, old); }
});
