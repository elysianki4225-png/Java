/* =========================================================
   全站内容数据
   - STAGES   : 8 大阶段课程（详细）
   - CODE_LIB : 代码库（可复制可运行）
   - CHEAT    : 速查表
   - GLOSSARY : 术语表
   - VERSIONS : Java 21 / 25 / 27 特性对比
   - ERRORS   : 报错翻译规则
   说明：课程里的代码统一用反引号(`...`)模板字符串存，可含真实换行；
   渲染时再做语法高亮与转义。Java 代码里不含反引号或 ${，故安全。
   ========================================================= */

const STAGES = [
  /* ===================== 阶段一 ===================== */
  {
    id: 's1', title: '阶段一 · 零基础入门', icon: 'rocket', color: 'primary',
    lessons: [
      {
        id: 'l1', title: '什么是编程？什么是 Java？', duration: '6 分钟', level: '入门级', icon: 'bulb',
        summary: '把“编程”想成“给电脑写菜谱”，把 Java 想成一种全世界都在用的通用语言。',
        sections: [
          { t: 'text', c: '<strong>编程</strong>就是“告诉电脑一步一步做什么”。你可以把电脑想象成一个非常听话、但什么都不懂的机器人：你不讲清楚，它就不动。我们写的那一串“步骤清单”，就叫<strong>程序</strong>。' },
          { t: 'text', c: '<strong>Java</strong> 是一门编程语言。它最大的优点是：写一次，到处都能跑。你在 Windows 上写的 Java 程序，拿到苹果电脑、手机、甚至服务器上都能运行，这叫“跨平台”。' },
          { t: 'callout', k: 'tip', c: '别被“语言”吓到。你不需要会英语才能学 Java，只需要记住几十个固定的英文单词（叫“关键字”），剩下的中文思考就行。' },
          { t: 'text', c: '本网站会把每一个概念都拆成“人话”。遇到不懂的词，去“速查表”或“报错翻译”页查一查，全程不用百度。' },
          { t: 'steps', items: [
            '打开本网站 → 点底部/侧边的「学习」',
            '按阶段顺序一集一集看，每集都有“小测验”',
            '看懂了就点右上角的勾，标记“我学会啦”',
            '卡住了，把报错粘到「报错翻译」页，它会用大白话告诉你哪儿错了'
          ] }
        ],
        quiz: [ { q: '“写一次，到处都能跑”说的是 Java 的什么特点？', opts: ['运行速度最快', '跨平台', '只能用在手机上', '不需要安装'], ans: 1, ex: '跨平台（一次编写，到处运行）是 Java 最出名的特性。' } ]
      },
      {
        id: 'l2', title: '把 Java 装到电脑上（JDK 安装）', duration: '10 分钟', level: '动手级', icon: 'download',
        summary: 'JDK 就是 Java 的“工具箱”。装好它，电脑才看得懂 Java 代码。',
        sections: [
          { t: 'text', c: '<strong>JDK</strong>（Java Development Kit）= Java 开发工具包。它是运行和编写 Java 必须装的东西。注意：装 <strong>LTS 长期支持版</strong> 最省心，推荐 Java 21 或更新版本。' },
          { t: 'steps', items: [
            '打开浏览器，搜索“Oracle JDK 下载”或“Adoptium Temurin”',
            '选你的系统（Windows / macOS / Linux）和版本（推荐 21 或 25）',
            'Windows 双击 .msi 安装包一路“下一步”；mac 双击 .pkg',
            '装完后：按 Win+R 输入 cmd 回车（Mac 打开“终端”）',
            '输入 java -version 回车，看到版本号就成功了'
          ] },
          { t: 'callout', k: 'warn', c: '如果提示“不是内部或外部命令”，99% 是没配好“环境变量 PATH”。本网站不强制你装——页面里的「代码运行器」能直接在浏览器里跑 Java，先学起来再说！' },
          { t: 'code', lang: 'bash', code: `java -version
# 正常会显示类似：
# openjdk version "21.0.2" 2024-01-16`, cap: '验证是否安装成功' }
        ],
        quiz: [ { q: 'JDK 的全称是什么？', opts: ['Java 下载工具', 'Java Development Kit（Java 开发工具包）', '一个游戏', '浏览器插件'], ans: 1, ex: 'JDK = Java Development Kit，是编写和运行 Java 的必要工具包。' } ]
      },
      {
        id: 'l3', title: '选一个写代码的工具（编辑器）', duration: '8 分钟', level: '动手级', icon: 'pencil',
        summary: '记事本也能写 Java，但用“带高亮的编辑器”会舒服一百倍。',
        sections: [
          { t: 'text', c: '写代码本质上就是写纯文本文件，所以“记事本”也能用。但新手强烈推荐用下面两个之一：' },
          { t: 'list', items: [
            '<strong>VS Code</strong>（免费，轻量，装个 “Extension Pack for Java” 插件包就能用）',
            '<strong>IntelliJ IDEA</strong>（社区版免费，专业选手最爱，自动提示超强）'
          ] },
          { t: 'callout', k: 'tip', c: '你其实可以先不装任何编辑器——本网站的「代码运行器」自带编辑器，直接在网页里写、直接跑。等学到“方法/面向对象”再装也不迟。' },
          { t: 'text', c: '编辑器不会帮你写代码，它只是让你写得更快、更不容易写错（比如括号没闭合会提醒你）。' }
        ],
        quiz: [ { q: '新手写 Java，下面哪个不需要立刻安装？', opts: ['JDK', '一个代码编辑器', '一台能开网页的电脑', 'IntelliJ 或 VS Code（可先不装）'], ans: 3, ex: '本网站能在浏览器里直接运行 Java，编辑器可以之后再装。' } ]
      },
      {
        id: 'l4', title: '你的第一行代码：Hello World', duration: '8 分钟', level: '动手级', icon: 'coffee',
        summary: '每个程序员的起点。看懂这 5 行，你就正式入门了。',
        sections: [
          { t: 'text', c: '下面这小段代码，会在屏幕上打印出一句话。一行一行看注释（<code>//</code> 后面是解释，电脑会忽略它）：' },
          { t: 'code', lang: 'java', code: `public class Main {      // 定义一个叫 Main 的“类”（先照抄）
    public static void main(String[] args) {  // 程序的“大门”，从这里开始跑
        System.out.println("你好，世界！");  // 在屏幕上打印一句话，然后换行
    }                         // 这个右大括号关掉 main 方法
}                            // 这个右大括号关掉 Main 类`, cap: '第一行代码：Hello World' },
          { t: 'callout', k: 'tip', c: '初学者记住三件事就够：①类名叫 <code>Main</code>（首字母大写）；②必须有个 <code>main</code> 方法当入口；③打印用 <code>System.out.println(...)</code>。其它花括号暂时当“固定写法”照抄。' },
          { t: 'text', c: '去「代码运行器」页，把上面代码粘进去，点“运行”，你就能亲眼看到它打印出“你好，世界！”。那一刻，你就是程序员了。' }
        ],
        quiz: [ { q: 'Java 程序是从哪个方法开始执行的？', opts: ['start()', 'run()', 'main()', 'hello()'], ans: 2, ex: 'Java 程序的入口固定是 <code>public static void main(String[] args)</code>。' } ]
      },
      {
        id: 'l5', title: 'Java 是怎么跑起来的', duration: '7 分钟', level: '了解级', icon: 'terminal',
        summary: '你写的“人话”要先翻译成“机器话”，电脑才懂。',
        sections: [
          { t: 'text', c: 'Java 的运行分两步：' },
          { t: 'steps', items: [
            '<strong>编写</strong>：你写 .java 文件（人能读的文本）',
            '<strong>编译</strong>：用 <code>javac</code> 把它翻译成 .class 文件（字节码，电脑能读）',
            '<strong>运行</strong>：用 <code>java</code> 命令让电脑执行 .class'
          ] },
          { t: 'code', lang: 'bash', code: `javac Main.java   # 编译：生成 Main.class
java Main          # 运行：打印结果`, cap: '在本机编译并运行' },
          { t: 'callout', k: 'tip', c: '在本网站的「代码运行器」里，编译+运行这俩步骤被自动合并成一个“运行”按钮，你只管写、点、看结果。' },
          { t: 'text', c: '这就是“跨平台”的原理：不同电脑装的 Java 会把同一份 .class 翻译成自己能跑的机器码，所以一份代码处处能跑。' }
        ],
        quiz: [ { q: '把 .java 翻译成 .class 的命令是？', opts: ['java', 'javac', 'run', 'compile'], ans: 1, ex: '<code>javac</code> 负责编译（compile），<code>java</code> 负责运行。' } ]
      },
      {
        id: 'l6', title: '注释：写给自己的小纸条', duration: '5 分钟', level: '入门级', icon: 'pencil',
        summary: '注释是写给“人”看的，电脑会直接跳过，不影响运行。',
        sections: [
          { t: 'text', c: '代码写多了会忘。注释就是你在代码里留的便签，方便以后看懂，也方便别人读。' },
          { t: 'code', lang: 'java', code: `// 这是单行注释，这一行电脑都不管

/* 这是多行注释
   可以写很多行
   电脑也都不管 */

/**
 * 这是文档注释，通常写在类或方法上面
 * 以后能自动生成说明文档
 */
public class Main {}`, cap: '三种注释' },
          { t: 'callout', k: 'warn', c: '注释再多也不会让程序变快或变慢，它纯粹是人看的。但写清晰的注释，是“好程序员”的基本功。' }
        ],
        quiz: [ { q: '下面哪个是单行注释？', opts: ['/* ... */', '// ...', '/** ... */', '<!-- ... -->'], ans: 1, ex: '单行注释用 <code>//</code>；<code>/* */</code> 是多行；<code>/** */</code> 是文档注释。' } ]
      }
    ]
  },

  /* ===================== 阶段二 ===================== */
  {
    id: 's2', title: '阶段二 · 基础语法', icon: 'code', color: 'secondary',
    lessons: [
      {
        id: 'l7', title: '变量：给数据起个名字', duration: '8 分钟', level: '入门级', icon: 'tag',
        summary: '变量就像一个贴了标签的盒子，里面装着数据。',
        sections: [
          { t: 'text', c: '程序要处理数据（数字、名字……），我们得给数据起个名字才能反复用。这个“带名字的盒子”叫<strong>变量</strong>。' },
          { t: 'code', lang: 'java', code: `int age = 18;            // 盒子名 age，里面放整数 18
String name = "小明";   // 盒子名 name，里面放文字“小明”
double height = 1.75;   // 盒子名 height，里面放小数 1.75

age = 19;               // 以后还能改：把 age 改成 19
System.out.println(age); // 打印 19`, cap: '声明并给变量赋值' },
          { t: 'callout', k: 'tip', c: 'Java 21+ 你也可以用 <code>var</code> 让电脑自己猜类型：<code>var age = 18;</code> 效果一样（详见现代 Java 章节）。' },
          { t: 'text', c: '起名字别用中文（虽然新版本支持，但容易出乱子），用英文字母、数字、下划线，且不能以数字开头。' }
        ],
        quiz: [ { q: '下面哪个变量名是合法的？', opts: ['1age', 'age1', 'class', '@name'], ans: 1, ex: '变量名不能以数字开头，也不能用关键字（如 class）或特殊符号（如 @）。' } ]
      },
      {
        id: 'l8', title: '数据类型：数字、文字、真假', duration: '9 分钟', level: '入门级', icon: 'layers',
        summary: '不同类型的数据要装进不同类型的盒子，电脑才知道怎么处理。',
        sections: [
          { t: 'text', c: 'Java 是“强类型”语言：每个变量都要先说清楚装的是什么类型。常用类型：' },
          { t: 'table', head: ['类型', '装什么', '例子'], rows: [
            ['int', '整数', '42, -7'],
            ['double', '小数', '3.14, 1.75'],
            ['boolean', '真假（只有两个值）', 'true / false'],
            ['String', '一段文字', '"你好"'],
            ['char', '单个字符', "'A'"]
          ] },
          { t: 'code', lang: 'java', code: `int score = 100;
double pi = 3.14159;
boolean isPass = true;
String msg = "及格啦";
char grade = 'A';`, cap: '常见类型示例' },
          { t: 'callout', k: 'warn', c: '<code>String</code> 首字母大写，文字要用双引号 <code>"..."</code>；<code>char</code> 用单引号 <code>\'A\'</code>，别混了。' }
        ],
        quiz: [ { q: '用来装“是/否”这种只有两种值的类型叫？', opts: ['int', 'String', 'boolean', 'double'], ans: 2, ex: '<code>boolean</code> 只有 <code>true</code> 和 <code>false</code> 两个值。' } ]
      },
      {
        id: 'l9', title: '数字运算（加减乘除）', duration: '7 分钟', level: '入门级', icon: 'bolt',
        summary: '加减乘除、取余数，电脑算得比你还快。',
        sections: [
          { t: 'table', head: ['运算符', '意思', '例子'], rows: [
            ['+', '加', '3 + 2 → 5'],
            ['-', '减', '5 - 2 → 3'],
            ['*', '乘', '4 * 2 → 8'],
            ['/', '除', '7 / 2 → 3（整数相除只留整数部分）'],
            ['%', '取余数', '7 % 2 → 1']
          ] },
          { t: 'code', lang: 'java', code: `int a = 10, b = 3;
System.out.println(a + b);  // 13
System.out.println(a / b);  // 3（整数除法）
System.out.println(a % b);  // 1（余数）
System.out.println((double)a / b); // 3.333...（转成小数再除）`, cap: '算术运算' },
          { t: 'callout', k: 'tip', c: '想让除法算出小数，至少一边要带小数点，比如 <code>10.0 / 3</code>。' }
        ],
        quiz: [ { q: '7 % 3 的结果是？', opts: ['2', '1', '3', '0'], ans: 1, ex: '取余：7 除以 3 商 2 余 1，所以 7 % 3 = 1。' } ]
      },
      {
        id: 'l10', title: '字符串 String：处理文字', duration: '9 分钟', level: '入门级', icon: 'doc',
        summary: '文字不是“算”的，是“拼、截、查”的。',
        sections: [
          { t: 'text', c: '文字在 Java 里叫 <code>String</code>。它有一堆好用的方法：' },
          { t: 'code', lang: 'java', code: `String s = "Hello Java";
System.out.println(s.length());      // 10（长度）
System.out.println(s.toUpperCase());  // HELLO JAVA（变大写）
System.out.println(s + "!");          // Hello Java!（拼接）
System.out.println(s.contains("Java")); // true（是否包含）
System.out.println(s.substring(0,5)); // Hello（截取前5个）`, cap: 'String 常用方法' },
          { t: 'callout', k: 'tip', c: '两个字符串“内容是否一样”要用 <code>.equals()</code>，不能用 <code>==</code>。这是新手最常踩的坑！' },
          { t: 'code', lang: 'java', code: `String a = "猫";
String b = "猫";
System.out.println(a.equals(b)); // true（内容相同）
System.out.println(a == b);      // 不一定是 true（比的“是不是同一个盒子”）`, cap: 'equals 与 == 的区别' }
        ],
        quiz: [ { q: '判断两个字符串内容是否相同，应该用？', opts: ['a == b', 'a.equals(b)', 'a = b', 'a === b'], ans: 1, ex: '字符串比内容用 <code>.equals()</code>；<code>==</code> 比的是“是不是同一个对象”。' } ]
      },
      {
        id: 'l11', title: '运算符：比大小、逻辑判断', duration: '8 分钟', level: '入门级', icon: 'target',
        summary: '比较出真假，再用“并且/或者”组合条件。',
        sections: [
          { t: 'table', head: ['运算符', '意思', '例子结果'], rows: [
            ['>', '大于', '5 > 3 → true'],
            ['<', '小于', '2 < 1 → false'],
            ['>=', '大于等于', '5 >= 5 → true'],
            ['==', '等于', '3 == 3 → true'],
            ['!=', '不等于', '3 != 4 → true'],
            ['&&', '并且（and）', 'true && false → false'],
            ['||', '或者（or）', 'true || false → true'],
            ['!', '取反', '!true → false']
          ] },
          { t: 'code', lang: 'java', code: `int age = 20;
boolean isAdult = age >= 18;          // true
boolean canVote = age >= 18 && age < 120; // true
System.out.println("成年了吗？" + isAdult);`, cap: '比较与逻辑' }
        ],
        quiz: [ { q: '想表达“分数大于 60 并且 小于 100”，怎么写？', opts: ['score > 60 && score < 100', 'score > 60 || score < 100', 'score > 60 & score < 100', 'score > 60'], ans: 0, ex: '“并且”用 <code>&&</code>；两个都要满足。' } ]
      },
      {
        id: 'l12', title: '让程序问你问题（Scanner 输入）', duration: '9 分钟', level: '动手级', icon: 'terminal',
        summary: '学会读键盘输入，程序就“活”了。',
        sections: [
          { t: 'text', c: '<code>Scanner</code> 是 Java 自带的“读键盘”工具。先在文件最上面写 <code>import java.util.Scanner;</code>，然后在里面用。' },
          { t: 'code', lang: 'java', code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in); // 准备好“耳朵”
        System.out.print("你叫什么名字？");
        String name = sc.next();              // 读一个词
        System.out.print("你几岁？");
        int age = sc.nextInt();               // 读一个整数
        System.out.println("你好 " + name + "，你 " + age + " 岁啦！");
        sc.close();
    }
}`, cap: '用 Scanner 读输入' },
          { t: 'callout', k: 'tip', c: '读文字用 <code>sc.next()</code>（一个词）或 <code>sc.nextLine()</code>（一整行）；读整数用 <code>sc.nextInt()</code>；读小数用 <code>sc.nextDouble()</code>。' }
        ],
        quiz: [ { q: '读键盘输入的整数，应该用 Scanner 的哪个方法？', opts: ['.next()', '.nextInt()', '.read()', '.input()'], ans: 1, ex: '读整数用 <code>nextInt()</code>；<code>next()</code> 读的是字符串。' } ]
      }
    ]
  },

  /* ===================== 阶段三 ===================== */
  {
    id: 's3', title: '阶段三 · 流程控制', icon: 'target', color: 'tertiary',
    lessons: [
      {
        id: 'l13', title: 'if：如果……就……', duration: '8 分钟', level: '入门级', icon: 'branch',
        summary: '让程序根据情况决定做或不做。',
        sections: [
          { t: 'text', c: '<code>if</code> 的意思是：如果括号里的条件是“真(true)”，就执行大括号里的代码；否则跳过。' },
          { t: 'code', lang: 'java', code: `int score = 85;
if (score >= 60) {
    System.out.println("及格啦！");
}
// 括号里为真才会打印`, cap: '最简单的 if' },
          { t: 'callout', k: 'tip', c: '只有一行代码时，大括号可以省略，但<strong>新手建议永远写上</strong>，不容易出错。' }
        ],
        quiz: [ { q: 'if 后面的条件为 false 时会发生什么？', opts: ['报错', '跳过不执行', '一直循环', '打印 false'], ans: 1, ex: '条件为假时，<code>if</code> 块里的代码被跳过。' } ]
      },
      {
        id: 'l14', title: 'if-else / else if：多选一', duration: '9 分钟', level: '入门级', icon: 'branch',
        summary: '不满足就走另一条路；多个条件挨个判断。',
        sections: [
          { t: 'code', lang: 'java', code: `int score = 75;
if (score >= 90) {
    System.out.println("优秀");
} else if (score >= 60) {
    System.out.println("及格");
} else {
    System.out.println("不及格");
}`, cap: '多分支判断' },
          { t: 'callout', k: 'tip', c: '从上往下判断，<strong>只要有一个满足就停</strong>。所以范围要从大到小还是小到大？看逻辑——上面代码先判 >=90 再判 >=60，是对的。' }
        ],
        quiz: [ { q: 'score = 75，上面代码会打印什么？', opts: ['优秀', '及格', '不及格', '什么都不打印'], ans: 1, ex: '75 不满足 >=90，但满足 >=60，所以打印“及格”。' } ]
      },
      {
        id: 'l15', title: 'switch：多选一的另一招', duration: '8 分钟', level: '入门级', icon: 'layers',
        summary: '当“等于某几个固定值”时，switch 比 if 更清爽（Java 21 还能当表达式用）。',
        sections: [
          { t: 'code', lang: 'java', code: `int day = 2;
String name;
switch (day) {
    case 1: name = "周一"; break;
    case 2: name = "周二"; break;
    case 3: name = "周三"; break;
    default: name = "其它";
}
System.out.println(name);`, cap: '传统 switch' },
          { t: 'callout', k: 'tip', c: '每个 <code>case</code> 末尾记得写 <code>break</code>，否则会“贯穿”到下一个分支。Java 21 的新写法可省略 break（见现代 Java 章节）。' }
        ],
        quiz: [ { q: 'switch 里忘了写 break 会怎样？', opts: ['报错', '自动结束', '继续执行下一个 case（贯穿）', '程序关闭'], ans: 2, ex: '缺少 break 会发生“fall-through”，继续执行后面的 case。' } ]
      },
      {
        id: 'l16', title: 'for 循环：重复做一件事', duration: '9 分钟', level: '入门级', icon: 'refresh',
        summary: '“重复 N 次”用 for 最方便。',
        sections: [
          { t: 'text', c: '<code>for</code> 循环三件套：①从哪开始；②到哪结束；③每次怎么变。' },
          { t: 'code', lang: 'java', code: `// 打印 0 到 4
for (int i = 0; i < 5; i++) {
    System.out.println("第 " + i + " 次");
}
// i 从 0 开始，i<5 时继续，每次 i 加 1`, cap: 'for 循环基础' },
          { t: 'callout', k: 'tip', c: '新手常晕：<code>i < 5</code> 会打印 0,1,2,3,4 共 5 次（不含 5）。想打印 1 到 5 就写 <code>for (int i = 1; i <= 5; i++)</code>。' },
          { t: 'code', lang: 'java', code: `// 求和 1+2+...+100
int sum = 0;
for (int i = 1; i <= 100; i++) {
    sum = sum + i;
}
System.out.println(sum); // 5050`, cap: '用循环累加' }
        ],
        quiz: [ { q: 'for(int i=0; i<3; i++) 会执行循环体几次？', opts: ['2 次', '3 次', '4 次', '0 次'], ans: 1, ex: 'i = 0,1,2 共 3 次（i<3 时继续，不含 3）。' } ]
      },
      {
        id: 'l17', title: 'while 循环：条件满足就一直做', duration: '8 分钟', level: '入门级', icon: 'refresh',
        summary: '不知道要做几次，只知道“做到条件不成立为止”时用 while。',
        sections: [
          { t: 'code', lang: 'java', code: `int count = 0;
while (count < 3) {        // 条件为真就继续
    System.out.println("数到 " + count);
    count = count + 1;     // 别忘了让条件终会不成立，否则死循环！
}`, cap: 'while 循环' },
          { t: 'callout', k: 'warn', c: '如果循环里不改 <code>count</code>，条件永远为真，程序就会“卡死”转圈——这叫<strong>死循环</strong>。在网站运行器里它会自动超时，不会真把你电脑弄崩。' }
        ],
        quiz: [ { q: '下面哪个最容易导致死循环？', opts: ['for(;;)', 'while(true){}', 'for(int i=0;i<5;i++)', '两者都是'], ans: 3, ex: '<code>while(true)</code> 和 <code>for(;;)</code> 都会无限循环（除非里面有 break）。' } ]
      },
      {
        id: 'l18', title: 'break 与 continue：刹车和跳过', duration: '7 分钟', level: '入门级', icon: 'bolt',
        summary: 'break 立刻停，continue 跳过这次做下次。',
        sections: [
          { t: 'code', lang: 'java', code: `for (int i = 1; i <= 5; i++) {
    if (i == 3) continue;  // 跳过 3，不打印
    if (i == 5) break;     // 到 5 直接结束整个循环
    System.out.println(i);  // 打印 1 2 4
}`, cap: 'break 与 continue' },
          { t: 'callout', k: 'tip', c: '口诀：<strong>break = 下车（不坐了）</strong>，<strong>continue = 这站不下但下一站我还坐</strong>。' }
        ],
        quiz: [ { q: '上面代码会打印哪些数字？', opts: ['1 2 3 4', '1 2 4', '1 2 3 4 5', '什么都不打印'], ans: 1, ex: 'i==3 时被 continue 跳过，i==5 时被 break 终止，所以打印 1 2 4。' } ]
      }
    ]
  },

  /* ===================== 阶段四 ===================== */
  {
    id: 's4', title: '阶段四 · 数组与集合', icon: 'layers', color: 'primary',
    lessons: [
      {
        id: 'l19', title: '数组：一排小格子', duration: '9 分钟', level: '入门级', icon: 'layers',
        summary: '想装一组同类型数据？数组就是一排编号的盒子。',
        sections: [
          { t: 'text', c: '数组一旦创建，<strong>长度就固定了</strong>。访问每个格子用编号（叫“下标”），编号从 <strong>0</strong> 开始。' },
          { t: 'code', lang: 'java', code: `int[] nums = {10, 20, 30};  // 创建并赋值
System.out.println(nums[0]);   // 10（第1个）
System.out.println(nums.length); // 3（长度）

// 用循环遍历
for (int i = 0; i < nums.length; i++) {
    System.out.println(nums[i]);
}`, cap: '数组基础' },
          { t: 'callout', k: 'warn', c: '下标从 0 开始，最大是 <code>长度-1</code>。访问 <code>nums[3]</code> 会报错“数组越界”（详见报错翻译页）。' }
        ],
        quiz: [ { q: '数组 int[] a = {5,6,7}; 里 a[1] 是多少？', opts: ['5', '6', '7', '报错'], ans: 1, ex: '下标从 0 开始：a[0]=5, a[1]=6, a[2]=7。' } ]
      },
      {
        id: 'l20', title: '二维数组：格子组成的表格', duration: '8 分钟', level: '了解级', icon: 'layers',
        summary: '数组里的每个元素还是数组，就成了“行和列”。',
        sections: [
          { t: 'code', lang: 'java', code: `int[][] grid = {
    {1, 2, 3},
    {4, 5, 6}
};
System.out.println(grid[0][1]); // 2（第1行第2列）
System.out.println(grid[1][2]); // 6（第2行第3列）`, cap: '二维数组' },
          { t: 'callout', k: 'tip', c: '记住 <code>grid[行][列]</code>，两个下标都从 0 开始。它特别适合表示棋盘、表格、图片像素。' }
        ],
        quiz: [ { q: 'grid[1][2] 表示什么？', opts: ['第1行第2列', '第2行第3列', '第1列第2行', '第2列第1行'], ans: 1, ex: '两个下标都从 0 开始，[1][2] = 第2行第3列。' } ]
      },
      {
        id: 'l21', title: 'ArrayList：会长大的数组', duration: '9 分钟', level: '入门级', icon: 'list',
        summary: '数组长度不能变，ArrayList 能随时加、删，方便太多。',
        sections: [
          { t: 'text', c: 'ArrayList 在 <code>java.util</code> 包里，要先 <code>import</code>。它用 <code>&lt;类型&gt;</code> 指定装什么（这叫“泛型”）。' },
          { t: 'code', lang: 'java', code: `import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<String> list = new ArrayList<>();
        list.add("苹果");   // 加元素
        list.add("香蕉");
        list.add(0, "橙子"); // 在位置0插入
        System.out.println(list.get(1)); // 香蕉
        System.out.println(list.size()); // 3（个数）
        list.remove("苹果");
        System.out.println(list);        // [橙子, 香蕉]
    }
}`, cap: 'ArrayList 常用操作' },
          { t: 'callout', k: 'tip', c: '记不住方法？到「速查表」搜 ArrayList，里面列了 add / get / remove / size / contains 等。' }
        ],
        quiz: [ { q: '往 ArrayList 末尾加元素用哪个方法？', opts: ['put()', 'add()', 'insert()', 'push()'], ans: 1, ex: 'ArrayList 用 <code>add()</code> 添加元素。' } ]
      },
      {
        id: 'l22', title: 'HashMap：用钥匙存东西', duration: '9 分钟', level: '入门级', icon: 'key',
        summary: '“一个名字对应一个值”，像电话簿。',
        sections: [
          { t: 'text', c: 'HashMap 存的是“键值对”：用一个<strong>键(key)</strong> 找到对应的<strong>值(value)</strong>。比如用“名字”当键，查到“分数”。' },
          { t: 'code', lang: 'java', code: `import java.util.HashMap;

public class Main {
    public static void main(String[] args) {
        HashMap<String, Integer> scores = new HashMap<>();
        scores.put("小明", 90);
        scores.put("小红", 85);
        System.out.println(scores.get("小明")); // 90
        System.out.println(scores.containsKey("小刚")); // false
    }
}`, cap: 'HashMap 常用操作' },
          { t: 'callout', k: 'tip', c: '键不能重复：再 <code>put</code> 同一个键，新值会覆盖旧值。' }
        ],
        quiz: [ { q: 'HashMap 里“键”的作用是？', opts: ['装饰', '用来查找对应的值', '表示顺序', '没有作用'], ans: 1, ex: 'HashMap 用“键”来快速找到对应的“值”。' } ]
      }
    ]
  },

  /* ===================== 阶段五 ===================== */
  {
    id: 's5', title: '阶段五 · 方法', icon: 'gear', color: 'secondary',
    lessons: [
      {
        id: 'l23', title: '方法：把一段代码打包', duration: '9 分钟', level: '入门级', icon: 'gear',
        summary: '方法就是“给一段常用代码起个名字”，以后叫名字就能 reuse。',
        sections: [
          { t: 'text', c: '同样的逻辑写了好几遍？把它包进一个方法，需要时“调用”即可，程序更干净、更好改。' },
          { t: 'code', lang: 'java', code: `public class Main {
    public static void main(String[] args) {
        sayHi("小明");  // 调用方法
        sayHi("小红");
    }

    // 自己写的方法：打印一句问候
    static void sayHi(String who) {
        System.out.println("你好，" + who + "！");
    }
}`, cap: '定义并调用方法' },
          { t: 'callout', k: 'tip', c: '方法名用小写驼峰：<code>sayHi</code>、<code>calculateSum</code>。暂时在 main 同一类里写方法，记得加 <code>static</code>。' }
        ],
        quiz: [ { q: '把重复代码打包起来、方便复用，应该用？', opts: ['循环', '方法', '数组', '注释'], ans: 1, ex: '方法（method）用于把可复用的逻辑打包。' } ]
      },
      {
        id: 'l24', title: '参数与返回值', duration: '9 分钟', level: '入门级', icon: 'send',
        summary: '方法可以“吃进数据（参数）”，再“吐出结果（返回值）”。',
        sections: [
          { t: 'code', lang: 'java', code: `public class Main {
    public static void main(String[] args) {
        int r = add(3, 5);     // 传入 3 和 5，拿回 8
        System.out.println(r);
    }

    // 接收两个 int 参数，返回 int 结果
    static int add(int a, int b) {
        return a + b;   // return 把结果“交回去”
    }
}`, cap: '带参数和返回值的方法' },
          { t: 'callout', k: 'tip', c: '方法定义里第一个词是“返回值类型”：<code>int</code> 表示返回一个整数，<code>void</code> 表示不返回（只做事）。' }
        ],
        quiz: [ { q: '方法里用哪个关键字把结果交回去？', opts: ['give', 'return', 'output', 'send'], ans: 1, ex: '<code>return</code> 用来把结果返回给调用者。' } ]
      },
      {
        id: 'l25', title: '方法重载', duration: '7 分钟', level: '了解级', icon: 'layers',
        summary: '同名方法，参数不同，电脑会自动选对的那个。',
        sections: [
          { t: 'code', lang: 'java', code: `static int add(int a, int b) { return a + b; }
static double add(double a, double b) { return a + b; }
static int add(int a, int b, int c) { return a + b + c; }

// 调用时按参数自动匹配：
add(1, 2);       // 用两个 int 的版本
add(1.0, 2.0);   // 用两个 double 的版本
add(1, 2, 3);    // 用三个 int 的版本`, cap: '方法重载' },
          { t: 'callout', k: 'tip', c: '重载只看“参数类型和个数”，不看返回值。同名不同参，就是重载。' }
        ],
        quiz: [ { q: '方法重载靠什么区分？', opts: ['方法名', '参数列表（类型/个数）', '返回值类型', '写的顺序'], ans: 1, ex: '重载依据参数列表（类型或个数）来区分，与返回值无关。' } ]
      },
      {
        id: 'l26', title: '递归（了解即可）', duration: '7 分钟', level: '了解级', icon: 'refresh',
        summary: '方法自己调用自己——强大但新手容易绕晕。',
        sections: [
          { t: 'text', c: '递归 = 方法内部调用自己。关键是要有<strong>结束条件</strong>，否则会无限调用直到报错。' },
          { t: 'code', lang: 'java', code: `// 计算 n 的阶乘：n! = n * (n-1) * ... * 1
static int factorial(int n) {
    if (n <= 1) return 1;     // 结束条件
    return n * factorial(n - 1); // 自己调用自己
}
// factorial(3) = 3 * factorial(2) = 3 * 2 * 1 = 6`, cap: '递归示例：阶乘' },
          { t: 'callout', k: 'warn', c: '递归对新手较难，先理解概念即可。绝大多数场景用循环更直观、更安全。' }
        ],
        quiz: [ { q: '递归方法最不能少的是什么？', opts: ['返回值', '结束条件', '循环', '数组'], ans: 1, ex: '递归必须有“终止条件”，否则会无限调用导致栈溢出。' } ]
      }
    ]
  },

  /* ===================== 阶段六 ===================== */
  {
    id: 's6', title: '阶段六 · 面向对象', icon: 'school', color: 'tertiary',
    lessons: [
      {
        id: 'l27', title: '类与对象：模板和实物', duration: '10 分钟', level: '核心级', icon: 'school',
        summary: '“类”是图纸，“对象”是按图纸造出来的真东西。',
        sections: [
          { t: 'text', c: '面向对象（OOP）是 Java 的灵魂。把现实事物抽象成“类”：类里描述它<strong>有什么（属性/字段）</strong>和<strong>能做什么（方法）</strong>。' },
          { t: 'code', lang: 'java', code: `// 类（图纸）：描述“猫”
class Cat {
    String name;        // 属性：名字
    int age;            // 属性：年龄
    void meow() {       // 方法：会喵喵叫
        System.out.println(name + "：喵~");
    }
}

public class Main {
    public static void main(String[] args) {
        Cat c = new Cat();  // 用 new 造一个“对象”（真猫）
        c.name = "咪咪";
        c.age = 2;
        c.meow();           // 咪咪：喵~
    }
}`, cap: '类与对象' },
          { t: 'callout', k: 'tip', c: '口诀：<strong>class 是模具，new 是按下“制造”按钮</strong>。一个类可以 new 出很多对象。' }
        ],
        quiz: [ { q: '用哪个关键字根据“类”创建出真正的“对象”？', opts: ['create', 'new', 'make', 'class'], ans: 1, ex: '<code>new Cat()</code> 会按照 Cat 类创建出一个对象。' } ]
      },
      {
        id: 'l28', title: '构造方法', duration: '8 分钟', level: '核心级', icon: 'gear',
        summary: '创建对象时顺便把属性设好，省得一个个赋值。',
        sections: [
          { t: 'code', lang: 'java', code: `class Cat {
    String name;
    int age;
    // 构造方法：名字和类名一样，没有返回值
    Cat(String n, int a) {
        name = n;
        age = a;
    }
    void meow() { System.out.println(name + "：喵~，我 " + age + " 岁"); }
}

public class Main {
    public static void main(String[] args) {
        Cat c = new Cat("花花", 3); // 创建时直接传值
        c.meow();
    }
}`, cap: '构造方法' },
          { t: 'callout', k: 'tip', c: '你不写构造方法，Java 也会给一个“空构造”。一旦自己写了带参数的，就得用它来 new。' }
        ],
        quiz: [ { q: '构造方法的名字必须和什么一样？', opts: ['返回值', '类名', '文件名', '变量名'], ans: 1, ex: '构造方法名必须与类名完全相同。' } ]
      },
      {
        id: 'l29', title: '封装：藏好内部细节', duration: '8 分钟', level: '核心级', icon: 'lock',
        summary: '把属性藏起来，只留“受控的入口”，更安全。',
        sections: [
          { t: 'text', c: '直接 <code>c.age = -5</code> 显然不合理。封装就是：把字段设为 <code>private</code>，再用公开的 <code>get/set</code> 方法来读/写，并在里面加校验。' },
          { t: 'code', lang: 'java', code: `class Cat {
    private int age;            // 私有的，外面不能直接改
    public int getAge() { return age; }
    public void setAge(int a) {  // 入口：可以检查合法性
        if (a >= 0 && a <= 30) age = a;
        else System.out.println("年龄不合法！");
    }
}`, cap: '用 private + get/set 封装' },
          { t: 'callout', k: 'tip', c: '记忆：<code>private</code> = 自己人可见；<code>public</code> = 谁都能用。<code>getXxx()</code> 读，<code>setXxx(值)</code> 写。' }
        ],
        quiz: [ { q: '想把字段保护起来、不让外面直接改，应该加什么关键字？', opts: ['public', 'private', 'static', 'final'], ans: 1, ex: '<code>private</code> 让字段只能在类内部访问，外部必须通过方法。' } ]
      },
      {
        id: 'l30', title: '继承：儿子像爸爸', duration: '9 分钟', level: '核心级', icon: 'school',
        summary: '子类自动拥有父类的本事，还能加自己的。',
        sections: [
          { t: 'text', c: '用 <code>extends</code> 让一个类继承另一个。子类能直接用父类的字段和方法，不用重写。' },
          { t: 'code', lang: 'java', code: `class Animal {           // 父类
    void eat() { System.out.println("吃东西"); }
}
class Dog extends Animal {  // 子类，继承 Animal
    void bark() { System.out.println("汪汪"); }
}

public class Main {
    public static void main(String[] args) {
        Dog d = new Dog();
        d.eat();   // 从父类继承来的
        d.bark();  // 自己的
    }
}`, cap: '继承示例' },
          { t: 'callout', k: 'tip', c: '继承表达“是一种(is-a)”关系：狗是一种动物 → Dog extends Animal。' }
        ],
        quiz: [ { q: 'Java 里表示“继承”用哪个关键字？', opts: ['implements', 'extends', 'inherits', 'super'], ans: 1, ex: '类继承用 <code>extends</code>；接口实现用 <code>implements</code>。' } ]
      },
      {
        id: 'l31', title: '多态', duration: '8 分钟', level: '核心级', icon: 'sparkles',
        summary: '同一个动作，不同对象做出不同反应。',
        sections: [
          { t: 'code', lang: 'java', code: `class Animal { void sound() { System.out.println("..."); } }
class Cat extends Animal { void sound() { System.out.println("喵~"); } }
class Dog extends Animal { void sound() { System.out.println("汪!"); } }

public class Main {
    public static void main(String[] args) {
        Animal a = new Cat();  // 父类引用指向子类对象
        a.sound();             // 喵~（实际调用的是 Cat 的）
        a = new Dog();
        a.sound();             // 汪!（同一个 sound，结果不同 = 多态）
    }
}`, cap: '多态示例' },
          { t: 'callout', k: 'tip', c: '多态让代码更灵活：写一次 <code>animal.sound()</code>，换不同动物就有不同表现。' }
        ],
        quiz: [ { q: '多态的核心好处是？', opts: ['代码更短', '同一调用产生不同行为，更灵活', '运行更快', '不用写类'], ans: 1, ex: '多态 = 同一接口，不同实现，调用时表现出不同行为。' } ]
      },
      {
        id: 'l32', title: '接口与抽象类', duration: '9 分钟', level: '核心级', icon: 'layers',
        summary: '接口定“能做什么”的契约；抽象类可留半成品。',
        sections: [
          { t: 'text', c: '<strong>接口(interface)</strong> 像“合同”：规定必须实现哪些方法，但不写具体做法。一个类用 <code>implements</code> 来签合同。' },
          { t: 'code', lang: 'java', code: `interface Flyable {        // 接口：会飞
    void fly();
}
class Bird implements Flyable {
    public void fly() { System.out.println("拍翅膀飞"); }
}
class Plane implements Flyable {
    public void fly() { System.out.println("发动机推进"); }
}`, cap: '接口示例' },
          { t: 'callout', k: 'tip', c: '一句话区分：<strong>抽象类回答“是什么”</strong>（猫是动物），<strong>接口回答“能干什么”</strong>（会飞）。Java 一个类只能继承一个父类，但能实现多个接口。' }
        ],
        quiz: [ { q: '一个类 implements 多个接口，表示它？', opts: ['只能有一个父类', '具备多种能力', '变成抽象类', '不能 new'], ans: 1, ex: '实现多个接口 = 具备多种能力（如既能飞又能游泳）。' } ]
      }
    ]
  },

  /* ===================== 阶段七 ===================== */
  {
    id: 's7', title: '阶段七 · 进阶实战', icon: 'sparkles', color: 'primary',
    lessons: [
      {
        id: 'l33', title: '异常处理 try-catch', duration: '9 分钟', level: '进阶级', icon: 'warning',
        summary: '程序可能出错，用 try-catch 优雅兜底，别让它“崩溃”。',
        sections: [
          { t: 'text', c: '有些错误运行时才发生（比如除以 0、读不到文件）。用 <code>try-catch</code> 包起来：出错了就走 catch，程序继续跑。' },
          { t: 'code', lang: 'java', code: `try {
    int x = 10 / 0;   // 会抛异常
} catch (ArithmeticException e) {
    System.out.println("数学错误：" + e.getMessage());
} finally {
    System.out.println("不管怎样都会执行这里");
}`, cap: 'try-catch-finally' },
          { t: 'callout', k: 'tip', c: '把可能出错的代码放 <code>try</code>；<code>catch</code> 写明“遇到哪种错怎么办”；<code>finally</code> 放“无论如何都要做”的清理（如关闭文件）。' }
        ],
        quiz: [ { q: '哪段代码用来“捕获并处理异常”？', opts: ['if-else', 'try-catch', 'for', 'switch'], ans: 1, ex: '异常用 <code>try-catch</code> 捕获处理。' } ]
      },
      {
        id: 'l34', title: '字符串进阶处理', duration: '8 分钟', level: '进阶级', icon: 'doc',
        summary: '拆分、替换、去空格、判断是否空——实战高频操作。',
        sections: [
          { t: 'code', lang: 'java', code: `String s = "  Java,Python,C++  ";
System.out.println(s.trim());        // 去首尾空格
System.out.println(s.replace(" ", "")); // 去掉所有空格
String[] langs = s.split(",");       // 按逗号拆成数组
System.out.println(langs[0].trim()); // Java
System.out.println("".isEmpty());    // true（是否为空）`, cap: '字符串进阶方法' },
          { t: 'callout', k: 'tip', c: '处理用户输入时，先 <code>trim()</code> 再去判断，能避开很多“看起来一样其实有空格”的坑。' }
        ],
        quiz: [ { q: '把 "a,b,c" 按逗号拆成数组，用哪个方法？', opts: ['.split(",")', '.cut(",")', '.break(",")', '.substring(",")'], ans: 0, ex: '<code>split(",")</code> 按分隔符把字符串拆成字符串数组。' } ]
      },
      {
        id: 'l35', title: '文件读写', duration: '10 分钟', level: '进阶级', icon: 'doc',
        summary: '让程序记住东西——写入文件，下次再读出来。',
        sections: [
          { t: 'text', c: 'Java 读写文件有很多方式。最省心的是用 <code>java.nio.file.Files</code>：一行读完、一行写。' },
          { t: 'code', lang: 'java', code: `import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws Exception {
        // 写文件
        Files.writeString(Path.of("note.txt"), "今天学会了文件读写！");
        // 读文件
        String content = Files.readString(Path.of("note.txt"));
        System.out.println(content);
    }
}`, cap: '用 Files 读写字串' },
          { t: 'callout', k: 'warn', c: '网站运行器里文件写在“虚拟磁盘”，刷新页面可能清空，仅用于体验。真正持久保存要写在你自己电脑的文件里。' }
        ],
        quiz: [ { q: '想一次性把整个文件读成字符串，可用？', opts: ['Files.readString(...)', 'System.read(...)', 'File.open(...)', 'read.file(...)'], ans: 0, ex: '现代 Java 用 <code>Files.readString(Path)</code> 最简洁。' } ]
      },
      {
        id: 'l36', title: '日期时间（现代写法）', duration: '8 分钟', level: '进阶级', icon: 'clock',
        summary: '忘掉老旧的 Date，用 java.time 这套清清爽爽的 API。',
        sections: [
          { t: 'code', lang: 'java', code: `import java.time.*;

public class Main {
    public static void main(String[] args) {
        LocalDate today = LocalDate.now();      // 今天（年月日）
        LocalTime now = LocalTime.now();        // 现在（时分秒）
        LocalDateTime dt = LocalDateTime.now(); // 合体
        System.out.println(today);              // 2025-03-18
        System.out.println(now);                // 14:30:05.123
        LocalDate birth = LocalDate.of(2000, 1, 1);
        System.out.println("年龄(年)：" + Period.between(birth, today).getYears());
    }
}`, cap: 'java.time 现代日期' },
          { t: 'callout', k: 'tip', c: '记住三个主角：<code>LocalDate</code>（日期）、<code>LocalTime</code>（时间）、<code>LocalDateTime</code>（都含）。算间隔用 <code>Period</code>（年月日）或 <code>Duration</code>（时分秒）。' }
        ],
        quiz: [ { q: '只表示“年月日”、不含时间，该用？', opts: ['Date', 'LocalDate', 'LocalTime', 'Calendar'], ans: 1, ex: '现代 API 里 <code>LocalDate</code> 只含日期。' } ]
      }
    ]
  },

  /* ===================== 阶段八（现代 Java） ===================== */
  {
    id: 's8', title: '阶段八 · 现代 Java 21 / 25 / 27', icon: 'bolt', color: 'secondary',
    lessons: [
      {
        id: 'l37', title: 'var 类型推断', duration: '6 分钟', level: '现代级', icon: 'bolt',
        summary: '让电脑自己猜类型，代码更短，但可读性要平衡。',
        sections: [
          { t: 'text', c: 'Java 10+ 支持 <code>var</code>：声明时给个初值，编译器自己推断类型。' },
          { t: 'code', lang: 'java', code: `var name = "小明";        // 编译器推断为 String
var age = 18;              // 推断为 int
var list = new ArrayList<String>(); // 推断为 ArrayList<String>

// 等价传统写法：
// String name = "小明";
// int age = 18;`, cap: 'var 类型推断' },
          { t: 'callout', k: 'warn', c: '<code>var</code> 只是“少打字”，类型依然存在（不是 JS 那样动态）。且 <code>var</code> 声明时必须立刻给值，不能光写 <code>var x;</code>。' }
        ],
        quiz: [ { q: '使用 var 时，下面哪个是必须的？', opts: ['写两遍类型', '声明时立刻赋值', '加 static', '什么都不用'], ans: 1, ex: '<code>var</code> 必须在声明时初始化，编译器才能推断类型。' } ]
      },
      {
        id: 'l38', title: '文本块 text blocks', duration: '6 分钟', level: '现代级', icon: 'doc',
        summary: '多行字符串终于不用一堆加号和 \\n 了。',
        sections: [
          { t: 'text', c: 'Java 15+ 用三个双引号 <code>"""</code> 写多行文本，原样保留换行，特别适合写 JSON、HTML、SQL。' },
          { t: 'code', lang: 'java', code: `String html = """
    <div class="card">
        <h1>你好</h1>
        <p>这是多行文本块</p>
    </div>
""";
System.out.println(html);`, cap: '文本块' },
          { t: 'callout', k: 'tip', c: '文本块首尾的换行会被自动去掉，左侧公共缩进也会被去掉，粘贴多行内容超省心。' }
        ],
        quiz: [ { q: 'Java 里写多行字符串用几个双引号？', opts: ['一个', '两个', '三个 """', '四个'], ans: 2, ex: '文本块用 <code>"""</code> 三引号包裹。' } ]
      },
      {
        id: 'l39', title: 'record 记录类', duration: '7 分钟', level: '现代级', icon: 'layers',
        summary: '只想“装数据”的类，一行搞定，自动带构造/get/equals。',
        sections: [
          { t: 'text', c: '以前写个“只存数据”的类要写一大堆 getter/setter。Java 16+ 的 <code>record</code> 一行解决，还自动帮你生成构造方法、访问方法、equals、hashCode。' },
          { t: 'code', lang: 'java', code: `record Point(int x, int y) {}

public class Main {
    public static void main(String[] args) {
        Point p = new Point(3, 4);
        System.out.println(p.x());  // 3（自动有 x()）
        System.out.println(p);      // Point[x=3, y=4]
    }
}`, cap: 'record 记录类' },
          { t: 'callout', k: 'tip', c: '适合“数据载体”：坐标、配置项、API 返回值等。要加行为逻辑时再用普通 class。' }
        ],
        quiz: [ { q: 'record 类会自动帮你生成什么？', opts: ['只有构造方法', '构造方法、访问方法、equals 等', '什么都不生成', '只生成 toString'], ans: 1, ex: 'record 自动提供构造方法、访问器、equals、hashCode、toString。' } ]
      },
      {
        id: 'l40', title: 'switch 表达式 + 模式匹配', duration: '8 分钟', level: '现代级', icon: 'sparkles',
        summary: '新版 switch 能“当表达式返回值”，还能智能判断类型。',
        sections: [
          { t: 'text', c: 'Java 14+ 的 switch 可以当“表达式”直接赋值，用 <code>-></code> 箭头，不用写 break。' },
          { t: 'code', lang: 'java', code: `int day = 2;
String name = switch (day) {
    case 1 -> "周一";
    case 2 -> "周二";
    case 3 -> "周三";
    default -> "其它";
};
System.out.println(name);  // 周二`, cap: 'switch 表达式' },
          { t: 'text', c: 'Java 21 还能在 <code>instanceof</code> / switch 里做“模式匹配”，自动转换类型：' },
          { t: 'code', lang: 'java', code: `Object o = "hello";
if (o instanceof String s) {  // 匹配成功自动转成 s
    System.out.println(s.length());
}`, cap: '模式匹配 instanceof' },
          { t: 'callout', k: 'tip', c: '新写法更短更安全，推荐优先用 <code>switch(...) -> ...</code> 替代老式 case/break。' }
        ],
        quiz: [ { q: '新版 switch 表达式用哪个符号代替 case/break？', opts: ['=>', '->', ':', '=>'], ans: 1, ex: '新版用 <code>-></code> 箭头，自动 break，还可直接作为表达式返回值。' } ]
      },
      {
        id: 'l41', title: '虚拟线程（Java 21 大招）', duration: '8 分钟', level: '现代级', icon: 'bolt',
        summary: '一句话开十万线程还不卡——并发编程的降维打击。',
        sections: [
          { t: 'text', c: '传统“平台线程”很重，开几千个就撑爆。Java 21 的<strong>虚拟线程(Virtual Threads)</strong> 极轻量，由 JVM 调度，轻松开几十万个。' },
          { t: 'code', lang: 'java', code: `public class Main {
    public static void main(String[] args) throws Exception {
        try (var executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 10_000; i++) {
                int id = i;
                executor.submit(() -> {
                    System.out.println("任务 " + id + " 在跑");
                    return null;
                });
            }
        } // 自动等所有任务完成
    }
}`, cap: '虚拟线程示例' },
          { t: 'callout', k: 'tip', c: '虚拟线程让“高并发”对新手友好很多：不用纠结线程池大小，一个任务一个线程即可（JVM 自动复用底层资源）。需要 Java 21+。' }
        ],
        quiz: [ { q: '虚拟线程最大的优势是？', opts: ['运行更快的算术', '极轻量，可开海量并发任务', '替代所有循环', '只能用于游戏'], ans: 1, ex: '虚拟线程开销极小，可支持海量并发，是 Java 21 的重要特性。' } ]
      },
      {
        id: 'l42', title: 'Stream 流式处理', duration: '9 分钟', level: '现代级', icon: 'layers',
        summary: '像流水线一样“过滤→变换→统计”集合数据。',
        sections: [
          { t: 'text', c: 'Stream 让你用“声明式”处理集合：要什么结果，而不是怎么循环。配合 Lambda（<code>-></code>）非常清爽。' },
          { t: 'code', lang: 'java', code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = List.of(1, 2, 3, 4, 5, 6);
        int sum = nums.stream()
            .filter(n -> n % 2 == 0)   // 只要偶数
            .map(n -> n * n)            // 各自平方
            .reduce(0, Integer::sum);   // 求和
        System.out.println(sum);        // 4+16+36 = 56
    }
}`, cap: 'Stream 流水线' },
          { t: 'callout', k: 'tip', c: '常用三板斧：<code>filter</code>(筛选)、<code>map</code>(变换)、<code>collect</code>/<code>reduce</code>(收拢结果)。刚开始不熟可用普通循环，熟练后 Stream 真香。' }
        ],
        quiz: [ { q: 'Stream 里用来“筛选符合条件元素”的方法是？', opts: ['map', 'filter', 'sort', 'find'], ans: 1, ex: '<code>filter</code> 用于筛选，<code>map</code> 用于变换。' } ]
      }
    ]
  }
];

/* =========================================================
   代码库：分类可复制可运行的示例
   ========================================================= */
const CODE_LIB = [
  {
    cat: '入门', icon: 'rocket',
    items: [
      { name: 'Hello World', desc: '打印一句话', code: `public class Main {
    public static void main(String[] args) {
        System.out.println("你好，世界！");
    }
}` },
      { name: '打印多行', desc: '几行文字', code: `public class Main {
    public static void main(String[] args) {
        System.out.println("第一行");
        System.out.println("第二行");
        System.out.print("不换行");
        System.out.print("接着写");
    }
}` },
      { name: '简单计算器', desc: '加减乘除', code: `public class Main {
    public static void main(String[] args) {
        int a = 20, b = 6;
        System.out.println("和=" + (a + b));
        System.out.println("差=" + (a - b));
        System.out.println("积=" + (a * b));
        System.out.println("商=" + (a / b));
        System.out.println("余=" + (a % b));
    }
}` }
    ]
  },
  {
    cat: '流程控制', icon: 'target',
    items: [
      { name: '成绩评级', desc: 'if-else 多分支', code: `public class Main {
    public static void main(String[] args) {
        int score = 82;
        if (score >= 90) System.out.println("优秀");
        else if (score >= 75) System.out.println("良好");
        else if (score >= 60) System.out.println("及格");
        else System.out.println("不及格");
    }
}` },
      { name: '九九乘法表', desc: '双层 for 循环', code: `public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 9; i++) {
            for (int j = 1; j <= i; j++) {
                System.out.print(j + "x" + i + "=" + (i*j) + "  ");
            }
            System.out.println();
        }
    }
}` },
      { name: '随机数猜数（演示）', desc: 'while + 随机', code: `import java.util.Random;
