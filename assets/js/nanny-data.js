import { CODE_LIB, CHEAT, GLOSSARY, VERSIONS, ERRORS, GENIUS } from "./data.js";

/* =========================================================
   学习手册 · 数据扩充
   代码库 / 速查表 / 术语 / 版本(Java27主流) / 报错 / 自然语言生成
   ========================================================= */
export function addReferenceData() {
  "use strict";

  /* ---------- 代码库扩充：拼句子模板库 + IDEA/Java27 ---------- */
  CODE_LIB.unshift({
    cat: '拼句子模板库（照抄改数字）', icon: 'template',
    items: [
      { name: '紧凑版Hello（IDEA用）', desc: '3行，JDK27', code: `void main() {\n    IO.println("你好，世界！");\n}` },
      { name: '传统版Hello（网站用）', desc: '5行，处处能跑', code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("你好，世界！");\n    }\n}` },
      { name: '打印变量（拼句子）', desc: '文字+变量', code: `void main() {\n    String name = "小明";\n    int age = 18;\n    IO.println(name + "今年" + age + "岁");\n}` },
      { name: 'if判断模板', desc: '及格/不及格', code: `void main() {\n    int score = 75;\n    if (score >= 60) IO.println("及格");\n    else IO.println("不及格");\n}` },
      { name: 'for循环模板', desc: '重复N次', code: `void main() {\n    int n = 5;\n    for (int i = 1; i <= n; i++) {\n        IO.println("第" + i + "次");\n    }\n}` },
      { name: 'while循环模板', desc: '条件真就继续', code: `void main() {\n    int count = 0;\n    while (count < 3) {\n        IO.println(count);\n        count++;\n    }\n}` },
      { name: '数组模板', desc: '建数组+遍历+求和', code: `void main() {\n    int[] a = {3, 7, 2, 9, 1};\n    int sum = 0;\n    for (int n : a) sum += n;\n    IO.println("总和=" + sum);\n}` },
      { name: 'ArrayList模板', desc: '增删查', code: `import java.util.ArrayList;\n\npublic class Main {\n    public static void main(String[] args) {\n        ArrayList<String> list = new ArrayList<>();\n        list.add("苹果");\n        list.add("香蕉");\n        System.out.println(list);\n    }\n}` },
      { name: 'HashMap模板', desc: '字典', code: `import java.util.HashMap;\n\npublic class Main {\n    public static void main(String[] args) {\n        HashMap<String, Integer> m = new HashMap<>();\n        m.put("小明", 90);\n        System.out.println(m.get("小明"));\n    }\n}` },
      { name: '方法模板', desc: '带返回值', code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println(add(3, 5));\n    }\n    static int add(int a, int b) { return a + b; }\n}` },
      { name: '类模板', desc: '学生类', code: `class Student {\n    String name;\n    int score;\n    void show() { System.out.println(name + " " + score); }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Student s = new Student();\n        s.name = "小明";\n        s.score = 95;\n        s.show();\n    }\n}` },
      { name: 'Scanner模板（IDEA用）', desc: '读键盘', code: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        System.out.print("名字？");\n        String name = sc.next();\n        System.out.println("你好，" + name);\n        sc.close();\n    }\n}` },
      { name: 'try-catch模板', desc: '防崩', code: `public class Main {\n    public static void main(String[] args) {\n        try {\n            int x = 10 / 0;\n        } catch (Exception e) {\n            System.out.println("出错了：" + e.getMessage());\n        }\n    }\n}` },
      { name: '文件读写模板', desc: '存取文件', code: `import java.nio.file.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Files.writeString(Path.of("note.txt"), "你好");\n        System.out.println(Files.readString(Path.of("note.txt")));\n    }\n}` },
      { name: '日期模板', desc: '今天/年龄', code: `import java.time.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(LocalDate.now());\n    }\n}` },
      { name: 'record模板', desc: '数据类一行', code: `record Point(int x, int y) {}\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new Point(3, 4));\n    }\n}` },
      { name: 'switch表达式模板', desc: '新写法', code: `void main() {\n    int day = 2;\n    String s = switch (day) {\n        case 1 -> "周一";\n        case 2 -> "周二";\n        default -> "其它";\n    };\n    IO.println(s);\n}` },
      { name: 'Stream模板', desc: '统计偶数', code: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> nums = List.of(1,2,3,4,5,6);\n        System.out.println(nums.stream().filter(n -> n % 2 == 0).count());\n    }\n}` },
      { name: '虚拟线程模板', desc: 'Java21+并发', code: `public class Main {\n    public static void main(String[] args) throws Exception {\n        try (var ex = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {\n            for (int i = 0; i < 3; i++) {\n                int id = i;\n                ex.submit(() -> { System.out.println("任务" + id); return null; });\n            }\n        }\n    }\n}` },
      { name: '冒泡排序模板', desc: '数组排序', code: `void main() {\n    int[] a = {5, 2, 9, 1, 7};\n    for (int i = 0; i < a.length - 1; i++) {\n        for (int j = 0; j < a.length - 1 - i; j++) {\n            if (a[j] > a[j+1]) { int t = a[j]; a[j] = a[j+1]; a[j+1] = t; }\n        }\n    }\n    for (int n : a) IO.println(n);\n}` }
    ]
  });

  /* ---------- 速查表扩充 ---------- */
  CHEAT.push(
    { group: 'Java句子拼装公式（背这个）', icon: 'doc', rows: [
      ['System.out.println("____");', '打印一句话（传统版）'],
      ['IO.println("____");', '打印一句话（紧凑版，JDK27）'],
      ['类型 名字 = 值;', '建盒子：int age = 18;'],
      ['名字 = 新值;', '改盒子：age = 19;'],
      ['if (条件) { 语句; }', '如果…就…'],
      ['for (int i=1; i<=N; i++) { }', '重复N次'],
      ['while (条件) { }', '条件真就继续'],
      ['方法名(参数);', '调用方法'],
      ['类名 名字 = new 类名();', '造对象'],
      ['return 值;', '交回结果'],
      ['; 句号 / { } 盒子 / ( ) 参数', '三大符号']
    ]},
    { group: 'IDEA 2026.3.1快捷键工具', icon: 'bolt', rows: [
      ['psvm + Tab', 'main方法整段'],
      ['sout + Tab', '打印一行'],
      ['soutv + Tab', '打印变量值'],
      ['fori + Tab', 'for循环'],
      ['iter + Tab', '增强for遍历'],
      ['Ctrl+Space', '补全：弹出提示选一个'],
      ['Alt+Enter', '一键修复红线'],
      ['Shift+F10', '运行'],
      ['Shift+F9', '调试'],
      ['Ctrl+Alt+L', '格式化排版'],
      ['Ctrl+D', '复制一行'],
      ['Ctrl+/', '注释一行'],
      ['Ctrl+Alt+Shift+S', '项目结构（设JDK27）'],
      ['Alt+1', 'Project文件窗'],
      ['F8 / F9（调试时）', '单步 / 继续']
    ]},
    { group: 'Java 27主流写法', icon: 'sparkles', rows: [
      ['void main() { IO.println("hi"); }', '紧凑版Hello（3行）'],
      ['var x = 18;', '让电脑猜类型'],
      ['String s = """...""";', '文本块多行'],
      ['record P(int x,int y){}', '数据类一行'],
      ['switch(x){ case 1 -> ... }', 'switch表达式'],
      ['o instanceof String s', '模式匹配自动转'],
      ['Executors.newVirtualThreadPerTaskExecutor()', '虚拟线程'],
      ['list.stream().filter().map()', 'Stream流水线'],
      ['JDK 27 / 语言级别27', '项目设置（不带Preview）']
    ]},
    { group: '英文单词速记（看不懂就查）', icon: 'book', rows: [
      ['public / private', '公开 / 私有'],
      ['static / final', '静态 / 常量'],
      ['class / interface', '类 / 接口'],
      ['new / return', '造 / 交回'],
      ['if / else / switch', '如果 / 否则 / 多选一'],
      ['for / while / break / continue', '循环 / 刹车 / 跳过'],
      ['try / catch / finally / throws', '试 / 抓 / 最后 / 声明'],
      ['import / package', '导入 / 包（文件夹）'],
      ['get / set / add / remove', '读 / 写 / 加 / 删'],
      ['true / false / null', '真 / 假 / 空']
    ]}
  );

  /* ---------- 术语扩充 ---------- */
  GLOSSARY.push(
    { zh: 'JDK', en: 'JDK', c: 'Java工具箱：编译+运行，初学者装JDK 27。' },
    { zh: 'JRE', en: 'JRE', c: '只运行Java，不开发。' },
    { zh: 'IDE', en: 'IDE', c: '集成开发环境，如IntelliJ IDEA。' },
    { zh: '项目', en: 'Project', c: '代码大本营文件夹，含src。' },
    { zh: '模块', en: 'Module', c: '项目里的子单元，IDEA里设JDK。' },
    { zh: '源文件', en: 'Source File', c: '你写的.java文件。' },
    { zh: '紧凑源文件', en: 'Compact Source File', c: 'Java 25+不用class的.java，void main()三行跑。' },
    { zh: '实例main', en: 'Instance Main', c: '不用public/static的main，Java 25+。' },
    { zh: 'IO类', en: 'IO', c: 'Java 25+新手打印工具：IO.println。' },
    { zh: 'Live Template', en: 'Live Template', c: 'IDEA工具：psvm+Tab出main。' },
    { zh: '断点', en: 'Breakpoint', c: '跑到这行暂停，调试用。' },
    { zh: '调试', en: 'Debug', c: '单步查bug，Shift+F9。' },
    { zh: '运行配置', en: 'Run Configuration', c: '怎么跑程序的设置。' },
    { zh: '语言级别', en: 'Language Level', c: '用哪个版本的Java语法，选27。' },
    { zh: '预览功能', en: 'Preview Feature', c: '试验中，要加开关，初学者别开。' },
    { zh: '虚拟线程', en: 'Virtual Thread', c: '轻量线程，海量并发，Java 21+。' },
    { zh: '结构化并发', en: 'Structured Concurrency', c: '多任务一起管，Java 27预览版。' },
    { zh: 'Lambda', en: 'Lambda', c: '小函数：n -> n*2。' },
    { zh: 'Stream', en: 'Stream', c: '流水线处理集合。' },
    { zh: '泛型', en: 'Generics', c: 'ArrayList<String>的<String>。' },
    { zh: '重载', en: 'Overload', c: '同名不同参。' },
    { zh: '重写', en: 'Override', c: '子类改父类方法。' },
    { zh: '抽象类', en: 'Abstract Class', c: '半成品类，不能直接new。' },
    { zh: '枚举', en: 'Enum', c: '固定选项，如星期。' },
    { zh: '常量', en: 'Constant', c: 'final，改不了。' },
    { zh: '作用域', en: 'Scope', c: '变量能用的范围。' },
    { zh: '栈溢出', en: 'Stack Overflow', c: '递归没停，爆了。' },
    { zh: '空指针', en: 'Null Pointer', c: '对着空气调用方法。' },
    { zh: '垃圾回收', en: 'Garbage Collection', c: '自动管内存，Java 27默认G1。' },
    { zh: '紧凑对象头', en: 'Compact Object Headers', c: 'Java 27正式：对象占内存更少。' }
  );

  /* ---------- 版本：Java 27 主流 ---------- */
  VERSIONS.cols = ['特性', 'Java 21 (LTS)', 'Java 25 (LTS)', 'Java 27（主流，2026-09-15）'];
  VERSIONS.rows = [
    ['发布定位', 'LTS长期支持', 'LTS长期支持', '最新主流（本网站主线）'],
    ['虚拟线程', '正式版', '正式版', '正式版'],
    ['record / 文本块 / var', '正式', '正式', '正式'],
    ['switch表达式 / 模式匹配', '正式/基础', '正式/增强', '正式/增强'],
    ['紧凑源文件 + 实例main + IO', '无', '正式（JEP 512）', '正式（继续用）'],
    ['G1默认垃圾回收 (523)', '无', '无', '正式版'],
    ['抗量子TLS (527)', '无', '无', '正式版'],
    ['紧凑对象头默认 (534)', '无', '需开关', '正式版（默认开）'],
    ['JFR脱敏 (536)', '无', '无', '正式版'],
    ['懒常量 (531)', '无', '预览', '预览（第3次）'],
    ['原始类型模式 (532)', '无', '预览', '预览（第5次）'],
    ['结构化并发 (533)', '预览', '预览', '预览（第7次）'],
    ['PEM编码 (538)', '无', '预览', '预览（第3次）'],
    ['Vector API (537)', '孵化', '孵化', '孵化（第12次）'],
    ['初学者项目JDK', '可用', '可用', '最推荐：JDK 27，语言级别27']
  ];

  /* ---------- 报错扩充 ---------- */
  ERRORS.push(
    { name: 'class X is public, should be declared in a file named X.java', keys: ['is public, should be declared in a file named'], human: 'public类名和文件名不一致。比如你写了 public class Main，文件却叫 Hello.java。', fix: '把文件名改成和public类名一样（Main.java），或把类名改成和文件名一样。大小写也要一致。' },
    { name: 'main method not found', keys: ['main method not found', 'could not find or load main class'], human: '找不到main入口。电脑不知道从哪开始跑。', fix: '确认有 public static void main(String[] args)（或紧凑版 void main()），且类名对。IDEA里点绿色三角选Run。' },
    { name: 'Preview features are not enabled', keys: ['preview features are not enabled', 'enable-preview'], human: '你用了预览功能，但没开开关。', fix: '初学者别用预览功能，把代码改成正式写法；或把语言级别改成27 (Preview)并加--enable-preview（不推荐）。' },
    { name: 'class file has wrong version / Unsupported major.minor version', keys: ['wrong version', 'unsupported major.minor', 'class file version'], human: 'JDK版本对不上：代码是用高版本编译的，运行却用低版本JDK（或反过来）。', fix: '统一JDK：Project Structure里SDK和语言级别都设成27，Terminal里java -version确认是27。' },
    { name: 'unreported exception', keys: ['unreported exception', 'must be caught or declared'], human: '有个可能出错的操作没处理。常见于文件读写。', fix: 'main后面加 throws Exception，或用try-catch包住。' },
    { name: 'illegal start of expression', keys: ['illegal start of expression'], human: '代码写错位置了：比如大括号没配对，或语句写在了方法外面。', fix: '检查大括号{}是否成对，语句是否在main方法里面。' },
    { name: "';' expected", keys: ["';' expected", 'expected ;'], human: '少了分号（句号）。', fix: '在报错行末尾加分号 ;。' },
    { name: 'reached end of file while parsing', keys: ['reached end of file while parsing'], human: '大括号没关完，文件没写完。', fix: '数一数{和}是否成对，补上缺的}。' },
    { name: 'package does not exist', keys: ['package does not exist'], human: '导入的包不存在，import写错了。', fix: '检查import拼写，如 import java.util.Scanner; 别少字母。' },
    { name: 'method cannot be applied / reference is ambiguous', keys: ['cannot be applied', 'reference to', 'is ambiguous'], human: '方法参数对不上，或有多个同名方法分不清。', fix: '检查参数类型和个数，Ctrl+P看方法要什么参数。' }
  );

  /* ---------- 自然语言生成扩充 ---------- */
  GENIUS.tasks.push(
    {
      id: "sort", label: "排序", keys: ["排序", "从小到大", "从大到小", "sort", "冒泡"],
      desc: (p) => `把数组从小到大排序`,
      build: (p) => `public class Main {\n    public static void main(String[] args) {\n        int[] a = {5, 2, 9, 1, 7};\n        for (int i = 0; i < a.length - 1; i++) {\n            for (int j = 0; j < a.length - 1 - i; j++) {\n                if (a[j] > a[j+1]) { int t = a[j]; a[j] = a[j+1]; a[j+1] = t; }\n            }\n        }\n        for (int n : a) System.out.println(n);\n    }\n}`,
      explain: () => `冒泡排序：两两比大小，大的往后冒。排完从小到大。`
    },
    {
      id: "reverse", label: "反转字符串", keys: ["反转", "倒着", "reverse", "倒序"],
      desc: () => `把字符串倒着打印`,
      build: (p) => `public class Main {\n    public static void main(String[] args) {\n        String s = "Hello Java";\n        StringBuilder sb = new StringBuilder();\n        for (int i = s.length() - 1; i >= 0; i--) sb.append(s.charAt(i));\n        System.out.println(sb.toString());\n    }\n}`,
      explain: () => `从最后一个字符往前拼，就倒过来了。`
    },
    {
      id: "palindrome", label: "回文判断", keys: ["回文", "palindrome", "对称"],
      desc: () => `判断是不是回文`,
      build: (p) => `public class Main {\n    public static void main(String[] args) {\n        String s = "level";\n        boolean ok = true;\n        for (int i = 0; i < s.length() / 2; i++) {\n            if (s.charAt(i) != s.charAt(s.length() - 1 - i)) { ok = false; break; }\n        }\n        System.out.println(s + " 是回文吗？" + ok);\n    }\n}`,
      explain: () => `两头往中间比，头尾都一样就是回文。`
    },
    {
      id: "average", label: "平均分", keys: ["平均", "average", "平均分"],
      desc: () => `算平均分`,
      build: (p) => `public class Main {\n    public static void main(String[] args) {\n        int[] scores = {90, 85, 78, 92, 88};\n        int sum = 0;\n        for (int s : scores) sum += s;\n        double avg = (double) sum / scores.length;\n        System.out.println("平均分=" + avg);\n    }\n}`,
      explain: () => `先求和再除以个数。记得转double才有小数。`
    },
    {
      id: "countdown", label: "倒计时", keys: ["倒计时", "倒数", "countdown"],
      desc: (p) => `从 ${p.n} 倒数到 1`,
      build: (p) => `public class Main {\n    public static void main(String[] args) {\n        int n = ${p.n};\n        for (int i = n; i >= 1; i--) System.out.println(i);\n    }\n}`,
      explain: (p) => `从${p.n}开始每次减1，数到1停。`
    },
    {
      id: "random", label: "随机数", keys: ["随机", "random", "抽奖"],
      desc: () => `生成随机数`,
      build: (p) => `import java.util.Random;\n\npublic class Main {\n    public static void main(String[] args) {\n        Random r = new Random();\n        for (int i = 0; i < 5; i++) System.out.println(r.nextInt(100) + 1);\n    }\n}`,
      explain: () => `Random.nextInt(100)+1 生成1到100随机数，抽5个。`
    },
    {
      id: "charcount", label: "字符统计", keys: ["统计", "个数", "count", "出现"],
      desc: () => `统计字符出现次数`,
      build: (p) => `public class Main {\n    public static void main(String[] args) {\n        String s = "Hello Java";\n        char target = 'a';\n        int count = 0;\n        for (int i = 0; i < s.length(); i++) if (s.charAt(i) == target) count++;\n        System.out.println(target + "出现" + count + "次");\n    }\n}`,
      explain: () => `挨个比对，等于目标字符就计数加1。`
    },
    {
      id: "maxarray", label: "数组最大值", keys: ["最大值", "最大数", "找最大"],
      desc: () => `找数组里的最大值`,
      build: (p) => `public class Main {\n    public static void main(String[] args) {\n        int[] a = {3, 7, 2, 9, 1};\n        int max = a[0];\n        for (int n : a) if (n > max) max = n;\n        System.out.println("最大值=" + max);\n    }\n}`,
      explain: () => `先假设第一个最大，挨个比，谁大谁当最大。`
    }
  );
  GENIUS.examples.push(
    "把数组从小到大排序",
    "把 Hello Java 倒着打印",
    "判断 level 是不是回文",
    "算 90 85 78 92 88 的平均分",
    "从 10 倒数到 1",
    "生成 5 个 1 到 100 的随机数",
    "统计 Hello Java 里 a 出现几次",
    "找 3 7 2 9 1 里的最大值"
  );
}
