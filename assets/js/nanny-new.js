/* =========================================================
   保姆级外挂 · 新增阶段（阶段零 + 阶段九）
   专为：27岁零基础 + IntelliJ IDEA 2026.3.1 + Java 27 主流
   本文件在 data.js 之后、app.js 之前加载，直接往 STAGES 里加新阶段。
   ========================================================= */
(function () {
  "use strict";

  const STAGE_ZERO = {
    id: 's0', title: '阶段零 · 27岁零基础开局（IDEA 2026.3.1 + Java 27）', icon: 'rocket', color: 'primary',
    lessons: [
      {
        id: 'n0', title: '先说清楚：27岁学Java晚不晚？要学多久？', duration: '8 分钟', level: '保姆级', icon: 'bulb',
        summary: '不晚。27岁学编程的人多了去了。给你一张真实路线图：每天1小时，3-4个月能自己写小工具。',
        sections: [
          { t: 'text', c: '先给你吃定心丸：<strong>27岁开始学 Java 完全不晚</strong>。编程不靠天赋，靠的是“抄 → 改 → 跑 → 报错 → 改”这个循环转得够不够多。你不需要会英语，不需要数学好，不需要记性好——<strong>本网站就是你的外挂</strong>，忘了就查，查不到就用“傻瓜生成”。' },
          { t: 'text', c: '成人学编程和学生学最大的区别：<strong>你有目标</strong>。比如你想做个记账小工具、批量改文件名、爬个数据、做个小游戏——目标越具体，学得越快。别想着“把 Java 全背下来”，想着“我要做出这个东西，缺什么学什么”。' },
          { t: 'table', head: ['阶段', '学什么', '大概多久（每天1小时）', '学完能干嘛'], rows: [
            ['阶段零（本阶段）', 'IDEA怎么用、JDK27怎么装、第一行代码', '1周', '能在IDEA里跑通Hello World'],
            ['阶段一~三', '变量、判断、循环、数组', '1个月', '能写计算器、猜数游戏、九九乘法表'],
            ['阶段四~五', '集合、方法', '3周', '能写成绩管理系统、通讯录'],
            ['阶段六', '面向对象（类/对象/继承）', '1个月', '能写学生/图书/商品类小项目'],
            ['阶段七~九', '文件、日期、Java27新写法', '3-4周', '能写带文件保存、带界面的小工具']
          ] },
          { t: 'callout', k: 'tip', c: '学习顺序别乱：<strong>先把阶段零的IDEA装好、第一行代码跑起来</strong>，再按阶段一到九顺序看。每一课都有“在IDEA里怎么做”，照着点就行。卡住了别硬扛，立刻去「报错翻译」或「傻瓜生成」——那就是外挂存在的意义。' },
          { t: 'steps', items: [
            '今天：只做一件事——把阶段零全部看完，在IDEA里跑通第一行代码',
            '明天起：每天看1-2课，看完立刻在IDEA里把模板抄一遍、改个数字、跑一遍',
            '每学完一课：点“我学会啦”打勾，顺手在首页打个卡',
            '学完阶段三：去「傻瓜生成」用大白话描述一个你想做的事，让它生成代码，你再改'
          ] },
          { t: 'callout', k: 'warn', c: '三句大实话：①别熬夜死磕，累了就停，大脑在睡觉时才把知识存好；②别和别人比进度，27岁有工作有生活，能每天学1小时已经很厉害了；③别怕报错，报错是老师，不是敌人——程序员每天都在和报错打交道。' }
        ],
        quiz: [
          { q: '27岁零基础学Java，最重要的学习方法是？', opts: ['背语法书', '抄→改→跑→报错→改，循环练', '只看视频不写代码', '等有天赋再学'], ans: 1, ex: '编程是练出来的，不是背出来的。抄模板、改数字、跑起来、看报错、再改——转得越多学得越快。' },
          { q: '每天只有1小时，应该怎么学？', opts: ['跳着学，先学最难的', '按阶段顺序，每天1-2课，学完立刻在IDEA里跑一遍', '只看不写', '一次学完所有'], ans: 1, ex: '按顺序、每天少量、学完立刻动手跑，是成人最稳的节奏。' }
        ]
      },
      {
        id: 'n1', title: '认识 IntelliJ IDEA 2026.3.1：每个按钮是干嘛的', duration: '12 分钟', level: '保姆级', icon: 'compass',
        summary: 'IDEA就是你的“厨房”。先认清灶台、锅、菜板在哪，再下厨。',
        sections: [
          { t: 'text', c: '<strong>IntelliJ IDEA</strong>（简称 IDEA）是写 Java 的专业工具，2026.3.1 是你用的版本。它不是“记事本”，它会帮你：<strong>自动提示</strong>（打一半就猜你要写什么）、<strong>标红报错</strong>（写错了立刻红线警告）、<strong>一键运行</strong>（点绿三角就跑）、<strong>一键改名/格式化</strong>。你只需要会用它，不需要会配置它。' },
          { t: 'table', head: ['界面区域（英文名）', '在哪', '是干嘛的（人话）', '你什么时候用它'], rows: [
            ['Project 工具窗 (Project)', '最左边竖栏', '你的“文件柜”，所有代码文件都在这', '找文件、建新文件时用'],
            ['编辑区 (Editor)', '中间大块', '写代码的地方，就像Word文档', '天天都在这写代码'],
            ['运行窗 (Run)', '最下面横栏', '程序跑起来的结果显示在这', '点运行后看输出'],
            ['绿色三角 (Run gutter)', '代码左边行号旁', '“从这行开始跑”的按钮', '跑程序时点它'],
            ['红色圆点 (Breakpoint)', '代码左边行号旁', '“跑到这行暂停”的标记', '调试（查bug）时用'],
            ['状态栏 (Status Bar)', '最下面一条', '显示JDK版本、编码、分支等信息', '确认JDK是不是27时看它'],
            ['终端 (Terminal)', '底部工具窗', '内置命令行，不用另开cmd', '验证 java -version 时用']
          ] },
          { t: 'text', c: '第一次打开 IDEA 2026.3.1，你会看到欢迎页。别慌，按这个顺序点：' },
          { t: 'steps', items: [
            '欢迎页点 <strong>New Project（新建项目）</strong>——这是你第一个项目的大门',
            '如果IDEA问你“要不要导入旧设置/登录账号”，点 <strong>Skip / Not now / Use default</strong> 先跳过，别被账号卡住',
            '如果弹出“Trust Project（信任项目）”，点 <strong>Trust Project</strong>（信任），不信任它不会让你运行代码',
            '进项目后，左边没看到 Project 窗？按 <strong>Alt+1</strong>（Windows）或 <strong>⌥+1</strong>（Mac）把它调出来',
            '底部没看到 Run 窗？跑一次程序它会自动弹出来，不用手动开'
          ] },
          { t: 'callout', k: 'tip', c: 'IDEA里到处都是英文，看不懂别猜——<strong>本网站「速查表」里有IDEA快捷键和按钮对照</strong>。记住三个最常用：<strong>Shift+F10 运行</strong>、<strong>Shift+F9 调试</strong>、<strong>Ctrl+Alt+S 打开项目设置</strong>（Mac是 ⌃+⌥+S）。' },
          { t: 'code', lang: 'bash', code: `# IDEA里验证JDK是不是27（两种方法）\n# 方法1：看底部状态栏，显示 27 就对了\n# 方法2：点底部 Terminal，输入下面命令回车\njava -version\n# 正常显示类似：\n# openjdk version "27" 2026-09-15`, cap: '在IDEA终端里验证JDK 27' }
        ],
        quiz: [
          { q: 'IDEA里写代码的中间大块区域叫什么？', opts: ['Project', 'Editor（编辑区）', 'Run', 'Terminal'], ans: 1, ex: '中间大块是编辑区（Editor），代码都在这写。左边是文件柜（Project），下面是运行结果（Run）。' },
          { q: '想让程序跑起来，最快的方法是？', opts: ['关掉IDEA', '点代码左边的绿色三角，或按 Shift+F10', '重启电脑', '复制到记事本'], ans: 1, ex: '绿色三角是运行按钮，快捷键 Shift+F10。' }
        ]
      },
      {
        id: 'n2', title: '在IDEA里下载JDK 27并设为项目SDK（一步一步点）', duration: '12 分钟', level: '动手级', icon: 'download',
        summary: 'JDK就是Java的“工具箱”。不用去官网下载，IDEA里一键下载JDK 27。',
        sections: [
          { t: 'text', c: '为什么要装 JDK？因为你写的 Java 代码是“人话”，电脑只懂“机器话”，JDK 里有翻译官（javac编译器）和运行器（java）。<strong>本网站以 Java 27 为主流</strong>（2026年9月15日正式发布），所以我们装 JDK 27。好消息：<strong>不用去官网找</strong>，IDEA 2026.3.1 里就能直接下载。' },
          { t: 'steps', items: [
            '打开 IDEA，点 <strong>New Project（新建项目）</strong>',
            '左边选 <strong>Java</strong>，右边填项目名，比如 <code>HelloWorld</code>，位置选你想放的文件夹（默认就行）',
            '找到 <strong>JDK</strong> 这一项，点下拉箭头，选 <strong>Download JDK（下载JDK）</strong>',
            '在弹窗里：<strong>Version 填 27</strong>，<strong>Vendor（厂商）选 Oracle OpenJDK 或 Eclipse Temurin</strong>（随便选一个，功能一样），路径默认就行',
            '点 <strong>Download（下载）</strong>，等它下完（几十MB，看网速）',
            '回到新建项目页，确认 JDK 显示的是 <strong>27</strong>，点 <strong>Create（创建）</strong>'
          ] },
          { t: 'text', c: '已经有项目了，想改JDK？按这个路径：' },
          { t: 'steps', items: [
            '按 <strong>Ctrl+Alt+Shift+S</strong>（Mac：<strong>⌃+⌥+S</strong>）打开 <strong>Project Structure（项目结构）</strong>',
            '左边点 <strong>Project（项目）</strong>，右边 <strong>SDK</strong> 选 <strong>27</strong>，<strong>Language level（语言级别）选 27</strong>',
            '点 <strong>OK / Apply（应用）</strong> 关掉',
            '去底部 <strong>Terminal（终端）</strong> 输入 <code>java -version</code> 回车，看到 27 就成功了'
          ] },
          { t: 'callout', k: 'warn', c: '语言级别怎么选？萌新选 <strong>27（不带Preview的那个）</strong> 就行，叫“27 - No new language features”。带 Preview 的是试验功能，要加特殊开关，新手先别碰。以后学到预览功能时再改。' },
          { t: 'callout', k: 'tip', c: '如果下拉里已经有 27，直接选它，不用再下载。如果下载失败（网慢），可以先用网站的「代码运行器」学，JDK回头再装——别让装工具卡住学习。' },
          { t: 'code', lang: 'bash', code: `# 在IDEA终端验证（底部 Terminal 里输入）\njava -version\njavac -version\n# 两行都显示 27 就对了\n# 如果显示“不是内部或外部命令”，说明IDEA项目JDK没设对，\n# 回到 Project Structure 里把 SDK 选成 27 再试`, cap: '验证JDK 27' }
        ],
        quiz: [
          { q: '在IDEA里下载JDK 27，要去哪个菜单？', opts: ['File → Project Structure → Project → SDK下拉 → Download JDK', '百度搜一下', '记事本里下载', '不用下载'], ans: 0, ex: '路径：Ctrl+Alt+Shift+S → Project → SDK → Download JDK → Version填27。' },
          { q: 'Language level（语言级别）萌新应该选？', opts: ['8', '17', '27（不带Preview）', '随便选'], ans: 2, ex: '本网站以Java 27为主流，选27（不带Preview）。' }
        ]
      },
      {
        id: 'n3', title: '新建第一个项目：从点New Project到看到src', duration: '10 分钟', level: '动手级', icon: 'pencil',
        summary: '项目就是你的“文件夹大本营”。建好它，后面所有代码都住在这。',
        sections: [
          { t: 'text', c: '<strong>项目（Project）</strong>就是一个文件夹，里面有子文件夹 <code>src</code>（放代码）、<code>out</code>（放编译结果）等。你写的每个 .java 文件都放在 <code>src</code> 下面。IDEA会自动帮你建好，你只管往里加文件。' },
          { t: 'steps', items: [
            '欢迎页点 <strong>New Project</strong>（或已打开项目时点 <strong>File → New Project</strong>）',
            '左边选 <strong>Java</strong>，<strong>Name</strong> 填 <code>HelloWorld</code>（项目名，英文，别用中文）',
            '<strong>Location</strong> 选个你记得住的文件夹，比如桌面或文档（默认就行）',
            '<strong>JDK</strong> 选 <strong>27</strong>（上一课刚下载的那个）',
            '<strong>Build system（构建系统）</strong> 保持默认的 <strong>IntelliJ IDEA</strong>，别选 Maven/Gradle（新手用默认最省事）',
            '点 <strong>Create（创建）</strong>，等IDEA加载完（第一次可能转圈几十秒，正常）',
            '看左边 Project 窗，出现 <strong>src</strong> 文件夹就成功了'
          ] },
          { t: 'text', c: '项目建好后，IDEA左边的样子大概是这样（人话版）：' },
          { t: 'code', lang: 'bash', code: `HelloWorld/          ← 你的项目大本营\n├─ src/              ← 代码住这（source root）\n│  └─ （空的，等你建文件）\n├─ out/              ← 编译结果住这（别动它）\n├─ .idea/            ← IDEA自己的设置（别动它）\n└─ HelloWorld.iml    ← 项目配置文件（别动它）`, cap: '项目文件夹长什么样' },
          { t: 'callout', k: 'tip', c: '以后每个练习都可以在这个项目里建新文件，不用反复新建项目。想换个练习，右键 src → New → 新文件就行。' }
        ],
        quiz: [
          { q: '你写的.java代码文件应该放在哪个文件夹下？', opts: ['out', 'src', '.idea', '桌面'], ans: 1, ex: '代码放在 src 下面。out是编译结果，.idea是IDEA设置，都别动。' },
          { q: '新建项目时Build system（构建系统）新手选什么？', opts: ['Maven', 'Gradle', 'IntelliJ IDEA（默认）', '随便选'], ans: 2, ex: '新手保持默认的IntelliJ IDEA，别选Maven/Gradle。' }
        ]
      },
      {
        id: 'n4', title: '第一行代码（Java 27紧凑版）：void main() 三行跑起来', duration: '10 分钟', level: '动手级', icon: 'coffee',
        summary: 'Java 25起的新写法：不用写class，不用写public/static，三行就能跑！',
        sections: [
          { t: 'text', c: '这是 Java 27 主流的第一大变化：<strong>紧凑源文件（Compact Source File）</strong>。以前写 Hello World 要5-7行，现在只要3行：' },
          { t: 'code', lang: 'java', code: `void main() {\n    IO.println("你好，世界！");\n}`, cap: 'Java 27紧凑版第一行代码（在IDEA里用这个）' },
          { t: 'table', head: ['这行代码', '每个词什么意思', '人话'], rows: [
            ['void', '返回值类型：不返回东西', '“这段代码只做事，不交东西回来”'],
            ['main', '方法名：程序的大门', '电脑从这扇门进来'],
            ['()', '括号：没参数', '“不需要别人传东西进来”'],
            ['{ }', '大括号：包住要做的事', '像个盒子，代码放里面'],
            ['IO.println', 'IO是新工具类，println是打印', '“在屏幕上打印一行字”'],
            ['"你好，世界！"', '双引号里的文字', '要打印的内容'],
            [';', '分号：句号', '这句话说完了']
          ] },
          { t: 'steps', items: [
            '在IDEA左边 Project 窗，<strong>右键 src 文件夹</strong>',
            '选 <strong>New → Java Compact File（新建紧凑文件）</strong>（没有这个选项？说明JDK没设成27，回去上一课改）',
            '文件名填 <strong>HelloWorld</strong>（首字母大写），回车',
            '把上面3行代码<strong>复制粘贴</strong>进去（全选删掉IDEA自动生成的，再粘贴）',
            '点代码左边的 <strong>绿色三角</strong>，选 <strong>Run HelloWorld.main()</strong>',
            '看底部 Run 窗，出现 <strong>你好，世界！</strong> 就成功了，恭喜你已经是程序员了！'
          ] },
          { t: 'callout', k: 'warn', c: '注意：这个紧凑版<strong>只能在JDK 27的IDEA里跑</strong>，本网站的「代码运行器」（CheerpJ）可能不支持。想在网站里跑，就用下一课的传统版。两种写法结果一样，IDEA里优先用紧凑版（更短）。' },
          { t: 'code', lang: 'bash', code: `# 运行结果长什么样（底部 Run 窗）\n你好，世界！\n\nProcess finished with exit code 0\n# exit code 0 = 成功，没报错`, cap: '运行结果' }
        ],
        quiz: [
          { q: '紧凑版第一行代码里，IO.println是干嘛的？', opts: ['读键盘', '在屏幕上打印一行', '算数学', '存文件'], ans: 1, ex: 'IO.println = 打印一行。IO是Java 25起的新手友好工具类。' },
          { q: '在IDEA里新建紧凑文件，右键src选哪个？', opts: ['Java Class', 'Java Compact File', 'Directory', 'File'], ans: 1, ex: '右键src → New → Java Compact File。' }
        ]
      },
      {
        id: 'n5', title: '第一行代码（传统版）：public class Main 逐词拆解', duration: '12 分钟', level: '动手级', icon: 'coffee',
        summary: '传统版要多几行，但它是理解面向对象的基础。网站运行器也用这个。',
        sections: [
          { t: 'text', c: '紧凑版是“快捷方式”，传统版是“正式写法”。以后学类、对象、继承，都得用传统版打底。所以两种都要会：<strong>IDEA里图快用紧凑版，理解原理和网站运行用传统版</strong>。' },
          { t: 'code', lang: 'java', code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("你好，世界！");\n    }\n}`, cap: '传统版Hello World（网站运行器用这个）' },
          { t: 'table', head: ['词/符号', '英文原意', '人话解释'], rows: [
            ['public', '公开的', '谁都能用'],
            ['class', '类', '图纸/模具，代码的大盒子'],
            ['Main', '类名（你起的名字）', '文件名必须叫 Main.java，首字母大写'],
            ['static', '静态的', '不用new对象就能用，固定写法照抄'],
            ['void', '空/无', '这个方法不返回东西'],
            ['main', '主方法', '程序的入口，电脑从这开始'],
            ['String[] args', '字符串数组参数', '固定写法，照抄就行'],
            ['System.out.println', '系统.输出.打印行', '在屏幕上打印一行'],
            ['{ }', '大括号', '盒子，包住里面的代码'],
            [';', '分号', '句号，一句话结束']
          ] },
          { t: 'text', c: '逐行读一遍（从上到下，电脑也是这么读的）：' },
          { t: 'steps', items: [
            '第1行 <code>public class Main {</code>：定义一个叫 Main 的盒子（类），盒子打开',
            '第2行 <code>public static void main(String[] args) {</code>：盒子里有个叫 main 的大门，打开',
            '第3行 <code>System.out.println("你好，世界！");</code>：在屏幕上打印这句话',
            '第4行 <code>}</code>：关掉 main 大门',
            '第5行 <code>}</code>：关掉 Main 盒子'
          ] },
          { t: 'steps', items: [
            '在IDEA里：右键 src → <strong>New → Java Class</strong>，文件名填 <strong>Main</strong>',
            'IDEA会自动生成 <code>public class Main { }</code>，把上面代码粘贴进去（替换掉自动生成的）',
            '点绿色三角运行，看底部 Run 窗出现“你好，世界！”',
            '或者：去本网站「代码运行器」，把这段代码粘进去点运行（网站只认传统版）'
          ] },
          { t: 'callout', k: 'tip', c: '萌新记住三件事就够：①类名叫 <code>Main</code>，文件名叫 <code>Main.java</code>，必须一致；②必须有 <code>main</code> 方法当入口；③打印用 <code>System.out.println(...)</code>（或紧凑版的 <code>IO.println(...)</code>）。其它暂时当固定写法照抄。' }
        ],
        quiz: [
          { q: '传统版里，文件名和类名有什么关系？', opts: ['没关系', 'public类名必须和文件名一致（Main类 → Main.java）', '文件名可以中文', '类名可以小写'], ans: 1, ex: 'public class Main 必须放在 Main.java 里，大小写也要一致。' },
          { q: '电脑从哪个方法开始执行程序？', opts: ['start()', 'main()', 'run()', 'hello()'], ans: 1, ex: '入口固定是 main 方法。' }
        ]
      },
      {
        id: 'n6', title: 'Java句子怎么拼：符号大全 + 拼句子公式（外挂核心）', duration: '15 分钟', level: '保姆级', icon: 'doc',
        summary: 'Java代码就是“拼句子”。学会符号和公式，你就能自己拼代码了。',
        sections: [
          { t: 'text', c: '很多萌新卡在“代码怎么连起来”——其实 Java 和说中文一样，有主语、谓语、宾语。先记住：<strong>一行代码 = 一句话，分号 ; 是句号，大括号 { } 是把几句话包成一段，括号 ( ) 是装参数的</strong>。' },
          { t: 'table', head: ['符号', '长什么样', '人话', '例子'], rows: [
            ['分号', ';', '句号，一句话结束', 'int age = 18;'],
            ['等号', '=', '把右边放进左边的盒子', 'age = 18'],
            ['大括号', '{ }', '盒子，包住一段代码', 'if (...) { ... }'],
            ['小括号', '( )', '装参数/条件', 'println("你好")'],
            ['双引号', '" "', '包住文字', '"你好"'],
            ['单引号', "' '", '包住单个字符', "'A'"],
            ['加号', '+', '相加 / 拼文字', 'a + b / "你" + "好"'],
            ['减号', '-', '相减', 'a - b'],
            ['星号', '*', '相乘（不是x）', 'a * b'],
            ['斜杠', '/', '相除', 'a / b'],
            ['百分号', '%', '取余数', '7 % 2 = 1'],
            ['点号', '.', '“的”：谁的什么', 'System.out / s.length()'],
            ['逗号', ',', '隔开多个东西', 'add(3, 5)'],
            ['箭头', '->', '新版“去做”', 'n -> n * 2'],
            ['双等号', '==', '判断相等（不是赋值）', 'a == b'],
            ['不等于', '!=', '判断不相等', 'a != b'],
            ['并且', '&&', '两个都要真', 'a && b'],
            ['或者', '||', '一个真就行', 'a || b']]
          },
          { t: 'text', c: '拼句子公式（背下来，写代码就是套公式）：' },
          { t: 'table', head: ['你要做的事', '拼句子公式（照着填空）', '例子'], rows: [
            ['打印一句话', 'System.out.println("____");', 'System.out.println("你好");'],
            ['打印变量', 'System.out.println(变量名);', 'System.out.println(age);'],
            ['拼着打印', 'System.out.println("字" + 变量 + "字");', 'System.out.println("你" + age + "岁");'],
            ['建个盒子（变量）', '类型 名字 = 值;', 'int age = 18;'],
            ['改盒子里的值', '名字 = 新值;', 'age = 19;'],
            ['如果…就…', 'if (条件) { 语句; }', 'if (age >= 18) { println("成年"); }'],
            ['重复N次', 'for (int i=1; i<=N; i++) { 语句; }', 'for (int i=1; i<=5; i++) { println(i); }'],
            ['调用方法', '方法名(参数);', 'sayHi("小明");'],
            ['造个对象', '类名 名字 = new 类名();', 'Cat c = new Cat();']
          ] },
          { t: 'callout', k: 'tip', c: '写代码时别从零想，<strong>先想“我要拼哪种句子”，再套公式填空</strong>。公式都在本网站「速查表」里，忘了就查。IDEA还会自动补全：打 <code>System.out.</code> 它就弹出 println 让你选，点一下就行。' },
          { t: 'code', lang: 'java', code: `// 拼句子实战：把公式填空拼出一句完整的话\nvoid main() {\n    int age = 18;                          // 公式：类型 名字 = 值;\n    String name = "小明";                   // 公式：类型 名字 = 值;\n    if (age >= 18) {                       // 公式：if (条件) { ... }\n        IO.println(name + "已经成年了");    // 公式：println("字" + 变量 + "字");\n    }\n}`, cap: '用公式拼出一句完整代码' }
        ],
        quiz: [
          { q: 'Java里分号 ; 的作用是？', opts: ['装饰', '句号，一句话结束', '注释', '循环'], ans: 1, ex: '分号就是句号，少了它电脑会报错“; expected”。' },
          { q: '想打印“你18岁”，变量age=18，应该写？', opts: ['println("你age岁")', 'println("你" + age + "岁")', 'println(age)', 'println("你" age "岁")'], ans: 1, ex: '拼着打印要用 + 把文字和变量连起来。' }
        ]
      },
      {
        id: 'n7', title: 'IDEA外挂快捷键：psvm/sout一打就出代码', duration: '12 分钟', level: '保姆级', icon: 'bolt',
        summary: 'Live Templates是IDEA的“作弊码”。学会10个，你打字速度翻倍。',
        sections: [
          { t: 'text', c: '<strong>Live Template（实时模板）</strong>是 IDEA 的外挂：打几个字母 + 按 Tab，整段代码自动出来。萌新不用背代码，<strong>记住缩写就行</strong>。' },
          { t: 'table', head: ['你打这个', '按Tab后自动变成', '人话'], rows: [
            ['psvm', 'public static void main(...) { }', 'main大门，一打就出'],
            ['sout', 'System.out.println();', '打印一行，光标在括号里'],
            ['soutv', 'System.out.println("变量=" + 变量);', '打印变量值（调试神器）'],
            ['psfi', 'public static final int ...', '常量'],
            ['fori', 'for (int i = 0; i < ...; i++) { }', 'for循环'],
            ['iter', 'for (int x : 数组) { }', '增强for遍历'],
            ['ifn', 'if (x == null) { }', '判空'],
            ['tryc', 'try { } catch (...) { }', '异常处理'],
            ['main', 'public static void main(...)', 'main（另一种缩写）'],
            ['psf', 'public static final ...', '公开静态常量']]
          },
          { t: 'steps', items: [
            '在IDEA编辑区，删掉当前行，输入 <code>psvm</code>',
            '按 <strong>Tab</strong> 键，整段 main 方法自动出来，光标停在该填的地方',
            '再试 <code>sout</code> + Tab，打印语句自动出来',
            '打 <code>fori</code> + Tab，for循环自动出来',
            '忘了缩写？打 <strong>Ctrl+Space（空格）</strong>，IDEA会弹出所有能用的模板，选一个回车就行'
          ] },
          { t: 'table', head: ['快捷键', 'Windows', 'Mac', '干嘛的'], rows: [
            ['运行', 'Shift+F10', '⌃+R', '跑程序'],
            ['调试', 'Shift+F9', '⌃+D', '单步查bug'],
            ['补全', 'Ctrl+Space', '⌃+Space', '弹出提示，选一个'],
            ['格式化', 'Ctrl+Alt+L', '⌥+⌘+L', '代码排版整齐'],
            ['新建文件', 'Alt+Insert', '⌥+Enter', '右键菜单的快捷版'],
            ['复制一行', 'Ctrl+D', '⌘+D', '复制当前行到下一行'],
            ['注释一行', 'Ctrl+/', '⌘+/', '把这行变注释'],
            ['万能跳转', 'Ctrl+Shift+T', '⌘+Shift+T', '搜类名跳过去'],
            ['找文件', 'Ctrl+Shift+N', '⌘+Shift+N', '按文件名找文件'],
            ['万能搜索', 'Shift+Shift', 'Shift+Shift', '搜任何东西'],
            ['一键修复', 'Alt+Enter', '⌥+Enter', '红线处按它，IDEA帮你改'],
            ['参数提示', 'Ctrl+P', '⌘+P', '显示方法要传什么参数']]
          },
          { t: 'callout', k: 'tip', c: '萌新先只学5个：<strong>psvm、sout、fori、Ctrl+Space、Alt+Enter</strong>。Alt+Enter最神：代码红了按它，IDEA会给你几个修复选项，选一个就行，不用自己想。' }
        ],
        quiz: [
          { q: '在IDEA里打 psvm 按Tab会出来什么？', opts: ['报错', 'main方法整段', '打印语句', '循环'], ans: 1, ex: 'psvm = main方法模板，打完按Tab自动展开。' },
          { q: '代码红了（红线警告），按哪个键让IDEA帮你修？', opts: ['F10', 'Alt+Enter', 'Ctrl+S', 'Esc'], ans: 1, ex: 'Alt+Enter是“一键修复”，会弹出修复选项。' }
        ]
      },
      {
        id: 'n8', title: '红色波浪线、运行按钮、断点调试：看懂IDEA的信号', duration: '12 分钟', level: '保姆级', icon: 'bug',
        summary: 'IDEA用颜色和符号跟你说话。学会看懂它，报错就不可怕了。',
        sections: [
          { t: 'table', head: ['IDEA的信号', '长什么样', '什么意思', '你该干嘛'], rows: [
            ['红色波浪线', '单词下面红线', '这儿写错了，跑不了', '鼠标放上去看提示，或按Alt+Enter'],
            ['黄色波浪线', '单词下面黄线', '能跑，但写法不推荐', '可以先不管，以后再改'],
            ['灰色字', '代码变灰', '这段代码没用到', '可以删掉，或留着'],
            ['绿色三角', '行号左边的▶', '点它运行', '点它跑程序'],
            ['红色圆点', '行号左边的●', '断点：跑到这暂停', '调试时点它，再点调试运行'],
            ['小灯泡', '行号左边的💡（IDEA里是灯泡图标）', 'IDEA有优化建议', '点它看建议']]
          },
          { t: 'text', c: '运行按钮在哪？两种：①代码左边的<strong>绿色三角</strong>（点它选 Run）；②顶部工具栏的<strong>绿色三角</strong>；③快捷键 <strong>Shift+F10</strong>。跑起来后结果在底部 Run 窗，红色的是报错，白色的是正常输出。' },
          { t: 'steps', items: [
            '写完代码，先看有没有<strong>红色波浪线</strong>——有就别急着跑，先修',
            '鼠标<strong>放红线上</strong>，会弹出英文提示（看不懂没事，复制去网站「报错翻译」）',
            '按 <strong>Alt+Enter</strong>，IDEA会给出修复选项，选最像你想要的那个',
            '没红线了，点<strong>绿色三角</strong>运行',
            '底部 Run 窗看结果：有输出就是成功；有红字就是报错，复制红字去「报错翻译」'
          ] },
          { t: 'text', c: '断点调试（查bug的神器，萌新先会最简单的）：' },
          { t: 'steps', items: [
            '想看某行代码跑到一半时变量是多少？在那行<strong>左边点一下</strong>，出现红色圆点（断点）',
            '按 <strong>Shift+F9（调试运行）</strong>，程序跑到断点会停住',
            '按 <strong>F8（单步）</strong> 一行一行往下走，每走一行看变量变化',
            '按 <strong>F9（继续）</strong> 让它跑完',
            '点底部调试窗的<strong>红色方块（停止）</strong>结束调试'
          ] },
          { t: 'callout', k: 'tip', c: '萌新调试三板斧：<strong>①红线先修 ②跑起来看输出 ③不对就加 soutv 打印变量</strong>。soutv 会自动打印变量值，哪里不对一眼就看到。断点以后再练，不用一开始就学。' }
        ],
        quiz: [
          { q: 'IDEA里单词下面红色波浪线是什么意思？', opts: ['装饰', '这儿写错了', '注释', '变量名'], ans: 1, ex: '红线=错误，跑不了；黄线=能跑但不推荐。' },
          { q: '想让程序跑到某行暂停看变量，应该点哪里？', opts: ['绿色三角', '行号左边点出红色圆点（断点），再调试运行', '保存', '关闭'], ans: 1, ex: '红色圆点是断点，配合Shift+F9调试运行。' }
        ]
      }
    ]
  };

  const STAGE_NINE = {
    id: 's9', title: '阶段九 · Java 27 主流全家桶（2026年9月正式版）', icon: 'sparkles', color: 'secondary',
    lessons: [
      {
        id: 'n9', title: 'Java 27到底新在哪？萌新要不要学？', duration: '10 分钟', level: '保姆级', icon: 'sparkles',
        summary: 'Java 27有9个新特性，但萌新核心代码没变。先知道有这回事就行。',
        sections: [
          { t: 'text', c: 'Java 27 在 <strong>2026年9月15日</strong> 正式发布（GA），一共9个新特性（JEP）。听起来吓人，但对萌新是好消息：<strong>4个正式版的都是“运行时/安全”优化，你的代码一行都不用改，自动变快变安全</strong>；另外4个是“预览版”（试验中），1个是“孵化版”（更早期），萌新先别碰。' },
          { t: 'table', head: ['Java 27新特性', '状态', '人话', '萌新要学吗'], rows: [
            ['G1默认垃圾回收 (JEP 523)', '正式版', '电脑自动管内存的方式变了，更省心', '不用学，自动生效'],
            ['抗量子TLS (JEP 527)', '正式版', '上网更安全，防未来量子攻击', '不用学，自动生效'],
            ['紧凑对象头 (JEP 534)', '正式版', '每个对象占内存更少，跑得更快', '不用学，自动生效'],
            ['JFR脱敏 (JEP 536)', '正式版', '发日志时密码自动打码', '不用学，以后知道就行'],
            ['懒常量 (JEP 531)', '预览版（第3次）', '第一次用到才算值', '先别学'],
            ['原始类型模式匹配 (JEP 532)', '预览版（第5次）', '判断时能直接用int等', '先别学'],
            ['结构化并发 (JEP 533)', '预览版（第7次）', '多任务一起管，更可靠', '先别学'],
            ['PEM编码 (JEP 538)', '预览版（第3次）', '证书密钥读写更方便', '先别学'],
            ['Vector API (JEP 537)', '孵化版（第12次）', '批量计算更快', '先别学']]
          },
          { t: 'callout', k: 'tip', c: '结论：<strong>萌新学Java 27，学的还是 var、record、文本块、switch表达式、虚拟线程、Stream 这些“主流写法”</strong>（阶段八已讲）。Java 27 的新JEPs是“引擎升级”，你开的还是同一辆车，只是更省油更安全。项目JDK设成27就行。' },
          { t: 'code', lang: 'bash', code: `# Java 27 正式版（2026-09-15）\n# 4个正式：G1默认GC / 抗量子TLS / 紧凑对象头 / JFR脱敏\n# 4个预览：懒常量 / 原始类型模式 / 结构化并发 / PEM编码\n# 1个孵化：Vector API\n# 萌新：项目JDK=27，语言级别=27，代码照老写法写`, cap: 'Java 27新特性速记' }
        ],
        quiz: [
          { q: 'Java 27的4个正式版新特性，对萌新代码有什么影响？', opts: ['要重写代码', '不用改代码，自动生效（运行时优化）', '不能用', '要加开关'], ans: 1, ex: '正式版是运行时/安全优化，代码不用改。' },
          { q: '萌新学Java 27，核心要学的是？', opts: ['9个新JEP全背下来', 'var/record/文本块/switch/虚拟线程/Stream等主流写法', '只学预览功能', '不用学'], ans: 1, ex: '主流写法才是日常要用的，预览功能先别碰。' }
        ]
      },
      {
        id: 'n10', title: 'Java 27主流写法：紧凑源文件 + IO.println', duration: '10 分钟', level: '现代级', icon: 'doc',
        summary: 'Java 25起正式的新写法，Java 27继续用。IDEA里图快就用它。',
        sections: [
          { t: 'text', c: 'Java 25 把“紧凑源文件 + 实例main方法”转正（JEP 512），Java 27 继续用。这是目前最短的 Hello World：' },
          { t: 'code', lang: 'java', code: `void main() {\n    IO.println("你好，Java 27！");\n}`, cap: '紧凑版（IDEA + JDK 27）' },
          { t: 'code', lang: 'java', code: `// 紧凑版也能写变量、循环、方法，不用class包着\nString name = "小明";\nint age = 18;\n\nvoid main() {\n    IO.println(name + "今年" + age + "岁");\n    for (int i = 1; i <= 3; i++) {\n        IO.println("第" + i + "次");\n    }\n}`, cap: '紧凑版写变量和循环' },
          { t: 'table', head: ['对比', '紧凑版', '传统版'], rows: [
            ['行数', '3行', '5-7行'],
            ['要不要class', '不要', '要'],
            ['main要不要public/static', '不要', '要'],
            ['打印用哪个', 'IO.println', 'System.out.println'],
            ['适合', 'IDEA里快速练手', '学面向对象、网站运行器'],
            ['网站运行器能跑吗', '可能不行（CheerpJ版本旧）', '能跑']]
          },
          { t: 'callout', k: 'warn', c: '萌新策略：<strong>IDEA里用紧凑版（短、快），网站运行器用传统版（兼容）</strong>。两种都要会，切换时把 <code>IO.println</code> 换成 <code>System.out.println</code>，把外层 class 拿掉/加上就行。' }
        ],
        quiz: [
          { q: '紧凑版和传统版，打印语句分别是什么？', opts: ['都是System.out.println', '紧凑版IO.println，传统版System.out.println', '都是IO.println', '随便写'], ans: 1, ex: '紧凑版用IO.println，传统版用System.out.println。' },
          { q: '想在本网站运行器里跑代码，应该用哪个版本？', opts: ['紧凑版', '传统版', '都行', '都不行'], ans: 1, ex: '网站运行器用传统版（public class Main）。' }
        ]
      },
      {
        id: 'n11', title: 'Java 27主流写法合集：var/record/文本块/switch', duration: '12 分钟', level: '现代级', icon: 'layers',
        summary: '这四个是日常最常用的新写法，IDEA里直接就能用。',
        sections: [
          { t: 'code', lang: 'java', code: `// var：让电脑猜类型（Java 10+，27主流）\nvar age = 18;              // 电脑猜到是 int\nvar name = "小明";          // 电脑猜到是 String\n// 等价于：int age = 18; String name = "小明";`, cap: 'var类型推断' },
          { t: 'code', lang: 'java', code: `// record：只装数据的类，一行搞定（Java 16+）\nrecord Point(int x, int y) {}\n\nvoid main() {\n    var p = new Point(3, 4);\n    IO.println(p.x() + "," + p.y());  // 3,4\n}`, cap: 'record记录类' },
          { t: 'code', lang: 'java', code: `// 文本块：多行文字不用加号（Java 15+）\nvoid main() {\n    String json = \"\"\"\n        {\n          "name": "小明",\n          "age": 18\n        }\n        \"\"\";\n    IO.println(json.strip());\n}`, cap: '文本块' },
          { t: 'code', lang: 'java', code: `// switch表达式：新写法不用break（Java 14+）\nvoid main() {\n    int day = 2;\n    String name = switch (day) {\n        case 1 -> "周一";\n        case 2 -> "周二";\n        case 3 -> "周三";\n        default -> "其它";\n    };\n    IO.println(name);  // 周二\n}`, cap: 'switch表达式' },
          { t: 'callout', k: 'tip', c: '这四个在IDEA里（JDK 27）直接就能跑。在网站运行器里，record/文本块/switch表达式可能受CheerpJ版本限制，跑不了就改成老写法（普通class/加号拼接/if-else）。' }
        ],
        quiz: [
          { q: 'var age = 18; 里，电脑猜age是什么类型？', opts: ['String', 'int', 'double', 'boolean'], ans: 1, ex: '18是整数，电脑猜到int。' },
          { q: 'record Point(int x, int y) {} 自动有什么？', opts: ['什么都没有', '构造方法、x()/y()、equals等', '只有toString', '只有main'], ans: 1, ex: 'record自动生成构造、访问方法、equals等。' }
        ]
      },
      {
        id: 'n12', title: '虚拟线程 + 结构化并发：Java 27并发主流', duration: '10 分钟', level: '现代级', icon: 'bolt',
        summary: '虚拟线程是正式版（好用），结构化并发是预览版（先知道就行）。',
        sections: [
          { t: 'text', c: '<strong>虚拟线程（Virtual Threads）</strong>是 Java 21 转正、Java 27 继续用的大招：开10万个线程也不卡。萌新用法就一行：' },
          { t: 'code', lang: 'java', code: `void main() throws Exception {\n    try (var executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {\n        for (int i = 0; i < 5; i++) {\n            int id = i;\n            executor.submit(() -> {\n                IO.println("任务" + id + "在跑");\n                return null;\n            });\n        }\n    }  // 自动等所有任务跑完\n}`, cap: '虚拟线程（Java 21+正式版）' },
          { t: 'text', c: '<strong>结构化并发（Structured Concurrency）</strong>在 Java 27 是第7次预览（JEP 533），要加 <code>--enable-preview</code> 开关才能用，API还在变。萌新先知道“有这回事，以后会转正”，<strong>现在用虚拟线程就够了</strong>，别去折腾预览版。' },
          { t: 'callout', k: 'warn', c: '预览功能在IDEA里要把语言级别改成“27 (Preview)”，运行时也要加开关。萌新保持“27（不带Preview）”，别开预览，免得代码以后改版跑不了。' }
        ],
        quiz: [
          { q: '虚拟线程最大的好处是？', opts: ['算得快', '极轻量，能开海量并发', '替代循环', '只能玩游戏'], ans: 1, ex: '虚拟线程开销极小，可开海量并发。' },
          { q: '结构化并发在Java 27是什么状态？', opts: ['正式版', '预览版（第7次），萌新先别用', '已删除', '孵化版'], ans: 1, ex: '预览版，要加--enable-preview，API还在变。' }
        ]
      },
      {
        id: 'n13', title: 'Stream + Lambda：Java 27数据处理主流', duration: '10 分钟', level: '现代级', icon: 'layers',
        summary: '像流水线一样处理一堆数据：过滤→变换→统计。',
        sections: [
          { t: 'code', lang: 'java', code: `import java.util.*;\n\nvoid main() {\n    List<Integer> nums = List.of(1, 2, 3, 4, 5, 6);\n    int sum = nums.stream()\n        .filter(n -> n % 2 == 0)   // 只要偶数\n        .map(n -> n * n)            // 各自平方\n        .reduce(0, Integer::sum);   // 求和\n    IO.println(sum);  // 4+16+36=56\n}`, cap: 'Stream流水线' },
          { t: 'table', head: ['词', '人话', '例子'], rows: [
            ['stream()', '变成流水线', 'nums.stream()'],
            ['filter', '筛选', '只要偶数'],
            ['map', '变换', '各自平方'],
            ['reduce/collect', '收拢结果', '求和/变成新列表'],
            ['n -> n*n', 'Lambda：小函数', '“拿n，返回n*n”']]
          },
          { t: 'callout', k: 'tip', c: '刚开始不熟Stream没关系，用普通 for 循环也行。熟了之后 Stream 写统计代码比循环短一半。网站运行器里 Stream 能跑（传统版写法）。' }
        ],
        quiz: [
          { q: 'Stream里筛选符合条件的用哪个？', opts: ['map', 'filter', 'sort', 'find'], ans: 1, ex: 'filter筛选，map变换。' },
          { q: 'n -> n * n 是什么？', opts: ['注释', 'Lambda小函数：拿n返回n*n', '循环', '变量'], ans: 1, ex: 'Lambda是简洁的小函数写法。' }
        ]
      },
      {
        id: 'n14', title: 'Java 27项目在IDEA里怎么开：设置清单', duration: '10 分钟', level: '动手级', icon: 'gear',
        summary: '照着这张清单设置，你的IDEA就是Java 27主流配置。',
        sections: [
          { t: 'steps', items: [
            'Project Structure（Ctrl+Alt+Shift+S）→ Project → <strong>SDK选27</strong>',
            '同页 <strong>Language level选27（不带Preview）</strong>',
            'Modules → 你的模块 → Dependencies → <strong>Project SDK选27</strong>',
            '底部 Terminal 输入 <code>java -version</code>，确认显示27',
            '新建文件：图快用 <strong>Java Compact File</strong>，学面向对象用 <strong>Java Class</strong>',
            '运行：绿色三角 或 Shift+F10；调试：Shift+F9',
            '快捷键：psvm/sout/fori + Tab，Ctrl+Space补全，Alt+Enter修复'
          ] },
          { t: 'code', lang: 'java', code: `// Java 27主流项目 · 第一个文件（紧凑版）\nvoid main() {\n    IO.println("我的Java 27项目跑起来了！");\n}`, cap: 'Java 27项目第一个文件' },
          { t: 'callout', k: 'tip', c: '设置完就别再改了。以后每个练习都在这个项目里建新文件，JDK27、语言级别27，一路用到学完。' }
        ],
        quiz: [
          { q: 'Java 27主流项目，Language level选什么？', opts: ['8', '17', '27（不带Preview）', 'Preview'], ans: 2, ex: '选27（不带Preview），预览功能萌新别开。' },
          { q: '设置完怎么确认JDK是27？', opts: ['猜的', '底部Terminal输入java -version看显示', '重启电脑', '看文件名'], ans: 1, ex: 'java -version显示27就对了。' }
        ]
      }
    ]
  };

  STAGES.unshift(STAGE_ZERO);
  STAGES.push(STAGE_NINE);
})();