public class Main {
    public static void main(String[] args) {
        int target = new Random().nextInt(100) + 1;
        int guess = 1;
        while (guess != target) {
            guess++;
        }
        System.out.println("答案是 " + target);
    }
}` }
    ]
  },
  {
    cat: '集合', icon: 'layers',
    items: [
      { name: '数组求和', desc: '遍历数组', code: `public class Main {
    public static void main(String[] args) {
        int[] a = {3, 7, 2, 9, 1};
        int sum = 0;
        for (int n : a) sum += n;  // 增强 for（for-each）
        System.out.println("总和=" + sum);
    }
}` },
      { name: 'ArrayList 增删查', desc: '动态列表', code: `import java.util.ArrayList;
public class Main {
    public static void main(String[] args) {
        ArrayList<String> list = new ArrayList<>();
        list.add("苹果"); list.add("香蕉");
        list.remove("苹果");
        System.out.println(list);
        System.out.println("包含香蕉? " + list.contains("香蕉"));
    }
}` },
      { name: 'HashMap 小字典', desc: '键值对', code: `import java.util.HashMap;
public class Main {
    public static void main(String[] args) {
        HashMap<String, String> dict = new HashMap<>();
        dict.put("cat", "猫"); dict.put("dog", "狗");
        System.out.println(dict.get("cat"));
    }
}` }
    ]
  },
  {
    cat: '方法', icon: 'gear',
    items: [
      { name: '求最大值', desc: '带返回值的方法', code: `public class Main {
    public static void main(String[] args) {
        System.out.println("最大=" + max(5, 9));
    }
    static int max(int a, int b) {
        return a > b ? a : b;
    }
}` },
      { name: '打印金字塔', desc: '用方法拆分逻辑', code: `public class Main {
    public static void main(String[] args) {
        printPyramid(5);
    }
    static void printPyramid(int rows) {
        for (int i = 1; i <= rows; i++) {
            for (int s = 0; s < rows - i; s++) System.out.print(" ");
            for (int s = 0; s < 2 * i - 1; s++) System.out.print("*");
            System.out.println();
        }
    }
}` }
    ]
  },
  {
    cat: '面向对象', icon: 'school',
    items: [
      { name: '学生类', desc: '封装 + 构造方法', code: `class Student {
    private String name;
    private int score;
    Student(String n, int s) { name = n; score = s; }
    void show() { System.out.println(name + " 考了 " + score + " 分"); }
}
public class Main {
    public static void main(String[] args) {
        Student st = new Student("小明", 95);
        st.show();
    }
}` },
      { name: '接口实现', desc: 'implements', code: `interface Shape { double area(); }
