import { esc } from '../core/escape.js';

// 每课使用同一结构，内容与展示分开，方便扩充和校对。
const stageData = [
  { id: 'start', title: '阶段 01 · 前端从哪里开始', icon: 'rocket', lessons: [
    {
      id: 'web-basics', title: '网页是怎么来到浏览器的', level: '零基础', lang: 'html',
      summary: '理解浏览器、服务器、网址，以及 HTML、CSS、JavaScript 的分工。',
      intro: '前端是用户直接看到并操作的部分。浏览器是显示网页的软件；服务器是一台提供网页数据的电脑。你输入网址后，浏览器向服务器请求资源，再把收到的内容显示出来。',
      terms: [['HTML', '超文本标记语言，描述标题、段落和按钮等内容结构。'], ['CSS', '层叠样式表，负责颜色、间距和布局。'], ['JavaScript', '网页编程语言，负责根据操作改变页面。'], ['URL', '统一资源定位符，也就是告诉浏览器资源在哪里的网址。']],
      code: '<h1>你好，前端</h1>\n<p>我正在学习制作网页。</p>',
      lines: ['第一行：h1 是一级标题，开始标签与结束标签之间是标题文字。', '第二行：p 表示一个段落，浏览器会把其中的文字显示出来。'],
      result: '预览里会显示一个标题和一段文字。', practice: '把标题改成自己的名字，再增加一段介绍。', pitfalls: '标签使用英文尖括号；结束标签里的斜杠不要漏掉。',
      question: ['负责网页结构的是哪一个？', 'HTML', 'CSS', 'HTML 描述内容结构；CSS 负责样式。']
    },
    {
      id: 'tools', title: '准备工具并创建第一个网页', level: '零基础', lang: 'html',
      summary: '认识编辑器、文件、文件夹，并用浏览器打开网页。',
      intro: '编辑器是用来编写纯文本代码的工具；文件夹用来组织文件。你可以先用本站练习场，也可以用 IntelliJ IDEA 新建一个普通项目，并创建 index.html。',
      terms: [['index.html', '常见的网页入口文件名；扩展名 .html 告诉工具这是 HTML 文件。'], ['保存', '把编辑器中的修改写入磁盘；快捷键通常是 Ctrl+S，macOS 是 Command+S。']],
      code: '<!doctype html>\n<html lang="zh-CN">\n  <head><meta charset="utf-8"><title>我的网页</title></head>\n  <body><h1>你好，世界！</h1></body>\n</html>',
      lines: ['第 1 行声明使用现代 HTML；第 2 行开始文档并标明中文语言。', '第 3 行设置文字编码和浏览器标签标题。', '第 4 行 body 包含用户可见内容；最后一行结束文档。'],
      result: '浏览器标签显示“我的网页”，页面显示“你好，世界！”。', practice: '在 IDEA 中新建 index.html、粘贴并保存，选择浏览器打开；修改标题后刷新。', pitfalls: '不要把文件保存成 index.html.txt；用 UTF-8 编码避免中文乱码。',
      question: ['页面可见内容通常放在哪里？', 'body', 'title', 'body 放页面内容；title 是浏览器标签标题。']
    },
    {
      id: 'devtools', title: '用 Chrome 开发者工具观察网页', level: '零基础', lang: 'javascript',
      summary: '认识 Elements、Console 和 Network 三个常用面板。',
      intro: '开发者工具是浏览器自带的检查工具，不需要额外安装。右键网页选择“检查”，或在 Windows 按 F12；macOS 可用 Command+Option+I。',
      terms: [['Elements', '查看网页元素及其样式的面板。'], ['Console', '控制台：显示日志和错误，也可执行代码。'], ['Network', '网络面板：观察网页请求及响应。']],
      code: 'console.log("你好，控制台！");\nconsole.log(2 + 3);',
      lines: ['第一行调用 console.log，将文字输出到控制台；引号表示文字。', '第二行计算 2 加 3，再把结果输出。'],
      result: 'Console 显示“你好，控制台！”和数字 5。', practice: '打开 Console，输入代码并回车；在 Elements 中选中一个标题观察它的标签。', pitfalls: '只运行自己理解的代码，不要把陌生人发来的代码粘贴进控制台。',
      question: ['查看代码报错应先看哪个面板？', 'Console', 'Elements', 'Console 用来显示日志和错误。']
    }
  ]},
  { id: 'html', title: '阶段 02 · HTML 页面结构', icon: 'doc', lessons: [
    {
      id: 'html-elements', title: '标签、元素与属性', level: '入门', lang: 'html', summary: '学会写标题、段落、链接，分清标签和属性。',
      intro: 'HTML 用标签描述内容的意义。一个元素通常由开始标签、内容和结束标签组成；属性写在开始标签中，给元素提供额外信息。',
      terms: [['元素', '例如完整的 <p>文字</p>。'], ['属性', '例如链接中的 href，用来指定跳转目标。'], ['嵌套', '把一个元素放在另一个元素内部。']],
      code: '<h1>我的学习笔记</h1>\n<p>今天开始学习 <strong>HTML</strong>。</p>\n<a href="https://developer.mozilla.org/zh-CN/">查看 MDN 文档</a>',
      lines: ['第 1 行是页面主标题。', '第 2 行的 strong 嵌套在 p 中，表示强调。', '第 3 行 a 创建链接，href 后面的引号里是目标网址。'],
      result: '显示标题、包含强调文字的段落和可点击的链接。', practice: '把链接文字改成“参考资料”，观察 href 不变时跳转目标不变。', pitfalls: '不要交叉嵌套标签；网址应放在 href 属性中，而不是只写链接文字。', question: ['链接目标写在哪个属性里？', 'href', 'class', 'href 指定链接目标；class 用于标记元素类别。']
    },
    {
      id: 'semantic', title: '语义化、图片与列表', level: '入门', lang: 'html', summary: '用有意义的标签组织网页，让人和辅助工具都更容易理解。',
      intro: '语义化就是根据内容的作用选标签，而不是仅凭外观选择。屏幕阅读器等辅助工具会利用这些含义帮助用户理解页面。',
      terms: [['main', '页面的主要内容区域。'], ['ul / li', '无序列表和列表中的每一项。'], ['alt', '图片无法显示或用户使用屏幕阅读器时的文字替代。']],
      code: '<main>\n  <h1>学习清单</h1>\n  <ul><li>HTML 结构</li><li>CSS 样式</li></ul>\n  <img src="photo.jpg" alt="桌上的笔记本">\n</main>',
      lines: ['main 包住主要内容。', 'h1 提供标题；ul 是列表，li 是其中的项目。', 'img 通过 src 指向图片，alt 描述图片内容；这里需要项目里有 photo.jpg。'],
      result: '看到标题、两个列表项；有 photo.jpg 时显示图片，否则浏览器会显示替代文字。', practice: '增加一个 JavaScript 列表项，并把 src 改成自己项目里实际存在的图片路径。', pitfalls: '装饰性图片可使用空 alt；有信息的图片要写出信息，不能只写“图片”。', question: ['alt 的主要作用是什么？', '提供图片的文字替代', '改变图片宽度', 'alt 提供图片的文字替代；宽度可以通过 CSS 设置。']
    },
    {
      id: 'forms', title: '表单：让用户输入', level: '入门', lang: 'html', summary: '用 label、input 和 button 制作可访问的输入区域。',
      intro: '表单用来收集信息。label 是输入框的说明文字；把它与输入框关联，点击文字也能聚焦输入框。',
      terms: [['for / id', 'label 的 for 与 input 的 id 相同，建立关联。'], ['required', '表示提交表单时此项必填。'], ['submit', '提交按钮类型。']],
      code: '<form>\n  <label for="name">你的名字</label>\n  <input id="name" name="name" required>\n  <button type="submit">提交</button>\n</form>',
      lines: ['form 包裹表单。', 'label 的 for="name" 对应下一行的 id="name"。', 'input 接收输入，name 是提交时字段的名字，required 表示必填。', 'button 提交表单；这里没有服务器处理地址，因此只是演示浏览器的表单行为。'],
      result: '出现名字输入框和提交按钮；空着提交会提示填写。', practice: '增加一个 email 类型的输入框和对应 label。', pitfalls: 'placeholder 不能代替 label；不在表单里提交的按钮应明确使用 type="button"。', question: ['label 如何关联输入框？', 'for 与输入框 id 相同', '文字必须和 name 相同', 'for 的值对应 input 的 id。']
    }
  ]},
  { id: 'css', title: '阶段 03 · CSS 外观与布局', icon: 'layers', lessons: [
    {
      id: 'css-selectors', title: '选择器与样式规则', level: '入门', lang: 'css', summary: '用选择器找到元素，再设置颜色和字体。',
      intro: 'CSS 规则由选择器和大括号里的声明组成。选择器决定影响谁；每条声明由属性、冒号和值组成。',
      terms: [['选择器', '例如 .notice，选中 class 包含 notice 的元素。'], ['声明', '例如 color: navy;，指定文字颜色。'], ['class', '可复用的元素类别，一个类别可以用在多个元素上。']],
      code: '.notice {\n  color: navy;\n  font-size: 20px;\n}',
      lines: ['第一行选中 class 为 notice 的元素，大括号开始样式规则。', '第二行设置文字颜色。', '第三行设置字体大小为 20 像素；最后的花括号结束规则。'],
      result: '给 HTML 的元素加上 class="notice" 后，它的文字变大并呈深蓝色。', practice: '在练习场 HTML 中写 <p class="notice">你好</p>，将代码粘到 CSS 栏并改变颜色。', pitfalls: '类选择器前面有点；HTML 的 class 值里不写点。', question: ['.notice 选中了什么？', 'class 为 notice 的元素', '所有段落', '点号表示类选择器。']
    },
    {
      id: 'box-model', title: '盒模型：内容、内边距和边框', level: '入门', lang: 'css', summary: '理解元素占据的空间，解决布局间距问题。',
      intro: '每个元素都可以看成一个盒子：从里到外是内容、padding（内边距）、border（边框）、margin（外边距）。',
      terms: [['padding', '内容与边框之间的空间。'], ['border', '包围内容和内边距的边框。'], ['margin', '盒子与其他元素之间的外部空间。'], ['box-sizing', '决定声明的宽度如何计算。']],
      code: '.card {\n  box-sizing: border-box;\n  width: 240px;\n  padding: 16px;\n  border: 1px solid #999;\n  margin: 12px;\n}',
      lines: ['border-box 让声明的宽度包含内边距和边框。', 'width 指定盒子宽度为 240 像素。', 'padding、border、margin 分别添加内部空间、边框和外部空间。'],
      result: 'class 为 card 的元素会出现带内外间距的边框盒子。', practice: '在 HTML 栏写 <div class="card">卡片内容</div>，调整 padding，观察边框与文字的距离。', pitfalls: 'margin 不属于盒子的可见背景；固定宽度在窄屏可能溢出，可配合 max-width: 100%。', question: ['文字和边框之间的距离由什么控制？', 'padding', 'margin', 'padding 是内边距；margin 是边框外的距离。']
    },
    {
      id: 'flex-grid', title: 'Flex 与 Grid：排列元素', level: '进阶', lang: 'css', summary: '用一维和二维布局排列卡片，理解间距和自动换列。',
      intro: 'Flexbox 擅长沿一条主轴排列；Grid 擅长同时安排行和列。gap 是元素之间的间距。',
      terms: [['display: flex', '让直接子元素成为弹性布局项目。'], ['grid-template-columns', '定义网格列。'], ['minmax', '限定网格轨道的最小和最大尺寸。']],
      code: '.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));\n  gap: 12px;\n}',
      lines: ['.cards 选中容器。', 'display: grid 启用网格布局。', 'repeat 和 auto-fit 自动安排列；每列至少 150 像素，并平分剩余空间。', 'gap 设置卡片之间的间距。'],
      result: '容器宽时卡片并排，窄时自动换行。', practice: '在 HTML 栏写 <div class="cards"><p>一</p><p>二</p><p>三</p></div>，拖动预览区域观察换列。', pitfalls: '容器比最小列宽还窄时仍可能溢出；真实项目可用 min(100%, 150px) 控制。', question: ['gap 用于什么？', '设置项目之间的间距', '设置文字颜色', 'gap 设置布局项目之间的间距。']
    },
    {
      id: 'responsive', title: '响应式与用户偏好', level: '进阶', lang: 'css', summary: '让页面适应不同屏幕，同时尊重减少动态效果设置。',
      intro: '响应式设计根据可用空间调整布局，不是为每款手机写一套代码。媒体查询可以检测视口宽度和用户偏好。',
      terms: [['视口', '浏览器当前用于显示网页的区域。'], ['媒体查询', '满足条件时才应用其中的样式。'], ['prefers-reduced-motion', '用户希望减少动态效果时可匹配的媒体特性。']],
      code: '.panel { padding: 24px; }\n@media (max-width: 600px) {\n  .panel { padding: 12px; }\n}\n@media (prefers-reduced-motion: reduce) {\n  .panel { transition: none; }\n}',
      lines: ['第一行设置默认内边距。', '第二至四行在视口不宽于 600 像素时缩小内边距。', '最后一组查询在用户要求减少动态效果时关闭该元素的过渡。'],
      result: '缩小浏览器宽度时，panel 的内边距从 24px 变成 12px。', practice: '在 HTML 写 <div class="panel">内容</div>，改变预览宽度。', pitfalls: '不要只靠屏幕宽度判断设备；保持文字可读和按钮可点比设备名称更重要。', question: ['用户要求减少动态效果时应怎样做？', '减少或关闭非必要动画', '强制加快所有动画', '应尊重用户偏好，关闭非必要动画。']
    }
  ]},
  { id: 'js', title: '阶段 04 · JavaScript 编程基础', icon: 'code', lessons: [
    {
      id: 'variables', title: '变量与数据类型', level: '入门', lang: 'javascript', summary: '用 const 和 let 保存文字、数字与真假值。',
      intro: '变量是给数据起的名字，方便后续使用。JavaScript 是大小写敏感的：name 和 Name 是两个不同名字。',
      terms: [['const', '声明不能重新赋值的绑定；对象内容仍可能改变。'], ['let', '声明可以重新赋值的变量。'], ['字符串', '用引号包住的文字；数字和布尔值则不需要引号。']],
      code: 'const name = "小明";\nlet count = 1;\ncount = count + 1;\nconsole.log(name, count);',
      lines: ['第一行保存文字“小明”，name 是自己取的名字。', '第二行保存数字 1。', '第三行先计算右边的 count + 1，再把结果写回 count。', '第四行在浏览器控制台输出名字和数字。'],
      result: '控制台显示“小明 2”；本站练习场中的 console 输出请在浏览器开发者工具查看。', practice: '把 count 初始值改为 5，预测输出，再运行验证。', pitfalls: 'const 声明的绑定不能重新赋值；文字需要引号；不要把赋值 = 和比较 === 混淆。', question: ['需要重新赋值时可用哪个关键字？', 'let', 'const', 'let 声明的变量可以重新赋值。']
    },
    {
      id: 'conditions', title: '条件判断与比较', level: '入门', lang: 'javascript', summary: '用 if 根据条件选择不同的操作。',
      intro: '条件表达式会产生 true 或 false。if 后的括号放条件，大括号里放条件成立时的操作。',
      terms: [['if / else', '分别表示条件成立与不成立时执行的分支。'], ['>=', '大于或等于。'], ['===', '严格相等比较，不进行类型转换。']],
      code: 'const score = 75;\nif (score >= 60) {\n  console.log("通过");\n} else {\n  console.log("继续练习");\n}',
      lines: ['第一行把分数设为 75。', '第二行检查 score 是否大于或等于 60。', '条件成立则执行第三行；否则执行 else 里的输出。'],
      result: '控制台显示“通过”；把 75 改为 50 则显示“继续练习”。', practice: '尝试 60、59 两个边界值，看看结果是否符合预期。', pitfalls: '比较相等推荐使用 ===；条件的括号和代码块的大括号要配对。', question: ['score 为 60 时 score >= 60 的结果是？', 'true', 'false', '>= 包含等于，因此结果是 true。']
    },
    {
      id: 'functions', title: '函数：把步骤打包复用', level: '入门', lang: 'javascript', summary: '认识参数、返回值和函数调用。',
      intro: '函数是一组可以反复调用的步骤。参数是传入的材料，return 把结果交还给调用者。',
      terms: [['function', '声明函数的关键字。'], ['参数', '函数接收的输入，比如下面的 name。'], ['return', '结束函数并返回结果。']],
      code: 'function greet(name) {\n  return "你好，" + name;\n}\nconst message = greet("小林");\nconsole.log(message);',
      lines: ['第一行声明名为 greet 的函数，name 是参数。', '第二行拼接文字并返回。', '第四行调用 greet，把“小林”传给 name，结果存入 message。', '第五行输出返回值。'],
      result: '控制台显示“你好，小林”。', practice: '再调用一次 greet，传入另一个名字；观察函数无需重复编写。', pitfalls: '定义函数不会自动执行；不要把 return 与 console.log 当成同一件事。', question: ['return 的作用是什么？', '把结果返回给调用者', '在页面创建按钮', 'return 返回结果并结束当前函数执行。']
    },
    {
      id: 'arrays', title: '数组、循环与 map', level: '进阶', lang: 'javascript', summary: '管理一组数据，并逐项处理。',
      intro: '数组按顺序保存多个值，位置编号称为索引，从 0 开始。map 会根据原数组生成一个新数组。',
      terms: [['数组', '用方括号表示的有序数据集合。'], ['索引', '数组中元素的位置，第一项是 0。'], ['map', '对每一项执行函数并收集返回值。']],
      code: 'const prices = [10, 20, 30];\nconst doubled = prices.map((price) => price * 2);\nconsole.log(doubled);',
      lines: ['第一行创建包含三个数字的数组。', '第二行对每个 price 乘 2，map 返回新数组并存到 doubled。', '第三行输出新数组，原数组没有被 map 修改。'],
      result: '控制台显示 [20, 40, 60]。', practice: '把乘 2 改成加 5，预测三个新值。', pitfalls: 'map 需要返回每项结果；数组第一项是 prices[0]，不是 prices[1]。', question: ['数组第一项的索引是多少？', '0', '1', 'JavaScript 数组索引从 0 开始。']
    },
    {
      id: 'objects', title: '对象与解构', level: '进阶', lang: 'javascript', summary: '把相关的数据放在一个对象里，并读取属性。',
      intro: '对象用键和值描述一个事物，例如名字和主题。键相当于标签，通过点号可以读取对应的值。',
      terms: [['属性', '对象中由键和值组成的数据，例如 name: "小林"。'], ['解构', '从对象中取出指定属性并赋给变量的写法。']],
      code: 'const user = { name: "小林", theme: "dark" };\nconst { name } = user;\nconsole.log(name, user.theme);',
      lines: ['第一行创建 user 对象，里面有 name 和 theme 两个属性。', '第二行取出 user.name，放入同名变量 name。', '第三行分别输出解构得到的名字和用点号读取的主题。'],
      result: '控制台显示“小林 dark”。', practice: '添加 age: 18，并用 user.age 输出。', pitfalls: '读取不存在的属性通常得到 undefined；属性名要拼写一致。', question: ['如何读取 user 的 theme 属性？', 'user.theme', 'user(theme)', '点号后写属性名即可读取。']
    }
  ]},
  { id: 'browser', title: '阶段 05 · 浏览器交互与网络', icon: 'terminal', lessons: [
    {
      id: 'dom', title: 'DOM：让代码找到页面元素', level: '入门', lang: 'javascript', summary: '选择元素并安全修改显示文字。',
      intro: 'DOM（文档对象模型）是浏览器把网页结构表示成可操作对象的方式。JavaScript 可以查找元素，再读取或修改它。',
      terms: [['document', '代表当前页面的对象。'], ['querySelector', '按 CSS 选择器查找第一个匹配元素。'], ['textContent', '读取或设置纯文本内容。']],
      code: 'const title = document.querySelector("#title");\nif (title) {\n  title.textContent = "内容已更新";\n}',
      lines: ['第一行按 id 查找元素；#title 表示 id 为 title。', '第二行检查元素是否找到，避免对 null 操作。', '第三行用 textContent 设置纯文字。'],
      result: 'HTML 中 id 为 title 的元素文字变成“内容已更新”。', practice: 'HTML 栏写 <h1 id="title">原来的标题</h1>，把代码粘到 JS 栏运行。', pitfalls: '选择器没有匹配时返回 null；处理用户输入时优先使用 textContent，不要直接拼进 innerHTML。', question: ['querySelector 找不到元素时通常返回什么？', 'null', '一个新元素', '没有匹配时返回 null，因此应先检查。']
    },
    {
      id: 'events', title: '事件：点击后发生什么', level: '入门', lang: 'javascript', summary: '监听按钮点击，并更新计数。',
      intro: '事件是浏览器通知代码发生了某件事，例如点击。事件监听器把“发生时做什么”绑定到元素上。',
      terms: [['addEventListener', '为元素添加事件监听器。'], ['click', '点击事件名称。'], ['回调函数', '交给其他代码在合适时机调用的函数。']],
      code: 'const button = document.querySelector("#add");\nlet count = 0;\nbutton.addEventListener("click", () => {\n  count += 1;\n  button.textContent = "点击次数：" + count;\n});',
      lines: ['第一行找到按钮；第二行准备从 0 开始的计数。', '第三行注册 click 监听器；箭头函数是点击时执行的步骤。', '第四行加一，第五行更新按钮文字；最后一行结束监听器。'],
      result: '每点击一次按钮，按钮上显示的次数增加 1。', practice: 'HTML 栏写 <button id="add" type="button">点击次数：0</button>，然后运行 JS 并点击。', pitfalls: '页面必须存在 id 为 add 的按钮；复杂页面应先判断查询结果是否为 null。', question: ['click 回调什么时候执行？', '用户触发点击时', '声明变量时', '浏览器触发点击事件后才调用回调。']
    },
    {
      id: 'async', title: '异步、Promise 与 async/await', level: '进阶', lang: 'javascript', summary: '理解等待结果与捕获失败，不把异步当成同步。',
      intro: '异步操作不会要求浏览器一直等待结果才继续处理其他事情。Promise 表示未来可能成功或失败的结果；await 在 async 函数内等待它。',
      terms: [['Promise', '表示异步操作最终结果的对象。'], ['async / await', '编写基于 Promise 的异步逻辑的语法。'], ['try / catch', '处理可能抛出的错误。']],
      code: 'async function loadMessage() {\n  try {\n    const message = await Promise.resolve("加载完成");\n    console.log(message);\n  } catch (error) {\n    console.error(error);\n  }\n}\nloadMessage();',
      lines: ['async 声明异步函数。', 'try 中 await 等待 Promise 完成，并把成功值存到 message。', '成功时输出消息；失败时进入 catch 输出错误。', '最后一行调用函数。'],
      result: '控制台输出“加载完成”。这个示例使用已完成的 Promise，不需要联网。', practice: '把 Promise.resolve 改为 Promise.reject(new Error("失败"))，观察 catch。', pitfalls: 'await 不能随意放进普通函数；真实网络请求还需要检查 HTTP 状态。', question: ['Promise 失败时示例会进入哪里？', 'catch', '成功输出那一行', '拒绝的 Promise 会被 try/catch 捕获。']
    },
    {
      id: 'fetch', title: 'fetch、HTTP 状态与 JSON', level: '进阶', lang: 'javascript', summary: '学习请求数据，正确检查响应与错误。',
      intro: 'HTTP 是浏览器与服务器交换信息的协议；fetch 发送请求，JSON 是常见的数据文本格式。服务器返回错误状态时 fetch 不一定抛异常。',
      terms: [['fetch', '浏览器提供的网络请求函数。'], ['response.ok', '状态码在 200–299 范围时为 true。'], ['JSON', '使用对象、数组等结构表示数据的文本格式。']],
      code: 'async function loadUsers() {\n  try {\n    const response = await fetch("/api/users");\n    if (!response.ok) throw new Error("请求失败：" + response.status);\n    const users = await response.json();\n    console.log(users);\n  } catch (error) {\n    console.error("加载失败", error);\n  }\n}\nloadUsers();',
      lines: ['fetch 请求同一站点的 /api/users，并等待响应。', 'response.ok 为 false 时主动抛出错误。', 'response.json() 把响应体解析为数据；失败时 catch 处理。', '最后调用函数。'],
      result: '需要站点实际提供 /api/users 才能显示数据；没有接口时会进入错误处理。本练习场限制常规网络请求。', practice: '在自己的项目中准备返回 JSON 的接口，并在 Network 面板观察状态码。', pitfalls: '404/500 也可能正常完成 fetch；跨域请求受服务器 CORS 设置限制。', question: ['fetch 收到 404 时应如何检查？', '检查 response.ok 或 status', '假设一定自动抛异常', 'HTTP 错误状态通常仍会得到 response，需要检查 ok。']
    }
  ]},
  { id: 'advanced', title: '阶段 06 · 现代前端与工程实践', icon: 'gear', lessons: [
    {
      id: 'modules', title: '模块、npm 与项目结构', level: '进阶', lang: 'javascript', summary: '理解 import/export、依赖和构建工具的作用。',
      intro: '模块把代码分到不同文件；npm 是常见的 JavaScript 包管理工具，可根据项目配置安装依赖。Vite 等工具提供开发服务器和构建流程。',
      terms: [['export', '从一个模块公开内容。'], ['import', '从另一个模块引入公开内容。'], ['package.json', '记录项目脚本和依赖的配置文件。']],
      code: '// math.js\nexport function add(a, b) {\n  return a + b;\n}\n\n// main.js\nimport { add } from "./math.js";\nconsole.log(add(2, 3));',
      lines: ['math.js 用 export 公开 add 函数。', 'main.js 用相对路径导入该函数并调用。', '这两段是两个独立文件，不要作为同一文件粘贴。'],
      result: '在支持模块的项目中加载 main.js 后，控制台输出 5。', practice: '在 IDEA 中创建两个文件，并通过本地开发服务器用 <script type="module" src="./main.js"></script> 加载。', pitfalls: '浏览器模块路径通常需要扩展名；不要把不可信包直接装进项目，注意锁文件和版本。', question: ['哪个关键字从其他模块引入内容？', 'import', 'return', 'import 引入模块公开的内容。']
    },
    {
      id: 'typescript', title: 'TypeScript：给数据加类型', level: '进阶', lang: 'typescript', summary: '认识类型标注，以及它与浏览器运行代码的关系。',
      intro: 'TypeScript 在 JavaScript 的基础上加入类型检查。类型帮助开发时发现问题，但浏览器不能直接执行带类型标注的 TypeScript，需要工具先转换。',
      terms: [['类型', '描述值的形状，例如 string 是文字。'], ['类型检查', '运行前检查代码是否符合约定。'], ['编译', '这里指把 TypeScript 转换成浏览器可执行的 JavaScript。']],
      code: 'function greet(name: string): string {\n  return "你好，" + name;\n}\nconsole.log(greet("小林"));',
      lines: ['name: string 指定参数应是文字；括号后的 : string 指定返回值类型。', '函数返回拼接后的文字；最后调用函数并输出结果。'],
      result: '经 TypeScript 工具转换并运行后，控制台输出“你好，小林”。本站练习场可切换到 TypeScript 模式进行语法转换，但不做类型检查。', practice: '在支持 TypeScript 的项目中把参数改成数字，观察编辑器提示。', pitfalls: '类型检查不是运行时校验；来自网络的数据仍需验证。', question: ['浏览器能直接执行带类型标注的 TypeScript 吗？', '通常需要先转换', '任何浏览器都可以直接执行', '需要工具将类型标注移除并转换为 JavaScript。']
    },
    {
      id: 'react', title: '组件与状态：React 入门', level: '进阶', lang: 'jsx', summary: '理解组件、属性和状态，认识框架项目的运行前提。',
      intro: '组件是可复用的界面单元；状态是会随交互变化的数据。React 是一种构建界面的库，下面的 JSX 代码需要 React 项目和构建工具。',
      terms: [['组件', '负责描述一部分界面的函数。'], ['状态', '组件需要记住、变化后会触发更新的数据。'], ['JSX', '在 JavaScript 中描述界面的语法，需要转换。']],
      code: 'import { useState } from "react";\n\nexport default function Counter() {\n  const [count, setCount] = useState(0);\n  return <button onClick={() => setCount(count + 1)}>次数：{count}</button>;\n}',
      lines: ['第一行从 React 引入 useState。', '组件调用 useState(0)，得到当前 count 和更新函数 setCount。', '返回按钮；点击时设置新计数，界面随状态更新。'],
      result: '在配置好的 React 项目中渲染 Counter 后，点击按钮次数会增加。不能直接粘进本站 JS 栏运行。', practice: '在 React 项目中将初始值改为 10，再增加一个重置按钮。', pitfalls: '不要直接修改状态变量；React 和 JSX 需要安装依赖并经过构建。', question: ['useState 返回的更新函数用来做什么？', '更新状态并触发界面更新', '直接修改 HTML 文件', '使用更新函数设置新状态，React 会安排更新。']
    },
    {
      id: 'accessibility', title: '无障碍：让更多人能使用', level: '进阶', lang: 'html', summary: '优先使用语义化控件，支持键盘和辅助技术。',
      intro: '无障碍意味着尽可能让不同能力、不同设备的用户都能操作页面。原生按钮自带键盘操作和语义，通常比用 div 模拟更可靠。',
      terms: [['焦点', '键盘当前操作的元素，通常通过 Tab 移动。'], ['语义', '元素向浏览器和辅助技术表达的含义。'], ['屏幕阅读器', '把屏幕信息转换为语音或盲文的辅助软件。']],
      code: '<label for="email">邮箱</label>\n<input id="email" type="email" autocomplete="email">\n<button type="button">保存</button>',
      lines: ['label 通过 for 与输入框 id 关联。', 'type="email" 告诉浏览器预期的输入类型。', 'button 是原生按钮，可以用键盘聚焦和触发。'],
      result: '出现有文字标签的邮箱输入框和可用键盘操作的按钮。', practice: '不用鼠标，按 Tab 依次聚焦输入框和按钮，按空格触发按钮。', pitfalls: '不要移除焦点轮廓而不提供替代；颜色不能成为唯一的信息提示。', question: ['为什么优先使用 button 而不是可点击 div？', '原生按钮有语义和键盘支持', 'div 不能显示文字', '原生按钮通常已具备键盘和辅助技术支持。']
    },
    {
      id: 'security', title: '安全：不要把用户输入当 HTML', level: '进阶', lang: 'javascript', summary: '理解跨站脚本风险，安全显示用户输入。',
      intro: '用户提供的文字可能包含标签或脚本。把它直接插进 innerHTML 可能让浏览器把文字当成代码或标记，这会带来跨站脚本（XSS）风险。',
      terms: [['XSS', '跨站脚本：攻击者让页面执行本不该执行的脚本。'], ['textContent', '把内容作为纯文本显示，不解析 HTML。'], ['信任边界', '区分可信代码和外部输入的位置。']],
      code: 'const input = "<strong>这不是标签</strong>";\nconst output = document.querySelector("#output");\nif (output) output.textContent = input;',
      lines: ['第一行模拟用户提供的文字，内容看起来像 HTML。', '第二行找到输出元素。', '第三行通过 textContent 设置文字，尖括号不会被解析成标签。'],
      result: '页面显示完整的 <strong>这不是标签</strong> 字样，而不是加粗文字。', practice: '在 HTML 栏写 <p id="output"></p>，运行后观察尖括号是否仍显示。', pitfalls: '安全不只靠前端；身份验证、授权和服务端输入验证仍然必不可少。', question: ['显示不可信文字时优先使用什么？', 'textContent', '直接拼接 innerHTML', 'textContent 将内容视为纯文本。']
    },
    {
      id: 'performance', title: '性能与资源清理', level: '进阶', lang: 'javascript', summary: '理解事件监听器清理、长任务和内存占用。',
      intro: '性能不仅是加载快，也包括操作是否及时响应。离开界面时清理不再需要的监听器和定时器，可以避免多次绑定和不必要的资源占用。',
      terms: [['监听器', '事件发生时执行的函数。'], ['清理', '不再需要时移除监听器或取消定时器。'], ['长任务', '占用主线程较长时间的任务，会影响响应。']],
      code: 'const onResize = () => console.log("窗口变化");\nwindow.addEventListener("resize", onResize);\n// 不再需要时：\nwindow.removeEventListener("resize", onResize);',
      lines: ['第一行把处理函数保存在 onResize 中。', '第二行添加 resize 监听器。', '最后一行用同一个函数引用移除监听器。'],
      result: '这个例子立即移除了监听器，因此之后改变窗口大小不会输出。', practice: '暂时注释最后一行、改变窗口大小，再恢复清理并比较。', pitfalls: '移除监听器需要同一个函数引用；不要只凭一次测试就声称完全没有内存泄漏。', question: ['移除事件监听器时通常需要什么？', '原来的函数引用', '重新写一个内容相同的函数', '需要传入注册时使用的同一个函数引用。']
    },
    {
      id: 'deploy', title: '测试与部署：把项目分享出去', level: '进阶', lang: 'bash', summary: '认识本地开发、生产构建和静态网站部署。',
      intro: '开发服务器用于本机调试；生产构建会生成可部署文件。静态托管可提供 HTML、CSS 和 JavaScript，但不会自动提供数据库或自定义服务端接口。',
      terms: [['构建', '把项目处理成适合部署的文件。'], ['部署', '把构建结果发布到可访问的服务器。'], ['子路径', '例如 example.com/project/ 中的 /project/。']],
      code: 'npm install\nnpm run dev\nnpm run build',
      lines: ['第一行根据项目配置安装依赖。', '第二行启动项目定义的开发脚本；停止通常用 Ctrl+C。', '第三行执行项目定义的构建脚本，输出目录取决于项目配置。'],
      result: '这些命令需要安装 Node.js，且当前目录有相应的 package.json；不是浏览器中的 JavaScript。', practice: '在自己的 Vite 项目终端运行命令，查看构建输出，并用预览命令验证资源路径。', pitfalls: '部署到子目录时配置正确的资源基础路径；密钥不要放进前端代码。', question: ['静态托管是否自动提供数据库？', '不会', '一定会', '静态托管只提供静态资源，数据库需要额外服务。']
    }
  ]},
  { id: 'practice', title: '阶段 07 · 综合实战', icon: 'target', lessons: [
    {
      id: 'todo-project', title: '实战：制作一个待办清单', level: '进阶', lang: 'html',
      summary: '把 HTML、CSS、事件、DOM 与安全的文本插入组合成一个小项目。',
      intro: '我们要做一个能新增和删除任务的清单。HTML 提供输入框与列表；CSS 负责间距；JavaScript 在用户操作时创建或删除列表项。这个版本只保存在当前页面，刷新后会清空。',
      terms: [['createElement', '创建一个尚未放入页面的元素。'], ['append', '把元素添加到另一个元素的末尾。'], ['remove', '从页面中移除元素。'], ['trim', '移除文字开头和结尾的空白。']],
      code: `<style>
  body { font-family: sans-serif; padding: 24px; }
  li { margin: 8px 0; }
  button { margin-left: 8px; }
</style>
<h1>我的待办清单</h1>
<label for="task">新任务</label>
<input id="task" placeholder="例如：学习 HTML">
<button id="add" type="button">添加</button>
<ul id="tasks"></ul>
<script>
  const input = document.querySelector("#task");
  const list = document.querySelector("#tasks");
  document.querySelector("#add").addEventListener("click", () => {
    const text = input.value.trim();
    if (!text) return;
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = text;
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "删除";
    removeButton.addEventListener("click", () => item.remove());
    item.append(label, removeButton);
    list.append(item);
    input.value = "";
    input.focus();
  });
</script>`,
      lines: ['第 1–5 行的 style 设置字体、页面内边距、列表项和按钮间距。', '第 6–10 行创建标题、关联标签与输入框、添加按钮以及空列表。', '第 12–14 行找到输入框、列表和添加按钮，注册点击处理函数。', '第 15–16 行读取输入并去掉两端空格；空文字直接 return，不添加任务。', '第 17–19 行创建列表项与文字容器，使用 textContent 安全放入文字。', '第 20–23 行创建删除按钮、指定类型和文字，并在点击时移除对应列表项。', '第 24–27 行将文字和按钮放入列表项，再加入列表，清空输入并把焦点还给输入框。', '第 28–29 行结束事件处理函数和脚本。'],
      result: '输入任务并点添加，列表出现新任务；点该项的删除按钮，任务消失。刷新后数据不保留。',
      practice: '把整段代码粘贴到练习场 HTML 栏，先清空 CSS 和 JavaScript 栏，再点运行预览。依次测试空输入、添加两个任务和分别删除。',
      pitfalls: '不要把用户输入直接拼进 innerHTML；这个版本没有存储功能，也没有编辑或筛选功能。',
      question: ['为什么这里用 textContent 显示任务？', '把用户输入当作纯文字', '让输入自动变成 HTML', 'textContent 将用户输入作为文字，不会解析成 HTML。']
    },
    {
      id: 'debug-testing', title: '实战：调试与验证', level: '进阶', lang: 'javascript',
      summary: '用可重复的输入和预期结果检查函数，并练习排查边界情况。',
      intro: '测试不是只看一次“能不能运行”，而是准备输入、预测输出，再比较实际结果。先从独立的小函数开始，成功和失败情况都要考虑。',
      terms: [['断言', '检查实际情况是否符合预期。'], ['边界情况', '容易被忽略的特殊输入，例如空文字。'], ['console.assert', '条件为 false 时在控制台报告断言失败。']],
      code: 'function isValidTask(text) {\n  return text.trim().length > 0;\n}\nconsole.assert(isValidTask("学习 CSS") === true, "正常文字应有效");\nconsole.assert(isValidTask("   ") === false, "空白文字应无效");',
      lines: ['第 1 行声明函数，参数 text 是待检查的文字。', '第 2 行去掉两端空白，检查剩余长度是否大于 0，再返回真假。', '第 4 行检查普通文字，预期为 true。', '第 5 行检查只有空格的输入，预期为 false；不符合时会显示后面的提示。'],
      result: '两个条件成立时通常没有断言失败输出；把第 5 行的 false 改成 true，可看到失败信息。',
      practice: '把代码放进练习场 JavaScript 栏，打开 Chrome 开发者工具 Console，故意修改预期并观察。',
      pitfalls: '这个函数只接受字符串；不能假设所有外部输入都符合类型。正式项目还需要自动化测试与界面测试。',
      question: ['console.assert 在什么情况下报告失败？', '条件为 false', '条件为 true', 'console.assert 在条件不成立时报告失败。']
    }
  ]}
];

