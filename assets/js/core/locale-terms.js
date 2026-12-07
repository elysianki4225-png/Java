// 在 OpenCC 的臺灣詞彙轉換之上補充站內常見的用語；避免替換單字或具歧義的詞。
// 原文仍以簡體保存，切回時不做反向猜測；只在搜尋輸入時使用反向對照。
const pairs = [
  ['智聯招聘', '智聯招聘'], // 名稱不是普通的「招聘」一詞，保留來源名稱。
  ['報錯翻譯器', '錯誤訊息翻譯器'], ['報錯翻譯', '錯誤訊息翻譯'],
  ['執行報錯', '執行時出現錯誤'], ['報錯了', '出現錯誤'], ['常見報錯', '常見錯誤訊息'], ['報錯提示', '錯誤提示'], ['報錯資訊', '錯誤資訊'], ['報錯', '錯誤訊息'],
  ['瀏覽器標籤頁', '瀏覽器分頁'], ['標籤頁', '分頁'], ['拖拽', '拖曳'],
  ['賬號', '帳號'],
  ['陣列下標', '陣列索引'],
  ['本地儲存', '本機儲存'], ['本地時間', '本機時間'], ['本地專案', '本機專案'],
  ['簡歷', '履歷'], ['招聘會', '徵才活動'],
  ['招聘平台', '求職平台'], ['招聘網站', '求職網站'], ['招聘', '徵才'], ['崗位', '職位'],
  ['移動端', '行動裝置'], ['啟動頁', '起始頁']
].sort((a, b) => b[0].length - a[0].length);
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const forwardPattern = new RegExp(pairs.map(([source]) => escape(source)).join('|'), 'g');
const backward = [...pairs].sort((a, b) => b[1].length - a[1].length);
const backwardPattern = new RegExp(backward.map(([, target]) => escape(target)).join('|'), 'g');
const toTaiwan = new Map(pairs);
const fromTaiwan = new Map(backward.map(([source, target]) => [target, source]));
export const taiwanTerms = text => text.replace(forwardPattern, match => toTaiwan.get(match));
export const mainlandSearchTerms = text => text.replace(backwardPattern, match => fromTaiwan.get(match));