class Circle implements Shape {
    double r;
    Circle(double r) { this.r = r; }
    public double area() { return 3.14159 * r * r; }
}
public class Main {
    public static void main(String[] args) {
        Shape s = new Circle(2);
        System.out.println("面积=" + s.area());
    }
}` }
    ]
  },
  {
    cat: '现代 Java', icon: 'bolt',
    items: [
      { name: 'record 坐标', desc: '数据类一行', code: `record Point(int x, int y) {}
public class Main {
    public static void main(String[] args) {
        Point p = new Point(3, 4);
        System.out.println(p.x() + "," + p.y());
    }
}` },
      { name: 'text block JSON', desc: '多行文本', code: `public class Main {
    public static void main(String[] args) {
        String json = """
            {
              "name": "小明",
              "age": 18
            }
            """;
        System.out.println(json.strip());
    }
}` },
      { name: 'Stream 统计', desc: '流式处理', code: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        List<Integer> nums = List.of(1,2,3,4,5,6,7,8,9,10);
        long even = nums.stream().filter(n -> n % 2 == 0).count();
        System.out.println("偶数个数=" + even);
    }
}` }
    ]
  }
];

/* =========================================================
   速查表
   ========================================================= */
const CHEAT = [
  { group: '变量与类型', icon: 'tag', rows: [
    ['int x = 10;', '整数'],
    ['double p = 3.14;', '小数'],
    ['boolean b = true;', '布尔（真/假）'],
    ['String s = "hi";', '字符串（双引号）'],
    ['var v = 5;', '让编译器推断类型（Java 10+）'],
    ['final int N = 100;', '常量，赋值后不能改']
  ]},
  { group: '运算', icon: 'bolt', rows: [
    ['a + b / a - b', '加 / 减'],
    ['a * b / a / b', '乘 / 除（整数相除丢小数）'],
    ['a % b', '取余数'],
    ['a > b / a < b', '大于 / 小于'],
    ['a >= b / a <= b', '大于等于 / 小于等于'],
    ['a == b / a != b', '等于 / 不等于'],
    ['a && b / a || b', '并且 / 或者'],
    ['!a', '取反']
  ]},
  { group: '流程控制', icon: 'target', rows: [
    ['if (条件) { }', '条件为真才执行'],
    ['else if / else', '否则 / 其它情况'],
    ['switch(x){ case 1: ... }', '多分支（新版用 ->）'],
    ['for(int i=0;i<n;i++)', '已知次数循环'],
    ['while(条件)', '条件为真就循环'],
    ['break / continue', '跳出整个循环 / 跳过本次']
  ]},
  { group: '数组与集合', icon: 'layers', rows: [
    ['int[] a = {1,2,3};', '创建数组'],
    ['a.length', '数组长度'],
    ['a[0]', '第1个元素（下标从0）'],
    ['ArrayList<String> l = new ArrayList<>();', '动态列表'],
    ['l.add(x) / l.get(i) / l.remove(x)', '增 / 取 / 删'],
    ['HashMap<K,V> m = new HashMap<>();', '键值对'],
    ['m.put(k,v) / m.get(k)', '存 / 取']
  ]},
  { group: '方法', icon: 'gear', rows: [
    ['static void f(){ }', '无返回值方法'],
    ['static int f(){ return 1; }', '有返回值方法'],
    ['f(参数)', '调用方法'],
    ['修饰符 public/private', '公开 / 私有（封装）']
  ]},
  { group: '面向对象', icon: 'school', rows: [
    ['class 类名 { }', '定义类'],
    ['new 类名()', '创建对象'],
    ['extends', '继承父类'],
    ['implements 接口', '实现接口'],
    ['record P(int x,int y){}', '记录类（Java 16+）']
  ]},
  { group: '现代 Java', icon: 'bolt', rows: [
    ['var x = ...', '类型推断'],
    ['String s = """...""";', '文本块（多行）'],
    ['switch(x){ case 1 -> ... }', 'switch 表达式'],
    ['instanceof T t', '模式匹配'],
    ['Executors.newVirtualThreadPerTaskExecutor()', '虚拟线程（Java 21+）'],
    ['list.stream().filter(...).map(...)', 'Stream 流式处理']
  ]},
  { group: '输入输出', icon: 'terminal', rows: [
    ['System.out.println(x);', '打印并换行'],
    ['System.out.print(x);', '打印不换行'],
    ['Scanner sc = new Scanner(System.in);', '读键盘'],
    ['sc.nextInt() / sc.next()', '读整数 / 读字符串'],
    ['Files.readString(Path.of("a.txt"))', '读文件（Java 8+）']
  ]},
  { group: '异常与日期', icon: 'warning', rows: [
    ['try { } catch(E e) { }', '捕获异常'],
    ['throws Exception', '声明可能抛异常'],
    ['LocalDate.now()', '今天（年月日）'],
    ['LocalTime.now()', '现在（时分秒）'],
    ['Period.between(a,b).getYears()', '算相差年数']
  ]}
];

