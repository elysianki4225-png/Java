// 统一组装学习内容。扩充顺序很重要：先新增阶段，再补充逐课详解。
import { addNewStages } from "./nanny-new.js";
import { addLessonDetails } from "./nanny-extra.js";
import { addReferenceData } from "./nanny-data.js";

addNewStages();
addLessonDetails();
addReferenceData();

export { STAGES, CODE_LIB, CHEAT, GLOSSARY, VERSIONS, ERRORS, GENIUS } from "./data.js";
