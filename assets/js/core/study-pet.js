import { LS } from './dom.js';
import { createPetRig } from './pet-rig.js';
import { createDialoguePicker } from './pet-dialogue.js';

// 角色与插画来源及素材权利说明见 public/pet/ATTRIBUTION.md。
const characters = [
  { id: 'ruoxi', name: '若曦', animated: 'ruoxi.gif', still: 'ruoxi-still.png', sleep: 'ruoxi-sleep.png' },
  { id: 'miku', name: '初音未来', still: 'characters/miku.webp' },
  { id: 'katou', name: '加藤惠', still: 'characters/katou.webp' },
  { id: 'umaru', name: '土间埋', still: 'characters/umaru.webp' },
  { id: 'megumin', name: '惠惠', still: 'characters/megumin.webp' },
  { id: 'rem', name: '蕾姆', still: 'characters/rem.webp' },
  { id: 'yukino', name: '雪之下雪乃', still: 'characters/yukino.webp' },
  { id: 'zerotwo', name: '零二', still: 'characters/zerotwo.webp' },
  { id: 'takagi', name: '高木同学', still: 'characters/takagi.webp' },
  { id: 'reimu', name: '博丽灵梦（Q版）', still: 'characters/reimu.png', happy: 'characters/reimu-happy.png', blink: 'characters/reimu-blink.png', sleep: 'characters/reimu-bed.png', sit: 'characters/reimu-sit.png', rub: 'characters/reimu-rub.png', fullBody: true }
];
const defaultCharacter = characters.find(item => item.id === 'reimu');
// Inline bounds are a defensive fallback if a client retains an older stylesheet.
const artwork = `<span class="pet-stage" style="position:relative;display:block;width:100%;height:100%"><img class="pet-art" id="petArt" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain"><canvas class="pet-rig" id="petRig" hidden aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none"></canvas><span class="pet-image-fallback" id="petImageFallback" hidden aria-hidden="true">图片暂时无法加载<br>点击仍可互动</span><img class="pet-transition" id="petTransition" alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;max-width:100%;object-fit:contain;pointer-events:none;opacity:0"></span>`;
const isBedtime = date => date.getHours() >= 21 || date.getHours() < 6;
const messages = [
  '慢一点也没关系，你已经在前进了。', '遇到难题不是退步，先把它拆小一点吧。', '今天能坚持到这里，已经很棒啦。',
  '累了就喝口水，休息也是学习的一部分。', '不懂的时候停下来查一查，很正常。', '不用和别人比较，按照自己的节奏来。',
  '试试看先完成一小步，我在这里陪你。', '错误是线索，不是对你的评价。', '看看远处，放松一下眼睛吧。'
];
const pats = ['摸摸收到！再一起试一小步吧。', '嘿嘿，今天也有好好努力呢。', '给你一颗小星星，休息一下也可以。', '收到你的鼓励啦，也送你一个拥抱。'];
const clamp = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));