/* =========================================================
   术语表
   ========================================================= */
const GLOSSARY = [
  { zh: '程序', en: 'Program', c: '一系列让电脑执行的指令，也叫“软件/应用”。' },
  { zh: '编译', en: 'Compile', c: '把人写的 .java 翻译成电脑能跑的 .class（字节码）。' },
  { zh: '变量', en: 'Variable', c: '带名字的“盒子”，用来装数据，内容可变。' },
  { zh: '数据类型', en: 'Type', c: '规定数据是什么种类：int、double、String、boolean 等。' },
  { zh: '类', en: 'Class', c: '对象的“图纸”，描述它有什么属性、能做什么。' },
  { zh: '对象', en: 'Object', c: '按类“制造”出来的真实实例，new 出来的那个。' },
  { zh: '方法', en: 'Method', c: '一段打包好的代码，可重复调用，也叫“函数”。' },
  { zh: '参数', en: 'Parameter', c: '调用方法时传给它的“原料”。' },
  { zh: '返回值', en: 'Return value', c: '方法执行完“交回”的结果（用 return 送回）。' },
  { zh: '封装', en: 'Encapsulation', c: '把细节藏起来，只暴露安全的入口（private + get/set）。' },
  { zh: '继承', en: 'Inheritance', c: '子类自动拥有父类的成员，省去重复代码。' },
  { zh: '多态', en: 'Polymorphism', c: '同一调用，不同对象表现不同行为。' },
  { zh: '接口', en: 'Interface', c: '“能做什么”的契约，类用 implements 去实现。' },
  { zh: '数组', en: 'Array', c: '长度固定的同类型数据排排坐，下标从 0。' },
  { zh: '集合', en: 'Collection', c: 'ArrayList、HashMap 等“会长大/灵活”的容器。' },
  { zh: '循环', en: 'Loop', c: '重复执行一段代码，直到条件不成立。' },
  { zh: '异常', en: 'Exception', c: '运行时发生的错误，用 try-catch 处理。' },
  { zh: '泛型', en: 'Generics', c: '用 <类型> 指定集合装什么，如 ArrayList<String>。' },
  { zh: '包', en: 'Package', c: '把相关类归类存放的“文件夹”，如 java.util。' },
  { zh: '关键字', en: 'Keyword', c: 'Java 预留的特殊单词，如 class、if、return，不能当名字用。' },
  { zh: '字节码', en: 'Bytecode', c: '编译后的 .class，由 JVM 在任何平台执行。' },
  { zh: 'JVM', en: 'Java Virtual Machine', c: '运行 Java 字节码的虚拟电脑，是跨平台的关键。' },
  { zh: 'Lambda', en: 'Lambda', c: '一种简洁的“匿名函数”写法：x -> x*2。' },
  { zh: 'Stream', en: 'Stream', c: '对集合做“过滤/变换/统计”的流水线式处理。' }
];

