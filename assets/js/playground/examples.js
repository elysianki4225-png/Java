const examples = {
  hello: {
    label: '入门 · 第一张网页', mode: 'javascript',
    html: '<main>\n  <h1>你好，前端！</h1>\n  <p>这是我亲手制作的网页。</p>\n  <button id="add" type="button">点击次数：0</button>\n</main>',
    css: 'body { font-family: system-ui, sans-serif; padding: 24px; }\nh1 { color: #4264ce; }\nbutton { padding: 10px 16px; cursor: pointer; }',
    js: 'const button = document.querySelector("#add");\nlet count = 0;\nbutton.addEventListener("click", () => {\n  count += 1;\n  button.textContent = "点击次数：" + count;\n  console.log("当前次数：", count);\n});'
  },
  cards: {
    label: '布局 · 响应式卡片', mode: 'javascript',
    html: '<main>\n  <h1>我的学习计划</h1>\n  <section class="cards">\n    <article>HTML：网页结构</article>\n    <article>CSS：样式与布局</article>\n    <article>JavaScript：交互</article>\n  </section>\n</main>',
    css: 'body { font-family: system-ui, sans-serif; padding: 24px; background: #f4f6fc; }\n.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr)); gap: 12px; }\narticle { background: white; border-radius: 12px; padding: 20px; border: 1px solid #dce2ef; }',
    js: 'console.log("卡片已经准备好了");'
  },
  typescript: {
    label: '进阶 · TypeScript 计数器', mode: 'typescript',
    html: '<h1>TypeScript 计数器</h1>\n<button id="add" type="button">点击次数：0</button>',
    css: 'body { font-family: system-ui, sans-serif; padding: 24px; }\nbutton { padding: 10px 16px; }',
    js: 'const button = document.querySelector<HTMLButtonElement>("#add");\nlet count: number = 0;\nbutton?.addEventListener("click", () => {\n  count += 1;\n  button.textContent = `点击次数：${count}`;\n  console.log("次数", count);\n});'
  }
};
export { examples };
