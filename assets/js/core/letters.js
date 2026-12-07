// 原创纸笺：一次创建、无需网络和定时器。
const notes = [
  ['给正在重新出发的你', '也许你的路比别人绕了一些，经过了无人喝彩的山坡，经过了连自己都不太相信自己的夜晚。可是你看，天并没有因为你走得慢就拒绝亮起来；你愿意再打开一页书，已经是给未来寄出的一封信。请慢慢走，我把小小的星光放在你口袋里。 (^_^) ✦'],
  ['给觉得自己开始太晚的你', '花不会因为春天走过一半才开，就失去被看见的资格。你带着这些年生活教会你的耐心、伤痕和温柔来到这里，它们不是行李的重量，也是你独有的地图。今天的一小步，不必向任何人的时钟解释。 (*^_^*)'],
  ['给专业不是计算机的你', '你不必把过去的名字擦掉，才能写下新的自己。医学也好，商科也好，或是一段暂时说不清方向的日子，都可以与你正在学习的代码并肩站着。先让一个小程序在屏幕上亮起来吧，新的故事可以从这里生长。 (o^_^o)'],
  ['给曾经没有学好的你', '以前不会的题，不是判决书；被遗忘的知识，也可以重新相遇。你可以从最简单的地方开始，重复十次、一百次，直到那个小小的问号终于有了回声。学会的那一刻，世界不会问你用了多久。 (^-^)'],
  ['给住在远方的你', '不论窗外是东北的雪、西北的风，还是小城傍晚慢慢亮起的街灯，你眼前的这一页都有同样的重量。距离可能让选择变得不同，却不会让你的好奇心变小。允许自己先在原地扎根，再慢慢寻找愿意去的远方。 (^_^) ♡'],
  ['给忙碌生活中的你', '如果今天只有十分钟，就把十分钟当作一颗完整的糖。生活已经有很多事情需要照顾，你不必再用苛责赶路。喝一口水，写一行代码，或者安心合上电脑，都值得被温柔对待。 ( ^_^ )'],
  ['给被错误消息难住的你', '红色的文字只是机器在说“这里需要再看看”，不是它在评价你。把问题拆成更小的碎片，读懂一行，试一次，再试一次；那些看似漫长的停顿，也正在悄悄变成你的本领。 (・_・)'],
  ['给暂时找不到工作的你', '没有回复的邮箱会让人难过，但沉默不是对你价值的测量。你可以修改一份简历、问一次可靠的人、看看另一座城市，也可以先歇一歇。请记得，你不是一张等待被筛选的表格，你是有故事、有呼吸的人。 (^_^) ♡'],
  ['给想留下来的人', '如果你喜欢家乡的饭香和熟悉的街道，留下来并不是不勇敢。愿你仔细看看附近真实的机会，也为自己准备可以带走的技能；让选择慢慢多起来，而不是被一个标准答案推着走。 (o^-^o)'],
  ['给想去远方的人', '远方不一定有现成的答案，但也许有一扇你愿意试着敲开的门。出发之前，算好路费和住处，带上自己的边界与退路；勇敢不是把一切押上，而是仍然愿意照顾好自己。 (^_^) ✦'],
  ['给一直在比较的你', '月亮不需要和路灯比赛谁先亮，种子也不必模仿树的高度。别人走到哪里，是他们的季节；你今天比昨天多懂一点点，就是属于你的春天。把目光收回来，轻轻看看自己已经走过的路。 (u_u)'],
  ['给正在休息的你', '停下来不是放弃，是让心和身体有时间追上脚步。窗边的光会移动，杯里的水会慢慢变凉，世界不会因为你睡了一觉就把你遗忘。等你准备好了，我们再一起翻开下一页。 (-_-) zZ'],
  ['给反复重来的你', '草稿被擦掉的地方，并不是什么也没有留下：你的手已经记得怎样握笔，你的眼睛也更懂得寻找方向。重来不是回到起点，而是带着走过的路，再一次靠近答案。 (^-^)/'],
  ['给不敢提问的你', '一个认真提出的问题，像在雾里点亮一盏小灯。你不必为“不知道”道歉；可以先说明自己试过什么，再请人陪你看一眼。愿每一次求助，都让世界多一点温柔的回音。 (^_^) ✧'],
  ['给怀疑自己的你', '有些日子，信心像一只躲进袖口的小猫，怎么叫也不肯出来。没关系，先替它留一块温暖的地方：把任务缩小，把呼吸放慢，把今天活得轻一点。它会在某个不经意的清晨，自己探出头来。 (=^・^=)'],
  ['给未来的你', '愿你不只是会写更复杂的程序，也仍然记得一开始的惊喜：屏幕上第一次出现自己写出的字，仿佛夜空里有一颗星回应了你。愿你拥有谋生的能力，也有为自己留一盏灯的余裕。 (^_^) ✦'],
  ['给每一个普通的今天', '不必每天都闪闪发光。平凡的一天里，认真吃饭、翻过一页、整理好桌面，也是在为未来铺一条柔软的小路。小路不必立刻抵达海边，只要它愿意陪你向前。 (~_~)'],
  ['最后，给此刻的你', '如果此刻你正在屏幕前读到这里，愿你先把肩膀放松一点。你可以慢慢学习，可以改变计划，可以向别人求助，也可以为自己庆祝一件很小的事。无论今天完成了多少，你都值得被好好爱着。 ♡']
];

