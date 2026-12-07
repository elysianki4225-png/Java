// One continuous textured mesh: adjacent triangles share vertices and are
// rasterized once by WebGL, so there is no undeformed silhouette underneath.
// The followers are small damped springs, not a full cloth simulation.
export function createPetRig(canvas, image, canAnimate) {
  let frame = 0, last = 0, renderer, contextLost = false;
  const w = 600, h = 760, columns = 12, rows = 20;
  canvas.width = w; canvas.height = h;
  if (typeof window.WebGLRenderingContext === 'function') {
    try { renderer = webglRenderer(canvas, w, h, columns, rows); } catch { /* try canvas fallback */ }
  }
  if (!renderer && typeof window.CanvasRenderingContext2D === 'function') {
    try { renderer = canvasRenderer(canvas, w, h, columns, rows); } catch { /* show the source image */ }
  }
  if (!renderer) return { sync() {}, stop() {} };
  const smooth = t => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
  const body = { x: 0, v: 0 }, hair = { x: 0, v: 0 }, skirt = { x: 0, v: 0 };
  // 网格拓扑与权重不会变化；复用顶点对象，避免每帧创建数百个短命对象。
  const points = [], weights = [], columnWave = new Float64Array(columns + 1);
  for (let row = 0; row <= rows; row++) {
    const y = row / rows, neck = 1 - smooth((y - .35) / .23);
    const hem = smooth((y - .50) / .16) * (1 - smooth((y - .86) / .12));
    const anchor = 1 - smooth((y - .84) / .16);
    for (let col = 0; col <= columns; col++) {
      const x = col / columns, edge = Math.abs(x - .5) * 2;
      points.push({ x: x * w, y: y * h });
      weights.push({ x: x * w, y: y * h, col, neck, hem, anchor, edge, hairEdges: smooth((edge - .15) / .55) * neck });
    }
  }
  let previousX;
  function follow(state, target, stiffness, damping, dt) {
    state.v += (target - state.x) * stiffness * dt;
    state.v *= Math.exp(-damping * dt);
    state.x += state.v * dt;
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; last = 0; previousX = undefined; canvas.hidden = true;
    canvas.parentElement.classList.remove('has-rig');
  }
  function draw(time) {
    frame = 0;
    if (contextLost || !canAnimate() || (image.complete && (!image.naturalWidth || !image.naturalHeight))) { stop(); return; }
    if (time - last >= 15 && image.complete && image.naturalWidth && image.naturalHeight) {
      const dt = last ? Math.min((time - last) / 1000, .04) : .016;
      last = time;
      const t = time / 1000;
      // Moving the pet gives the loose parts an additional damped impulse.
      const rect = canvas.getBoundingClientRect && canvas.getBoundingClientRect();
      const currentX = rect && rect.left;
      const velocity = previousX === undefined || currentX === undefined ? 0 : Math.max(-20, Math.min(20, (currentX - previousX) / dt * .12));
      previousX = currentX;
      follow(body, Math.sin(t * .9) * 4, 15, 6, dt);
      follow(hair, body.x * 2 + Math.sin(t * .7 + .8) * 5 - velocity, 8, 4.5, dt);
      follow(skirt, body.x * 2 + Math.sin(t * .75 - .7) * 10 - velocity * 1.4, 7, 4, dt);
      for (let col = 0; col <= columns; col++) columnWave[col] = Math.sin(t * 1.05 + col / columns * 1.5);
      const sway = Math.sin(t * 1.15);
      for (let i = 0; i < points.length; i++) {
        const p = points[i], v = weights[i];
        p.x = v.x + (body.x * v.anchor * .5 + hair.x * v.hairEdges + skirt.x * v.hem * (.35 + v.edge));
        p.y = v.y + (columnWave[v.col] * v.hem * 1.6 + sway * (1 - v.neck) * v.anchor);
      }
      try { renderer.draw(image, points); } catch { stop(); return; }
      canvas.hidden = false; canvas.parentElement.classList.add('has-rig');
    }
    frame = requestAnimationFrame(draw);
  }
  function sync() { if (contextLost || !canAnimate()) { stop(); return; } if (!frame) frame = requestAnimationFrame(draw); }
  image.addEventListener('load', sync);
  image.addEventListener('error', stop);
  canvas.addEventListener?.('webglcontextlost', event => { event.preventDefault(); contextLost = true; stop(); });
  canvas.addEventListener?.('webglcontextrestored', () => {
    try { renderer = webglRenderer(canvas, w, h, columns, rows); contextLost = !renderer; if (renderer) sync(); else stop(); }
    catch { contextLost = true; stop(); }
  });
  return { sync, stop };
}