/* =========================================================
   Java 版本特性对比（21 / 25 / 27）
   ========================================================= */
const VERSIONS = {
  cols: ['特性', 'Java 21 (LTS)', 'Java 25 (LTS)', 'Java 27'],
  rows: [
    ['发布定位', 'LTS 长期支持', 'LTS 长期支持', '最新特性版'],
    ['虚拟线程 Virtual Threads', '正式版', '正式版', '正式版'],
    ['record 记录类', '正式', '正式', '正式'],
    ['文本块 text blocks', '正式', '正式', '正式'],
    ['switch 表达式', '正式', '正式', '正式'],
    ['模式匹配 (instanceof/switch)', '基础版', '增强', '继续增强'],
    ['var 类型推断', '正式', '正式', '正式'],
    ['作用域值 Scoped Values', '预览', '正式', '正式'],
    ['结构化并发 Structured Concurrency', '预览', '正式/增强', '增强'],
    ['字符串模板（曾计划）', '已搁置', '无', '无'],
    ['分代 Shenandoah / ZGC 改进', '有', '改进', '进一步改进'],
    ['退出/启动更快 (Ahead-of-Time)', '有限', '增强', '增强'],
    ['建议新手使用', '非常推荐', '最推荐(新项目)', '尝鲜/学习新特性']
  ]
};

