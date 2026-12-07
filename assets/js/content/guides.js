import { esc } from '../core/escape.js';
import { renderCareers } from './careers.js';

const guides = {
 frontend: { focus:'网页界面、交互、无障碍与性能；常见岗位也要求框架、接口协作和工程化。', project:'制作可访问的响应式待办网页，加入表单校验、测试和部署说明。', setup:'浏览器直接运行 HTML、CSS 和 JavaScript；在本站前端练习场新建 index.html，保存后打开预览。也可在本地用 VS Code 编辑 HTML，使用浏览器打开文件；按 F12 查看 Console 和 Network。Node.js 是本地 JavaScript 运行环境，不是浏览器本身。', fix:'页面空白时先检查文件名与路径，在 Console 看首条错误；Network 可检查资源是否加载。不要在控制台运行陌生代码。', links:[['B 站 · 极客侠：HTML、CSS、JavaScript 快速入门（约 3 小时）','https://www.bilibili.com/video/BV1BT4y1W7Aw/'],['中文网站 · MDN Web 入门','https://developer.mozilla.org/zh-CN/docs/Learn_web_development'],['英文视频 · JavaScript 初学者','https://www.youtube.com/watch?v=PkZNo7MFNFg'],['工具 · VS Code','https://code.visualstudio.com/']] },
 java: { focus:'企业后端、业务系统和 Android 等方向；岗位通常还看数据库、框架和团队协作。', project:'用 Java 写图书管理程序，加入数据库、接口、测试和运行说明。', setup:'从 JDK 官方发行版安装 JDK，在新终端输入 java -version 和 javac -version。将代码保存为 Main.java，运行 javac Main.java，再运行 java Main。IDEA 可新建项目、选择 JDK 并运行 main 方法；IDE 是编辑和调试工具，JDK 提供编译器和运行时。', fix:'找不到 javac 时检查安装和 PATH；类名与文件名需一致；从第一条编译错误开始定位行号。', links:[['中文视频 · Java 基础','https://www.bilibili.com/video/BV17F411T7Ao/'],['官方教程 · Java 入门','https://dev.java/learn/'],['英文视频 · Java 初学者','https://www.youtube.com/watch?v=grEKMHGYyns'],['工具 · JDK 下载','https://adoptium.net/'],['工具 · IntelliJ IDEA','https://www.jetbrains.com/idea/']] },
 c: { focus:'嵌入式、驱动和系统软件；岗位可能要求硬件、操作系统、调试和安全知识。', project:'写一个命令行通讯录，检查边界与内存，用编译器警告和测试验证。', setup:'安装 GCC、Clang 或 Windows 的 MSVC 编译工具。保存 main.c；在 GCC 终端执行 gcc -Wall -Wextra main.c -o hello，Windows 运行 .\\hello.exe，macOS/Linux 运行 ./hello。VS Code 是编辑器，还需要单独安装和配置编译器。', fix:'找不到 gcc 时检查工具链和 PATH；看第一条错误的文件及行号；警告也要逐条理解。Windows 的 MSVC 命令与 GCC 不同，请查官方说明。', links:[['中文视频 · C 语言入门','https://www.bilibili.com/video/BV1Zda1zWEcc/'],['英文网站 · C 参考','https://en.cppreference.com/w/c.html'],['英文视频 · C 初学者系列','https://www.youtube.com/playlist?list=PLS1QulWo1RIZlA5oGczk8kY7Eenytc33s'],['工具 · GCC 文档','https://gcc.gnu.org/onlinedocs/'],['工具 · Windows MSVC','https://learn.microsoft.com/cpp/build/vscpp-step-0-installation']] },
 python: { focus:'自动化、数据、后端和测试；单靠语法通常不足以胜任岗位，还要选业务方向。', project:'写数据清洗工具，处理缺失值，添加测试、示例数据和使用说明。', setup:'从官网安装 Python 3，在 Windows 终端输入 py --version，macOS/Linux 输入 python3 --version。保存 hello.py，分别运行 py hello.py 或 python3 hello.py。VS Code 或 PyCharm 需要选择刚安装的 Python 解释器。', fix:'找不到命令时检查安装及 PATH；缩进必须一致；模块找不到时检查当前解释器与虚拟环境。', links:[['中文视频 · Python 基础（约 7 小时）','https://www.bilibili.com/video/BV1V64y1h7mZ/'],['官方教程 · Python','https://docs.python.org/zh-cn/3/tutorial/'],['英文视频 · Python for Everybody','https://www.youtube.com/watch?v=8DvywoWv6fI'],['工具 · Python 下载','https://www.python.org/downloads/']] },
 rust: { focus:'系统软件、基础设施和安全敏感组件；公开来源不足以比较各地的 Rust 初级岗位数量，需核查当地招聘。', project:'用 Cargo 写命令行文件统计工具，处理错误，加入测试和使用说明。', setup:'通过 rustup 官方安装 Rust 工具链；新开终端运行 rustc --version 和 cargo --version。cargo new hello 创建项目，进入 hello 文件夹后运行 cargo run；cargo test 运行测试。VS Code 可安装 rust-analyzer 扩展。', fix:'Windows 安装过程可能要求 MSVC 生成工具；找不到命令时重新打开终端并检查 PATH。所有权错误应读编译器指出的移动与借用位置。', links:[['官方书 · The Rust Programming Language','https://doc.rust-lang.org/book/'],['英文视频 · Rust 简介','https://www.youtube.com/watch?v=BA13YJkpJSY'],['工具 · rustup','https://rustup.rs/']] },
 go: { focus:'后端服务、云基础设施和网络工具；岗位通常还要求数据库、网络和部署经验。', project:'做一个 HTTP 待办服务，加入输入校验、测试、日志与运行说明。', setup:'从 Go 官网安装工具链，在新终端运行 go version。保存 main.go 后用 go run main.go 执行；go build main.go 生成可执行文件。项目可用 go mod init 创建模块，并用 go test ./... 运行测试。VS Code 的 Go 扩展提供编辑支持。', fix:'找不到 go 时检查安装和 PATH；Go 不允许未使用的局部变量或导入；先看第一条错误。', links:[['中文视频 · Go 入门（翻译）','https://www.bilibili.com/video/BV1qw411b7BL/'],['官方互动教程 · A Tour of Go','https://go.dev/tour/welcome/1'],['英文视频 · Go 入门','https://www.youtube.com/watch?v=8uiZC0l4Ajw'],['工具 · Go 下载','https://go.dev/dl/']] },
 ai: { focus:'AI 应用开发、辅助编程与模型集成不是同一岗位；除工具使用外，需要编程、评估、隐私和领域知识。', project:'用虚构数据制作问答原型，记录失败案例、来源核对、成本与隐私设计。', setup:'本方向不提供在线模型或编译器。先练习提示词与验证；若学习模型 API，建议先安装 Python 3，并按服务商官方文档设置环境变量、费用上限与权限。不要把密钥放在网页代码中。需要了解机器学习时，再补数学、数据处理和模型评估。', fix:'检查工具的版本、服务状态和错误码；对输出做事实核查与测试。不要将真实密钥、隐私或未经授权的数据粘贴给服务。', links:[['中文视频 · AI 编程相关教程','https://www.bilibili.com/video/BV1qw4m1k7Lq/'],['英文视频课程 · Prompt Engineering for Developers（需 Python 基础）','https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/'],['官方文档 · Python 入门','https://docs.python.org/zh-cn/3/tutorial/']] }
};
// Chinese-language courses selected for their coverage of the active track.
// Links point to the publisher or original channel where identifiable.
const extraCourses = {
 frontend: [
  ['YouTube · 彭彭：JavaScript 网页前端入门（中文）','https://www.youtube.com/playlist?list=PL-g0fdC5RMbpqZ0bmvJTgVTS4tS3txRVp'],
  ['YouTube · 两小时 JavaScript 基础（中文）','https://www.youtube.com/watch?v=_dIUz-OnLYU'],
  ['B 站 · 尚硅谷：HTML + CSS 入门（2023）','https://www.bilibili.com/video/BV1p84y1P7Z5/']
 ],
 java: [
  ['YouTube · 彭彭：Java 入门系列（中文）','https://www.youtube.com/playlist?list=PL-g0fdC5RMbrKf_Co3mvz6YFbs9QOPvTf'],
  ['B 站 · 尚硅谷：Java 入门上部（2024）','https://www.bilibili.com/video/BV1YT4y1H7YM/']
 ],
 c: [
  ['YouTube · Feis Studio：C 语言入门系列（中文）','https://www.youtube.com/playlist?list=PLY_qIufNHc293YnIjVeEwNDuqGo8y2Emx'],
  ['YouTube · 中华行动数位：C 语言程序设计','https://www.youtube.com/watch?v=pEgAli-7WAU']
 ],
 python: [
  ['YouTube · 彭彭：Python 入门系列（中文）','https://www.youtube.com/playlist?list=PL-g0fdC5RMboYEyt6QS2iLb_1m7QcgfHk'],
  ['B 站 · 黑马程序员：Python 基础（2022）','https://www.bilibili.com/video/BV1qW4y1a7fU/']
 ],
 rust: [
  ['YouTube · Rust 编程语言入门系列（中文，2021 版）','https://www.youtube.com/playlist?list=PL3azK8C0kje1DUJbaOqce19j3R_-tIc4_'],
  ['B 站 · 软件工艺师：Rust 权威指南配套（2020 版）','https://www.bilibili.com/video/BV1hp4y1k7SV/']
 ],
 go: [
  ['YouTube · 彭彭：Golang 入门系列（中文）','https://www.youtube.com/playlist?list=PL-g0fdC5RMbo9bdRzbKaCWYC2mXg2eEZE'],
  ['B 站 · 尚硅谷：Go 入门与实战（2019，部分内容较旧）','https://www.bilibili.com/video/BV1ME411Y71o/']
 ],
 ai: [
  ['YouTube · 李宏毅：训练不了人工智慧？（中文演讲，2024）','https://www.youtube.com/watch?v=FetyDBqAZ24'],
  ['课程主页 · 李宏毅：生成式人工智能导论（2024，含视频与作业）','https://speech.ee.ntu.edu.tw/~hylee/genai/2024-spring.php']
 ]
};
function links(items) { return '<ul class="guide-links">' + items.map(([name,url]) => '<li><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(name) + ' ↗</a></li>').join('') + '</ul>'; }
export function renderGuides(id, label, region = 'all', regionChoice = region) {
 const g = guides[id];
 const options = [['auto','跟随界面语言'],['all','四地对照'],['mainland','中国大陆'],['taiwan','台湾'],['hongkong','香港'],['macau','澳门']].map(([key, name]) => `<option value="${key}"${key === regionChoice ? ' selected' : ''}>${esc(name)}</option>`).join('');
 return '<div class="section-title"><h2>' + esc(label) + ' · 资源与发展</h2></div><p class="muted">只显示当前方向的资料。先学基础，再动手验证；按需展开。</p>' +
 '<div class="guide-context"><label class="guide-region" for="guideRegion">就业资料地区 <select id="guideRegion">' + options + '</select></label><p class="guide-region__hint">默认按界面语言显示大陆或台湾资料，不代表你所在地；也可选择香港、澳门或四地对照。</p></div>' +
 '<details class="guide-panel" open><summary>01 · 精选课程与网站</summary><div><p class="guide-intro">按当前方向整理；先选一套入门课，边学边练，不必全部看完。较早课程请对照当前官方文档。</p><h3>中文视频精选</h3>' + links(extraCourses[id]) + '<h3>更多入门资料与工具</h3>' + links(g.links) + '<p>第三方资料可能过时、下架、收费、需登录或受地区网络限制；课程质量和商业推广由提供方负责。本站不控制第三方内容，不保证效果或就业，请自行核对版本、费用与隐私条款。</p></div></details>' +
 '<details class="guide-panel"><summary>02 · 编译器、解释器与编辑器</summary><div><h3>安装与运行</h3><p>' + esc(g.setup) + '</p><h3>遇到问题</h3><p>' + esc(g.fix) + '</p><p>只从官方网站下载，安装前确认系统和架构。版本、界面与安装步骤可能变化，以官方文档为准。本站前端练习场只运行网页代码，不运行其他语言。</p></div></details>' +
 renderCareers(id, region);
}
