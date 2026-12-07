const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('各方向的课程、术语、示例与速查结构完整', async () => {
  const { tracks } = await import('../assets/js/content/programming.js');
  const { track: java } = await import('../assets/js/content/java/index.js');
  assert.ok(java.STAGES.flatMap(stage => stage.lessons).length > 40);
  assert.doesNotMatch(JSON.stringify(java.STAGES), /网站运行器|代码运行器|CheerpJ|自然语言生成/);
  for (const track of Object.values(tracks)) {
    const lessons = track.STAGES.flatMap(stage => stage.lessons);
    assert.equal(lessons.length, 12);
    for (const lesson of lessons) {
      assert.ok(lesson.quiz.length && lesson.reference.lines.length && lesson.reference.terms.length);
      assert.ok(track.CHEAT_DETAIL[lesson.title]);
      assert.ok(lesson.reference.code && lesson.reference.result && lesson.reference.practice);
    }
  }
});

test('C 和 Python 入门示例在本机运行并得到预期结果', async (t) => {
  const gcc = spawnSync('gcc', ['--version']);
  const python = spawnSync('python3', ['--version']);
  if (gcc.error || python.error) return t.skip('需要 gcc 和 python3');
  const { tracks } = await import('../assets/js/content/programming.js');
  const expected = {
    'c-first': 'Hello, world!', 'c-vars': '19', 'c-input': 'Age: 18', 'c-if': 'Pass', 'c-for': '0\n1\n2', 'c-function': '5', 'c-array': '2\n4\n6', 'c-pointer': '7', 'c-string': 'cat 3', 'c-struct': '2, 3', 'c-heap': '42', 'c-file': 'Saved',
    'py-first': '你好，世界！', 'py-vars': '小林\n19', 'py-input': '请输入年龄：19', 'py-if': '通过', 'py-loop': '0\n1\n2', 'py-function': '5', 'py-list': '读书\n练习\n休息', 'py-error': '找不到文件', 'py-dict': '小林\n未设置', 'py-comprehension': '[2, 4]', 'py-class': '1', 'py-write': '学习 Python'
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'learning-tracks-'));
  try {
    for (const [id, track] of Object.entries(tracks)) {
      for (const lesson of track.STAGES.flatMap(stage => stage.lessons)) {
        const file = path.join(dir, id === 'c' ? 'main.c' : 'main.py');
        fs.writeFileSync(file, lesson.reference.code);
        if (id === 'c') {
          const compiled = spawnSync('gcc', ['-std=c11', '-Wall', '-Wextra', '-Werror', file, '-o', path.join(dir, 'main')], { encoding: 'utf8' });
          assert.equal(compiled.status, 0, lesson.id + ': ' + compiled.stderr);
        }
        const result = spawnSync(id === 'c' ? path.join(dir, 'main') : 'python3', id === 'c' ? [] : [file], { cwd: dir, input: '18\n', encoding: 'utf8', timeout: 3000 });
        assert.equal(result.status, 0, lesson.id + ': ' + result.stderr);
        assert.equal(result.stdout.trim(), expected[lesson.id], lesson.id);
      }
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('新增方向课程和资源独立、均有基础结构及安全说明', async () => {
  const { tracks } = await import('../assets/js/content/expanded-tracks.js');
  const { renderGuides } = await import('../assets/js/content/guides.js');
  for (const [id, track] of Object.entries(tracks)) {
    const lessons = track.STAGES.flatMap(stage => stage.lessons);
    assert.equal(lessons.length, 8);
    for (const lesson of lessons) {
      assert.ok(lesson.quiz.length && lesson.reference.terms.length && lesson.reference.lines.length);
      assert.ok(track.CHEAT_DETAIL[lesson.title]);
      assert.ok(lesson.reference.code && lesson.reference.practice);
    }
    const html = renderGuides(id, track.label);
    assert.match(html, /中国大陆/); assert.match(html, /台湾/); assert.match(html, /香港/); assert.match(html, /澳门/);
    assert.match(html, /第三方/); assert.match(html, /编译器/);
  }
  for (const id of ['frontend', 'java', 'c', 'python']) assert.match(renderGuides(id, id), /就业观察/);
  assert.doesNotMatch(renderGuides('rust', 'Rust'), /go\.dev\/tour/);
  assert.doesNotMatch(renderGuides('go', 'Go'), /rustup\.rs/);
});

test('就业资料按方向区分，并包含四地来源、实际求职及可选学历资格路径', async () => {
  const { renderGuides } = await import('../assets/js/content/guides.js');
  for (const id of ['frontend', 'java', 'c', 'python', 'rust', 'go', 'ai']) {
    const html = renderGuides(id, id);
    for (const phrase of ['中国大陆', '台湾', '香港', '澳门', '医学', '金融', '计算机毕业', '其他专业毕业', '自考', '软考', '不保证就业', '2026 年 12 月']) assert.ok(html.includes(phrase), `${id}: ${phrase}`);
    for (const domain of ['jobonline.cn', 'taiwanjobs.gov.tw', 'jobs.gov.hk', 'dsal.gov.mo', 'ruankao.org.cn', 'moe.gov.cn']) assert.ok(html.includes(domain), `${id}: ${domain}`);
    assert.doesNotMatch(html, /培训贷.*包就业.*保证/);
  }
  assert.match(renderGuides('go', 'Go'), /Golang 后端/);
  assert.doesNotMatch(renderGuides('rust', 'Rust'), /Golang 后端/);
});

test('各方向视频与就业线索不串台，地区政策和来源按选择显示', async () => {
  const { renderGuides } = await import('../assets/js/content/guides.js');
  const evidence = { frontend:'89zsu', java:'8moei', c:'6ihns', python:'data-engineer-career', rust:'885rr', go:'keyword=Golang', ai:'7ocha' };
  for (const [id, link] of Object.entries(evidence)) {
    const taiwan = renderGuides(id, id, 'taiwan', 'auto');
    assert.ok(taiwan.includes(link), id);
    assert.match(taiwan, /台湾 · 训练与求职准备/);
    assert.doesNotMatch(taiwan, /ruankao\.org\.cn/);
    assert.match(taiwan, /youtube\.com/);
    const mainland = renderGuides(id, id, 'mainland', 'auto');
    assert.match(mainland, /ruankao\.org\.cn/);
    assert.doesNotMatch(mainland, /taiwanjobs\.gov\.tw/);
    assert.ok(!mainland.includes(link), id);
  }
  assert.match(renderGuides('c', 'C', 'hongkong'), /erb\.org/);
  assert.match(renderGuides('c', 'C', 'macau'), /dsal\.gov\.mo/);
});

test('大陆方向覆盖省级公共入口、年龄与跨专业，并不冒充各地就业率', async () => {
  const { renderGuides } = await import('../assets/js/content/guides.js');
  for (const id of ['frontend', 'java', 'c', 'python', 'rust', 'go', 'ai']) {
    const html = renderGuides(id, id, 'mainland');
    for (const text of ['年龄较大', '只有毕业证', '医学', '计算机专业毕业', '东北', '西北', '县域', '辽宁', '吉林', '黑龙江', '陕西', '甘肃', '青海', '宁夏', '新疆', '西藏', '新疆生产建设兵团', '不能推断各地当前语言就业率', '12333.gov.cn']) assert.ok(html.includes(text), `${id}: ${text}`);
    assert.doesNotMatch(renderGuides(id, id, 'taiwan'), /大陆各地与小城市/);
  }
});

test('跨专业但不想结合原行业的人有直接软件开发路线和注明限制的来源', async () => {
  const { renderGuides } = await import('../assets/js/content/guides.js');
  for (const id of ['frontend', 'java', 'c', 'python', 'rust', 'go', 'ai']) {
    for (const region of ['mainland', 'taiwan', 'hongkong', 'macau']) {
      const html = renderGuides(id, id, region);
      for (const text of ['原专业学得不好，但想直接做软件开发', '医学、护理、金融、法学', '不必把原专业知识和计算机结合', '自学计算机课程不等于取得计算机专业学历', '初级前端开发', '初级 Java 后端', '毕业多年', '正文却要求', 'BAuxZNW1HkWZyYT3JqzpmY', 'CCL1318355140J40900207903']) assert.ok(html.includes(text), `${id}/${region}: ${text}`);
    }
  }
});
