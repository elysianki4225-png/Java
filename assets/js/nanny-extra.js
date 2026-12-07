import { STAGES } from "./data.js";

/* =========================================================
   学习手册 · 42课逐课逐步拆解
   每课追加：逐词翻译表 + 逐行拆解 + IDEA怎么做 + 照抄模板 + 运行结果 + 避坑清单
   在 data.js 之后加载，直接往每课 sections 末尾追加。
   ========================================================= */
export function addLessonDetails() {
  "use strict";

  function secs(e) {
    const out = [];
    out.push({ t: 'text', c: '<strong>逐步拆解 · 每个词什么意思（看不懂英文就看这张表）</strong>' });
    out.push({ t: 'table', head: ['词 / 符号', '英文原意', '人话'], rows: e.w });
    out.push({ t: 'text', c: '<strong>逐步拆解 · 逐行读（电脑就是这么一行一行读的）</strong>' });
    out.push({ t: 'steps', items: e.l });
    out.push({ t: 'text', c: '<strong>在你的 IntelliJ IDEA 2026.3.1 里怎么做（照着点）</strong>' });
    out.push({ t: 'steps', items: e.i });
    out.push({ t: 'code', lang: 'java', code: e.c, cap: '照抄模板（复制到IDEA里，改改数字就能用）' });
    out.push({ t: 'code', lang: 'bash', code: e.r, cap: '运行结果长什么样（底部Run窗）' });
    out.push({ t: 'list', items: e.p.map(x => '<strong>避坑：</strong>' + x) });
    return out;
  }

  const EXTRA = {
    l1: {
      w: [['编程 Program', 'program', '给电脑的步骤清单'], ['Java', '—', '一门编程语言，写一次处处能跑'], ['跨平台', 'cross-platform', 'Windows/苹果/手机都能跑'], ['关键字', 'keyword', 'Java预留的单词，不能当名字']],
      l: ['编程 = 告诉电脑一步步做什么，像给机器人写菜谱', 'Java = 一种语言，电脑看得懂', '跨平台 = 同一份代码，换电脑也能跑'],
      i: ['打开本网站「学习」，从阶段零开始看', '每课先看“每个词什么意思”，再看代码', '看完一课立刻去IDEA把模板抄一遍跑一遍', '卡住了去「报错翻译」或「自然语言生成」'],
      c: `// 传统版（网站运行器用这个）\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("我是Java程序！");\n    }\n}`,
      r: `# 底部Run窗会出现：\n我是Java程序！\nProcess finished with exit code 0`,
      p: ['别背单词，查表就行', '别跳课，顺序看', '每课必须在IDEA里跑一遍']
    },
    l2: {
      w: [['JDK', 'Java Development Kit', 'Java工具箱：编译+运行'], ['JRE', 'Java Runtime Environment', '只运行，不开发'], ['SDK', 'Software Development Kit', 'IDEA里叫SDK，就是JDK'], ['环境变量', 'environment variable', '告诉电脑工具在哪']],
      l: ['JDK里有javac（翻译官）和java（运行器）', '没装JDK，电脑看不懂.java文件', '装完用 java -version 验证'],
      i: ['IDEA里 New Project → Java → JDK下拉 → Download JDK', 'Version填27，Vendor选Oracle OpenJDK或Temurin', 'Ctrl+Alt+Shift+S → Project → SDK选27，语言级别选27', '底部Terminal输入 java -version 验证'],
      c: `// 不用写代码，先验证JDK\n// 在IDEA底部Terminal输入：\n// java -version\n// javac -version\n// 两行都显示27就对了`,
      r: `# Terminal里显示：\nopenjdk version "27" 2026-09-15\njavac 27`,
      p: ['别去官网乱下，IDEA里下载最省事', '语言级别选27（不带Preview）', '下载失败先用网站运行器学']
    },
    l3: {
      w: [['IDEA', 'IntelliJ IDEA', '写Java的专业工具'], ['编辑器', 'editor', '写代码的地方'], ['Project', 'project', '项目：代码大本营'], ['src', 'source', '放代码的文件夹']],
      l: ['IDEA会提示、标红、一键运行', '记事本也能写，但没提示没标红', '初学者用IDEA 2026.3.1就行'],
      i: ['打开IDEA → New Project → Java', 'Name填HelloWorld，JDK选27', 'Create后看左边src文件夹', '右键src → New → Java Class建文件'],
      c: `// IDEA里新建Java Class后自动生成：\npublic class Main {\n}\n// 把main方法粘进去就能跑（见下一课）`,
      r: `# 建好项目后左边Project窗：\nHelloWorld/\n└─ src/  ← 代码住这`,
      p: ['项目名用英文，别用中文', 'Build system保持默认', '别动out和.idea文件夹']
    },
    l4: {
      w: [['public', 'public', '公开的，谁都能用'], ['class', 'class', '类：代码大盒子'], ['static', 'static', '静态：不用new'], ['void', 'void', '空：不返回东西'], ['main', 'main', '主方法：入口']],
      l: ['第1行：定义Main盒子，打开', '第2行：盒子里有个main大门，打开', '第3行：打印一句话', '第4-5行：关门、关盒子'],
      i: ['右键src → New → Java Class → 填Main', '粘贴模板（传统版）或用紧凑版3行', '点绿色三角运行', '看底部Run窗出结果'],
      c: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("你好，世界！");\n    }\n}`,
      r: `你好，世界！\nProcess finished with exit code 0`,
      p: ['类名Main和文件名Main.java必须一致', '少分号会报错', '中文标点要换英文']
    },
    l5: {
      w: [['编译', 'compile', '翻译：.java→.class'], ['javac', 'java compiler', '翻译官命令'], ['字节码', 'bytecode', '.class文件'], ['JVM', 'Java Virtual Machine', '跑字节码的虚拟电脑']],
      l: ['你写.java（人话）', 'javac翻译成.class（机器话）', 'java命令跑.class'],
      i: ['IDEA里点绿色三角 = 自动编译+运行', '底部Terminal可手动：javac Main.java 再 java Main', '初学者只用绿色三角就行', '网站运行器点“运行”也是一步到位'],
      c: `// IDEA里不用手打命令，点绿色三角就行\n// 传统版模板：\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("编译+运行一步到位！");\n    }\n}`,
      r: `# IDEA自动完成：编译→运行\n编译+运行一步到位！`,
      p: ['别手动javac/java，IDEA代劳', '网站运行器也自动编译', '跨平台靠.class']
    },
    l6: {
      w: [['注释', 'comment', '写给人看的便签'], ['//', 'single line', '单行注释'], ['/* */', 'multi line', '多行注释'], ['/** */', 'doc comment', '文档注释']],
      l: ['//后面电脑不管', '/* */中间电脑不管', '注释不影响运行'],
      i: ['写代码时每段加一行//说明', '选中代码按Ctrl+/快速注释', '再按一次取消注释', '注释写清楚是好习惯'],
      c: `// 这是注释，电脑跳过\nvoid main() {\n    // 下面是打印\n    IO.println("带注释的代码"); // 行尾注释\n}`,
      r: `带注释的代码`,
      p: ['注释再多不影响运行', '别把代码写进注释里忘掉', '重要逻辑一定要写注释']
    },
    l7: {
      w: [['变量', 'variable', '带名字的盒子'], ['int', 'integer', '整数'], ['String', 'string', '文字'], ['double', 'double', '小数'], ['=', '=', '放进盒子']],
      l: ['int age = 18; 建盒子放18', 'age = 19; 改盒子里的值', 'println(age) 拿出来看'],
      i: ['在main里粘贴模板', '改数字再跑，看输出变没变', '打soutv看变量值', '用Ctrl+Space看类型提示'],
      c: `void main() {\n    int age = 18;\n    String name = "小明";\n    double height = 1.75;\n    age = 19;\n    IO.println(name + "今年" + age + "岁，身高" + height);\n}`,
      r: `小明今年19岁，身高1.75`,
      p: ['变量名别用中文', '别用class等关键字当名字', '先声明再用']
    },
    l8: {
      w: [['int', 'int', '整数：42'], ['double', 'double', '小数：3.14'], ['boolean', 'boolean', '真假：true/false'], ['String', 'String', '文字："你好"'], ['char', 'char', '单字：\'A\'']],
      l: ['每种数据装不同盒子', '文字双引号，单字单引号', '真假只有true/false'],
      i: ['粘贴模板改值跑一遍', '故意写错类型看红线（如int装文字）', '按Alt+Enter看IDEA修复建议', '查「速查表」类型表'],
      c: `void main() {\n    int score = 100;\n    double pi = 3.14;\n    boolean isPass = true;\n    String msg = "及格啦";\n    char grade = 'A';\n    IO.println(score + " " + pi + " " + isPass + " " + msg + " " + grade);\n}`,
      r: `100 3.14 true 及格啦 A`,
      p: ['String双引号，char单引号别混', 'boolean小写true/false', '类型写错IDEA会红线']
    },
    l9: {
      w: [['+', '+', '加'], ['-', '-', '减'], ['*', '*', '乘'], ['/', '/', '除'], ['%', '%', '取余数']],
      l: ['10+3=13', '10/3=3（整数除法丢小数）', '10%3=1（余数）', '10.0/3=3.33（带小数）'],
      i: ['粘贴模板改a、b跑一遍', '试10/3和10.0/3的区别', '用soutv看结果', '查「速查表」运算表'],
      c: `void main() {\n    int a = 10, b = 3;\n    IO.println(a + b);\n    IO.println(a / b);\n    IO.println(a % b);\n    IO.println((double) a / b);\n}`,
      r: `13\n3\n1\n3.3333333333333335`,
      p: ['整数除法丢小数', '除以0会报错', '想小数至少一边带小数点']
    },
    l10: {
      w: [['String', 'String', '文字'], ['length()', 'length', '长度'], ['equals()', 'equals', '比内容'], ['==', '==', '比是不是同一个'], ['substring', 'substring', '截取']],
      l: ['s.length() 数长度', 's + "!" 拼文字', 'a.equals(b) 比内容', 'a==b 比盒子'],
      i: ['粘贴模板改文字跑一遍', '试equals和==的区别', '打s.按Ctrl+Space看方法列表', '查「速查表」String方法'],
      c: `void main() {\n    String s = "Hello Java";\n    IO.println(s.length());\n    IO.println(s.toUpperCase());\n    IO.println(s + "!");\n    IO.println(s.contains("Java"));\n    IO.println(s.substring(0, 5));\n}`,
      r: `10\nHELLO JAVA\nHello Java!\ntrue\nHello`,
      p: ['比内容用equals不用==', '下标从0开始', 'substring结束不含']
    },
    l11: {
      w: [['>', '>', '大于'], ['<', '<', '小于'], ['>=', '>=', '大于等于'], ['==', '==', '等于'], ['!=', '!=', '不等于'], ['&&', '&&', '并且'], ['||', '||', '或者'], ['!', '!', '取反']],
      l: ['age>=18 判断成年', '&&两个都要真', '||一个真就行', '!取反'],
      i: ['粘贴模板改age跑一遍', '试&&和||的区别', '故意写=看红线（赋值vs判断）', '查「速查表」运算符表'],
      c: `void main() {\n    int age = 20;\n    boolean isAdult = age >= 18;\n    boolean canVote = age >= 18 && age < 120;\n    IO.println("成年了吗？" + isAdult);\n    IO.println("能投票吗？" + canVote);\n}`,
      r: `成年了吗？true\n能投票吗？true`,
      p: ['判断相等用==不用=', '&&是并且，||是或者', '条件写在括号里']
    },
    l12: {
      w: [['Scanner', 'Scanner', '读键盘的耳朵'], ['import', 'import', '导入：拿工具'], ['next()', 'next', '读一个词'], ['nextInt()', 'nextInt', '读整数'], ['nextLine()', 'nextLine', '读一整行']],
      l: ['import拿来Scanner', 'new Scanner准备耳朵', 'nextInt读整数', 'close关掉'],
      i: ['IDEA里粘贴传统版模板', '点绿色三角，在底部Run窗输入名字回车', '再输入年龄回车', '看输出（网站运行器不能输键盘）'],
      c: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        System.out.print("你叫什么名字？");\n        String name = sc.next();\n        System.out.print("你几岁？");\n        int age = sc.nextInt();\n        System.out.println("你好 " + name + "，你" + age + "岁啦！");\n        sc.close();\n    }\n}`,
      r: `# 在IDEA Run窗输入：小明 回车 18 回车\n你好 小明，你18岁啦！`,
      p: ['网站运行器不能输键盘，去IDEA跑', '读整数用nextInt，读词用next', '用完close']
    },
    l13: {
      w: [['if', 'if', '如果'], ['条件', 'condition', '括号里的判断'], ['true', 'true', '真'], ['false', 'false', '假'], ['{ }', '{ }', '包住要做的事']],
      l: ['if(条件) 条件真才执行', '条件假跳过', '大括号包住执行块'],
      i: ['粘贴模板改score跑一遍', '改成59看输出变没变', '打ifn+Tab看模板', '查「速查表」流程控制'],
      c: `void main() {\n    int score = 85;\n    if (score >= 60) {\n        IO.println("及格啦！");\n    }\n}`,
      r: `及格啦！`,
      p: ['条件写在括号里', '一行也建议写大括号', '>=别写成=>']
    },
    l14: {
      w: [['else', 'else', '否则'], ['else if', 'else if', '否则如果'], ['分支', 'branch', '一条路']],
      l: ['从上往下判', '满足一个就停', '都不满足走else'],
      i: ['粘贴模板改score跑一遍', '分别试95、75、50', '看输出对应哪个分支', '查「速查表」'],
      c: `void main() {\n    int score = 75;\n    if (score >= 90) {\n        IO.println("优秀");\n    } else if (score >= 60) {\n        IO.println("及格");\n    } else {\n        IO.println("不及格");\n    }\n}`,
      r: `及格`,
      p: ['范围从大到小判', '满足一个就停', 'else放最后']
    },
    l15: {
      w: [['switch', 'switch', '多选一开关'], ['case', 'case', '情况'], ['break', 'break', '跳出'], ['default', 'default', '其它情况'], ['->', '->', '新版箭头']],
      l: ['看day等于几', '等于1走case1', 'break跳出', '新版用->不用break'],
      i: ['粘贴新版模板改day跑一遍', '试1、2、9', '老写法记得break', '查「速查表」'],
      c: `void main() {\n    int day = 2;\n    String name = switch (day) {\n        case 1 -> "周一";\n        case 2 -> "周二";\n        case 3 -> "周三";\n        default -> "其它";\n    };\n    IO.println(name);\n}`,
      r: `周二`,
      p: ['老写法别忘break', '新版用->', 'default放最后']
    },
    l16: {
      w: [['for', 'for', '重复N次'], ['i++', 'i++', 'i加1'], ['循环变量', 'loop variable', '计数器i'], ['<=', '<=', '小于等于']],
      l: ['i=0开始', 'i<5继续', '每次i++', '打印0到4共5次'],
      i: ['粘贴模板改N跑一遍', '打fori+Tab看模板', '改i<5为i<=5看区别', '查「速查表」'],
      c: `void main() {\n    for (int i = 1; i <= 5; i++) {\n        IO.println("第" + i + "次");\n    }\n    int sum = 0;\n    for (int i = 1; i <= 100; i++) sum += i;\n    IO.println("1到100和=" + sum);\n}`,
      r: `第1次\n第2次\n第3次\n第4次\n第5次\n1到100和=5050`,
      p: ['i<5不含5，i<=5含5', '别忘i++', '循环外变量要先建']
    },
    l17: {
      w: [['while', 'while', '条件真就继续'], ['死循环', 'infinite loop', '永远停不下'], ['count++', 'count++', '计数加1']],
      l: ['count<3继续', '里面count++', 'count到3停'],
      i: ['粘贴模板跑一遍', '故意删掉count++看卡死（点红色方块停）', '打while模板', '查「速查表」'],
      c: `void main() {\n    int count = 0;\n    while (count < 3) {\n        IO.println("数到" + count);\n        count++;\n    }\n}`,
      r: `数到0\n数到1\n数到2`,
      p: ['循环里一定要改条件', 'while(true)是死循环', '卡死点红色方块停']
    },
    l18: {
      w: [['break', 'break', '刹车：停整个循环'], ['continue', 'continue', '跳过这次'], ['循环', 'loop', '重复']],
      l: ['i==3跳过不打印', 'i==5停整个循环', '打印1 2 4'],
      i: ['粘贴模板跑一遍', '改3和5看输出', '想想break和continue区别', '查「速查表」'],
      c: `void main() {\n    for (int i = 1; i <= 5; i++) {\n        if (i == 3) continue;\n        if (i == 5) break;\n        IO.println(i);\n    }\n}`,
      r: `1\n2\n4`,
      p: ['break停全部，continue跳过这次', '别混了', '口诀：下车 vs 这站不下']
    },
    l19: {
      w: [['数组', 'array', '一排盒子'], ['下标', 'index', '编号从0'], ['length', 'length', '长度'], ['[]', '[]', '数组符号']],
      l: ['nums[0]第1个', 'length是3', '循环挨个拿'],
      i: ['粘贴模板改数字跑一遍', '试nums[3]看越界报错', '打iter+Tab遍历', '查「速查表」'],
      c: `void main() {\n    int[] nums = {10, 20, 30};\n    IO.println(nums[0]);\n    IO.println(nums.length);\n    for (int n : nums) IO.println(n);\n}`,
      r: `10\n3\n10\n20\n30`,
      p: ['下标从0，最大长度-1', '长度固定不能加', '越界会报错']
    },
    l20: {
      w: [['二维数组', '2D array', '表格'], ['行', 'row', '横'], ['列', 'column', '竖'], ['[行][列]', '[row][col]', '定位']],
      l: ['grid[0][1]第1行第2列', 'grid[1][2]第2行第3列'],
      i: ['粘贴模板改数字跑一遍', '双层for打印表格', '查「速查表」'],
      c: `void main() {\n    int[][] grid = {{1,2,3},{4,5,6}};\n    IO.println(grid[0][1]);\n    IO.println(grid[1][2]);\n}`,
      r: `2\n6`,
      p: ['两个下标都从0', '行在前列在后', '适合棋盘表格']
    },
    l21: {
      w: [['ArrayList', 'ArrayList', '会长大的数组'], ['add', 'add', '加'], ['get', 'get', '取'], ['remove', 'remove', '删'], ['size', 'size', '个数'], ['<>', '<>', '泛型：装什么']],
      l: ['new建列表', 'add加元素', 'get取', 'remove删', 'size数个数'],
      i: ['粘贴传统版模板（要import）', '改水果跑一遍', '打list.看方法列表', '查「速查表」'],
      c: `import java.util.ArrayList;\n\npublic class Main {\n    public static void main(String[] args) {\n        ArrayList<String> list = new ArrayList<>();\n        list.add("苹果");\n        list.add("香蕉");\n        list.add(0, "橙子");\n        System.out.println(list.get(1));\n        System.out.println(list.size());\n        list.remove("苹果");\n        System.out.println(list);\n    }\n}`,
      r: `香蕉\n3\n[橙子, 香蕉]`,
      p: ['要import', '下标从0', 'add/get/remove别混']
    },
    l22: {
      w: [['HashMap', 'HashMap', '字典'], ['key', 'key', '钥匙'], ['value', 'value', '值'], ['put', 'put', '存'], ['get', 'get', '取']],
      l: ['put存名字→分数', 'get用名字取分数', '键重复覆盖'],
      i: ['粘贴传统版模板', '改名字分数跑一遍', '打map.看方法', '查「速查表」'],
      c: `import java.util.HashMap;\n\npublic class Main {\n    public static void main(String[] args) {\n        HashMap<String, Integer> scores = new HashMap<>();\n        scores.put("小明", 90);\n        scores.put("小红", 85);\n        System.out.println(scores.get("小明"));\n        System.out.println(scores.containsKey("小刚"));\n    }\n}`,
      r: `90\nfalse`,
      p: ['键不能重复', 'get不存在返回null', '要import']
    },
    l23: {
      w: [['方法', 'method', '打包的代码'], ['调用', 'call', '叫名字用'], ['static', 'static', '静态'], ['void', 'void', '不返回']],
      l: ['定义sayHi', 'main里叫sayHi', '传名字进去'],
      i: ['粘贴模板改名字跑一遍', '打psvm看main模板', '自己加一个方法', '查「速查表」'],
      c: `public class Main {\n    public static void main(String[] args) {\n        sayHi("小明");\n        sayHi("小红");\n    }\n    static void sayHi(String who) {\n        System.out.println("你好，" + who + "！");\n    }\n}`,
      r: `你好，小明！\n你好，小红！`,
      p: ['方法名小写驼峰', 'main外写方法加static', '先定义后调用或都行']
    },
    l24: {
      w: [['参数', 'parameter', '传进去的原料'], ['返回值', 'return value', '交回来的结果'], ['return', 'return', '交回去'], ['int', 'int', '返回整数']],
      l: ['add(3,5)传3和5', 'return 3+5=8', '拿回8'],
      i: ['粘贴模板改数字跑一遍', '自己加一个乘法方法', '打方法名看参数提示Ctrl+P', '查「速查表」'],
      c: `public class Main {\n    public static void main(String[] args) {\n        int r = add(3, 5);\n        System.out.println(r);\n    }\n    static int add(int a, int b) {\n        return a + b;\n    }\n}`,
      r: `8`,
      p: ['void不返回，int要return', '参数类型要写', 'return后代码跑不到']
    },
    l25: {
      w: [['重载', 'overload', '同名不同参'], ['参数列表', 'parameter list', '类型和个数']],
      l: ['add(1,2)用int版', 'add(1.0,2.0)用double版', '电脑自动选'],
      i: ['粘贴模板跑一遍', '加一个三参版', '看电脑选哪个', '查「速查表」'],
      c: `public class Main {\n    public static void main(String[] args) {\n        System.out.println(add(1, 2));\n        System.out.println(add(1.0, 2.0));\n        System.out.println(add(1, 2, 3));\n    }\n    static int add(int a, int b) { return a + b; }\n    static double add(double a, double b) { return a + b; }\n    static int add(int a, int b, int c) { return a + b + c; }\n}`,
      r: `3\n3.0\n6`,
      p: ['重载看参数不看返回值', '同名不同参', '别写两个一模一样']
    },
    l26: {
      w: [['递归', 'recursion', '自己叫自己'], ['阶乘', 'factorial', 'n!连乘'], ['结束条件', 'base case', '停下来的条件']],
      l: ['factorial(3)=3*2*1', 'n<=1停', '自己叫自己'],
      i: ['粘贴模板改n跑一遍', '试factorial(5)', '删掉结束条件看栈溢出（点红方块停）', '初学者先知道就行'],
      c: `public class Main {\n    public static void main(String[] args) {\n        System.out.println(factorial(5));\n    }\n    static int factorial(int n) {\n        if (n <= 1) return 1;\n        return n * factorial(n - 1);\n    }\n}`,
      r: `120`,
      p: ['必须有结束条件', '新手用循环更稳', '无限递归会爆栈']
    },
    l27: {
      w: [['类', 'class', '图纸'], ['对象', 'object', '实物'], ['new', 'new', '造'], ['属性', 'field', '有什么'], ['方法', 'method', '能做什么']],
      l: ['class Cat图纸', 'new Cat造真猫', 'c.name赋值', 'c.meow()叫'],
      i: ['粘贴模板改名字年龄跑一遍', '再new一只猫', '打c.看属性方法', '查「速查表」'],
      c: `class Cat {\n    String name;\n    int age;\n    void meow() { System.out.println(name + "：喵~"); }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Cat c = new Cat();\n        c.name = "咪咪";\n        c.age = 2;\n        c.meow();\n    }\n}`,
      r: `咪咪：喵~`,
      p: ['class是模具，new是制造', '一个类造多个对象', '点号.访问']
    },
    l28: {
      w: [['构造方法', 'constructor', '造时设值'], ['名字', 'name', '和类名一样']],
      l: ['Cat(n,a)构造', 'new Cat("花花",3)传值', 'meow打印'],
      i: ['粘贴模板改名字跑一遍', '再造一只', '打new Cat看参数提示', '查「速查表」'],
      c: `class Cat {\n    String name;\n    int age;\n    Cat(String n, int a) { name = n; age = a; }\n    void meow() { System.out.println(name + "：喵~，我" + age + "岁"); }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Cat c = new Cat("花花", 3);\n        c.meow();\n    }\n}`,
      r: `花花：喵~，我3岁`,
      p: ['构造名=类名，无返回值', '写了带参构造就得用它new', 'this指自己']
    },
    l29: {
      w: [['封装', 'encapsulation', '藏细节'], ['private', 'private', '私有'], ['public', 'public', '公开'], ['get', 'get', '读'], ['set', 'set', '写']],
      l: ['private age藏起来', 'getAge读', 'setAge写带检查'],
      i: ['粘贴模板试setAge(-5)', '看检查拦住没', '打对象.看能用啥', '查「速查表」'],
      c: `class Cat {\n    private int age;\n    public int getAge() { return age; }\n    public void setAge(int a) {\n        if (a >= 0 && a <= 30) age = a;\n        else System.out.println("年龄不合法！");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Cat c = new Cat();\n        c.setAge(3);\n        System.out.println(c.getAge());\n        c.setAge(-5);\n    }\n}`,
      r: `3\n年龄不合法！`,
      p: ['private外不能直接改', 'get读set写', '检查放set里']
    },
    l30: {
      w: [['继承', 'inheritance', '儿子像爸爸'], ['extends', 'extends', '继承'], ['父类', 'superclass', '爸爸'], ['子类', 'subclass', '儿子']],
      l: ['Dog extends Animal', 'd.eat()父类的', 'd.bark()自己的'],
      i: ['粘贴模板跑一遍', '加一只猫子类', '打d.看继承来的方法', '查「速查表」'],
      c: `class Animal { void eat() { System.out.println("吃东西"); } }\nclass Dog extends Animal { void bark() { System.out.println("汪汪"); } }\n\npublic class Main {\n    public static void main(String[] args) {\n        Dog d = new Dog();\n        d.eat();\n        d.bark();\n    }\n}`,
      r: `吃东西\n汪汪`,
      p: ['extends继承', '只能一个父类', 'is-a关系']
    },
    l31: {
      w: [['多态', 'polymorphism', '同调用不同表现'], ['重写', 'override', '子类改父类方法']],
      l: ['Animal a=new Cat()', 'a.sound()喵', 'a=new Dog()', 'a.sound()汪'],
      i: ['粘贴模板跑一遍', '加一只鸭子', '看同调用不同结果', '查「速查表」'],
      c: `class Animal { void sound() { System.out.println("..."); } }\nclass Cat extends Animal { void sound() { System.out.println("喵~"); } }\nclass Dog extends Animal { void sound() { System.out.println("汪!"); } }\n\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Cat();\n        a.sound();\n        a = new Dog();\n        a.sound();\n    }\n}`,
      r: `喵~\n汪!`,
      p: ['父类引用指子类对象', '重写签名要一致', '同调用不同表现']
    },
    l32: {
      w: [['接口', 'interface', '合同'], ['implements', 'implements', '签合同'], ['抽象类', 'abstract class', '半成品']],
      l: ['Flyable合同fly()', 'Bird签合同', 'Plane签合同'],
      i: ['粘贴模板跑一遍', '加一个蝙蝠实现', '打类名看要实现啥', '查「速查表」'],
      c: `interface Flyable { void fly(); }\nclass Bird implements Flyable { public void fly() { System.out.println("拍翅膀飞"); } }\nclass Plane implements Flyable { public void fly() { System.out.println("发动机推进"); } }\n\npublic class Main {\n    public static void main(String[] args) {\n        Flyable f = new Bird();\n        f.fly();\n        f = new Plane();\n        f.fly();\n    }\n}`,
      r: `拍翅膀飞\n发动机推进`,
      p: ['接口方法要public', '一个类多接口', '抽象类是是什么，接口是能干什么']
    },
    l33: {
      w: [['异常', 'exception', '运行时错误'], ['try', 'try', '试'], ['catch', 'catch', '抓'], ['finally', 'finally', '最后'], ['throws', 'throws', '声明可能错']],
      l: ['try里除以0', 'catch抓Arithmetic', 'finally总执行'],
      i: ['粘贴模板跑一遍', '改除数看报错', '打tryc+Tab模板', '查「速查表」'],
      c: `public class Main {\n    public static void main(String[] args) {\n        try {\n            int x = 10 / 0;\n        } catch (ArithmeticException e) {\n            System.out.println("数学错误：" + e.getMessage());\n        } finally {\n            System.out.println("不管怎样都执行");\n        }\n    }\n}`,
      r: `数学错误：/ by zero\n不管怎样都执行`,
      p: ['可能错的代码放try', 'catch写明错的种类', 'finally放清理']
    },
    l34: {
      w: [['trim', 'trim', '去空格'], ['replace', 'replace', '替换'], ['split', 'split', '拆'], ['isEmpty', 'isEmpty', '是否空'], ['contains', 'contains', '包含']],
      l: ['trim去首尾空格', 'split按逗号拆', 'langs[0]取第一个'],
      i: ['粘贴模板改文字跑一遍', '试split拆分', '打s.看方法列表', '查「速查表」'],
      c: `public class Main {\n    public static void main(String[] args) {\n        String s = "  Java,Python,C++  ";\n        System.out.println(s.trim());\n        String[] langs = s.split(",");\n        System.out.println(langs[0].trim());\n        System.out.println("".isEmpty());\n    }\n}`,
      r: `Java,Python,C++\nJava\ntrue`,
      p: ['先trim再判断', 'split返回数组', '空字符串isEmpty']
    },
    l35: {
      w: [['文件', 'file', '存东西'], ['Path', 'Path', '路径'], ['Files', 'Files', '文件工具'], ['writeString', 'writeString', '写'], ['readString', 'readString', '读']],
      l: ['writeString写文件', 'readString读出来', '打印'],
      i: ['IDEA里粘贴模板跑一遍', '去项目文件夹找note.txt', '改文字再跑', '网站里文件是虚拟的'],
      c: `import java.nio.file.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Files.writeString(Path.of("note.txt"), "今天学会了文件读写！");\n        String content = Files.readString(Path.of("note.txt"));\n        System.out.println(content);\n    }\n}`,
      r: `今天学会了文件读写！`,
      p: ['main要throws Exception', '路径别写错', '网站文件刷新清空']
    },
    l36: {
      w: [['LocalDate', 'LocalDate', '年月日'], ['LocalTime', 'LocalTime', '时分秒'], ['LocalDateTime', 'LocalDateTime', '都含'], ['Period', 'Period', '间隔']],
      l: ['now()今天现在', 'of(2000,1,1)生日', 'Period算年龄'],
      i: ['粘贴模板跑一遍', '改生日看年龄', '打LocalDate.看方法', '查「速查表」'],
      c: `import java.time.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        LocalDate today = LocalDate.now();\n        System.out.println(today);\n        LocalDate birth = LocalDate.of(2000, 1, 1);\n        System.out.println("年龄：" + Period.between(birth, today).getYears());\n    }\n}`,
      r: `# 今天日期\n2026-12-07\n年龄：26`,
      p: ['别用老Date', '只日期用LocalDate', '算间隔用Period']
    },
    l37: {
      w: [['var', 'var', '让电脑猜类型'], ['推断', 'inference', '猜']],
      l: ['var name猜String', 'var age猜int', '必须立刻赋值'],
      i: ['粘贴模板跑一遍', '试var x;看报错（必须赋值）', '查「速查表」'],
      c: `void main() {\n    var name = "小明";\n    var age = 18;\n    IO.println(name + " " + age);\n}`,
      r: `小明 18`,
      p: ['var必须立刻赋值', '类型还在只是少打字', '别滥用可读性差']
    },
    l38: {
      w: [['文本块', 'text block', '多行文字'], ['"""', '"""', '三引号']],
      l: ['"""打开', '中间原样', '"""关'],
      i: ['粘贴模板跑一遍', '改JSON内容', '查「速查表」'],
      c: `void main() {\n    String json = \"\"\"\n        {\n          "name": "小明",\n          "age": 18\n        }\n        \"\"\";\n    IO.println(json.strip());\n}`,
      r: `{\n  "name": "小明",\n  "age": 18\n}`,
      p: ['三引号别少', '缩进自动去掉', '适合JSON/HTML/SQL']
    },
    l39: {
      w: [['record', 'record', '记录类'], ['x()', 'x()', '自动访问']],
      l: ['record一行', 'new Point(3,4)', 'p.x()取3'],
      i: ['粘贴模板跑一遍', '改坐标', '查「速查表」'],
      c: `record Point(int x, int y) {}\n\npublic class Main {\n    public static void main(String[] args) {\n        Point p = new Point(3, 4);\n        System.out.println(p.x() + "," + p.y());\n    }\n}`,
      r: `3,4`,
      p: ['适合只装数据', '要逻辑用class', '访问是x()不是x']
    },
    l40: {
      w: [['switch表达式', 'switch expression', '当表达式的switch'], ['->', '->', '箭头'], ['instanceof', 'instanceof', '判断类型'], ['模式匹配', 'pattern matching', '匹配自动转']],
      l: ['switch当值用', '->不用break', 'instanceof自动转'],
      i: ['粘贴模板跑一遍', '改day', '查「速查表」'],
      c: `void main() {\n    int day = 2;\n    String name = switch (day) {\n        case 1 -> "周一";\n        case 2 -> "周二";\n        default -> "其它";\n    };\n    IO.println(name);\n    Object o = "hello";\n    if (o instanceof String s) IO.println(s.length());\n}`,
      r: `周二\n5`,
      p: ['新版用->', 'instanceof自动转不用 cast', 'default别忘']
    },
    l41: {
      w: [['虚拟线程', 'virtual thread', '轻量线程'], ['Executor', 'Executor', '执行器'], ['submit', 'submit', '提交任务']],
      l: ['newVirtualThread建池', 'submit提交', 'try自动等完'],
      i: ['粘贴模板跑一遍', '改任务数', '查「速查表」'],
      c: `public class Main {\n    public static void main(String[] args) throws Exception {\n        try (var executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {\n            for (int i = 0; i < 5; i++) {\n                int id = i;\n                executor.submit(() -> { System.out.println("任务" + id); return null; });\n            }\n        }\n    }\n}`,
      r: `# 5个任务依次打印\n任务0\n任务1\n任务2\n任务3\n任务4`,
      p: ['要Java21+（27没问题）', '一个任务一线程', 'try自动等完']
    },
    l42: {
      w: [['Stream', 'Stream', '流水线'], ['filter', 'filter', '筛选'], ['map', 'map', '变换'], ['reduce', 'reduce', '收拢'], ['Lambda', 'Lambda', '小函数']],
      l: ['stream变流水线', 'filter只要偶数', 'map平方', 'reduce求和'],
      i: ['粘贴模板改数字跑一遍', '试只filter不map', '查「速查表」'],
      c: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> nums = List.of(1, 2, 3, 4, 5, 6);\n        int sum = nums.stream().filter(n -> n % 2 == 0).map(n -> n * n).reduce(0, Integer::sum);\n        System.out.println(sum);\n    }\n}`,
      r: `56`,
      p: ['不熟用for循环', 'filter筛选map变换', 'Stream用完就没了']
    }
  };

  STAGES.forEach(s => s.lessons.forEach(l => {
    if (EXTRA[l.id]) l.sections.push(...secs(EXTRA[l.id]));
  }));
}
