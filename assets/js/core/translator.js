import { ERRORS } from "../content.js";
import { Icons } from "../icons.js";
import { $, $$, esc } from "./dom.js";

function renderTranslator() {
  const examples = ERRORS.slice(0, 6).map((e, i) =>
    '<button class="chip-button example-err" data-err="' + i + '"><span class="icon" data-icon="bug"></span>' + esc(e.name) + "</button>").join("");

  $("#view-translator").innerHTML =
    '<div class="section-title"><span class="icon" data-icon="translate"></span><h2>报错翻译器</h2></div>' +
    '<p class="muted">粘贴完整报错信息，查看常见原因与处理建议。</p>' +
    '<div class="translator-grid">' +
      '<div><div class="field"><label>把报错贴在这里（可整段粘贴）：</label>' +
        '<textarea id="errInput" placeholder="例如：Exception in thread main java.lang.NullPointerException: Cannot invoke ..."></textarea></div>' +
        '<button class="filled-button" id="errBtn"><span class="icon" data-icon="translate"></span>翻译这段报错</button>' +
        '<div style="margin-top:12px"><strong>常见报错，点一下自动填入：</strong><div class="filter-bar" style="margin-top:6px">' + examples + "</div></div>" +
      "</div>" +
      '<div class="translator-out" id="errOut"><h4><span class="icon" data-icon="bulb"></span>翻译结果</h4><p class="muted">翻译结果会显示在这里。先粘一段报错，或点左边的常见报错试试。</p></div>' +
    "</div>";
  Icons.paint($("#view-translator"));

  $("#errBtn").addEventListener("click", () => translateError($("#errInput").value));
  $$(".example-err").forEach((b) => b.addEventListener("click", () => {
    $("#errInput").value = "Exception in thread \"main\" " + ERRORS[+b.dataset.err].name + ": (示例报错文本，粘贴你自己的效果更好)";
    translateError($("#errInput").value);
  }));
}

function translateError(text) {
  const out = $("#errOut");
  if (!text || !text.trim()) { out.innerHTML = '<h4><span class="icon" data-icon="warning"></span>还没内容</h4><p class="muted">请先把报错粘贴到左边框里。</p>'; Icons.paint(out); return; }
  const low = text.toLowerCase();

  // 抽取异常类名
  const m = text.match(/([A-Za-z]+Exception|[A-Za-z]+Error)/g) || [];
  const found = ERRORS.filter((e) => e.keys.some((k) => low.includes(k)));

  let html = '<h4><span class="icon" data-icon="bulb"></span>翻译结果</h4>';
  if (m.length) html += '<p>检测到的异常类型：' + m.map((x) => '<span class="error-tag">' + esc(x) + "</span>").join("") + "</p>";

  if (found.length) {
    html += found.map((e) =>
      '<div class="card card--outlined" style="margin-bottom:12px;padding:14px">' +
      '<strong style="color:var(--md-sys-color-error)">' + esc(e.name) + "</strong>" +
      '<p style="margin:8px 0">' + esc(e.human) + "</p>" +
      '<div class="callout callout--tip" style="margin:0"><span class="icon" data-icon="check"></span><div><strong>怎么改：</strong>' + esc(e.fix) + "</div></div>" +
      "</div>").join("");
  } else {
    html += '<div class="card card--outlined" style="padding:14px"><p>没匹配到具体类型，先看看这几个通用排错思路：</p>' +
      '<ul style="margin:6px 0 0">' +
      "<li>看报错最上面那行，找出异常名字（xxxException / xxxError）。</li>" +
      "<li>看紧跟其后的“at 类名.方法(文件:行号)”，那就是出错位置。</li>" +
      "<li>是不是少了分号 <code>;</code> 或括号 <code>()</code> <code>{}</code> 没成对？</li>" +
      "<li>是不是把中文标点当成英文用了？</li>" +
      "<li>把那一行贴到「速查表」或本页搜索，往往能找到对应解释。</li>" +
      "</ul></div>";
  }
  out.innerHTML = html;
  Icons.paint(out);
}

export { renderTranslator };