/* =========================================================
   报错翻译规则
   每条：name + 检测关键词(小写) + 人话解释 + 常见修复
   ========================================================= */
const ERRORS = [
  {
    name: 'NullPointerException',
    keys: ['nullpointerexception', 'null pointer'],
    human: '空指针异常：你“对着空气”调用了方法或访问了属性。也就是说，某个对象其实是 null（空），你却想用它。',
    fix: '在用到对象前先判断是不是 null，例如：if (obj != null) { ... }。常见原因：对象没用 new 创建、或方法返回了 null。'
  },
  {
    name: 'ArrayIndexOutOfBoundsException',
    keys: ['arrayindexoutofbounds', 'index 0 out of bounds', 'out of bounds'],
    human: '数组越界：你想访问数组中不存在的位置。数组下标从 0 开始，最大是“长度-1”。比如长度为 3 的数组，合法下标只有 0、1、2。',
    fix: '检查循环条件和下标。常见错误：用了 a[a.length]（应是 a.length-1），或循环写成 i <= a.length。'
  },
  {
    name: 'StringIndexOutOfBoundsException',
    keys: ['stringindexoutofbounds'],
    human: '字符串越界：你访问了字符串里不存在的字符位置（同样从 0 开始）。',
    fix: '确保下标在 0 到 字符串长度-1 之间。'
  },
  {
    name: 'ArithmeticException',
    keys: ['arithmetic', 'by zero', '/ by zero'],
    human: '算术异常：最常见的是“除以零”。数学里不能除以 0，程序就报错了。',
    fix: '做除法前先判断除数是否为 0，例如：if (b != 0) { ... }。'
  },
  {
    name: 'ClassNotFoundException',
    keys: ['classnotfound'],
    human: '找不到类：程序想用一个类，但编译器/运行环境找不到它（通常少了依赖或文件名写错）。',
    fix: '检查类名拼写、文件名是否与 public 类名一致（必须一致），以及是否忘记导入。'
  },
  {
    name: 'NoClassDefFoundError',
    keys: ['noclassdeffound'],
    human: '编译时找得到、运行时找不到类。通常和类路径/打包有关。',
    fix: '确认类确实存在且能被运行环境找到（本网站运行器里通常是代码里类名校验问题）。'
  },
  {
    name: 'FileNotFoundException',
    keys: ['filenotfound'],
    human: '找不到文件：你想读/写的文件路径不对，或文件根本不存在。',
    fix: '检查文件路径和文件名。用相对路径时，确认“当前目录”是哪里。'
  },
  {
    name: 'NumberFormatException',
    keys: ['numberformat', 'for input string'],
    human: '数字格式错误：你试图把“不是数字”的内容转成数字，比如把 "abc" 转成整数。',
    fix: '转换前确认字符串确实是数字；可用 try-catch 包住 Integer.parseInt(...)。'
  },
  {
    name: 'InputMismatchException',
    keys: ['inputmismatch'],
    human: '输入类型不匹配：用 Scanner 读数字时，用户却输入了文字。',
    fix: '读之前检查输入类型，或捕获异常后提示重新输入。'
  },
  {
    name: 'StackOverflowError',
    keys: ['stackoverflow'],
    human: '栈溢出：通常是递归没有结束条件，方法不断调用自己直到爆栈。',
    fix: '给递归加“终止条件”（base case），确保每次调用都在逼近它。'
  },
  {
    name: 'OutOfMemoryError',
    keys: ['outofmemory'],
    human: '内存不足：程序要的内存太多（如死循环里不断 new 对象）。',
    fix: '检查是否有无限增长的数据结构或死循环；释放不再使用的资源。'
  },
  {
    name: 'syntax error',
    keys: ['expected', ';', 'illegal start', 'reached end of file', 'not a statement', 'missing'],
    human: '语法错误：代码“拼写/标点”不对，电脑看不懂。最常见的是少了分号、少了括号、少了大括号。',
    fix: '从报错行往上找：①每行结束有没有分号 ; ②括号 () 和 大括号 {} 是否成对 ③中文标点（如中文分号）要换成英文。'
  },
  {
    name: 'cannot find symbol',
    keys: ['cannot find symbol'],
    human: '找不到符号：你用了一个“没声明过”的变量/方法/类，或者名字拼错了。',
    fix: '检查拼写是否和声明完全一致（Java 区分大小写！），以及变量是否在“作用域”内。'
  },
  {
    name: 'incompatible types',
    keys: ['incompatible types', 'cannot be converted'],
    human: '类型不匹配：把一种类型的值赋给了另一种不兼容的类型。比如把 String 直接赋给 int。',
    fix: '确认赋值两边类型一致；需要时用转换（如 Integer.parseInt）。'
  },
  {
    name: 'possible lossy conversion',
    keys: ['lossy conversion'],
    human: '可能丢失精度的转换：比如把 double 直接赋给 int（小数部分会丢）。',
    fix: '显式转换：(int) myDouble，或重新设计用 double 接收。'
  },
  {
    name: 'method does not override',
    keys: ['does not override'],
    human: '方法没有真正重写父类/接口的方法：通常是方法名或参数写错，导致 @Override 对不上。',
    fix: '核对方法签名（名字、参数类型）是否与父类/接口完全一致。'
  },
  {
    name: 'variable might not have been initialized',
    keys: ['might not have been initialized'],
    human: '变量可能没初始化：局部变量在使用前必须赋值，否则编译器不敢用。',
    fix: '在使用前给变量一个初值。'
  },
  {
    name: 'unreachable statement',
    keys: ['unreachable statement'],
    human: '无法到达的语句：比如 return 后面的代码永远执行不到。',
    fix: '把永远执行不到的代码删掉或挪到 return 之前。'
  }
];