function webglRenderer(canvas, w, h, columns, rows) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const shader = (type, source) => {
    const value = gl.createShader(type); gl.shaderSource(value, source); gl.compileShader(value);
    if (!gl.getShaderParameter(value, gl.COMPILE_STATUS)) { gl.deleteShader(value); throw new Error('Pet shader compilation failed'); }
    return value;
  };
  const program = gl.createProgram();
  let vertexShader, fragmentShader;
  try {
    vertexShader = shader(gl.VERTEX_SHADER, 'attribute vec2 position; attribute vec2 texcoord; varying vec2 uv; void main(){ gl_Position=vec4(position.x/300.0-1.0,1.0-position.y/380.0,0.0,1.0); uv=texcoord; }');
    fragmentShader = shader(gl.FRAGMENT_SHADER, 'precision mediump float; varying vec2 uv; uniform sampler2D picture; void main(){ gl_FragColor=texture2D(picture,uv); }');
    gl.attachShader(program, vertexShader); gl.attachShader(program, fragmentShader); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Pet shader linking failed');
  } catch (error) { gl.deleteProgram(program); throw error; }
  finally { if (vertexShader) gl.deleteShader(vertexShader); if (fragmentShader) gl.deleteShader(fragmentShader); }
  gl.useProgram(program);
  const positions = gl.createBuffer(), coords = gl.createBuffer(), indices = gl.createBuffer(), texture = gl.createTexture();
  const uv = [], faces = [];
  for (let row = 0; row <= rows; row++) for (let col = 0; col <= columns; col++) uv.push(col / columns, row / rows);
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
    const a = row * (columns + 1) + col, b = a + 1, c = a + columns + 1, d = c + 1;
    faces.push(a, b, c, b, d, c);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, coords); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
  const texcoord = gl.getAttribLocation(program, 'texcoord'); gl.enableVertexAttribArray(texcoord); gl.vertexAttribPointer(texcoord, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, positions);
  const vertexData = new Float32Array((columns + 1) * (rows + 1) * 2);
  gl.bufferData(gl.ARRAY_BUFFER, vertexData.byteLength, gl.DYNAMIC_DRAW);
  const position = gl.getAttribLocation(program, 'position'); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, texture); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, w, h);
  let source = '';
  return { draw(image, points) {
    if (source !== image.currentSrc) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); source = image.currentSrc; }
    for (let i = 0; i < points.length; i++) { vertexData[i * 2] = points[i].x; vertexData[i * 2 + 1] = points[i].y; }
    gl.bindBuffer(gl.ARRAY_BUFFER, positions); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertexData);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
  } };
}

// Canvas fallback, no static underlay (which would leave a ghost outline).
function canvasRenderer(canvas, w, h, columns, rows) {
  const context = canvas.getContext('2d'); if (!context) return null;
  function triangle(source, dest, image) {
    const [s0, s1, s2] = source, [p0, p1, p2] = dest;
    const dx1 = s1.x - s0.x, dy1 = s1.y - s0.y, dx2 = s2.x - s0.x, dy2 = s2.y - s0.y, det = dx1 * dy2 - dx2 * dy1;
    const a = ((p1.x - p0.x) * dy2 - (p2.x - p0.x) * dy1) / det, c = ((p2.x - p0.x) * dx1 - (p1.x - p0.x) * dx2) / det;
    const b = ((p1.y - p0.y) * dy2 - (p2.y - p0.y) * dy1) / det, d = ((p2.y - p0.y) * dx1 - (p1.y - p0.y) * dx2) / det;
    const e = p0.x - a * s0.x - c * s0.y, f = p0.y - b * s0.x - d * s0.y;
    const cx = (p0.x + p1.x + p2.x) / 3, cy = (p0.y + p1.y + p2.y) / 3;
    const expanded = dest.map(p => { const dx = p.x - cx, dy = p.y - cy, length = Math.hypot(dx, dy) || 1; return { x: p.x + .35 * dx / length, y: p.y + .35 * dy / length }; });
    context.save(); context.beginPath(); context.moveTo(expanded[0].x, expanded[0].y); context.lineTo(expanded[1].x, expanded[1].y); context.lineTo(expanded[2].x, expanded[2].y); context.closePath(); context.clip();
    context.transform(a, b, c, d, e, f); context.drawImage(image, 0, 0, w, h); context.restore();
  }
  return { draw(image, points) {
    context.clearRect(0, 0, w, h);
    for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
      const x0 = col * w / columns, x1 = (col + 1) * w / columns, y0 = row * h / rows, y1 = (row + 1) * h / rows;
      const p00 = points[row * (columns + 1) + col], p10 = points[row * (columns + 1) + col + 1];
      const p01 = points[(row + 1) * (columns + 1) + col], p11 = points[(row + 1) * (columns + 1) + col + 1];
      triangle([{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x0, y: y1 }], [p00, p10, p01], image);
      triangle([{ x: x1, y: y1 }, { x: x0, y: y1 }, { x: x1, y: y0 }], [p11, p01, p10], image);
    }
  } };
}
