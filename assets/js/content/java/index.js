// 恢复原 Java 课程；旧版浏览器运行器已经移除，不加载第三方脚本。
import { addNewStages } from './nanny-new.js';
import { addLessonDetails } from './nanny-extra.js';
import { addReferenceData } from './nanny-data.js';
import { STAGES, CODE_LIB, CHEAT, GLOSSARY, ERRORS } from './data.js';
import { CHEAT_DETAIL } from './cheat-detail.js';

addNewStages(); addLessonDetails(); addReferenceData();
const removedTool = /代码运行器|网站运行|网站里跑|浏览器.{0,8}运行|网页.{0,8}运行|本网站.{0,8}运行|CheerpJ|自然语言生成|代码生成工具|代码生成器/;
const guidance = '此示例请在本地安装 JDK 后用终端或 IntelliJ IDEA 运行；本站练习场只运行前端代码。';
function clean(value) {
  if (typeof value === 'string') return removedTool.test(value) ? guidance : value.replaceAll('Java 27 主流的第一大变化', 'Java 25 起正式提供的写法之一');
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, val]) => [key, (key === 'code' || key === 'example') && typeof val === 'string' ? val.replaceAll('网站运行器用这个', '本地 JDK 可运行') : clean(val)]));
  return value;
}
const stages = STAGES.map(stage => ({ ...stage, lessons: stage.lessons.map(lesson => {
  if (lesson.id === 'l3') return { ...lesson, summary: clean(lesson.summary), sections: clean(lesson.sections), quiz: [{ q: '编辑器的主要作用是什么？', opts: ['帮助编写和管理代码', '代替 JDK 编译所有 Java 程序'], ans: 0, ex: '编辑器帮助编写代码；编译和运行 Java 仍需要配置 JDK。' }] };
  if (lesson.id === 'n9') return { ...lesson, title: '认识 JDK 版本与新特性', summary: '了解正式功能和预览功能的区别，选择适合课程的 JDK。', sections: [
    { t: 'text', c: 'JDK 是开发和运行 Java 的工具包。不同版本的功能和支持周期可能不同；课程中标注了版本的示例，请使用对应版本或更高版本并检查官方文档。' },
    { t: 'text', c: '正式功能可按对应版本的规则使用；预览功能是试验性质，可能需要额外启用，也可能在后续版本变化。初学者可以先使用传统 main 方法、变量和循环练习。' },
    { t: 'code', lang: 'bash', code: 'java -version\njavac -version', cap: '检查运行环境和编译器版本' },
    { t: 'callout', k: 'tip', c: '分别在终端执行两条命令。java 显示运行环境版本，javac 显示编译器版本；它们应与项目配置一致。' }
  ], quiz: [{ q: '预览功能通常有什么特点？', opts: ['可能需要额外启用，且可能变化', '所有版本都默认支持'], ans: 0, ex: '预览功能用于试验，使用前要查对应版本的说明。' }] };
  return { ...lesson, summary: clean(lesson.summary), sections: clean(lesson.sections), quiz: clean((lesson.quiz || []).filter(q => !removedTool.test(JSON.stringify(q)))) };
}) }));
const lib = clean(CODE_LIB).map(group => ({ ...group, items: group.items.map(item => ({ ...item, lang: item.lang || 'java' })) }));
export const track = { STAGES: stages, CODE_LIB: lib, CHEAT: clean(CHEAT), CHEAT_DETAIL: clean(CHEAT_DETAIL), GLOSSARY: clean(GLOSSARY), ERRORS: clean(ERRORS) };