export function initLetters({ beforeOpen }) {
  const panel = document.createElement('div');
  panel.innerHTML = `<button type="button" class="letters-tab" id="lettersTab" aria-controls="lettersDrawer" aria-expanded="false"><span aria-hidden="true">✦</span><span>小纸笺</span></button>
  <div class="letters-overlay" id="lettersOverlay" hidden><div class="letters-backdrop" id="lettersBackdrop"></div><aside class="letters-drawer" id="lettersDrawer" role="dialog" aria-modal="true" aria-labelledby="lettersTitle" tabindex="-1">
  <div class="letters-top"><div><span class="letters-eyebrow">A LITTLE LETTER FOR YOU</span><h2 id="lettersTitle">给你的一封信 <span aria-hidden="true">♡</span></h2></div><button type="button" id="lettersClose" class="letters-close" aria-label="关闭纸笺侧栏">×</button></div>
  <div class="letters-scroll"><p class="letters-intro">把这里当作一处小小的休息站。不赶路的时候，也欢迎来坐坐。 (｡･ω･｡)</p>
  <div class="letters-pet" id="lettersPet"><p>桌宠在休息；想念它时，可以随时唤回。</p></div>
  <div class="letters-list">${notes.map(([title, text], index) => `<article class="letter-paper"><span class="letter-number">NOTE ${String(index + 1).padStart(2, '0')} · ✿</span><h3>${title}</h3><p>${text}</p><span class="letter-sign">给努力生活的你 ♡</span></article>`).join('')}</div>
  <p class="letters-end">愿你带走一小片晴天。 ✦</p></div></aside></div>`;
  document.body.appendChild(panel);
  const tab = panel.querySelector('#lettersTab'), overlay = panel.querySelector('#lettersOverlay'), drawer = panel.querySelector('#lettersDrawer');
  const closeButton = panel.querySelector('#lettersClose'), restore = document.getElementById('petRestore'), nav = document.getElementById('lettersNav');
  const petSection = panel.querySelector('#lettersPet');
  petSection.appendChild(restore);
  petSection.hidden = restore.hidden;
  let trigger = tab;
  function open(source = tab, focus = closeButton) {
    if (!overlay.hidden) return;
    beforeOpen(); trigger = source; overlay.hidden = false; document.body.classList.add('letters-open'); document.dispatchEvent(new CustomEvent('lettersvisibilitychange'));
    tab.setAttribute('aria-expanded', 'true'); nav.setAttribute('aria-expanded', 'true');
    focus.focus({ preventScroll: true });
  }
  function close(returnFocus = true) {
    if (overlay.hidden) return;
    const inside = drawer.contains(document.activeElement);
    overlay.hidden = true; document.body.classList.remove('letters-open'); document.dispatchEvent(new CustomEvent('lettersvisibilitychange'));
    tab.setAttribute('aria-expanded', 'false'); nav.setAttribute('aria-expanded', 'false');
    if (returnFocus && inside) (trigger.isConnected && trigger.getClientRects().length ? trigger : tab).focus({ preventScroll: true });
  }
  tab.addEventListener('click', () => open(tab));
  nav.addEventListener('click', () => open(nav));
  closeButton.addEventListener('click', () => close());
  panel.querySelector('#lettersBackdrop').addEventListener('click', () => close());
  document.addEventListener('petcollapsed', () => { petSection.hidden = false; open(tab, restore); });
  document.addEventListener('closeletters', () => close(false));
  restore.addEventListener('click', () => { petSection.hidden = true; close(false); });
  document.addEventListener('keydown', event => {
    if (overlay.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const items = [...drawer.querySelectorAll('button:not([hidden]):not(:disabled), a[href]')];
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  });
}
