import { normalizeSearch } from './language.js';
import { Icons } from "../icons.js";
import { $, $$, esc, prefersReducedMotion } from "./dom.js";
import { codeBlock } from "./syntax.js";

/* ---------- 速查表（点开每个都有详细说明） ---------- */
function cheatDetailFor(code, short, CHEAT_DETAIL) {
  if (typeof CHEAT_DETAIL !== "undefined" && CHEAT_DETAIL[code]) return CHEAT_DETAIL[code];
  return {
    what: short,
    how: "公式：" + code,
    parts: [[code, short]],
    example: code,
    idea: "在练习场或自己的项目里尝试。",
    result: "（运行后看输出）",
    pitfalls: ["注意检查括号和英文标点", "确认代码适用的运行环境"]
  };
}
function cheatDetailText(d) {
  return [d.what, d.how, d.idea, d.result, (d.parts || []).map((x) => x.join(" ")).join(" "), (d.pitfalls || []).join(" ")].join(" ").toLowerCase();
}
// 仅为展开的条目构建详情，避免进入速查表时一次创建数千个节点。
function renderCheatDetail(d) {
  const partsHtml = (d.parts || []).map((x) =>
    "<tr><td><code>" + esc(x[0]) + "</code></td><td>" + esc(x[1]) + "</td></tr>").join("");
  const pitfallsHtml = (d.pitfalls || []).map((x) => "<li>" + esc(x) + "</li>").join("");
  return '<div class="cheat-sec"><h4>这是什么</h4><p>' + esc(d.what) + "</p></div>" +
    '<div class="cheat-sec"><h4>怎么用（拼句子公式）</h4><p>' + esc(d.how) + "</p></div>" +
    '<div class="cheat-sec"><h4>符号拆分（每个符号什么意思）</h4><div class="table-wrap"><table><tbody>' + partsHtml + "</tbody></table></div></div>" +
    '<div class="cheat-sec"><h4>示例代码</h4>' + codeBlock(d.example, d.lang || "text", "完整例子") + "</div>" +
    '<div class="cheat-sec"><h4>动手试一试</h4><p>' + esc(d.idea) + "</p></div>" +
    '<div class="cheat-sec"><h4>运行结果与前提</h4>' + codeBlock(d.result, "bash", "运行结果") + "</div>" +
    '<div class="cheat-sec"><h4>初学者避坑</h4><ul>' + pitfallsHtml + "</ul></div>";
}
function renderCheat({ CHEAT, CHEAT_DETAIL, label = "前端" }) {
  const groups = CHEAT.map((g, gi) => {
    const items = g.rows.map((r, ri) => {
      const d = cheatDetailFor(r[0], r[1], CHEAT_DETAIL);
      const searchText = (g.group + " " + r[0] + " " + r[1] + " " + d.example + " " + cheatDetailText(d)).toLowerCase();
      return '<div class="cheat-item" data-group="' + gi + '" data-row="' + ri + '" data-search="' + esc(searchText) + '">' +
        '<button class="cheat-head" aria-expanded="false" aria-controls="cheat-detail-' + gi + '-' + ri + '">' +
          '<code>' + esc(r[0]) + '</code><span class="cheat-short">' + esc(r[1]) + '</span>' +
          '<span class="icon cheat-arrow" data-icon="chevronDown"></span></button>' +
        '<div class="cheat-detail" id="cheat-detail-' + gi + '-' + ri + '" hidden></div></div>';
    }).join("");
    return '<div class="cheat-group"><div class="section-title"><span class="icon" data-icon="' + g.icon + '"></span><h2>' + esc(g.group) + '</h2><span class="tag">' + g.rows.length + " 条 · 点开看详解</span></div>" +
      '<div class="cheat-list">' + items + "</div></div>";
  }).join("");

  $("#view-cheatsheet").innerHTML =
    '<div class="section-title cheat-page-title"><span class="icon" data-icon="layers"></span><h2>' + esc(label) + '速查表</h2></div>' +
    '<p class="muted">按关键词查找语法或工具，展开条目查看用法、示例、操作步骤与注意事项。</p>' +
    '<div class="filter-bar cheat-toolbar">' +
      '<input type="search" id="cheatSearch" aria-label="搜索速查表" placeholder="搜索语法、关键词或符号，例如 DOM、CSS、事件">' +
      '<button class="chip-button" id="cheatExpandAll"><span class="icon" data-icon="chevronDown"></span>全部展开</button>' +
      '<button class="chip-button" id="cheatCollapseAll"><span class="icon" data-icon="chevronRight"></span>全部收起</button>' +
    "</div>" +
    '<p id="cheatSearchStatus" class="cheat-search-status muted" role="status" hidden></p>' +
    '<div id="cheatBody">' + groups + "</div>";
  Icons.paint($("#view-cheatsheet"));

  // 单条展开才播放过渡；批量创建分帧完成，避免阻塞输入。
  const detailAnimations = new WeakMap(), runningAnimations = new Set();
  let batchFrame = null;
  let pendingItems = new Set();
  function cancelBatch() {
    if (batchFrame !== null) cancelAnimationFrame(batchFrame);
    batchFrame = null;
    pendingItems.clear();
  }
  function openInBatches(items) {
    cancelBatch();
    pendingItems = new Set(items);
    function nextBatch() {
      batchFrame = null;
      for (let i = 0; i < 6 && pendingItems.size; i++) {
        const item = pendingItems.values().next().value;
        pendingItems.delete(item);
        setCheatOpen(item, true);
      }
      if (pendingItems.size) batchFrame = requestAnimationFrame(nextBatch);
    }
    nextBatch();
  }
  const dispose = () => {
    cancelBatch();
    for (const animation of runningAnimations) animation.cancel();
    runningAnimations.clear();
    $("#view-cheatsheet").replaceChildren();
  };
  function setCheatOpen(item, open, animated = false) {
    const head = $(".cheat-head", item);
    const detail = $(".cheat-detail", item);
    if (!head || !detail) return;
    if (open && !detail.dataset.loaded) {
      const row = CHEAT[+item.dataset.group].rows[+item.dataset.row];
      detail.innerHTML = renderCheatDetail(cheatDetailFor(row[0], row[1], CHEAT_DETAIL));
      detail.dataset.loaded = "1";
      Icons.paint(detail);
    }
    const shouldAnimate = animated && !prefersReducedMotion() && typeof detail.animate === "function";
    const previous = detailAnimations.get(detail);
    const wasHidden = detail.hidden;
    const fromHeight = shouldAnimate && !wasHidden ? detail.getBoundingClientRect().height : 0;
    const fromOpacity = previous ? getComputedStyle(detail).opacity : (wasHidden ? 0 : 1);
    if (previous) { previous.cancel(); runningAnimations.delete(previous); detailAnimations.delete(detail); }
    head.setAttribute("aria-expanded", open ? "true" : "false");
    item.classList.toggle("open", open);
    if (!open && detail.contains(document.activeElement)) head.focus();
    detail.inert = !open;
    if (!shouldAnimate) {
      detail.hidden = !open;
      detail.style.overflow = "";
      return;
    }
    detail.hidden = false;
    detail.style.overflow = "hidden";
    const targetHeight = open ? detail.scrollHeight + 1 : 0;
    const animation = detail.animate([
      { height: fromHeight + "px", opacity: fromOpacity },
      { height: targetHeight + "px", opacity: open ? 1 : 0 }
    ], { duration: open ? 200 : 150, easing: open ? "cubic-bezier(.2, .8, .2, 1)" : "cubic-bezier(.4, 0, 1, 1)", fill: "both" });
    detailAnimations.set(detail, animation); runningAnimations.add(animation);
    animation.onfinish = () => {
      if (detailAnimations.get(detail) !== animation) return;
      detailAnimations.delete(detail); runningAnimations.delete(animation);
      detail.hidden = !open;
      detail.style.overflow = "";
      animation.cancel();
    };
  }
  // 事件委托：一组条目只需一个监听器，重新渲染时随容器一起释放。
  $("#cheatBody").addEventListener("click", (event) => {
    const head = event.target.closest(".cheat-head");
    if (head) {
      const item = head.closest(".cheat-item");
      pendingItems.delete(item); // 不覆盖用户对单条条目的最新操作。
      setCheatOpen(item, head.getAttribute("aria-expanded") !== "true", true);
    }
  });
  $("#cheatExpandAll").addEventListener("click", () => openInBatches($$("#cheatBody .cheat-item")));
  $("#cheatCollapseAll").addEventListener("click", () => {
    cancelBatch();
    $$("#cheatBody .cheat-item").forEach((it) => setCheatOpen(it, false));
  });

  $("#cheatSearch").addEventListener("input", (e) => {
    const kw = normalizeSearch(e.target.value.trim()).toLowerCase();
    let count = 0;
    const matches = [];
    cancelBatch();
    $$("#cheatBody .cheat-group").forEach((grp) => {
      let anyVisible = false;
      $$(".cheat-item", grp).forEach((item) => {
        const hit = !kw || item.dataset.search.includes(kw);
        item.style.display = hit ? "" : "none";
        if (hit) {
          anyVisible = true;
          count++;
          if (kw) matches.push(item);
        }
      });
      grp.style.display = anyVisible ? "" : "none";
    });
    if (kw) openInBatches(matches);
    const status = $("#cheatSearchStatus");
    status.hidden = !kw;
    status.textContent = count ? "找到 " + count + " 条相关内容" : "没有找到相关内容，换个关键词试试。";
  });
  return dispose;
}


export { renderCheat };