export function makeLesson(item) {
  const terms = item.terms.map(([term, meaning]) => [term, meaning]);
  return {
    id: item.id, title: item.title, level: item.level, duration: item.level === '进阶' ? '15 分钟' : '10 分钟', summary: item.summary,
    sections: [
      { t: 'text', c: '<h2>先理解：这是什么</h2><p>' + esc(item.intro) + '</p>' },
      { t: 'text', c: '<h2>关键词逐个解释</h2>' },
      { t: 'table', head: ['词语', '什么意思'], rows: terms },
      { t: 'text', c: '<h2>看一个例子</h2>' },
      { t: 'code', lang: item.lang, code: item.code, cap: '示例 · ' + item.lang },
      { t: 'text', c: '<h2>代码怎么读</h2>' },
      { t: 'steps', items: item.lines.map(esc) },
      { t: 'callout', k: 'tip', c: '<strong>你会看到：</strong>' + esc(item.result) },
      { t: 'text', c: '<h2>动手试一试</h2><p>' + esc(item.practice) + '</p>' },
      { t: 'callout', k: 'warn', c: '<strong>注意：</strong>' + esc(item.pitfalls) }
    ],
    quiz: [{ q: item.question[0], opts: [item.question[1], item.question[2]], ans: 0, ex: item.question[3] }],
    reference: item
  };
}
export const STAGES = stageData.map(stage => ({ ...stage, lessons: stage.lessons.map(makeLesson) }));