/* =========================================================
   自然语言代码生成器（Java 学习手册 · 核心工具）
   用户用大白话描述需求（语法乱也没事），引擎只抓“关键词 + 数字”，
   自动拼出能直接跑的 Java，并附大白话解释。
   params: { start, end, count, n, score, a, b, hasRange }
   ========================================================= */
const GENIUS = {
  examples: [
    "打印 1 到 100 里所有的偶数",
    "求 1 加到 100 的和",
    "打印九九乘法表",
    "算 5 的阶乘",
    "打印 100 以内的质数",
    "打印斐波那契前 10 个",
    "根据分数评级",
    "打印一个三角形星星",
    "打印 2000 到 2025 的闰年",
    "两个数的计算器"
  ],
  tasks: [
    {
      id: "even", label: "偶数打印", keys: ["偶数", "偶", "even"],
      desc: (p) => `打印 ${p.start} 到 ${p.end} 里所有的偶数`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int start = ${p.start}, end = ${p.end};
        System.out.println(start + " 到 " + end + " 里的偶数：");
        for (int i = start; i <= end; i++) {
            if (i % 2 == 0) {            // 能被 2 整除就是偶数
                System.out.println(i);
            }
        }
    }
}`,
      explain: (p) => `电脑从 ${p.start} 数到 ${p.end}，每遇到一个能被 2 整除的数（偶数）就打印出来。if (i % 2 == 0) 就是在判断“是不是偶数”。`
    },
    {
      id: "odd", label: "奇数打印", keys: ["奇数", "奇", "odd"],
      desc: (p) => `打印 ${p.start} 到 ${p.end} 里所有的奇数`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int start = ${p.start}, end = ${p.end};
        System.out.println(start + " 到 " + end + " 里的奇数：");
        for (int i = start; i <= end; i++) {
            if (i % 2 != 0) {            // 除以 2 有余数就是奇数
                System.out.println(i);
            }
        }
    }
}`,
      explain: (p) => `和偶数相反，if (i % 2 != 0) 表示“不能被 2 整除”，那就是奇数。`
    },
    {
      id: "sum", label: "累加求和", keys: ["求和", "和", "累加", "总和", "相加", "sum"],
      desc: (p) => `求 ${p.start} 加到 ${p.end} 的和`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int start = ${p.start}, end = ${p.end};
        int sum = 0;
        for (int i = start; i <= end; i++) {
            sum = sum + i;          // 把每个数累加到 sum
        }
        System.out.println(start + " 加到 " + end + " 的和 = " + sum);
    }
}`,
      explain: (p) => `用一个变量 sum 当“累加器”，循环里不断把数字加进去，最后打印总数。`
    },
    {
      id: "table", label: "乘法表", keys: ["乘法表", "九九", "乘法", "table", "口诀"],
      desc: (p) => `打印 ${p.n} x ${p.n} 乘法表`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int n = ${p.n};
        for (int i = 1; i <= n; i++) {        // 第 i 行
            for (int j = 1; j <= i; j++) {    // 第 j 列
                System.out.print(j + "x" + i + "=" + (i * j) + "  ");
            }
            System.out.println();             // 换行
        }
    }
}`,
      explain: (p) => `两层循环：外层控制行，内层控制每行打印几项，j x i 就是乘法口诀。`
    },
    {
      id: "factorial", label: "阶乘", keys: ["阶乘", "factorial", "阶层"],
      desc: (p) => `算 ${p.n} 的阶乘`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int n = ${p.n};
        int result = 1;
        for (int i = 1; i <= n; i++) {
            result = result * i;     // 不断乘起来：1×2×3×...×n
        }
        System.out.println(n + "! = " + result);
    }
}`,
      explain: (p) => `阶乘就是 1×2×…×n，用一个循环把数字依次乘进 result 里。`
    },
    {
      id: "prime", label: "质数/素数", keys: ["质数", "素数", "素", "prime"],
      desc: (p) => `打印 ${p.start} 到 ${p.end} 里的质数`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int start = ${p.start}, end = ${p.end};
        System.out.println(start + " 到 " + end + " 里的质数：");
        for (int i = start; i <= end; i++) {
            boolean isPrime = true;
            for (int j = 2; j * j <= i; j++) {
                if (i % j == 0) { isPrime = false; break; }
            }
            if (i > 1 && isPrime) System.out.println(i);
        }
    }
}`,
      explain: (p) => `质数 = 只能被 1 和自身整除的数。对每个数，试着用 2 到 √i 去整除，除得尽就不是质数。`
    },
    {
      id: "fib", label: "斐波那契", keys: ["斐波", "fib", "兔子"],
      desc: (p) => `打印斐波那契前 ${p.n} 个`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int n = ${p.n};
        int a = 0, b = 1;
        System.out.println("斐波那契前 " + n + " 个：");
        System.out.println(a);
        if (n > 1) System.out.println(b);
        for (int i = 2; i < n; i++) {
            int c = a + b;     // 每一项 = 前两项之和
            System.out.println(c);
            a = b; b = c;
        }
    }
}`,
      explain: (p) => `斐波那契数列从 0、1 开始，后面每一项都等于前两项相加。`
    },
    {
      id: "grade", label: "成绩评级", keys: ["成绩", "分数", "评级", "及格", "grade"],
      desc: (p) => `根据分数 ${p.score} 评级`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int score = ${p.score};
        System.out.println("你的分数是 " + score);
        if (score >= 90) {
            System.out.println("优秀");
        } else if (score >= 75) {
            System.out.println("良好");
        } else if (score >= 60) {
            System.out.println("及格");
        } else {
            System.out.println("不及格，加油！");
        }
    }
}`,
      explain: (p) => `用 if / else if 一层层判断分数落在哪个区间，输出对应等级。`
    },
    {
      id: "greeting", label: "问候", keys: ["问候", "你好", "名字", "打招呼", "hello", "问好"],
      desc: () => `打印一句问候语`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        String name = "小明";                 // 先写死一个名字
        System.out.println("你好，" + name + "！欢迎开挂学 Java");

        // 想让电脑问你名字再问候？在本地这样写：
        // Scanner sc = new Scanner(System.in);
        // System.out.print("你叫什么？");
        // name = sc.next();
        // System.out.println("你好，" + name + "！");
    }
}`,
      explain: () => `把名字存进变量 name，再把它拼进打印语句里。注释里还写了怎么改成“让用户输入名字”。`
    },
    {
      id: "pattern", label: "图形/星星", keys: ["三角形", "金字塔", "星星", "菱形", "图案", "图形", "心形"],
      desc: (p) => `打印一个 ${p.n} 行的三角形`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int rows = ${p.n};
        for (int i = 1; i <= rows; i++) {
            for (int s = 0; s < rows - i; s++) System.out.print(" "); // 左边空格
            for (int s = 0; s < 2 * i - 1; s++) System.out.print("*"); // 星星
            System.out.println();
        }
    }
}`,
      explain: (p) => `用两层循环：外层管行数，内层先打空格再打星星，每行星星比上一行多两个，就构成三角形。`
    },
    {
      id: "leap", label: "闰年", keys: ["闰年", "闰"],
      desc: (p) => `打印 ${p.start} 到 ${p.end} 的闰年`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int start = ${p.start}, end = ${p.end};
        System.out.println(start + " 到 " + end + " 的闰年：");
        for (int y = start; y <= end; y++) {
            // 能被4整除且不能被100整除，或能被400整除
            if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0) {
                System.out.println(y);
            }
        }
    }
}`,
      explain: (p) => `闰年的规则：能被 4 整除但不能被 100 整除，或者能被 400 整除。`
    },
    {
      id: "maxmin", label: "最大/最小", keys: ["最大", "最小", "max", "min"],
      desc: (p) => `比较 ${p.a} 和 ${p.b} 的大小`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int a = ${p.a}, b = ${p.b};
        int max = (a > b) ? a : b;     // 三目运算符：谁大取谁
        int min = (a < b) ? a : b;
        System.out.println("最大=" + max);
        System.out.println("最小=" + min);
    }
}`,
      explain: (p) => `用“三目运算符” (条件 ? 值1 : 值2) 一行就能选出大/小的那个。`
    },
    {
      id: "calculator", label: "计算器", keys: ["计算器", "计算", "加减乘除", "calc"],
      input: true,
      desc: (p) => `计算 ${p.a} 和 ${p.b} 的加减乘除`,
      build: (p) => `public class Main {
    public static void main(String[] args) {
        int a = ${p.a}, b = ${p.b};   // 例子：a=${p.a}, b=${p.b}
        System.out.println("和=" + (a + b));
        System.out.println("差=" + (a - b));
        System.out.println("积=" + (a * b));
        System.out.println("商=" + (a / b));

        // 想让用户输入？在本地用 Scanner：
        // Scanner sc = new Scanner(System.in);
        // a = sc.nextInt(); b = sc.nextInt();
    }
}`,
      explain: (p) => `把两个数字做四则运算并打印。注释里写了怎么改成“让用户输入”。`
    },
    {
      id: "guess", label: "猜数字", keys: ["猜数", "猜数字", "猜"],
      input: true,
      desc: () => `来一局猜数字小游戏`,
      build: (p) => `import java.util.Random;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int target = new Random().nextInt(100) + 1;   // 电脑随机想一个 1~100 的数
        Scanner sc = new Scanner(System.in);
        System.out.println("猜一个 1 到 100 的数：");
        while (true) {
            int guess = sc.nextInt();
            if (guess > target) System.out.println("大了");
            else if (guess < target) System.out.println("小了");
            else { System.out.println("猜对了！"); break; }
        }
        sc.close();
    }
}`,
      explain: () => `电脑想一个数，你一直猜，它提示“大了/小了”，猜中才结束。需要键盘输入。`
    },
    {
      id: "arraydemo", label: "数组/列表", keys: ["数组", "列表", "集合", "存数", "array", "list"],
      desc: () => `演示数组（列表）的遍历与求和`,
      build: (p) => `import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> list = new ArrayList<>();
        list.add(3); list.add(7); list.add(2); list.add(9); list.add(1);
        int sum = 0;
        for (int x : list) {            // 挨个拿出来
            System.out.println(x);
            sum += x;
        }
        System.out.println("总和=" + sum);
    }
}`,
      explain: () => `用 ArrayList 装几个数，再用“增强 for”挨个打印并累加。`
    },
    {
      id: "classdemo", label: "类与对象", keys: ["类", "对象", "学生", "猫", "狗", "人", "封装", "class"],
      desc: () => `用“类与对象”写一个小例子`,
      build: (p) => `class Student {
    private String name;
    private int score;
    Student(String n, int s) { name = n; score = s; }   // 构造方法
    void show() { System.out.println(name + " 考了 " + score + " 分"); }
}

public class Main {
    public static void main(String[] args) {
        Student st = new Student("小明", 95);  // 造一个学生对象
        st.show();
    }
}`,
      explain: () => `把“学生”抽象成一个类，里面有名字和分数，再用 new 造出一个具体学生并打印。`
    },
    {
      id: "filedemo", label: "文件读写", keys: ["文件", "读写", "保存", "file"],
      desc: () => `写一句话到文件再读出来`,
      build: (p) => `import java.nio.file.*;

public class Main {
    public static void main(String[] args) throws Exception {
        Files.writeString(Path.of("note.txt"), "开始学习 Java。");
        String content = Files.readString(Path.of("note.txt"));
        System.out.println("文件内容：" + content);
    }
}`,
      explain: () => `一行写出、一行读入。在网页运行器里文件存在“虚拟磁盘”，刷新可能清空，仅用于体验。`
    },
    {
      id: "print", label: "打印/输出", keys: ["打印", "输出", "显示", "print", "你好世界"],
      desc: (p) => p.hasRange ? `打印 ${p.start} 到 ${p.end} 的所有数字` : `打印问候并打招呼`,
      build: (p) => p.hasRange
        ? `public class Main {
    public static void main(String[] args) {
        int start = ${p.start}, end = ${p.end};
        for (int i = start; i <= end; i++) {
            System.out.println(i);
        }
    }
}`
        : `public class Main {
    public static void main(String[] args) {
        System.out.println("你好，世界！欢迎学习 Java。");
        for (int i = 1; i <= ${p.count}; i++) {
            System.out.println("第 " + i + " 次打招呼");
        }
    }
}`,
      explain: (p) => p.hasRange
        ? `用一个 for 循环把 ${p.start} 到 ${p.end} 的数字挨个打印出来。`
        : `先打印一句问候，再用循环重复打招呼几次。`
    }
  ]
};

// 数据模块由扩展模块显式导入，避免依赖全局变量。
export { STAGES, CODE_LIB, CHEAT, GLOSSARY, VERSIONS, ERRORS, GENIUS };
