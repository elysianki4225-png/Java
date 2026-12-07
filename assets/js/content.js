import { STAGES } from './content/lessons.js';

// 课程、速查和代码库共享同一份经校对的资料，避免示例漂移。
function referenceFor(STAGES) {
const CHEAT = STAGES.map(stage => ({
  group: stage.title, icon: stage.icon,
  rows: stage.lessons.map(lesson => [lesson.title, lesson.summary])
}));
const CHEAT_DETAIL = Object.fromEntries(STAGES.flatMap(stage => stage.lessons.map(({ title, reference: r }) => [title, {
  what: r.intro, how: r.summary, parts: r.terms, example: r.code, lang: r.lang,
  idea: r.practice, result: r.result, pitfalls: [r.pitfalls]
}])));
const CODE_LIB = STAGES.map(stage => ({
  cat: stage.title, icon: stage.icon,
  items: stage.lessons.map(({ title, summary, reference }) => ({ name: title, desc: summary, code: reference.code, lang: reference.lang }))
}));
const GLOSSARY = STAGES.flatMap(stage => stage.lessons.flatMap(({ reference }) =>
  reference.terms.map(([term, definition]) => ({ zh: term, en: term, c: definition }))));
return { CHEAT, CHEAT_DETAIL, CODE_LIB, GLOSSARY };
}
const { CHEAT, CHEAT_DETAIL, CODE_LIB, GLOSSARY } = referenceFor(STAGES);
const ERRORS = [
  { name: 'ReferenceError', keys: ['referenceerror', 'is not defined'], human: '代码使用了找不到的名字，可能没有声明，或拼写、作用范围不对。', fix: '对照声明处检查大小写和拼写，确认变量在使用前声明且处于可访问的作用域。' },
  { name: 'TypeError', keys: ['typeerror', 'cannot read properties'], human: '当前值不支持这个操作；常见情况是对 null 或 undefined 读取属性。', fix: '检查出错行的值，确认元素是否找到、数据是否已经到达，再进行操作。' },
  { name: 'SyntaxError', keys: ['syntaxerror', 'unexpected token'], human: '代码不符合语法规则，浏览器无法解析。', fix: '查看提示的行号及其前后，检查括号、引号、逗号和中文标点。' },
  { name: 'Failed to fetch', keys: ['failed to fetch', 'networkerror'], human: '网络请求没有成功完成，原因可能是网络、地址或浏览器安全限制。', fix: '打开 Network 面板检查请求地址、网络和服务器；再检查跨域配置。' },
  { name: 'CORS', keys: ['cors', 'cross-origin'], human: '浏览器阻止了不符合跨域规则的请求。', fix: '检查服务端的跨域响应头和请求来源；不要靠关闭浏览器安全功能解决。' },
  { name: '404 Not Found', keys: ['404', 'not found'], human: '请求的资源没有在该地址找到。', fix: '核对路径、文件名大小写和部署子路径，并确认服务器确实提供该资源。' }
];
export { STAGES, CHEAT, CHEAT_DETAIL, CODE_LIB, GLOSSARY, ERRORS, referenceFor };