export function initStudyPet() {
  if (document.getElementById('studyPet')) return;
  const pet = document.createElement('aside');
  pet.id = 'studyPet'; pet.className = 'study-pet'; pet.setAttribute('aria-label', '学习桌宠');
  pet.innerHTML = `<div class="pet-bubble" id="petBubble" hidden>
    <div class="pet-bubble__top"><span class="pet-bubble__name"><span class="pet-online"></span> <span id="petName">若曦</span> · 学习伙伴</span><button type="button" class="pet-close" id="petBubbleClose" aria-label="关闭桌宠气泡">×</button></div>
    <time class="pet-clock" id="petClock"></time><p class="pet-message" id="petMessage" aria-live="polite">你好呀，我是若曦。学累了，我们就歇一歇。</p>
    </div><div class="pet-menu" id="petMenu" role="dialog" aria-label="桌宠功能" hidden><div class="pet-menu__head"><strong>桌宠功能</strong><button type="button" class="pet-close" id="petMenuClose" aria-label="关闭桌宠功能">×</button></div><div class="pet-actions"><button type="button" id="petComfort">给我鼓励</button><button type="button" id="petSleep">一起休息</button><button type="button" id="petHide">收起桌宠</button></div>
    <label class="pet-picker" for="petSelect">切换角色 <select id="petSelect">${characters.map(item => `<option value="${item.id}">${item.name}</option>`).join('')}</select></label>
    <label class="pet-picker" id="petLanguageLabel" for="petLanguage">对话语言 <select id="petLanguage"><option value="all">中日轮换</option><option value="zh">中文</option><option value="ja" lang="ja" data-no-localize>日本語</option><option value="mixed">中日混合</option></select></label><p class="pet-menu__status" id="petMenuStatus" role="status"></p><p class="pet-mode" id="petMode"></p><label class="pet-auto" id="petAutoLabel"><input type="checkbox" id="petAuto"> 灵梦自动问候与时间气泡</label><p class="pet-hint">拖动或方向键移动 · 右键 / 长按打开功能</p><p class="pet-credit" id="petCreditUpstream">角色素材：<a href="https://github.com/SherlockYzz/anime-desktop-pet" target="_blank" rel="noopener noreferrer">anime-desktop-pet ↗</a> · 非营利学习；公开使用需确认素材授权</p><p class="pet-credit" id="petCreditGenerated" hidden>根据用户参考图生成的 Q 版插画 · 公开使用需确认素材权利</p></div>
    <button type="button" class="pet-character" id="petCharacter" aria-label="若曦，点击互动；拖动或使用方向键移动" aria-controls="petBubble petMenu" aria-expanded="false" aria-keyshortcuts="Shift+F10">${artwork}<span class="pet-sparkle" aria-hidden="true">✦</span><span class="pet-zzz" aria-hidden="true">z z</span></button>
    <button type="button" class="pet-menu-toggle" id="petMenuToggle" aria-label="打开桌宠功能" aria-controls="petMenu" aria-expanded="false">⋯</button>
    <button type="button" class="pet-launcher" id="petRestore" hidden aria-label="唤回学习桌宠">✦ <span>唤回若曦</span></button>`;
  document.body.appendChild(pet);
  const $ = selector => pet.querySelector(selector);
  const bubble = $('#petBubble'), menu = $('#petMenu'), menuToggle = $('#petMenuToggle'), character = $('#petCharacter'), clock = $('#petClock'), message = $('#petMessage');
  const select = $('#petSelect'), nameLabel = $('#petName'), modeLabel = $('#petMode'), autoToggle = $('#petAuto'), chatSelect = $('#petLanguage');
  const sleepButton = $('#petSleep'), restore = $('#petRestore'), art = $('#petArt'), transition = $('#petTransition');
  // Vite 将 public/pet 原样复制到构建目录的 pet/，相对于站点入口解析。
  const asset = name => new URL('pet/' + name, document.baseURI).href;
  const imageFallback = $('#petImageFallback');
  art.addEventListener('error', () => { art.hidden = true; imageFallback.hidden = false; transition.classList.remove('is-fading'); rig.stop(); });
  art.addEventListener('load', () => { art.hidden = false; imageFallback.hidden = true; });
  const motion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const stored = LS.get('study_pet', {});
  const saved = stored && typeof stored === 'object' ? stored : {};
  let collapsed = saved && saved.collapsed === true;
  let selected = characters.find(item => item.id === saved.character) || defaultCharacter;
  let autoBubble = saved.autoBubble !== false, blinking = false, idleSmile = false;
  let chatLanguage = ['all', 'zh', 'ja', 'mixed'].includes(saved.chatLanguage) ? saved.chatLanguage : 'all';
  const nextDialogue = createDialoguePicker();
  let autoCloseTimer, blinkTimer, reimuFramesLoaded = false, expressionTick = 0;
  let sleeping = false, sleepCause = '', wakeStage = 0, wakeUntil = 0, lastActivity = Date.now(), lastIdlePrompt = 0, wakeTimers = [], resleepTimer;
  let messageIndex = 0, patIndex = 0;
  let x = 0, y = 0, drag = null, frame = 0, suppressClick = false, reactionTimer;
  const rig = createPetRig($('#petRig'), art, () => selected.id === 'reimu' && !sleeping && !wakeStage && !collapsed && !document.hidden && !document.body.classList.contains('letters-open') && !(motion && motion.matches));
  const mobile = () => window.matchMedia && window.matchMedia('(max-width: 860px)').matches;
  const limits = () => ({ maxX: Math.max(8, innerWidth - pet.offsetWidth - 8), maxY: Math.max(8, innerHeight - pet.offsetHeight - (mobile() ? 82 : 12)), minY: 8 });
  function position(nx, ny) {
    const bounds = limits(); x = clamp(nx, 8, bounds.maxX); y = clamp(ny, bounds.minY, bounds.maxY);
    pet.style.left = x + 'px'; pet.style.top = y + 'px';
    placeBubble();
  }
  function placePanel(panel) {
    if (panel.hidden || collapsed) return;
    const width = panel.offsetWidth, height = panel.offsetHeight;
    const left = clamp(pet.offsetWidth - width, 8 - x, innerWidth - x - width - 8);
    let top = -height - 10;
    if (y + top < 8) top = pet.offsetHeight + 8;
    top = clamp(top, 8 - y, innerHeight - y - height - (mobile() ? 82 : 8));
    panel.style.left = left + 'px'; panel.style.top = top + 'px';
  }
  function placeBubble() { placePanel(bubble); placePanel(menu); }
  function save() {
    const b = limits();
    LS.set('study_pet', { seen: true, collapsed, character: selected.id, autoBubble, chatLanguage, x: b.maxX > 8 ? (x - 8) / (b.maxX - 8) : 1, y: b.maxY > 8 ? (y - 8) / (b.maxY - 8) : 1 });
  }
  function defaultPosition() { const b = limits(); position(b.maxX, b.maxY); }
  function restorePosition() {
    const b = limits();
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) position(8 + clamp(saved.x, 0, 1) * (b.maxX - 8), 8 + clamp(saved.y, 0, 1) * (b.maxY - 8));
    else defaultPosition();
  }
  function updateTime() {
    const now = new Date();
    const locale = document.documentElement.lang === 'zh-Hant-TW' ? 'zh-TW' : 'zh-CN';
    const parts = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
    clock.dateTime = now.toISOString(); clock.textContent = parts + ' · 本地时间';
    return parts;
  }
  function keepBubbleOpen() { clearTimeout(autoCloseTimer); autoCloseTimer = undefined; }
  function autoSay(text) {
    say(text); setBubble(true);
    autoCloseTimer = setTimeout(() => { autoCloseTimer = undefined; setBubble(false); }, 12000);
  }
  function themedLine(zh, ja, mixed) {
    if (selected.id !== 'reimu' || chatLanguage === 'zh' || chatLanguage === 'all') return zh;
    if (chatLanguage === 'ja') return [{ text: ja, lang: 'ja' }];
    return [{ text: mixed[0], lang: 'ja' }, { text: mixed[1], lang: 'zh' }];
  }
  function announceTime() {
    if (!autoBubble || selected.id !== 'reimu' || collapsed || sleeping || document.hidden || document.body.classList.contains('letters-open') || !bubble.hidden || !menu.hidden || drag) return;
    const time = updateTime();
    autoSay(themedLine(`现在是 ${time} 哦～ 陪你一起学习！(*^_^*)`, `いまは ${time} だよ。一緒にゆっくり勉強しようね！(*^_^*)`, ['いまは ', `${time} 哦～ 一起慢慢学习吧！(*^_^*)`]));
  }
  function setBubble(open) {
    if (!open) keepBubbleOpen();
    if (open) setMenu(false);
    bubble.hidden = !open; character.setAttribute('aria-expanded', String(open || !menu.hidden));
    if (open) placeBubble();
  }
  function setMenu(open, focus = false) {
    if (open) { keepBubbleOpen(); bubble.hidden = true; }
    menu.hidden = !open;
    character.setAttribute('aria-expanded', String(open || !bubble.hidden));
    menuToggle.setAttribute('aria-expanded', String(open));
    if (open) { placeBubble(); if (focus) $('#petMenuClose').focus(); }
  }
  function react() {
    pet.classList.remove('is-happy'); void pet.offsetWidth; pet.classList.add('is-happy');
    blinking = false; idleSmile = false; clearTimeout(blinkTimer); updateArt('face');
    clearTimeout(reactionTimer); reactionTimer = setTimeout(() => { pet.classList.remove('is-happy'); updateArt('face'); }, 1400);
  }
  function say(text) {
    if (Array.isArray(text)) {
      message.replaceChildren(...text.map(part => {
        if (part.lang === 'ja') { const span = document.createElement('span'); span.lang = 'ja'; span.setAttribute('data-no-localize', ''); span.textContent = part.text; return span; }
        return document.createTextNode(part.text);
      }));
    } else message.textContent = text;
    placeBubble();
  }
  function updateArt(crossfade = false) {
    const reduceMotion = motion && motion.matches;
    const name = (selected.id === 'reimu' && wakeStage === 1 && selected.sit) || (selected.id === 'reimu' && wakeStage === 2 && selected.rub) || (sleeping && selected.sleep) || (!sleeping && !collapsed && !document.hidden && !reduceMotion && (pet.classList.contains('is-happy') || idleSmile) && selected.happy) || (!sleeping && !collapsed && !document.hidden && !reduceMotion && blinking && selected.blink) || ((sleeping || collapsed || document.hidden || reduceMotion) ? selected.still : (selected.animated || selected.still));
    const url = asset(name);
    if (art.src !== url) {
      if (crossfade && art.getAttribute('src') && art.complete && art.naturalWidth && !reduceMotion && !document.hidden) {
        transition.src = art.src;
        transition.style.animationDuration = crossfade === 'face' ? '.22s' : '.65s';
        transition.style.clipPath = crossfade === 'face' ? 'ellipse(19% 10% at 51.5% 36.5%)' : 'none';
        transition.classList.remove('is-fading'); void transition.offsetWidth;
        transition.classList.add('is-fading');
      } else transition.classList.remove('is-fading');
      rig.stop();
      art.src = url;
    }
    rig.sync();
  }
  function cancelWake() { for (const timer of wakeTimers) clearTimeout(timer); wakeTimers = []; wakeStage = 0; pet.classList.remove('is-waking'); }
  function setSleeping(value, cause = 'manual') {
    cancelWake(); clearTimeout(reactionTimer); clearTimeout(blinkTimer); blinking = false; idleSmile = false;
    pet.classList.remove('is-happy'); sleeping = value; sleepCause = value ? cause : '';
    pet.classList.toggle('is-sleeping', value);
    sleepButton.textContent = value ? `叫醒${selected.name}` : '一起休息';
    updateArt(true);
  }
  function wakeUp() {
    const wasReimu = selected.id === 'reimu';
    if (!wasReimu) { setSleeping(false); return; }
    cancelWake(); clearTimeout(reactionTimer); clearTimeout(blinkTimer); blinking = false; idleSmile = false;
    sleeping = false; sleepCause = ''; pet.classList.remove('is-sleeping', 'is-happy');
    sleepButton.textContent = '一起休息';
    if (isBedtime(new Date())) {
      wakeUntil = Date.now() + 5 * 60 * 1000;
      clearTimeout(resleepTimer); resleepTimer = setTimeout(checkSchedule, 5 * 60 * 1000);
    }
    if (motion && motion.matches) { updateArt(true); return; }
    wakeStage = 1; pet.classList.add('is-waking'); updateArt(true);
    wakeTimers.push(setTimeout(() => { if (selected.id === 'reimu' && !sleeping) { wakeStage = 2; updateArt(true); } }, 1100));
    wakeTimers.push(setTimeout(() => { wakeStage = 0; pet.classList.remove('is-waking'); updateArt(true); }, 2300));
  }
  function checkSchedule() {
    if (selected.id !== 'reimu') return;
    if (isBedtime(new Date())) {
      if (!sleeping && Date.now() >= wakeUntil) {
        setSleeping(true, 'night');
        if (autoCloseTimer) setBubble(false);
        say(themedLine('晚安啦，我先钻进被窝睡一会儿 (u_u)', 'おやすみ、先にお布団で少し眠るね (u_u)', ['おやすみ～ ', '我先钻进被窝睡一会儿 (u_u)']));
      }
    } else if (sleeping && sleepCause === 'night') {
      wakeUp(); say(themedLine('早安呀，新的一天也慢慢来～ (*^_^*)', 'おはよう！今日もゆっくりいこうね (*^_^*)', ['おはよう！ ', '新的一天也慢慢来～ (*^_^*)']));
    }
  }
  function checkIdle() {
    const now = Date.now();
    if (!autoBubble || selected.id !== 'reimu' || isBedtime(new Date()) || sleeping || collapsed || document.hidden || document.body.classList.contains('letters-open') || !bubble.hidden || !menu.hidden || drag || now - lastActivity < 10 * 60 * 1000 || now - lastIdlePrompt < 5 * 60 * 1000) return;
    lastIdlePrompt = now; updateTime();
    autoSay(nextDialogue('idle', chatLanguage));
  }
  function updateCharacter() {
    select.value = selected.id;
    nameLabel.textContent = selected.name;
    modeLabel.textContent = selected.fullBody ? 'Q 版表情与动作 · 非 Live2D 模型' : selected.animated ? '上游动图预览 · 非原版模型' : '上游头像互动版 · 非原版模型';
    $('#petCreditUpstream').hidden = !!selected.fullBody;
    $('#petCreditGenerated').hidden = !selected.fullBody;
    character.setAttribute('aria-label', `${selected.name}，点击互动；拖动或使用方向键移动`);
    restore.querySelector('span').textContent = `唤回${selected.name}`;
    sleepButton.textContent = sleeping ? `叫醒${selected.name}` : '一起休息';
    pet.classList.toggle('is-portrait', !selected.animated && !selected.fullBody);
    pet.classList.toggle('is-reimu', selected.id === 'reimu');
    autoToggle.checked = autoBubble;
    chatSelect.value = chatLanguage;
    $('#petLanguageLabel').hidden = selected.id !== 'reimu';
    $('#petAutoLabel').hidden = selected.id !== 'reimu';
    if (selected.id === 'reimu' && !reimuFramesLoaded) {
      reimuFramesLoaded = true;
      for (const name of [selected.happy, selected.blink, selected.sleep, selected.sit, selected.rub]) { const image = new Image(); image.src = asset(name); }
    }
    updateArt();
  }
  select.addEventListener('change', () => {
    selected = characters.find(item => item.id === select.value) || defaultCharacter;
    keepBubbleOpen(); clearTimeout(reactionTimer); clearTimeout(blinkTimer); blinking = false; idleSmile = false; pet.classList.remove('is-happy');
    cancelWake(); pet.classList.remove('is-waking'); updateCharacter(); checkSchedule(); $('#petMenuStatus').textContent = `已切换为${selected.name}`; say(themedLine(`你好，我是${selected.name}。一起按自己的节奏学习吧。`, 'こんにちは、霊夢だよ。一緒にゆっくり勉強しようね。', ['こんにちは！ ', '我是灵梦，一起慢慢学习吧。'])); save();
  });
  chatSelect.addEventListener('change', () => { chatLanguage = ['all', 'zh', 'ja', 'mixed'].includes(chatSelect.value) ? chatSelect.value : 'all'; save(); });
  autoToggle.addEventListener('change', () => { autoBubble = autoToggle.checked; keepBubbleOpen(); save(); });
  bubble.addEventListener('pointerenter', keepBubbleOpen);
  bubble.addEventListener('focusin', keepBubbleOpen);
  bubble.addEventListener('pointerdown', keepBubbleOpen);
  menu.addEventListener('pointerdown', keepBubbleOpen);
  function setCollapsed(value) {
    collapsed = value; pet.classList.toggle('is-collapsed', value);
    character.hidden = value; restore.hidden = !value;
    menuToggle.hidden = value;
    if (value) { setBubble(false); setMenu(false); }
    updateArt(); position(x, y); save();
  }
  let holdTimer, held = false;
  character.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    held = false;
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x, y, moved: false };
    if (event.pointerType === 'touch') holdTimer = setTimeout(() => { if (drag && !drag.moved) { held = true; setMenu(true); } }, 600);
    if (character.setPointerCapture) character.setPointerCapture(event.pointerId);
  });
  character.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    clearTimeout(holdTimer); drag.moved = true; pet.classList.add('is-dragging');
    const nx = drag.x + dx, ny = drag.y + dy;
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { frame = 0; position(nx, ny); });
  });
  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (frame) { cancelAnimationFrame(frame); frame = 0; position(drag.x + event.clientX - drag.startX, drag.y + event.clientY - drag.startY); }
    clearTimeout(holdTimer); const moved = drag.moved || held; drag = null; pet.classList.remove('is-dragging');
    if (moved) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 0); save(); }
  }
  character.addEventListener('pointerup', finishDrag);
  character.addEventListener('pointercancel', finishDrag);
  character.addEventListener('contextmenu', event => { event.preventDefault(); clearTimeout(holdTimer); setMenu(true); });
  menuToggle.addEventListener('click', () => setMenu(menu.hidden, true));
  $('#petMenuClose').addEventListener('click', () => { setMenu(false); character.focus(); });
  document.addEventListener('pointerdown', event => { if (!menu.hidden && !pet.contains(event.target)) setMenu(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !menu.hidden) { event.preventDefault(); setMenu(false); character.focus(); } });
  character.addEventListener('click', () => {
    if (suppressClick) return;
    keepBubbleOpen();
    if (sleeping) { wakeUp(); say(themedLine('唔……揉揉眼睛，我醒啦～ (u_u)', 'うぅ……目をこすって、起きたよ～ (u_u)', ['うぅ…… ', '揉揉眼睛，我醒啦～ (u_u)'])); }
    else { say(selected.id === 'reimu' ? nextDialogue('pat', chatLanguage) : pats[patIndex++ % pats.length]); if (!wakeStage) react(); }
    setBubble(true);
  });
  character.addEventListener('keydown', event => {
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) { event.preventDefault(); setMenu(true, true); return; }
    const step = event.shiftKey ? 40 : 12;
    const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (delta) { event.preventDefault(); position(x + delta[0], y + delta[1]); save(); }
    else if (event.key === 'Home') { event.preventDefault(); defaultPosition(); save(); }
  });
  $('#petBubbleClose').addEventListener('click', () => { setBubble(false); character.focus(); });
  $('#petComfort').addEventListener('click', () => { say(selected.id === 'reimu' ? nextDialogue('comfort', chatLanguage) : messages[messageIndex++ % messages.length]); setBubble(true); react(); });
  sleepButton.addEventListener('click', () => {
    if (sleeping) { wakeUp(); say(themedLine('唔……揉揉眼睛，醒啦～ (u_u)', 'うぅ……目をこすって、起きたよ～ (u_u)', ['うぅ…… ', '揉揉眼睛，醒啦～ (u_u)'])); }
    else { setSleeping(true); say(themedLine('一起休息一会儿吧，晚安～ (u_u)', '一緒に少し休もうね。おやすみ～ (u_u)', ['おやすみ～ ', '一起休息一会儿吧 (u_u)'])); }
    setBubble(true);
  });
  $('#petHide').addEventListener('click', () => { setCollapsed(true); document.dispatchEvent(new CustomEvent('petcollapsed')); restore.focus(); });
  restore.addEventListener('click', () => { setCollapsed(false); setBubble(true); say(themedLine('我回来啦，需要的时候再叫我。', 'ただいま！必要なときに呼んでね。', ['ただいま！ ', '需要的时候再叫我哦。'])); character.focus(); });
  window.addEventListener('resize', () => { position(x, y); });
  document.addEventListener('lettersvisibilitychange', () => rig.sync());
  document.addEventListener('visibilitychange', () => { updateArt(); if (!document.hidden) { lastActivity = Date.now(); updateTime(); checkSchedule(); } });
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) document.addEventListener(type, () => { lastActivity = Date.now(); }, { passive: true });
  if (motion && motion.addEventListener) motion.addEventListener('change', () => { if (motion.matches && wakeStage) cancelWake(); updateArt(); });
  updateCharacter();
  say(themedLine(`你好呀，我是${selected.name}。学累了，我们就歇一歇。`, 'こんにちは、霊夢だよ。疲れたら一緒に休もうね。', ['こんにちは！ ', '我是灵梦，学累了就一起休息吧。']));
  checkSchedule();
  updateTime(); setInterval(() => { if (!document.hidden) { updateTime(); checkSchedule(); checkIdle(); } }, 30000);
  character.hidden = collapsed; menuToggle.hidden = collapsed; restore.hidden = !collapsed; pet.classList.toggle('is-collapsed', collapsed);
  restorePosition();
  setTimeout(announceTime, 3500);
  setInterval(announceTime, 5 * 60 * 1000);
  setInterval(() => {
    if (selected.id !== 'reimu' || sleeping || wakeStage || collapsed || document.hidden || document.body.classList.contains('letters-open') || drag || (motion && motion.matches) || pet.classList.contains('is-happy')) return;
    expressionTick++;
    const smile = expressionTick % 3 === 0;
    blinking = !smile; idleSmile = smile; updateArt(smile ? 'face' : false);
    clearTimeout(blinkTimer); blinkTimer = setTimeout(() => {
      blinking = false; idleSmile = false; updateArt(smile ? 'face' : false);
    }, smile ? 1900 : 220);
  }, 5000);
  if (!saved.seen) LS.set('study_pet', { ...saved, collapsed, character: selected.id, autoBubble, chatLanguage, seen: true });
}
