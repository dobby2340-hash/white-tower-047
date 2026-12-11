import { sound } from './audio.js?v=20261212c';
import { ITEMS, RECIPES, EVIDENCES } from './items.js?v=20261212c';
import { SceneRenderer } from './renderer.js?v=20261212c';
import { hitTestHotspot } from './hotspots.js?v=20261212c';
import { openWorkbenchInspect, openWorkbenchAssembly } from './workbench.js?v=20261212c';
import { openMathHintModal } from './math_gate.js?v=20261212c';
import {
  openPinKeypadModal,
  openBreakerPanelModal,
  openAlcoholWipeModal,
  openXrayAlignModal,
  openStethoscopeSafeModal,
  openWristbandSpoofModal,
  openChamberConsoleModal,
  openEvidenceUploadModal
} from './minigames.js?v=20261212c';

const ROOM_META = {
  r01: { name: '307 隔离病房', time: '01:00' },
  r01_transom: { name: '307 气窗视角', time: '01:05' },
  r02: { name: '3F 东侧走廊', time: '01:12' },
  r02_locker: { name: '走廊杂物柜内', time: '01:18' },
  r03: { name: '308 空病房', time: '01:15' },
  r03_drawer: { name: '308 床头柜抽屉', time: '01:16' },
  r04: { name: '3F 护士站', time: '01:24' },
  r04_drawer: { name: '护士站办公抽屉', time: '01:25' },
  // Act 2: 2F Medical & Diagnostics Wing
  r05: { name: '2F 候诊与电梯厅', time: '01:35' },
  r06: { name: '2F 西药房', time: '01:42' },
  r06_cabinet: { name: '西药房管制药柜', time: '01:46' },
  r08: { name: '2F 放射科 X光室', time: '01:48' },
  r08_archive: { name: '放射科胶片抽屉', time: '01:50' },
  r09: { name: '2F 配电设备间', time: '01:40' },
  r07: { name: '2F 检验化验室', time: '02:02' },
  r07_fridge_view: { name: '血样冷藏柜内部', time: '02:04' },
  // Act 3: 2F Administration, Security & Director Shen's Office
  r10_hall: { name: '2F 行政安保走廊', time: '02:10' },
  r10_lift_plate: { name: 'B1 升降机铭牌特写', time: '02:38' },
  r10: { name: '2F 安保监控室', time: '02:18' },
  r11: { name: '沈院长办公室', time: '02:26' },
  r11_painting_view: { name: '《白塔全景油画》特写', time: '02:32' },
  r11_desk_view: { name: '沈院长红木办公桌', time: '02:28' },
  r11_safe: { name: '机械保险柜内部', time: '02:30' },
  // Act 4: B1 Subterranean Surgical & Freight Wing
  r12: { name: 'B1 污物转运通道', time: '02:42' },
  r13: { name: 'B1-VIP01 预备手术室', time: '02:48' },
  r13_cryo: { name: '低温器官转运箱', time: '02:50' },
  r14: { name: 'B1 地下货运码头', time: '02:56' }
};

function createInitialState() {
  return {
    scene: 'r01',
    inventory: [],
    selectedItem: null,
    combineMode: false,
    evidences: [],
    clues: [
      {
        title: '电子手环：NO.047',
        text: '焊死在左手腕上的医用电子手环，闪烁冷绿光，标注「NO.047 | Rh(-) | 03:00 VIP」。'
      }
    ],
    orderlyAt: 'nurse', // 'nurse' | 'approaching' | 'r03'
    stealthActive: false,
    lockerEvent: 'idle', // 'idle' | 'passing'
    guardCutsceneStage: 'none', // 'none' | 'grab' | 'drink' | 'collapse'
    paintingFilterOn: false,
    r13RedLightOn: false,
    unlockedHints: {},
    power: { a: true, b: false, c: false, d: true }, // A:40kW CCTV, B:40kW Xray/Lab, C:60kW B1 Lift, D:40kW Lights
    startTime: Date.now(),
    flags: {
      // Act 1
      tookNote: false,
      tookHanger: false,
      tookWasher: false,
      tookIvTube: false,
      tookKey307: false,
      door307Unlocked: false,
      drawer308Opened: false,
      tookTape: false,
      tookStethoscope: false,
      ventOpened: false,
      tookRadio: false,
      tookEv1: false,
      bellTaped: false,
      hidSuccessfully: false,
      nurseDrawerOpened: false,
      tookKeycard: false,
      tookXrayA: false,
      sawSchedule: false,
      pcUnlocked: false,
      stairDoorUnlocked: false,
      enteredAct2: false,
      // Act 2
      powerDoorUnlocked: false,
      tookAlcohol: false,
      tookCotton: false,
      tookMortar: false,
      wipedPrescription: false,
      pharmacyCabinetUnlocked: false,
      tookPills: false,
      tookUvSpray: false,
      tookEv2: false,
      xrayArchiveOpened: false,
      tookXrayB: false,
      xraySolved: false,
      labDoorUnlocked: false,
      sawLabTerminal: false,
      fridgeOpened: false,
      tookBioBarcode: false,
      // Act 3
      enteredAct3: false,
      druggedCoffee: false,
      guardAsleep: false,
      tookHighKeycard: false,
      sawCctvReplay: false,
      tookEv3: false,
      directorDoorUnlocked: false,
      safeUnlocked: false,
      tookAdminKeycard: false,
      tookLinmoDossier: false,
      tookRedFilter: false,
      tookEv4: false,
      wristbandSpoofed: false,
      // Act 4
      enteredAct4: false,
      enteredR13: false,
      tookNitrogen: false,
      tookCutters: false,
      r13FilterMounted: false,
      zhouExposed: false,
      zhouAlarmTriggered: false,
      tookEv5: false,
      padlockFrozen: false,
      sideDoorUnlocked: false,
      dockGateUnlocked: false,
      evidenceUploaded: false
    }
  };
}

let state = createInitialState();
let guardSequenceRunning = false;
let stealthTimerId = null;
let stealthDeadline = 0;
let ecgIntervalId = null;
let bellIntervalId = null;
let titleAnimId = null;
let typeTimerId = null;
let pcPinBuffer = '';
let pcActiveTab = 'archive';

// ===== DOM Elements =====
const elTitleScreen = document.getElementById('title-screen');
const elLoadingScreen = document.getElementById('loading-screen');
const elLoadTitle = document.getElementById('load-title');
const elLoadRingArc = document.getElementById('load-ring-arc');
const elLoadPct = document.getElementById('load-pct');
const elLoadStatus = document.getElementById('load-status');
const elBtnLoadRetry = document.getElementById('btn-load-retry');
const elSaveSlotCard = document.getElementById('save-slot-card');
const elBtnContinueSave = document.getElementById('btn-continue-save');
const elBtnStartGame = document.getElementById('btn-start-game');
const elUnlockedChapters = document.getElementById('unlocked-chapters');
const elUnlockedRow = document.getElementById('unlocked-chapters-row');
const elGameShell = document.getElementById('game-shell');
const elEndScreen = document.getElementById('end-screen');
const elSceneCanvas = document.getElementById('scene-canvas');
const elSceneFade = document.getElementById('scene-fade');
const elSceneNav = document.getElementById('scene-nav-bar');

const renderer = new SceneRenderer(elSceneCanvas);
let renderLoopId = null;

function startRenderLoop() {
  if (renderLoopId) return;
  const tick = (now) => {
    if (!elGameShell.classList.contains('hidden')) {
      renderer.render(state.scene, state, now);
    }
    renderLoopId = requestAnimationFrame(tick);
  };
  renderLoopId = requestAnimationFrame(tick);
}
const elRoomName = document.getElementById('hud-room-name');
const elClockTime = document.getElementById('hud-time');
const elWristband = document.getElementById('hud-wristband');
const elAlertBanner = document.getElementById('hud-alert-banner');
const elAlertText = document.getElementById('hud-alert-text');
const elAlertFill = document.getElementById('hud-alert-fill');
const elDangerVignette = document.getElementById('danger-vignette');
const elEvCount = document.getElementById('hud-evidence-count');
const elInvGrid = document.getElementById('inventory-grid');
const elBtnInspect = document.getElementById('btn-inspect-item');
const elBtnCombine = document.getElementById('btn-combine-item');
const elSelectedBanner = document.getElementById('selected-item-banner');
const elSelectedName = document.getElementById('selected-item-name');
const elSpeaker = document.getElementById('dialogue-speaker');
const elDialogueText = document.getElementById('dialogue-text');
const elModalBackdrop = document.getElementById('modal-backdrop');
const elModalTitle = document.getElementById('modal-title');
const elModalBody = document.getElementById('modal-body');

// ===== Title Screen ECG Canvas Animation =====
function startTitleEcg() {
  const canvas = document.getElementById('title-ecg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const midY = canvas.height / 2;
  let x = 0;
  const points = new Array(canvas.width).fill(midY);

  function getWaveY(step) {
    const phase = step % 130;
    if (phase === 60) return midY - 4;
    if (phase === 64) return midY + 4;
    if (phase === 68) return midY - 22;
    if (phase === 72) return midY + 18;
    if (phase === 76) return midY - 8;
    if (phase === 82) return midY;
    if (phase > 92 && phase < 104) return midY - 4;
    return midY + (Math.random() - 0.5) * 0.9;
  }

  function frame() {
    for (let i = 0; i < 2; i++) {
      points[x] = getWaveY(x);
      x = (x + 1) % canvas.width;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.strokeStyle = '#c9a25e';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < canvas.width; i++) {
      const dist = (x - i + canvas.width) % canvas.width;
      if (dist > 200) continue;
      if (i === 0 || ((x - (i - 1) + canvas.width) % canvas.width) > 200) {
        ctx.moveTo(i, points[i]);
      } else {
        ctx.lineTo(i, points[i]);
      }
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.fillStyle = '#f2dfb8';
    ctx.arc(x, points[(x - 1 + canvas.width) % canvas.width], 2.5, 0, Math.PI * 2);
    ctx.fill();

    titleAnimId = requestAnimationFrame(frame);
  }
  frame();
}

// ===== Dialogue & Clues =====
function say(text, speaker = '林默（内心）', style = 'normal') {
  elSpeaker.textContent = speaker;
  elSpeaker.className = 'dialogue-speaker';
  if (style === 'radio') elSpeaker.classList.add('speaker-radio');
  if (style === 'danger') elSpeaker.classList.add('speaker-danger');

  if (typeTimerId) clearInterval(typeTimerId);
  elDialogueText.textContent = '';
  let idx = 0;
  typeTimerId = setInterval(() => {
    idx += 2;
    elDialogueText.textContent = text.slice(0, idx);
    if (idx >= text.length) {
      elDialogueText.textContent = text;
      clearInterval(typeTimerId);
      typeTimerId = null;
    }
  }, 18);
}

function addClue(title, text) {
  if (!state.clues.some((c) => c.title === title)) {
    state.clues.push({ title, text });
  }
}

function addItem(itemId) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
    renderInventory();
  }
}

function removeItem(itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
    state.combineMode = false;
  }
  renderInventory();
}

function addEvidence(evId) {
  if (!state.evidences.includes(evId)) {
    state.evidences.push(evId);
    sound.playEvidence();
    elEvCount.textContent = String(state.evidences.length);
  }
}

function updateObjective() {
  // Top spoiler objective bar intentionally removed; hints live behind the Math Hint Gate.
}

// ===== Render Scene & Navigation =====
function renderAll() {
  const meta = ROOM_META[state.scene] || { name: '白塔疗养院', time: '01:00' };
  elRoomName.textContent = meta.name;
  elClockTime.textContent = state.flags.enteredAct2
    ? meta.time
    : state.flags.stairDoorUnlocked
      ? '01:28'
      : meta.time;
  elEvCount.textContent = String(state.evidences.length);

  if (state.flags.wristbandSpoofed) {
    elWristband.className = 'wb-stamp status-spoofed';
    elWristband.querySelector('.wb-text').textContent = 'NO.047 · 污染报废';
  } else if (state.stealthActive || state.flags.stairDoorUnlocked) {
    elWristband.className = 'wb-stamp status-danger';
    elWristband.querySelector('.wb-text').textContent = state.flags.stairDoorUnlocked
      ? 'NO.047 · VIP'
      : 'NO.047 · 警戒';
  } else {
    elWristband.className = 'wb-stamp status-normal';
    elWristband.querySelector('.wb-text').textContent = 'NO.047 · 待检';
  }

  renderer.hoveredSpotId = null;
  renderNavBar();
  renderInventory();
  updateObjective();
  if (!elGameShell.classList.contains('hidden')) {
    saveGameState();
  }
}

function renderNavBar() {
  const navs = [];
  if (state.scene === 'r01_transom') {
    navs.push({ label: '← 退回 307 病房', action: () => gotoScene('r01') });
  } else if (state.scene === 'r01' && state.flags.door307Unlocked) {
    navs.push({ label: '走出 307 → 3F 东走廊', action: () => gotoScene('r02') });
  } else if (state.scene === 'r02_locker') {
    if (state.lockerEvent !== 'passing') {
      navs.push({ label: '推开柜门 → 返回 3F 走廊', action: () => gotoScene('r02') });
    }
  } else if (state.scene === 'r03') {
    navs.push({ label: '← 退出 308 返回走廊', action: () => exitRoom308() });
  } else if (state.scene === 'r03_drawer') {
    navs.push({ label: '← 返回 308 病房', action: () => gotoScene('r03') });
  } else if (state.scene === 'r04') {
    navs.push({ label: '← 撤回 3F 东走廊', action: () => gotoScene('r02') });
  } else if (state.scene === 'r04_drawer') {
    navs.push({ label: '← 返回 3F 护士站', action: () => gotoScene('r04') });
  } else if (state.scene === 'r02') {
    if (!state.stealthActive) {
      navs.push({ label: '← 返回 307 病房', action: () => gotoScene('r01') });
    }
    if (state.flags.stairDoorUnlocked) {
      navs.push({
        label: state.flags.enteredAct2 ? '↓ 返回 2F 候诊大厅' : '▸ 冲入 2F 安全楼梯门（进入第二幕）',
        cls: 'nav-escape',
        action: () => enterAct2FromStairs()
      });
    }
  } else if (state.scene === 'r05') {
    navs.push({ label: '↑ 返回 3F 走廊', action: () => gotoScene('r02') });
  } else if (state.scene === 'r06' || state.scene === 'r08' || state.scene === 'r09' || state.scene === 'r07') {
    navs.push({ label: '← 返回 2F 候诊大厅', action: () => gotoScene('r05') });
  } else if (state.scene === 'r06_cabinet') {
    navs.push({ label: '← 合上药柜返回西药房', action: () => gotoScene('r06') });
  } else if (state.scene === 'r08_archive') {
    navs.push({ label: '← 合上抽屉返回放射科', action: () => gotoScene('r08') });
  } else if (state.scene === 'r07_fridge_view') {
    navs.push({ label: '← 关上冷藏柜返回化验室', action: () => gotoScene('r07') });
  } else if (state.scene === 'r10_hall') {
    navs.push({ label: '← 返回 2F 候诊大厅', action: () => gotoScene('r05') });
  } else if (state.scene === 'r10_lift_plate' || state.scene === 'r10' || state.scene === 'r11') {
    navs.push({ label: '← 退回行政走廊', action: () => gotoScene('r10_hall') });
  } else if (state.scene === 'r11_desk_view') {
    navs.push({ label: '← 退回院长办公室', action: () => gotoScene('r11') });
  } else if (state.scene === 'r11_painting_view') {
    navs.push({ label: '← 退回院长办公室', action: () => gotoScene('r11') });
    if (state.inventory.includes('red_filter') || state.flags.tookEv4) {
      navs.push({
        label: state.paintingFilterOn ? '○ 移开红光滤镜' : '◉ 罩上红色光学滤镜',
        cls: !state.flags.tookEv4 ? 'nav-escape' : '',
        action: () => applyOrTogglePaintingFilter()
      });
    }
  } else if (state.scene === 'r11_safe') {
    navs.push({ label: '← 合上柜门退回办公室', action: () => gotoScene('r11') });
  } else if (state.scene === 'r12') {
    navs.push({ label: '↑ 乘污物梯返回 2F 行政走廊', action: () => gotoScene('r10_hall') });
  } else if (state.scene === 'r13') {
    navs.push({ label: '← 退回 B1 污物通道', action: () => gotoScene('r12') });
    if (state.flags.r13FilterMounted) {
      navs.push({
        label: state.r13RedLightOn ? '○ 无影灯切回蓝白光' : '◉ 无影灯切至红光',
        action: () => toggleR13LampSpectrum()
      });
    }
  } else if (state.scene === 'r13_cryo') {
    navs.push({ label: '← 合上转运箱返回手术室', action: () => gotoScene('r13') });
  } else if (state.scene === 'r14') {
    navs.push({ label: '← 返回 VIP 预备手术室', action: () => gotoScene('r13') });
  }

  elSceneNav.innerHTML = '';
  navs.forEach((n) => {
    const btn = document.createElement('button');
    btn.className = `nav-pill ${n.cls || ''}`;
    btn.textContent = n.label;
    btn.addEventListener('click', () => {
      sound.playClick();
      n.action();
    });
    elSceneNav.appendChild(btn);
  });
}

let transitionTimer = null;
const prefetchedComicGroups = new Set();

function warmEndingComicsForScene(sceneId) {
  const map = {
    r03: ['end_bad_caught_1', 'end_bad_caught_2', 'end_bad_caught_3'],
    r13: ['end_bad_zhou_1', 'end_bad_zhou_2', 'end_bad_zhou_3'],
    r14: ['end_true_1', 'end_true_2', 'end_true_3', 'end_normal_1', 'end_normal_2', 'end_normal_3']
  };
  const list = map[sceneId];
  if (!list || prefetchedComicGroups.has(sceneId)) return;
  prefetchedComicGroups.add(sceneId);
  list.forEach((name) => {
    const im = new Image();
    im.src = `assets/endings/${name}.webp?v=20261212c`;
  });
}

function gotoScene(sceneId) {
  warmEndingComicsForScene(sceneId);
  if (state.scene === sceneId) {
    renderAll();
    return;
  }
  if (transitionTimer) clearTimeout(transitionTimer);
  elSceneFade.classList.add('fading');
  transitionTimer = setTimeout(() => {
    state.scene = sceneId;
    renderAll();
    elSceneFade.classList.remove('fading');
    transitionTimer = null;
  }, 160);
}

// ===== Inventory Rendering & Interaction =====
function renderInventory() {
  elInvGrid.innerHTML = '';
  const totalSlots = Math.max(6, state.inventory.length + 1);

  for (let i = 0; i < totalSlots; i++) {
    const itemId = state.inventory[i];
    const slot = document.createElement('div');
    if (!itemId) {
      slot.className = 'inv-slot empty';
      elInvGrid.appendChild(slot);
      continue;
    }

    const item = ITEMS[itemId];
    slot.className = 'inv-slot';
    if (state.selectedItem === itemId) {
      slot.classList.add('selected');
    } else if (state.combineMode && state.selectedItem) {
      slot.classList.add('combine-target');
    }
    slot.title = item.name;
    slot.innerHTML = `
      <div class="inv-icon">${item.icon}</div>
      <div class="inv-label">${item.name}</div>
    `;
    slot.addEventListener('click', () => onInventorySlotClick(itemId));
    slot.addEventListener('dblclick', () => {
      state.selectedItem = itemId;
      state.combineMode = false;
      renderInventory();
      openInspectModal(itemId);
    });
    elInvGrid.appendChild(slot);
  }

  const hasSel = Boolean(state.selectedItem);
  elBtnInspect.disabled = !hasSel;
  elBtnCombine.disabled = !hasSel || state.inventory.length < 2;
  elBtnCombine.classList.toggle('active-mode', state.combineMode);
  elBtnCombine.textContent = state.combineMode ? '点选另一物品' : '组合';

  if (hasSel) {
    elSelectedBanner.classList.remove('hidden');
    elSelectedName.textContent = ITEMS[state.selectedItem].name;
  } else {
    elSelectedBanner.classList.add('hidden');
  }
}

function onInventorySlotClick(itemId) {
  if (state.combineMode && state.selectedItem && state.selectedItem !== itemId) {
    sound.playItemSelect(itemId);
    attemptCombine(state.selectedItem, itemId);
    return;
  }
  if (state.selectedItem === itemId) {
    sound.playClick();
    state.selectedItem = null;
    state.combineMode = false;
  } else {
    sound.playItemSelect(itemId);
    state.selectedItem = itemId;
    state.combineMode = false;
    say(`已手持【${ITEMS[itemId].name}】。点击画面使用它，或点下方「检视/拆分」「组合」。`);
  }
  renderInventory();
}

function attemptCombine(idA, idB) {
  state.combineMode = false;
  renderInventory();
  openWorkbenchAssembly(idA, idB, {
    openModal,
    closeModal,
    onCraftSuccess: (recipe) => {
      removeItem(idA);
      removeItem(idB);
      addItem(recipe.result);
      state.selectedItem = recipe.result;
      say(recipe.message);
      renderInventory();
    }
  });
}

// ===== Canvas Pointer Hit-Testing & Hover Reticles =====
elSceneCanvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const { x, y } = renderer.clientToLogical(e.clientX, e.clientY);
  const hit = hitTestHotspot(state.scene, state, x, y);
  renderer.hoveredSpotId = hit ? hit.id : null;
  elSceneCanvas.style.cursor = hit ? 'pointer' : 'default';
});

elSceneCanvas.addEventListener('pointerleave', () => {
  renderer.hoveredSpotId = null;
  elSceneCanvas.style.cursor = 'default';
});

elSceneCanvas.addEventListener('click', (e) => {
  const { x, y } = renderer.clientToLogical(e.clientX, e.clientY);
  const hit = hitTestHotspot(state.scene, state, x, y);
  if (hit) {
    renderer.addRipple(x, y, hit.danger ? '#d94852' : '#d6b26f');
    handleSpotClick(hit.id);
  } else {
    sound.playSoftTap();
    renderer.addRipple(x, y, 'rgba(201, 162, 94, 0.45)');
    renderer.triggerPulse();
  }
});

function handleSpotClick(spot) {
  const f = state.flags;
  const held = state.selectedItem;

  switch (spot) {
    // ----- R01: Room 307 -----
    case 'r01_window':
      sound.playGlassKnock();
      say('双层防弹玻璃外焊死了粗钢筋，窗外是漆黑的深山树影。根本不可能从窗户逃走。');
      break;

    case 'r01_ecg':
      sound.playEcgBeep();
      say('心电监护仪显示着我的生命体征。上面贴着标签：“特级供体 047 · 严禁外伤”。');
      break;

    case 'r01_trash':
      if (!f.tookNote) {
        f.tookNote = true;
        sound.playTrashBin(true);
        addItem('prescription_note');
        addClue('307 垃圾桶处方笺', '012号留字：别喝蓝色液体，他在 308 病房床下留了东西。');
        say('你从垃圾桶里翻出一张【揉皱的处方笺】。');
        renderAll();
      } else {
        sound.playTrashBin(false);
        say('垃圾桶里只剩几个废弃棉球。');
      }
      break;

    case 'r01_pillow':
      if (!f.tookHanger) {
        f.tookHanger = true;
        sound.playFabricRustle(true);
        addItem('metal_hanger');
        say('掀开枕头，底下居然压着一只【金属衣架】。');
        renderAll();
      } else {
        sound.playFabricRustle(false);
        say('枕头底下已经空了。');
      }
      break;

    case 'r01_bedleg':
      if (!f.tookWasher) {
        f.tookWasher = true;
        sound.playScrewUnscrew();
        addItem('metal_washer');
        say('床脚支架的螺栓松了，你顺手拧下一块坚硬扁平的【金属垫片】。');
        renderAll();
      } else {
        sound.playMetal();
        say('这根床脚的垫片已经被拆下来了。');
      }
      break;

    case 'r01_iv':
      if (!f.tookIvTube) {
        f.tookIvTube = true;
        sound.playIvTube(true);
        addItem('iv_tube');
        say('输液瓶里装着淡蓝色液体。你避开瓶口，扯下了垂在架上的【输液软管】。');
        renderAll();
      } else {
        sound.playIvTube(false);
        say('淡蓝色药瓶散发着淡淡的化学苦味，还是别碰它。');
      }
      break;

    case 'r01_transom':
      sound.playVentRattle();
      gotoScene('r01_transom');
      if (!f.tookKey307) {
        say('踮脚透过门上气窗向下望去——门外医疗推车把手上，挂着一把黄铜色的【307应急钥匙】。');
      } else {
        say('门外走廊空无一人，推车把手已经空了。');
      }
      break;

    case 'transom_key':
      if (held === 'hook_pole') {
        f.tookKey307 = true;
        sound.playHookPoleReach();
        removeItem('hook_pole');
        addItem('key_307');
        state.selectedItem = 'key_307';
        say('稳住呼吸……成了！【带钩长杆】稳稳勾住了挂环，你拿到了【307应急钥匙】！');
        renderAll();
      } else if (held === 'bent_wire') {
        sound.playMetal();
        say('这截【细铁丝】太短，还差了大半臂的距离。');
      } else if (held === 'iv_tube') {
        sound.playIvTube(false);
        say('光靠软管勾不住钥匙环。');
      } else {
        sound.playVentRattle();
        say('气窗太窄太高，光靠手根本够不到门外的推车。');
      }
      break;

    case 'r01_door':
      if (f.door307Unlocked) {
        sound.playDoorOpen();
        gotoScene('r02');
        say('你轻轻拉开门缝，侧身滑入阴暗寂静的 3F 东侧走廊。');
      } else if (held === 'key_307') {
        f.door307Unlocked = true;
        sound.playKeyUnlock();
        removeItem('key_307');
        say('“咔哒”一声轻响，【307应急钥匙】打开了反锁的钢门！再次点击门即可进入 3F 走廊。');
        renderAll();
      } else {
        sound.playLockedDoor();
        say('沉重的钢门从外面锁死了，门内侧没有把手，只有一个黄铜应急钥匙孔。');
      }
      break;

    // ----- R02: 3F Corridor -----
    case 'r02_to_307':
      if (state.stealthActive) {
        sound.playError();
        say('来不及退回 307 关门了，护工就在走廊那头！快躲进旁边的【金属杂物柜】！', '林默（紧急）', 'danger');
        return;
      }
      sound.playDoorOpen();
      gotoScene('r01');
      say('你退回了 307 隔离病房。');
      break;

    case 'r02_to_308':
      if (state.stealthActive) {
        sound.playError();
        say('护工正朝 308 走来！现在进 308 就是自投罗网，快躲进【杂物柜】！', '林默（紧急）', 'danger');
        return;
      }
      if (state.orderlyAt === 'r03') {
        sound.playError();
        say('门里传来护工烦躁的咒骂声，他正在里面修呼叫铃！趁现在快去右边的【3F 护士站】！');
        return;
      }
      sound.playDoorOpen();
      gotoScene('r03');
      say('你溜进了没人住的 308 空病房，空气里弥漫着陈旧消毒水的味道。');
      break;

    case 'r02_locker':
      sound.playLockerDoor();
      if (state.stealthActive) {
        stopStealthCountdown();
        state.lockerEvent = 'passing';
        renderer.startLockerPass();
        gotoScene('r02_locker');
        say('你闪身钻进杂物柜扣紧柜门！透过百叶窗缝，沉重的脚步声和手电光由远及近……', '林默（屏息）', 'danger');

        setTimeout(() => {
          sound.playHeartbeat();
          say('“妈的，308 这破屋子没人怎么呼叫铃响个没完……老子刚泡好的茶！”', '巡逻护工（走廊外）', 'danger');
        }, 1400);

        setTimeout(() => {
          sound.playDoorOpen();
          state.lockerEvent = 'idle';
          state.orderlyAt = 'r03';
          state.flags.hidSuccessfully = true;
          stopCallBellLoop();
          addClue('调虎离山成功', '护工已被粘死的呼叫铃引去 308 室检修，3F 护士站此刻无人看守！');
          renderAll();
          say('“砰”的一声，护工走进了 308 病房！走廊安全了，快推开柜门潜入【3F 护士站】！');
        }, 4300);
      } else {
        state.lockerEvent = 'idle';
        gotoScene('r02_locker');
        say('金属杂物柜内部空间刚好能藏下一个人，透过百叶窗缝可以清楚看到走廊动静。');
      }
      break;

    case 'r02_to_nurse':
      if (state.stealthActive) {
        sound.playError();
        say('护工正迎面走过来！快先躲进左边的【杂物柜】！', '林默（紧急）', 'danger');
        return;
      }
      if (state.orderlyAt === 'nurse') {
        sound.playHeartbeat();
        say('那个手持电击棍的巡逻护工正死死盯着走廊！硬闯必被抓，必须先去 308 想办法把他引开！', '林默（警告）', 'danger');
      } else {
        sound.playFootstepsSneak();
        gotoScene('r04');
        say('你趁着护工在 308 修铃，猫着腰溜进了无人的 3F 护士站！得抓紧时间搜寻线索并解锁 2F 楼梯门。');
      }
      break;

    case 'r02_stair_door':
      if (state.stealthActive) {
        sound.playMagLockDenied();
        say('楼梯门还锁着！先躲进【杂物柜】！', '林默（紧急）', 'danger');
        return;
      }
      if (f.stairDoorUnlocked) {
        enterAct2FromStairs();
      } else {
        sound.playMagLockDenied();
        say('通往 2F 的安全楼梯门亮着红灯，电磁锁已锁死。门禁控制权应该在【3F 护士站】的电脑里。');
      }
      break;

    // ----- R03: Empty Ward 308 & Drawer Close-up -----
    case 'r03_cabinet':
      sound.playDrawerSlide();
      f.drawer308Opened = true;
      gotoScene('r03_drawer');
      if (!f.tookTape || !f.tookStethoscope) {
        say('你拉开老旧的金属床头柜抽屉，借着微光打量里面残留的物件。');
      } else {
        say('床头柜抽屉已经空了。');
      }
      break;

    case 'r03_drawer_tape':
      f.tookTape = true;
      sound.playTapeRip();
      addItem('medical_tape');
      say('你从抽屉里拿走了一卷【医用宽胶带】。');
      renderAll();
      break;

    case 'r03_drawer_stethoscope':
      f.tookStethoscope = true;
      sound.playMetal();
      addItem('stethoscope');
      say('你从抽屉里收起了这副冰凉的【医用听诊器】。');
      renderAll();
      break;

    case 'r03_vent':
      if (!f.ventOpened) {
        if (held === 'metal_washer') {
          f.ventOpened = true;
          sound.playScrewUnscrew();
          say('金属垫片正好卡进一字槽口，四颗螺丝逐一松脱！通风口盖板被卸了下来。');
          renderAll();
        } else {
          sound.playVentRattle();
          say('金属通风口被四颗一字螺丝拧得死死的，徒手抠不开。');
        }
      } else if (!f.tookRadio) {
        f.tookRadio = true;
        sound.playRadioVoice('radio_01_r03_first');
        addItem('walkie_talkie');
        addClue('019号（对讲机）', '3 号频道里有个自称被困在下层的声音，提到护士站的护工绝不会轻易离开岗位，除非病房呼叫系统出了大动静。');
        say(
          '“滋滋……喂？307的新面孔？小点声，我被困在下面。护士站那个护工死守着电脑，除非有病房的呼叫铃一直响个不停，否则他绝不会离开……”',
          '019号（对讲机）',
          'radio'
        );
        renderAll();
      } else {
        sound.playVentRattle();
        say('黑漆漆的通风管道深不见底，里面已经空了。');
      }
      break;

    case 'r03_loose_tile':
      if (!f.tookEv1) {
        if (held === 'metal_washer') {
          f.tookEv1 = true;
          sound.playTilePry();
          addEvidence('ev_012_tag');
          addClue('隐藏罪证 #1', '从 308 床下墙砖暗洞找到 012 号失踪者周晓琳的刻字名牌。');
          say('你撬开松动的墙砖，暗洞里藏着一枚背面刻满求救字迹的【012号病患名牌】！（已收入罪证 1/5）');
          renderAll();
        } else {
          sound.playTileTap();
          say('这块墙砖边缘已经裂开翘起，后面似乎是空的，但光靠指甲抠不动。');
        }
      } else {
        sound.playTileTap();
        say('砖洞里已经空了。');
      }
      break;

    case 'r03_call_bell':
      if (f.bellTaped) {
        sound.playCallBell();
        say('呼叫铃正在走廊里刺耳地长鸣，脚步声很快就要过来了！', '林默（紧急）', 'danger');
      } else if (held === 'medical_tape') {
        f.bellTaped = true;
        sound.playTapeRip();
        removeItem('medical_tape');
        setTimeout(() => startCallBellLoop(), 280);
        say('你按下紧急呼叫键并用【医用宽胶带】交叉封死！警报铃开始持续长鸣——护工马上就会过来！', '林默（紧急）', 'danger');
        renderAll();
      } else {
        sound.playCallBell();
        say('按下按钮响了两秒，一松手铃声就停了。');
      }
      break;

    // ----- R04: Nurses' Station & Office Drawer Close-up -----
    case 'r04_clipboard':
      f.sawSchedule = true;
      sound.playClipboardFlip();
      addClue('今夜手术排班表', 'NO.047（Rh阴性 · 全器官高匹配），预订手术时间：03:00，地点：B1-VIP01 手术室。');
      openScheduleModal();
      break;

    case 'r04_drawer':
      sound.playDrawerSlide();
      f.nurseDrawerOpened = true;
      gotoScene('r04_drawer');
      if (!f.tookKeycard || !f.tookXrayA) {
        say('你拉开沉重的铁皮办公抽屉，里面静静躺着两样东西。');
      } else {
        say('护士台抽屉已经翻空了。');
      }
      break;

    case 'r04_drawer_keycard':
      f.tookKeycard = true;
      sound.playPickup();
      addItem('low_keycard');
      addClue('低级门禁卡', '从护士站抽屉取得 LV.1 职员门禁卡，标注限 2F 设备区通行。');
      say('你拿起了抽屉里的【低级门禁卡】。');
      renderAll();
      break;

    case 'r04_drawer_xray':
      f.tookXrayA = true;
      sound.playPaper();
      addItem('xray_a');
      addClue('X光残片A', '撕裂的半张胸片，边角隐约有刻痕。');
      say('你收起了那张撕裂的【X光残片A】。');
      renderAll();
      break;

    case 'r04_computer':
      sound.playComputerWake();
      openComputerModal();
      break;

    // ===== ACT 2: R05 2F Lobby & Hub =====
    case 'r05_to_r06':
      sound.playDoorOpen();
      gotoScene('r06');
      say('你推门步入气味刺鼻的 2F 西药房，墙上挂着一把带密码锁的管制药柜。');
      break;

    case 'r05_to_r08':
      sound.playDoorOpen();
      gotoScene('r08');
      say(state.power.b ? '2F 放射科的观片灯箱正泛着惨白的冷光。' : '2F 放射科漆黑阴冷，墙上的观片灯箱没有通电。');
      break;

    case 'r05_to_r09':
      if (f.powerDoorUnlocked) {
        sound.playDoorOpen();
        gotoScene('r09');
        say('你走进闷热潮湿的 2F 配电设备间，备用发电机低沉地运转着。');
      } else if (held === 'low_keycard') {
        f.powerDoorUnlocked = true;
        sound.playCardSwipe(true);
        say('刷卡“滴”声通过！你解锁并推开了【2F 配电设备间】的厚重铁门。');
        gotoScene('r09');
      } else {
        sound.playCardSwipe(false);
        say('厚重铁门旁的感应器亮着红灯，需要 2F 设备区门禁卡才能开启。');
      }
      break;

    case 'r05_to_r07':
      if (f.labDoorUnlocked) {
        sound.playDoorOpen();
        gotoScene('r07');
        say('冷气扑面——你潜入了 2F 检验化验室，左侧工作台上的手环终端泛着微光。');
      } else {
        openPinKeypadModal({
          title: '2F 检验化验室 · 门禁密码锁',
          subtitle: 'LAB-2F ACCESS LOCK',
          expectedPin: '7184',
          openModal,
          closeModal,
          onSuccess: () => {
            f.labDoorUnlocked = true;
            addClue('化验室已解锁', '使用 X 光胸片叠影密码 7184 打开了 2F 检验化验室。');
            say('电磁锁清脆弹开！你推开了【2F 检验化验室】的大门。');
            gotoScene('r07');
          }
        });
      }
      break;

    case 'r05_cctv':
      sound.playClick();
      if (state.power.a) {
        say('天花板角落的监控摄像头亮着刺眼的红点，正死死覆盖着大厅与前方闸机。');
      } else {
        say('配电间断电后，这枚监控探头的红灯已经彻底熄灭了。');
      }
      break;

    case 'r05_gate':
      if (state.power.a && !f.guardAsleep) {
        sound.playMagLockDenied();
        say('头顶的监控探头正亮着红灯，前方闸机扫描手环后报红：『供体 047 禁止越界』！监控开着硬闯必会惊动保安。', '林默（警戒）', 'danger');
      } else if (!f.sawLabTerminal || !f.tookBioBarcode) {
        sound.playLockedDoor();
        say('监控虽然断电了，但不能盲目硬闯安保区——2F 检验化验室里一定还藏着关于手环和转运通道的关键线索。');
      } else if (!f.enteredAct3 && !state.inventory.includes('sleep_powder')) {
        sound.playLockedDoor();
        say('透过铁栅栏望去，前方安保监控室还亮着灯，值班保安正在里面。得先准备好能悄无声息放倒他的东西。');
      } else {
        enterAct3FromGate();
      }
      break;

    // ===== R06: 2F Pharmacy & Medicine Cabinet =====
    case 'r06_alcohol':
      f.tookAlcohol = true;
      sound.playBottleClink();
      addItem('alcohol_bottle');
      say('你从药房台面拿走了那瓶【75%医用酒精】。');
      renderAll();
      break;

    case 'r06_cotton':
      f.tookCotton = true;
      sound.playPaper();
      addItem('cotton_swabs');
      say('你收起了台面上的【医用棉签】。');
      renderAll();
      break;

    case 'r06_mortar':
      f.tookMortar = true;
      sound.playTileTap();
      addItem('mortar_pestle');
      say('你拿起了厚重的白瓷【瓷研钵】。');
      renderAll();
      break;

    case 'r06_prescription':
      if (held === 'alcohol_swab') sound.playAlcoholWipe();
      else sound.playPaper();
      openAlcoholWipeModal({
        hasAlcoholSwab: held === 'alcohol_swab',
        alreadyWiped: f.wipedPrescription,
        openModal,
        closeModal,
        onRevealed: () => {
          f.wipedPrescription = true;
          addClue('西药房药柜密码', '用酒精棉签擦去油性黑墨后，处方单显露出药柜密码：4926。');
          say('黑色墨迹被酒精溶解，处方单上清晰显露出药柜密码：4926！');
        }
      });
      break;

    case 'r06_cabinet':
      if (f.pharmacyCabinetUnlocked) {
        sound.playLockerDoor();
        gotoScene('r06_cabinet');
        say(!f.tookPills || !f.tookUvSpray ? '你打开管制药柜门，查看隔板上摆放的药剂。' : '管制药柜隔板已经空了。');
      } else {
        openPinKeypadModal({
          title: '西药房管制药柜 · 密码锁',
          subtitle: 'PHARMACY VAULT',
          expectedPin: '4926',
          openModal,
          closeModal,
          onSuccess: () => {
            f.pharmacyCabinetUnlocked = true;
            say('密码正确！管制药柜弹开，你凑近查看里面的管制药物。');
            gotoScene('r06_cabinet');
          }
        });
      }
      break;

    case 'r06_cab_pills':
      f.tookPills = true;
      sound.playBottleClink();
      addItem('sleeping_pills');
      say('你从药柜左侧拿走了棕色药瓶【强效氯硝西泮】。');
      renderAll();
      break;

    case 'r06_cab_spray':
      f.tookUvSpray = true;
      sound.playMetal();
      addItem('uv_spray');
      say('你从药柜右侧取下了金属喷瓶【荧光显影喷雾】。');
      renderAll();
      break;

    case 'r06_invoice':
      if (f.tookEv2) {
        sound.playPaper();
        openUvInvoiceModal();
      } else if (held === 'uv_spray') {
        f.tookEv2 = true;
        sound.playSprayHiss();
        addEvidence('ev_pharmacy');
        addClue('隐藏罪证 #2', '荧光显影喷雾还原出空白出库单上的违禁记忆阻断剂与麻醉剂走私账单！');
        openUvInvoiceModal();
        say('荧光显影剂落下，空白纸面浮现出幽蓝色的非法麻醉剂走私账单！（已收入罪证 2/5）');
        renderAll();
      } else {
        sound.playPaper();
        say('一张表面空白的药房出库单，在冷光下纸面隐约有些特殊的反光涂层。');
      }
      break;

    // ===== R08: 2F Radiology X-Ray Room & Archive Drawer =====
    case 'r08_archive':
      sound.playDrawerSlide();
      f.xrayArchiveOpened = true;
      gotoScene('r08_archive');
      say(f.tookXrayB ? '放射科归档抽屉里只剩几张泛黄的旧牛皮纸袋。' : '你拉开生锈的胶片归档抽屉，里面静静躺着半张撕裂的胸片。');
      break;

    case 'r08_archive_xrayb':
      f.tookXrayB = true;
      sound.playPaper();
      addItem('xray_b');
      say('你从归档抽屉取出了右侧的【X光残片B】。');
      renderAll();
      break;

    case 'r08_lightbox':
      if (!state.power.b) {
        sound.playClick();
        say('观片灯箱开关按下去毫无反应，这条线路目前处于断电状态。');
      } else if (f.xraySolved) {
        sound.playClick();
        openXrayAlignModal({ alreadySolved: true, openModal, closeModal, onSolved: () => {} });
      } else if (state.inventory.includes('xray_a') && state.inventory.includes('xray_b')) {
        sound.playFilmSlide();
        openXrayAlignModal({
          alreadySolved: false,
          openModal,
          closeModal,
          onSolved: () => {
            f.xraySolved = true;
            addClue('化验室门禁密码', '将 X光残片A 与 X光残片B 在通电灯箱对齐后，透光显影出密码：7184。');
            say('两半胸片在观片灯箱上严丝合缝！肋骨阴影透光拼出了四位密码：7184！');
          }
        });
      } else if (state.inventory.includes('xray_a') || state.inventory.includes('xray_b')) {
        sound.playClick();
        say('灯箱已经亮起，但手里目前只有半张撕裂的胸片，拼不出完整影像。');
      } else {
        sound.playClick();
        say('通电后的观片灯箱泛着均匀惨白的冷光，适合用来透视 X 光胶片。');
      }
      break;

    // ===== R09: 2F Power Room =====
    case 'r09_panel':
      openBreakerPanelModal({
        powerState: state.power,
        openModal,
        onPowerChanged: (key, isOn) => {
          if (key === 'a' && !isOn) {
            addClue('2F 监控已断开', '配电间切断了 A 路供电，2F 走廊监控摄像头已停止工作。');
            say('A 路断开！2F 走廊监控摄像头已经熄灭，大厅传来了值班保安烦躁拍打监控台的闷响。');
          } else if (key === 'b' && isOn) {
            addClue('放射科灯箱已通电', 'B 路已接通供电，2F 放射科观片灯箱与化验室恢复电力。');
            say('B 路供电恢复！隔壁放射科方向传来灯管启动的轻微嗡鸣。');
          } else if (key === 'c' && isOn) {
            addClue('B1 升降机已通电', 'C 路（60kW）已接通，行政走廊右侧的 B1 污物隔离升降机恢复电力待命。');
            say('C 路供电接通！行政走廊尽头的 B1 污物隔离升降机传来钢缆启动的低沉轰鸣。');
          }
          renderAll();
        }
      });
      break;

    // ===== R07: 2F Clinical Lab =====
    case 'r07_terminal': {
      sound.playComputerWake();
      const firstSeen = !f.sawLabTerminal;
      f.sawLabTerminal = true;
      addClue('手环写入终端情报', '篡改手环状态需【化验室管理员密钥卡】（在 2F 行政区沈院长办公室）；烈性污染报废体将直通 B1 污物隔离电梯。');
      openWristbandSpoofModal({
        hasAdminKey: state.inventory.includes('admin_keycard'),
        hasBioBarcode: state.inventory.includes('biohazard_barcode'),
        alreadySpoofed: f.wristbandSpoofed,
        openModal,
        closeModal,
        onSpoofSuccess: () => {
          f.wristbandSpoofed = true;
          addClue('手环已伪造为烈性污染报废', '电子手环 NO.047 已被强制覆写为「报废：烈性病原体污染」，可触发 B1 污物隔离升降机自动放行协议！');
          say('蜂鸣声骤然变调！你的手环已被改写为【报废：烈性病原体污染】！去配电间给 C 路通电，就能坐 B1 污物隔离升降机直通地下了！', '林默（孤注一掷）', 'radio');
          renderAll();
        }
      });
      if (firstSeen) {
        say('“原内部员工工号 A-0█”……我以前真的在这里工作过？！要想改写手环，必须潜入 2F 行政安保区和院长办公室！', '林默（震惊）', 'danger');
      }
      break;
    }

    case 'r07_fridge':
      f.fridgeOpened = true;
      sound.playDoorOpen();
      gotoScene('r07_fridge_view');
      if (!f.tookBioBarcode) {
        say('刺骨白雾顺着门缝涌出——一排排暗红血样试管中间，赫然贴着一枚黄黑色的【污染血样条码】！');
      } else {
        say('冷藏柜里冷雾弥漫，一排排带编号的深红血样试管令人不寒而栗，报废污染条码已经被撕下了。');
      }
      break;

    case 'r07_fridge_barcode':
      if (!f.tookBioBarcode) {
        f.tookBioBarcode = true;
        sound.playTapeRip();
        addItem('biohazard_barcode');
        addClue('污染血样条码', '从化验室冷藏柜撕下「烈性病原体污染 · 立即报废转运 B1」的废弃血样条码。');
        say('你小心翼翼撕下了中层架子上那枚黄黑色的【污染血样条码】，金属隔板上留下一道白霜。');
        renderAll();
      }
      break;

    // ===== ACT 3: R10_HALL Administration & Security Hallway =====
    case 'r10_coffee':
      if (f.druggedCoffee) {
        sound.playGlassKnock();
        say('滚烫的黑咖啡里已经悄无声息溶入了【无味催眠药粉】，表面看不出任何端倪。');
      } else if (held === 'sleep_powder') {
        f.druggedCoffee = true;
        sound.playPowderPour();
        removeItem('sleep_powder');
        addClue('热咖啡已下药', '已将无味催眠药粉溶入监控室外茶几上的热咖啡中。');
        say('你将【无味催眠药粉】轻轻抖入热咖啡，药粉遇热瞬间化得无影无踪。现在只要引保安出来端走这杯咖啡……');
        renderAll();
      } else {
        sound.playGlassKnock();
        say('茶几上摆着一杯还冒着热气的黑咖啡，杯身印着值班安保室编号。');
      }
      break;

    case 'r10_bell':
      sound.playServiceBell();
      if (f.guardAsleep) {
        say('清脆的铜铃在走廊里荡开回声，倒在门缝前的保安却纹丝不动，鼾声震天。');
      } else if (f.druggedCoffee) {
        if (guardSequenceRunning) return;
        guardSequenceRunning = true;
        say('“叮——！”你按响墙上的黄铜呼叫铃，迅速闪身贴紧走廊暗处……', '林默（屏息）', 'danger');
        setTimeout(() => {
          state.guardCutsceneStage = 'grab';
          renderer.triggerGuardCutsceneTransition('r10_hall', false);
          sound.playDoorOpen();
          sound.playFootstepsSneak();
          renderAll();
          say('监控室门猛地推开！值班保安骂骂咧咧探出身，伸手抓起茶几上的热咖啡：“谁大晚上乱按铃？算了，先喝口提提神……”', '值班保安', 'danger');
        }, 900);
        setTimeout(() => {
          state.guardCutsceneStage = 'drink';
          renderer.triggerGuardCutsceneTransition('r10_hall_guard_grab', false);
          sound.playCoffeeSip();
          renderAll();
          say('他靠着门框端起瓷杯大口灌下热咖啡，随即揉了揉额角喃喃道：“嘶……今天这咖啡后劲怎么这么冲，眼皮子直打架……”', '值班保安', 'danger');
        }, 2800);
        setTimeout(() => {
          state.guardCutsceneStage = 'collapse';
          renderer.triggerGuardCutsceneTransition('r10_hall_guard_drink', true);
          sound.playMugDrop();
          sound.playGuardCollapse();
          guardSequenceRunning = false;
          f.guardAsleep = true;
          addClue('安保监控室已失守', '值班保安喝下掺药热咖啡后已昏倒在监控室门前，咖啡洒了一地，监控室门大敞着。');
          renderAll();
          say('“哐当——咚！”瓷杯摔落在地溅起一滩黑咖啡，保安重重栽倒在门缝前彻底昏死！监控室的门敞开了，快进去！');
        }, 4800);
      } else {
        say('清脆的铃声刚落，门后传来保安不耐烦的吼声：“监控都断电了别瞎按铃，再吵我出来查岗了！”——没做准备别硬把他引出来。', '林默（退后）', 'danger');
      }
      break;

    case 'r10_sleeping_guard':
      sound.playSoftTap();
      say('值班保安仰面昏睡在湿冷的瓷砖上，呼吸沉重均匀，脚边翻倒的瓷杯还残余着一点咖啡渍。短时间内绝不会醒来。');
      break;

    case 'r10_to_security':
      if (!f.guardAsleep) {
        sound.playLockedDoor();
        say('厚重的安保门反锁着，门缝里透出监控屏冷光和保安踱步的脚步声，强行破门必被制服。', '林默（警戒）', 'danger');
      } else {
        sound.playDoorOpen();
        gotoScene('r10');
        say('你跨过门缝前昏睡的保安，闪身潜入安保监控室——满墙 CRT 屏幕闪烁着幽蓝雪花。');
      }
      break;

    case 'r10_to_director':
      if (f.directorDoorUnlocked) {
        sound.playDoorOpen();
        gotoScene('r11');
        say('沉重的红木双开门敞开，沈院长办公室里弥漫着昂贵雪茄与消毒液交织的压迫感。');
      } else if (held === 'high_keycard') {
        f.directorDoorUnlocked = true;
        sound.playCardSwipe(true);
        say('滴——绿灯亮起！【高级安保门禁卡】解开了沈院长办公室的加密门锁。');
        gotoScene('r11');
      } else {
        sound.playCardSwipe(false);
        say('气派的红木双开门配有 LV.3 行政加密刷卡锁，普通的低级门禁卡无法通过。');
      }
      break;

    case 'r10_b1_lift':
      sound.playFootstepsSneak();
      gotoScene('r10_lift_plate');
      if (state.power.c && f.wristbandSpoofed) {
        say('B1 污物升降机的手环感应区正亮着刺眼的放行脉冲光——抬起伪造好的手腕贴上去吧！');
      } else {
        say('你凑近这扇重型铅封钢门，仔细打量门板上的黄黑生化铭牌与下方的手环感应区。');
      }
      break;

    case 'r10_plate_sign':
      sound.playMetal();
      addClue('B1 污物升降机铭牌', '铭牌标注：独立供电回路 C 路（60 kW）；检测到「烈性病原体污染报废体」手环自动放行并驱离安保；正常供体严禁乘入。');
      say('黄黑警示铭牌写得一清二楚：独立回路 C 路（60 kW），仅对「烈性病原体污染报废体」自动放行并驱离安保。');
      break;

    case 'r10_plate_scanner':
      if (!state.power.c && !f.wristbandSpoofed) {
        sound.playLockedDoor();
        say('感应区玻璃彻底黑屏熄火——上方铭牌写着独立供电回路 C 路（60 kW），而且正常供体手环也不被放行。');
      } else if (!state.power.c) {
        sound.playLockedDoor();
        say('手环已经伪造为烈性污染报废状态，但感应器没有通电！得先回 2F 配电设备间开启【C 路（60kW）】。');
      } else if (!f.wristbandSpoofed) {
        sound.playMagLockDenied();
        say('感应器扫描你手腕后红灯狂闪拒载：『正常供体 047 · 严禁乘入污物隔离梯』！必须先回 2F 化验室改写手环状态。', '林默（受阻）', 'danger');
      } else {
        enterAct4FromLift();
      }
      break;

    // ===== R10: 2F Security Monitoring Room =====
    case 'r10_monitors':
      sound.playComputerWake();
      f.sawCctvReplay = true;
      addClue('监控录像：半年前的自己', 'ARCHIVE_2026-06-14 拍下穿白大褂、戴 A-09 工牌的林默深夜潜入档案室拷贝账本，被保安围捕注射逆行性记忆阻断剂。');
      openCctvReplayModal();
      break;

    case 'r10_guard_card':
      f.tookHighKeycard = true;
      sound.playPickup();
      addItem('high_keycard');
      addClue('高级安保门禁卡', '从监控控制台桌面顺走的 LV.3 门禁卡，可开启 2F 沈院长办公室。');
      say('你从空荡荡的监控控制台桌面拿起那张镶铜边的【高级安保门禁卡】。');
      renderAll();
      break;

    case 'r10_server_usb':
      f.tookEv3 = true;
      sound.playUsbPull();
      addEvidence('ev_cctv_usb');
      addClue('隐藏罪证 #3', '从监控主机背面拔出加密备份U盘：完整记录夜间无牌冷链车转运低温箱录像与半年前抓捕档案。');
      say('你俯身从服务器机箱背面拔下了闪着微光的【夜间冷链监控U盘】！（已收入罪证 3/5）');
      renderAll();
      break;

    // ===== R11: Director Shen's Office, Desk Close-up, Painting Close-up & Wall Safe =====
    case 'r11_lamp':
      sound.playFootstepsSneak();
      gotoScene('r11_desk_view');
      say('你俯身靠近绿玻璃台灯笼罩的红木办公桌——桌垫上摊着沈院长的私人备忘，右侧摆着半瓶琥珀色威士忌与水晶杯。');
      break;

    case 'r11_desk_memo':
      sound.playPaper();
      addClue('沈院长私人备忘', '1. 保险柜内红光滤镜片绝不可与白塔油画同时示人。 2. 047号（原A-09）阻断剂量加倍，03:00准时送入B1-VIP01。');
      say('“保险柜内红光滤镜片绝不可与白塔油画同时示人；047号（原A-09）阻断剂量加倍，03:00准时送入B1-VIP01”……沈院长果然把秘密藏在那幅画里！');
      break;

    case 'r11_desk_whiskey':
      sound.playGlassKnock();
      say('昂贵的切面水晶酒瓶和酒杯里还剩着琥珀色威士忌，冰块尚未化尽——沈院长刚离开不久，得速战速决。');
      break;

    case 'r11_safe':
      if (f.safeUnlocked) {
        sound.playLockerDoor();
        gotoScene('r11_safe');
        say(!f.tookAdminKeycard || !f.tookLinmoDossier || !f.tookRedFilter
          ? '沉重的钢门敞开着，昏暗的机械保险柜隔层里静静放着几件绝密物件。'
          : '机械保险柜隔层已经空空如也。');
      } else if (held === 'stethoscope') {
        sound.playStethoscopePlace();
        openStethoscopeSafeModal({
          openModal,
          closeModal,
          onUnlocked: () => {
            f.safeUnlocked = true;
            addClue('院长保险柜已破译', '用医用听诊器听音破译了沈院长办公室墙面机械保险柜（刻度 35-12-48）。');
            say('三道沉重钢栓应声缩回！墙面机械保险柜“轰”地弹开了一条门缝！');
            gotoScene('r11_safe');
          }
        });
      } else {
        sound.playMetal();
        say('嵌在红木墙板里的厚重机械转盘保险柜，没有任何电子按键——得找件能放大内部弹子落位微响的工具贴上去听。');
      }
      break;

    case 'r11_safe_admincard':
      f.tookAdminKeycard = true;
      sound.playPickup();
      addItem('admin_keycard');
      addClue('化验室管理员密钥卡', '沈院长保险柜里的红金双色硬件授权卡，可解锁 2F 化验室手环写入终端。');
      say('你拿起了保险柜左侧的红金【管理员密钥卡】！拿着它和污染血样条码回 2F 化验室，就能改写手环了！');
      renderAll();
      break;

    case 'r11_safe_dossier':
      f.tookLinmoDossier = true;
      sound.playPaper();
      addItem('linmo_dossier');
      addClue('绝密档案·工号 A-09', '你并非无辜体检受害者——半年前你是潜入白塔取证的卧底调查记者（工号 A-09 林默），被捕后遭强行抹除记忆并编为 047 号供体！原外科主任周明远也因拒绝配合而被关在 B1！');
      renderAll();
      openInspectModal('linmo_dossier');
      say('封皮上的照片赫然就是你自己——半年前的卧底记者 A-09 林默！原来我不是失忆的猎物，我是回来讨债的调查者！', '林默（记忆苏醒）', 'danger');
      break;

    case 'r11_safe_filter':
      f.tookRedFilter = true;
      sound.playGlassKnock();
      addItem('red_filter');
      say('你从保险柜右侧收起了这枚黄铜边框的【红色光学滤镜片】。');
      renderAll();
      break;

    case 'r11_painting':
      sound.playFootstepsSneak();
      gotoScene('r11_painting_view');
      if (state.paintingFilterOn) {
        say('透过 650nm 红色光学滤镜，画布上的境外黑市买家离岸汇款名单清晰得触目惊心。');
      } else {
        say('你凑近端详这幅《白塔全景油画》——天空被厚重刺目的猩红油彩反复涂抹，红漆底层隐约压着细密的暗色字痕。');
      }
      break;

    case 'r11_paint_canvas':
      applyOrTogglePaintingFilter();
      break;

    // ===== ACT 4: R12 B1 Biohazard Utility Tunnel =====
    case 'r12_nitrogen':
      f.tookNitrogen = true;
      sound.playMetal();
      addItem('liquid_nitrogen');
      say('你从结满冰霜的铁架上抱起一罐冰冷刺骨的【便携液氮罐】（-196℃）。');
      renderAll();
      break;

    case 'r12_cutters':
      f.tookCutters = true;
      sound.playMetal();
      addItem('bolt_cutters');
      say('你从货架下层抄起那把沉甸甸的红柄【重型断线钳】。');
      renderAll();
      break;

    case 'r12_to_r13': {
      sound.playDoorOpen();
      const firstEnter = !f.enteredR13;
      f.enteredR13 = true;
      gotoScene('r13');
      if (firstEnter) {
        setTimeout(() => {
          sound.playRadioVoice('radio_04_act4_slip');
          say(
            '“滋滋……林默——不对，047号！你终于下来了！快按左墙的蓝色释放键救我出去，沈院长的人马上就到！”……等等，他怎么会脱口而出叫出我的真名？！',
            '019号（露馅！）',
            'danger'
          );
        }, 320);
      } else {
        say('你回到阴冷刺骨的 B1-VIP01 预备手术室。');
      }
      break;
    }

    // ===== R13: B1-VIP01 Operating Room & Cryo Cooler Close-up =====
    case 'r13_lamp':
      if (f.r13FilterMounted) {
        toggleR13LampSpectrum();
      } else if (held === 'red_filter' || state.inventory.includes('red_filter')) {
        f.r13FilterMounted = true;
        state.r13RedLightOn = true;
        f.zhouExposed = true;
        sound.playLensSnap();
        setTimeout(() => sound.playRadioVoice('radio_05_act4_exposed'), 420);
        addClue(
          '无影灯双色密码与周明远现形',
          '蓝白冷光在左墙显影【85】，650nm红光在右墙显影【29】→ 货运总门密码 8529！同时红光穿透单向玻璃，照出“019号”竟是血衣外科主任周明远！'
        );
        renderAll();
        say(
          '650nm 红光滤镜罩上无影灯的瞬间，单向玻璃轰然透明！里面竟是满手血污的原主刀主任【周明远】！“哼，想起来了？林医生……”右墙同时显影猩红数字【29】！',
          '林默（识破骗局！）',
          'danger'
        );
      } else {
        sound.playClick();
        say('冰冷的蓝白无影灯照出左侧瓷砖墙上隐约浮现的暗青色数字【85】，但单向黑镜玻璃依旧反光看不清里面那张脸。');
      }
      break;

    case 'r13_chamber':
      sound.playClick();
      openChamberConsoleModal({
        zhouExposed: f.zhouExposed,
        alarmTriggered: f.zhouAlarmTriggered,
        openModal,
        closeModal,
        onReleaseZhou: () => triggerBadEndingZhou(),
        onTriggerLockdownAlarm: () => {
          f.zhouAlarmTriggered = true;
          addClue('声东击西：调离码头守卫', '锁死隔离舱并拉响高危逃逸警报，周明远暴走砸窗，成功将 B1 货运码头的两名武装守卫引回手术室！');
          renderAll();
          say('刺耳的警报声响彻地下层！周明远在死锁的防弹玻璃后暴怒嘶吼，外头码头的武装守卫正端枪狂奔而来——立刻从右侧应急侧门脱身！', '林默（反杀成功）', 'radio');
        }
      });
      break;

    case 'r13_cryo_box':
      sound.playLockerDoor();
      gotoScene('r13_cryo');
      if (!f.tookEv5) {
        say('你拨开白蓝器官低温转运箱的锁扣掀开盖板，冷雾散开，泡沫夹层暗格里静静躺着一块黑金芯片！');
      } else {
        say('低温器官转运箱的泡沫暗格已经空了。');
      }
      break;

    case 'r13_cryo_chip':
      f.tookEv5 = true;
      sound.playPickup();
      addEvidence('ev_master_chip');
      addClue('隐藏罪证 #5', '从 B1 手术室低温器官转运箱夹层取得【三年核心配型总账芯片 MASTER-047】！');
      renderAll();
      say(`你取出冰凉的黑金【三年核心配型总账芯片】！（已收入罪证 ${state.evidences.length}/5）`);
      break;

    case 'r13_side_door':
      if (f.sideDoorUnlocked) {
        if (!f.zhouAlarmTriggered) {
          sound.playHeartbeat();
          say('门外传来沉重脚步与拉动枪栓的脆响！外头货运码头还有两名武装守卫把守，必须先在左墙隔离舱制造大动静把他们引开！', '林默（警告）', 'danger');
        } else {
          sound.playDoorOpen();
          gotoScene('r14');
          say('趁武装守卫被警报引走，你闪身溜进空无一人的【B1 地下货运码头】！左边是紧急卫星通信站，正前方就是逃生总门！');
        }
      } else if (f.padlockFrozen) {
        if (held === 'bolt_cutters') {
          f.sideDoorUnlocked = true;
          sound.playPadlockSnap();
          removeItem('bolt_cutters');
          addClue('应急侧门已破开', '重型断线钳一举剪碎了被液氮极寒冻脆的工业大铁锁，通往 B1 货运码头的侧门已敞开。');
          renderAll();
          say('“咔嚓——哗啦！”冻得脆如玻璃的粗铁锁在重型断线钳下瞬间崩碎！右侧应急侧门弹开了一条缝。');
        } else {
          sound.playMetal();
          say('这把铁锁已被液氮冻得结满厚霜、脆如薄冰，现在用重型剪钳就能一举剪断！');
        }
      } else if (held === 'liquid_nitrogen') {
        f.padlockFrozen = true;
        sound.playNitrogenFreeze();
        removeItem('liquid_nitrogen');
        renderAll();
        say('嘶——！-196℃ 液氮白雾喷涌而出，厚重的工业粗铁锁瞬间结满白霜，内部金属传来细密的脆裂声！');
      } else if (held === 'bolt_cutters') {
        sound.playCutterClang();
        say('淬火防剪粗铁锁太硬了，直接用断线钳咬上去纹丝不动——必须先用极低温把它冻脆。');
      } else {
        sound.playLockedDoor();
        say('通往 B1 地下货运码头的应急侧门被一条粗铁链与厚重防剪铁锁死死拴住。');
      }
      break;

    // ===== R14: B1 Underground Freight Dock (Final Escape & Multi-Endings) =====
    case 'r14_comm':
      openEvidenceUploadModal({
        evidences: state.evidences,
        allEvidencesMeta: EVIDENCES,
        alreadyUploaded: f.evidenceUploaded,
        openModal,
        closeModal,
        onUploaded: () => {
          f.evidenceUploaded = true;
          addClue('全部 5 份核心铁证已上传', '卫星加密链路已将白塔疗养院全部犯罪铁证同步送达专案组与新闻媒体！');
          renderAll();
          say('全部 5 份铁证已加密传出！专案组回执确认警力已封锁盘山公路——立刻开启货运总门迎接破晓！', '林默（铁证如山）', 'radio');
        }
      });
      break;

    case 'r14_keypad':
      if (f.dockGateUnlocked) {
        sound.playClick();
        say('货运总门已经轰隆升起，门外就是风雪漫天的破晓山道！');
      } else {
        openPinKeypadModal({
          title: 'B1 货运逃生总门 · 应急密码锁',
          subtitle: 'B1 FREIGHT EXIT GATE',
          expectedPin: '8529',
          openModal,
          closeModal,
          onSuccess: () => {
            f.dockGateUnlocked = true;
            sound.playShutterRoll();
            addClue('B1 货运总门已开启', '输入手术室双色光拼出的密码 8529，沉重的卷帘总门升起，露出漫天飞雪的破晓山道！');
            renderAll();
            say('轰隆隆——巨型钢制卷帘门缓缓升起，冰冷清冽的破晓风雪扑面而来！');
          }
        });
      }
      break;

    case 'r14_gate':
      if (!f.dockGateUnlocked) {
        sound.playLockedDoor();
        say('沉重的货运逃生卷帘门紧闭着，需要在右侧墙面的密码锁输入 4 位应急开启密码。');
      } else if (state.evidences.length >= 5 && f.evidenceUploaded) {
        sound.playPoliceSiren();
        triggerTrueEnding();
      } else {
        sound.playUnlock();
        triggerNormalEnding();
      }
      break;
  }
}

// ===== Stealth Sequence Logic =====
function startCallBellLoop() {
  stopCallBellLoop();
  sound.playCallBell();
  bellIntervalId = setInterval(() => {
    sound.playCallBell();
  }, 1900);
}

function stopCallBellLoop() {
  if (bellIntervalId) {
    clearInterval(bellIntervalId);
    bellIntervalId = null;
  }
}

function exitRoom308() {
  sound.playDoorOpen();
  gotoScene('r02');
  if (state.flags.bellTaped && state.orderlyAt === 'nurse') {
    setTimeout(() => {
      if (state.scene === 'r02' && state.orderlyAt === 'nurse') {
        startStealthCountdown(7500);
      }
    }, 200);
  } else {
    say('你回到了 3F 东侧走廊。');
  }
}

function startStealthCountdown(durationMs) {
  stopStealthCountdown();
  state.stealthActive = true;
  stealthDeadline = Date.now() + durationMs;
  elAlertBanner.classList.remove('hidden');
  elDangerVignette.classList.remove('hidden');
  elAlertText.textContent = '脚步声正快速逼近！快找地方藏身！';
  renderAll();
  say('不好！走廊尽头传来急促的脚步声与手电光！走廊里必须立刻找地方藏起来！', '林默（紧急）', 'danger');
  sound.playHeartbeat();

  let beatTick = 0;
  stealthTimerId = setInterval(() => {
    const left = Math.max(0, stealthDeadline - Date.now());
    const pct = (left / durationMs) * 100;
    elAlertFill.style.width = `${pct}%`;

    beatTick++;
    if (beatTick % 8 === 0) {
      sound.playHeartbeat();
    }

    if (left <= 0) {
      stopStealthCountdown();
      stopCallBellLoop();
      triggerBadEndingCaught();
    }
  }, 100);
}

function stopStealthCountdown() {
  state.stealthActive = false;
  if (stealthTimerId) {
    clearInterval(stealthTimerId);
    stealthTimerId = null;
  }
  elAlertBanner.classList.add('hidden');
  elDangerVignette.classList.add('hidden');
}

// ===== Modals: Inspect / Schedule / Computer / Notebook / Evidence =====
function openModal(title, htmlContent) {
  elModalTitle.textContent = title;
  elModalBody.innerHTML = htmlContent;
  elModalBackdrop.classList.remove('hidden');
}

function closeModal() {
  window.__activeMathKeyHandler = null;
  const vid = elModalBody.querySelector('video');
  if (vid) {
    try { vid.pause(); } catch (_) {}
    sound.duckBgm(false);
  }
  elModalBackdrop.classList.add('hidden');
  elModalBody.innerHTML = '';
}

function toggleR13LampSpectrum() {
  sound.playClick();
  state.r13RedLightOn = !state.r13RedLightOn;
  renderAll();
  if (state.r13RedLightOn) {
    say('切至 650nm 红光：单向玻璃后血衣【周明远】面目狰狞，右墙猩红数字【29】清晰显现。');
  } else {
    say('切回蓝白冷光：左侧瓷砖墙上暗青色数字【85】清晰浮现（拼合密码：8529）。');
  }
}

function applyOrTogglePaintingFilter() {
  const f = state.flags;
  const hasFilter = state.selectedItem === 'red_filter' || state.inventory.includes('red_filter');
  if (!hasFilter && !f.tookEv4) {
    sound.playPaper();
    say('厚重的猩红色油彩把底层掩得严严实实，单凭肉眼根本辨认不出隐藏的字迹。');
    return;
  }
  sound.playLensSnap();
  state.paintingFilterOn = !state.paintingFilterOn;
  if (state.paintingFilterOn) {
    renderer.triggerRedFilterReveal();
    if (!f.tookEv4) {
      f.tookEv4 = true;
      addEvidence('ev_buyers');
      addClue('隐藏罪证 #4', '用 650nm 红色光学滤镜片滤除《白塔全景油画》表层猩红颜料，获取境外黑市买家离岸汇款名单！');
      say('650nm 红色光学滤镜罩上画布的一瞬，厚重猩红颜料骤然透明，境外黑市买家汇款名单赫然浮现！（已收入罪证 4/5）');
    } else {
      say('重新罩上【红色光学滤镜片】，猩红油彩下的境外黑市买家汇款名单再次清晰显现。');
    }
  } else {
    say('你移开红色光学滤镜片，画布重新恢复为浓重诡异的血色晚霞。');
  }
  renderAll();
}

function openInspectModal(itemId) {
  openWorkbenchInspect(itemId, {
    openModal,
    closeModal,
    onTransformItem: (fromId, toId, msg) => {
      removeItem(fromId);
      addItem(toId);
      state.selectedItem = toId;
      say(msg);
      renderInventory();
    },
    onCallRadio: () => triggerRadioHint()
  });
}

function openScheduleModal() {
  openModal(
    '今夜 VIP 手术排班表',
    `
    <div class="paper-note">
      <strong>白塔私立康复中心 · B1 手术预备单</strong><br/>
      日期：2026-12-11（夜间清仓批次）<br/>
      ------------------------------------------<br/>
      <strong>供体编号：</strong> <span style="color:#8a2c2c;font-weight:bold;">NO.047</span>（原姓名栏已涂黑销毁）<br/>
      <strong>血型配型：</strong> Rh 阴性（全器官特级高匹配）<br/>
      <strong>预约手术时间：</strong> <span style="color:#8a2c2c;font-weight:bold;">03:00</span>（B1-VIP01 手术室）<br/>
      <strong>主刀医师：</strong> 沈院长（原主任周明远已停职隔离）<br/>
      ------------------------------------------<br/>
      <em>备注：047 号已注射大剂量逆行性记忆阻断剂，请勿让其接触任何旧员工档案。</em>
    </div>
    `
  );
  say('“已注射大剂量逆行性记忆阻断剂，请勿让其接触任何旧员工档案”……等等，为什么提到了旧员工档案？！', '林默（震惊）', 'danger');
}

function openComputerModal() {
  if (!state.flags.pcUnlocked) {
    pcPinBuffer = '';
    renderPcLockScreen();
  } else {
    renderPcDesktop();
  }
}

function renderPcLockScreen() {
  const masked = pcPinBuffer.padEnd(4, '_').split('').join(' ');
  openModal(
    '3F 护士站终端 · 身份验证',
    `
    <div class="terminal-shell">
      <div class="crt-screen-inner">
        <div class="terminal-header">
          <span>WHITE TOWER OS v4.2</span>
          <span>NODE: 3F-NURSE-01</span>
        </div>
        <div class="crt-prompt-line">C:\\WT_3F&gt; LOGIN --AUTH=PIN4<span class="crt-cursor"></span></div>
        <div class="sticky-hint">
          📌 护工便利贴：老忘密码，改成<strong>「今夜VIP供体编号(3位) + 手术整点(1位)」</strong>，一共4位数字！
        </div>
        <div id="pc-pin-display" class="pin-display">${masked}</div>
        <div id="pc-msg" style="text-align:center;min-height:20px;font-size:12px;margin-bottom:10px;color:#ff8a95;"></div>
        <div class="keypad-grid">
          ${['1','2','3','4','5','6','7','8','9','C','0','OK']
            .map((k) => `<button class="key-btn" data-key="${k}">${k}</button>`)
            .join('')}
        </div>
      </div>
    </div>
    `
  );

  elModalBody.querySelectorAll('.key-btn').forEach((btn) => {
    btn.addEventListener('click', () => handlePcKey(btn.getAttribute('data-key')));
  });
}

function handlePcKey(key) {
  const msgEl = document.getElementById('pc-msg');
  if (key === 'C') {
    sound.playClick();
    pcPinBuffer = '';
  } else if (key === 'OK') {
    if (pcPinBuffer === '0473') {
      state.flags.pcUnlocked = true;
      sound.playUnlock();
      say('密码正确！你成功侵入了 3F 护士站主控系统！快切到【3F安防门禁】解除 2F 楼梯门锁！');
      renderPcDesktop();
      return;
    } else {
      sound.playError();
      pcPinBuffer = '';
      if (msgEl) msgEl.textContent = 'ACCESS DENIED — 密码错误（查看桌面手术排班表核对）';
    }
  } else if (pcPinBuffer.length < 4) {
    sound.playKeypad();
    pcPinBuffer += key;
    if (msgEl) msgEl.textContent = '';
  }

  const disp = document.getElementById('pc-pin-display');
  if (disp) {
    disp.textContent = pcPinBuffer.padEnd(4, '_').split('').join(' ');
  }
}

function renderPcDesktop() {
  const unlocked = state.flags.stairDoorUnlocked;
  let panelHtml = '';

  if (pcActiveTab === 'archive') {
    panelHtml = `
      <div><strong>[ 档案编号：NO.047 ]</strong></div>
      <div style="margin-top:6px;">
        状态：<span class="term-danger">等待 03:00 摘除手术</span><br/>
        入库方式：内部转入（原始工牌编号 A-0█ 已在 2F 院长办公室封存）<br/>
        电子手环权限：供体受限级（禁止通过 2F 行政闸机；仅允许医护权限或报废污染体通道放行）
      </div>
    `;
  } else if (pcActiveTab === 'security') {
    panelHtml = `
      <div><strong>[ 3F → 2F 安全楼梯门电磁锁 ]</strong></div>
      <div style="margin:10px 0;">
        当前状态：${unlocked ? '<span style="color:#57e5c5;">● 已解除锁定（通行许可）</span>' : '<span class="term-danger">● 电磁锁闭中</span>'}
      </div>
      ${unlocked
        ? `<p style="color:#85d9b8;">楼梯门已开启！请立即返回 3F 东走廊逃往二楼。</p>`
        : `<button id="btn-unlock-stair" class="btn-dossier-primary" style="width:100%;font-size:14px;">解除 3F→2F 安全楼梯门磁锁</button>`}
    `;
  } else {
    panelHtml = `
      <div><strong>[ 2F 值班交接备忘（下阶段线索） ]</strong></div>
      <div style="margin-top:6px;">
        1. 2F 备用发电机功率上限为 <strong>100 kW</strong>，切勿同时开启监控、化验室与污物电梯。<br/>
        2. 化验室密码胸片已一分为二，A片存放在本台抽屉，B片在 2F 放射科归档柜。<br/>
        3. 西药房被涂黑的处方单用 75% 酒精擦拭即可恢复。
      </div>
    `;
  }

  openModal(
    '3F 护士站终端 · WHITE TOWER OS',
    `
    <div class="terminal-shell">
      <div class="crt-screen-inner">
        <div class="terminal-header">
          <span>USER: ADMIN_3F (ROOT)</span>
          <span>SYS ${unlocked ? '01:28' : '01:25'}</span>
        </div>
        <div class="crt-prompt-line">C:\\WT_3F\\INTRANET&gt; ACTIVE_SESSION<span class="crt-cursor"></span></div>
        <div class="term-tabs">
          <button class="term-tab ${pcActiveTab === 'archive' ? 'active' : ''}" data-tab="archive">047号档案</button>
          <button class="term-tab ${pcActiveTab === 'security' ? 'active' : ''}" data-tab="security">3F安防门禁</button>
          <button class="term-tab ${pcActiveTab === 'memo' ? 'active' : ''}" data-tab="memo">2F交接备忘</button>
        </div>
        <div class="term-panel">${panelHtml}</div>
      </div>
    </div>
    `
  );

  elModalBody.querySelectorAll('.term-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      sound.playClick();
      pcActiveTab = tab.getAttribute('data-tab');
      renderPcDesktop();
    });
  });

  const btnUnlock = document.getElementById('btn-unlock-stair');
  if (btnUnlock) {
    btnUnlock.addEventListener('click', () => {
      state.flags.stairDoorUnlocked = true;
      sound.playUnlock();
      addClue('2F楼梯门已解锁', '电磁锁已远程断开！立刻从走廊尽头的安全楼梯门逃往 2F。');
      say('走廊尽头传来沉重的电磁锁弹开声！护工随时可能修好 308 回来，快离开护士站冲向【2F 安全楼梯门】！');
      renderPcDesktop();
      renderAll();
    });
  }
}

function openNotebookModal() {
  sound.playPaper();
  const clueHtml = state.clues
    .map(
      (c) => `
      <div class="clue-card">
        <div class="clue-title">${c.title}</div>
        <div>${c.text}</div>
      </div>`
    )
    .join('');

  openModal(
    '病历本 · 已记录线索与地图进度',
    `
    <div class="clue-list">
      ${clueHtml}
    </div>
    `
  );
}

function openEvidenceModal() {
  sound.playPaper();
  const listHtml = EVIDENCES.map((ev) => {
    const found = state.evidences.includes(ev.id);
    return `
      <div class="clue-card evidence-card ${found ? '' : 'locked'}">
        <div class="clue-title">${found ? '✓ ' : '🔒 '}${ev.title} <span style="font-weight:normal;color:#8aa6b3;font-size:12px;">（${ev.location}）</span></div>
        <div>${found ? ev.desc : '尚未搜集。集齐全部 5 份核心罪证方可在终局触发真结局《白塔倾覆》。'}</div>
      </div>
    `;
  }).join('');

  openModal(`核心罪证收集（${state.evidences.length} / 5）`, `<div class="clue-list">${listHtml}</div>`);
}

function openUvInvoiceModal() {
  openModal(
    '荧光显影 · 非法麻醉剂走私账单',
    `
    <div class="terminal-shell" style="background:#050b12;border-color:#448899;color:#9cf2ff;">
      <div class="terminal-header" style="border-color:#2a5c6b;color:#6ec4d4;">
        <span>UV-365 FLUORESCENCE REVEALED</span>
        <span>EVIDENCE #2</span>
      </div>
      <img class="uv-invoice-photo" src="assets/scenes/r06_uv_invoice.webp" alt="UV-365 荧光显影走私账单" />
      <div style="font-family:var(--font-serif);font-size:12.5px;line-height:1.72;color:#b9ecf5;">
        <strong style="color:#7ef2ff;">[ 核心证据摘录 · 隐形墨水还原 ]</strong><br/>
        • 逆行性记忆阻断剂 × 40 支 / 非法肌松麻醉剂 × 120 支（无合法批号）<br/>
        • 签收主管：沈██（院长室直批） · <span style="color:#f5c96b;">供体 047 记忆清除用量加倍，03:00 按期摘除。</span>
      </div>
    </div>
    `
  );
}

function openCctvReplayModal() {
  sound.duckBgm(true);
  openModal(
    '安保监控主机 · ARCHIVE_2026-06-14',
    `
    <div class="terminal-shell" style="border-color:#3a525c;">
      <div class="crt-screen-inner" style="color:#a5e4f0;">
        <div class="terminal-header" style="border-color:#2c5966;color:#82cde0;">
          <span>CAM-04 // 2F ARCHIVE CORRIDOR</span>
          <span>2026-06-14 02:41:18</span>
        </div>
        <div class="cctv-monitor-frame">
          <video id="cctv-video" class="cctv-video" src="assets/video/cctv_archive_a09.mp4" autoplay loop playsinline controls></video>
          <div class="cctv-scanlines"></div>
          <div class="cctv-rec-badge">● PLAYBACK</div>
        </div>
        <div style="font-family:var(--font-serif);font-size:12.5px;line-height:1.72;">
          <strong style="color:#f5cd70;">[ 封存实拍录像 · 内部编号 A-09 ]</strong><br/>
          穿白大褂挂着 <strong>A-09 林默</strong> 工牌的年轻男子深夜翻拍机密档案时被保安扑倒，沈院长走入镜头亲手将淡蓝色针剂推入其颈侧——<br/>
          <em style="color:#ff9ba3;">“可惜了，Rh 阴性全匹配这么好的样本。抹掉工牌归档为 047 号供体，扔去 307 等买家。”</em><br/>
          <span style="color:#85d9b8;font-size:11.5px;">提示：冷链车夜间装车母带已同步备份在右下角机箱背面的 U 盘接口。</span>
        </div>
      </div>
    </div>
    `
  );
  const vid = document.getElementById('cctv-video');
  if (vid) {
    vid.volume = 0.85;
    vid.play().catch(() => {});
  }
  say('监控录像里那个穿白大褂、戴着 A-09 工牌的人……就是我自己？！我是半年前潜入取证失手被抹去记忆的卧底！', '林默（震撼）', 'danger');
}

// ===== Smart Scene-Aware & Bottleneck-Only Hint System (Gated by Grade 3-4 Math!) =====
// Always diagnoses what is blocking the player RIGHT NOW in their current room first,
// then falls back to the single immediate unresolved bottleneck of the active Act (never regresses!).
function getCurrentHintStage() {
  const f = state.flags;
  const inv = state.inventory;
  const sc = state.scene;
  const has = (id) => inv.includes(id);
  const hasSleepPowderDone = has('sleep_powder') || f.druggedCoffee || f.guardAsleep;
  const xrayDone = f.xraySolved || f.labDoorUnlocked;

  // ---------- 1. Current-Room Immediate Bottleneck ----------
  if (sc === 'r01' || sc === 'r01_transom') {
    if (!f.tookKey307) {
      if (has('hook_pole')) {
        return sc === 'r01_transom'
          ? { key: 'h_r01_hook_key', text: '手持物品栏里的【带钩长杆】，直接点击画面里推车上的【黄铜钥匙】就能勾回来。' }
          : { key: 'h_r01_open_transom', text: '【带钩长杆】已做好！点击门上方的【门上气窗】凑近，用长杆勾回外面推车上的钥匙。' };
      }
      if (has('bent_wire') && has('iv_tube')) {
        return { key: 'h_r01_combine_pole', text: '在底部物品栏选中【细铁丝】点「组合」，再点【输液软管】，即可拼成【带钩长杆】。' };
      }
      if (has('metal_hanger')) {
        return { key: 'h_r01_bend_hanger', text: '在底部物品栏选中【金属衣架】点「检视」，沿扭结处拧开掰直成【细铁丝】。' };
      }
      if (!f.tookHanger) {
        return { key: 'h_r01_pillow', text: '先在 307 病房掀开病床上的【枕头】，下面藏着一只【金属衣架】。' };
      }
      if (!f.tookIvTube) {
        return { key: 'h_r01_iv', text: '点击病床右侧的【输液架】，扯下垂着的【输液软管】用来接长铁丝。' };
      }
    }
    if (!f.door307Unlocked) {
      return { key: 'h_r01_door', text: '手持刚拿到的【307 钥匙】，点击右侧【307 钢门】开锁离开病房。' };
    }
    if (!f.tookWasher) {
      return { key: 'h_r01_washer', text: '病床前排【床脚支架】的螺栓松了，点击拧下一块扁平【金属垫片】，后面拧螺丝会用到。' };
    }
  }

  if (sc === 'r02' || sc === 'r02_locker') {
    if (state.stealthActive) {
      return { key: 'h_r02_hide_now', text: '护工脚步逼近！立刻点击走廊左侧【金属杂物柜】躲进去！' };
    }
    if (!f.hidSuccessfully) {
      return f.bellTaped
        ? { key: 'h_r02_hide_bell', text: '308 呼叫铃已拉响！快点走廊左侧【金属杂物柜】藏身，等护工路过进 308 再出来。' }
        : { key: 'h_r02_go_308', text: '现在护工守在右侧护士站不能硬闯，先点击左侧【308 病房】想办法把他引走。' };
    }
    if (!f.stairDoorUnlocked) {
      return { key: 'h_r02_go_nurse', text: '护工已被引去 308！立刻点击右侧无人值守的【3F 护士站】去解锁 2F 楼梯门。' };
    }
    if (!f.enteredAct2) {
      return { key: 'h_r02_stair_go', text: '尽头【2F 安全楼梯门】已解锁亮绿灯，直接点击穿过即可进入第二幕！' };
    }
  }

  if (sc === 'r03' || sc === 'r03_drawer') {
    if (!f.tookTape || !f.tookStethoscope) {
      return sc === 'r03_drawer'
        ? { key: 'h_r03_loot_drawer', text: '点击抽屉里的【医用宽胶带】与【医用听诊器】全部拿走。' }
        : { key: 'h_r03_open_drawer', text: '点击 308 病房右侧的【床头柜抽屉】打开查看，里面有胶带和听诊器。' };
    }
    if (!f.bellTaped) {
      return { key: 'h_r03_tape_bell', text: '手持【医用宽胶带】，点击墙上的【紧急呼叫按钮】粘死长鸣，把护工引出护士站。' };
    }
    if (!f.hidSuccessfully) {
      return { key: 'h_r03_exit_hide', text: '呼叫铃响了！立刻点左上角退出 308 返回走廊，并迅速躲进走廊左侧的【金属杂物柜】！' };
    }
    if (!f.ventOpened && has('metal_washer')) {
      return { key: 'h_r03_vent', text: '手持【金属垫片】点击右上角【金属通风口】拧开螺丝，里面藏着【老式对讲机】。' };
    }
  }

  if (sc === 'r04' || sc === 'r04_drawer') {
    if (!f.pcUnlocked) {
      return { key: 'h_r04_pc_pin', text: '先看左桌【手术排班板】（供体 047、整点 03:00），再点【主控电脑】输入密码：0473。' };
    }
    if (!f.stairDoorUnlocked) {
      return { key: 'h_r04_pc_unlock', text: '点开【主控电脑】，切到【3F安防门禁】标签页，点击解除 2F 安全楼梯门电磁锁。' };
    }
    if (!f.tookKeycard || !f.tookXrayA) {
      return sc === 'r04_drawer'
        ? { key: 'h_r04_loot_drawer', text: '点击拿走抽屉里的【低级门禁卡】和【X光残片A】，二楼探索都要用到。' }
        : { key: 'h_r04_open_drawer', text: '离开前打开右下角【办公抽屉】，拿走里面的【低级门禁卡】和【X光残片A】。' };
    }
  }

  if (sc === 'r06' || sc === 'r06_cabinet') {
    if (!f.wipedPrescription) {
      if (has('alcohol_swab')) {
        return { key: 'h_r06_wipe', text: '手持【酒精棉签】点击台面上【涂黑的处方单】，用手指在黑墨处来回擦拭即可显露密码。' };
      }
      if (has('alcohol_bottle') && has('cotton_swabs')) {
        return { key: 'h_r06_make_swab', text: '在底部物品栏把【75%医用酒精】与【医用棉签】点「组合」，制成【酒精棉签】。' };
      }
      return { key: 'h_r06_take_alc', text: '先拿走台面左侧的【75%医用酒精】和【医用棉签】，组合后再去擦拭涂黑的交接单。' };
    }
    if (!f.pharmacyCabinetUnlocked) {
      return { key: 'h_r06_cab_pin', text: '点击墙上【管制药柜】，输入擦拭显露出的 4 位密码：4926。' };
    }
    if (!f.tookPills || !f.tookUvSpray) {
      return sc === 'r06_cabinet'
        ? { key: 'h_r06_cab_loot', text: '点击拿走药柜里的【强效氯硝西泮】与【荧光显影喷雾】。' }
        : { key: 'h_r06_cab_open', text: '点击已解锁的【管制药柜】查看内部，拿走安眠药与荧光喷雾。' };
    }
    if (!hasSleepPowderDone) {
      return has('mortar_pestle')
        ? { key: 'h_r06_grind', text: '在物品栏将【强效氯硝西泮】与【白瓷研钵】「组合」，研磨出【无味催眠药粉】。' }
        : { key: 'h_r06_mortar', text: '点击拿走台面上的【白瓷研钵】，再与【强效氯硝西泮】组合研磨催眠药粉。' };
    }
    if (!f.tookEv2 && has('uv_spray')) {
      return { key: 'h_r06_uv', text: '手持【荧光显影喷雾】点击右下角【空白出库单】，可显影并收入隐藏罪证 #2。' };
    }
  }

  if (sc === 'r08' || sc === 'r08_archive') {
    if (!f.tookXrayB) {
      return sc === 'r08_archive'
        ? { key: 'h_r08_loot_b', text: '点击取出抽屉里的右侧【X光残片B】。' }
        : { key: 'h_r08_open_arch', text: '点击右下角【胶片归档柜】拉开抽屉，取出【X光残片B】。' };
    }
    if (!xrayDone) {
      if (!state.power.b) {
        return { key: 'h_r08_need_power', text: '墙上观片灯箱目前断电——先去 2F【配电设备间】关掉 A 路（监控），再接通 B 路（灯箱）。' };
      }
      if (!has('xray_a')) {
        return { key: 'h_r08_need_a', text: '还缺左半张【X光残片A】，返回 3F 护士站打开右下角办公抽屉就能拿到。' };
      }
      return { key: 'h_r08_align', text: '点击亮起的【观片灯箱】，把【X光残片B】拖到与残片 A 锯齿边对齐，透光读出密码 7184。' };
    }
  }

  if (sc === 'r09') {
    if (f.wristbandSpoofed && !state.power.c) {
      return { key: 'h_r09_power_c', text: '手环已覆写！点开配电箱：先关掉【B 路（40kW）】，再打开【C 路（60kW · B1 升降机）】！' };
    }
    if (!f.guardAsleep && (state.power.a || (!xrayDone && !state.power.b))) {
      return { key: 'h_r09_power_ab', text: '点开 100kW 配电箱：先关闭【A 路（2F 监控 40kW）】，再开启【B 路（放射科灯箱 40kW）】。' };
    }
  }

  if (sc === 'r07' || sc === 'r07_fridge_view') {
    if (!f.tookBioBarcode) {
      return sc === 'r07_fridge_view'
        ? { key: 'h_r07_peel_barcode', text: '点击冷藏柜中层血样试管上的黄黑色【污染血样条码】将其撕下。' }
        : { key: 'h_r07_open_fridge', text: '点击右侧【血样冷藏柜】拉开门，撕下中层的黄黑【污染血样条码】。' };
    }
    if (!f.sawLabTerminal) {
      return { key: 'h_r07_check_term', text: '点击左侧【手环写入终端】，查看你的真实编号与改写手环所需条件。' };
    }
    if (!f.wristbandSpoofed) {
      return has('admin_keycard')
        ? { key: 'h_r07_spoof_now', text: '密钥卡与条码都齐了！点左侧【手环写入终端】，依次插卡、绑码并执行手环覆写！' }
        : { key: 'h_r07_need_admin', text: '还差【管理员密钥卡】（在 2F 行政区沈院长办公室保险柜内），先回 2F 大厅前往前方行政通道。' };
    }
  }

  if (sc === 'r10_hall' || sc === 'r10_lift_plate') {
    if (!f.guardAsleep) {
      if (!f.druggedCoffee) {
        return has('sleep_powder')
          ? { key: 'h_r10_drug_coffee', text: '手持【无味催眠药粉】，点击左侧茶几上的【热咖啡杯】悄悄下药。' }
          : { key: 'h_r10_need_powder', text: '保安在屋内值守，需先去 2F 西药房配制【无味催眠药粉】再来给热咖啡下药。' };
      }
      return { key: 'h_r10_ring_bell', text: '咖啡已下药！点击左侧墙上的【黄铜呼叫铃】把保安引出来喝掉咖啡。' };
    }
    if (!f.tookHighKeycard) {
      return { key: 'h_r10_enter_sec', text: '保安已昏睡！点击左侧半掩的【安保监控室】进去拿【高级安保门禁卡】。' };
    }
    if (!f.directorDoorUnlocked) {
      return { key: 'h_r10_open_dir', text: '手持【高级安保门禁卡】，点击正前方红木双开门进入【沈院长办公室】。' };
    }
    if (f.wristbandSpoofed && state.power.c && !f.enteredAct4) {
      return sc === 'r10_lift_plate'
        ? { key: 'h_r10_scan_wrist', text: '点击下方发绿光的【手环感应区】刷腕放行，即可直坠 B1 第四幕！' }
        : { key: 'h_r10_use_lift', text: 'C 路已通电且手环已伪造！点击右侧【B1 污物隔离升降机】靠近刷腕直通地下 B1！' };
    }
  }

  if (sc === 'r10') {
    if (!f.tookHighKeycard) {
      return { key: 'h_r10_take_card', text: '点击控制台桌面拿走【高级安保门禁卡】（用来开沈院长办公室大门）。' };
    }
    if (!f.tookEv3) {
      return { key: 'h_r10_take_usb', text: '别忘了拔走右下角主机背面的【加密监控U盘】（罪证 #3），也可点监控屏看半年前录像。' };
    }
  }

  if (sc === 'r11' || sc === 'r11_safe' || sc === 'r11_painting_view' || sc === 'r11_desk_view') {
    if (!f.safeUnlocked) {
      return has('stethoscope')
        ? { key: 'h_r11_safe_crack', text: '手持【医用听诊器】点击右上角【机械转盘保险柜】，滑动圆盘听清脆弹子声依次锁定：35 → 12 → 48。' }
        : { key: 'h_r11_need_steth', text: '破译机械保险柜需要【医用听诊器】（在 3F 308 病房床头柜抽屉里）。' };
    }
    if (!f.tookAdminKeycard || !f.tookLinmoDossier || !f.tookRedFilter) {
      return sc === 'r11_safe'
        ? { key: 'h_r11_safe_loot', text: '点击拿走保险柜里的【管理员密钥卡】、【绝密档案·A-09】与【红色光学滤镜片】。' }
        : { key: 'h_r11_safe_open', text: '点击已打开的【机械保险柜】，拿走里面的三件关键物品。' };
    }
    if (!f.tookEv4) {
      return sc === 'r11_painting_view'
        ? { key: 'h_r11_paint_filter', text: '点击左上角「罩上红色光学滤镜」（或手持红滤镜点画布），滤除红漆获取罪证 #4！' }
        : { key: 'h_r11_paint_go', text: '点击左侧《白塔全景油画》靠近查看，用刚拿到的【红色光学滤镜片】破译罪证 #4。' };
    }
  }

  if (sc === 'r12') {
    if (!f.tookNitrogen || !f.tookCutters) {
      return { key: 'h_r12_tools', text: '点击拿走左侧货架上的【便携液氮罐】与【重型断线钳】，再进前方手术室。' };
    }
    return { key: 'h_r12_go_r13', text: '工具拿齐了！点击正前方钢门进入【B1-VIP01 预备手术室】。' };
  }

  if (sc === 'r13' || sc === 'r13_cryo') {
    if (!f.r13FilterMounted) {
      return { key: 'h_r13_lamp', text: '千万别直接开隔离舱！手持【红色光学滤镜片】点击头顶【手术无影灯】，照出玻璃后的真面目并看清双色墙密码（85 / 29）。' };
    }
    if (!f.zhouAlarmTriggered) {
      return { key: 'h_r13_alarm', text: '点击左墙【隔离舱控制台】，选择「锁死隔离舱并拉响高危逃逸警报」，把码头武装守卫引回来。' };
    }
    if (!f.tookEv5) {
      return sc === 'r13_cryo'
        ? { key: 'h_r13_chip', text: '点击转运箱里的【三年核心配型总账芯片】，收入最后一份核心罪证 #5！' }
        : { key: 'h_r13_cryo_open', text: '点击右前景【低温器官转运箱】，取出最后一份隐藏罪证 #5【总账芯片】。' };
    }
    if (!f.padlockFrozen) {
      return has('liquid_nitrogen')
        ? { key: 'h_r13_freeze', text: '手持【便携液氮罐】点击右侧【应急侧门】，把粗铁链挂锁极速冻脆。' }
        : { key: 'h_r13_need_n2', text: '退回 B1 污物通道，拿走左架上的【便携液氮罐】和【重型断线钳】来破开侧门铁锁。' };
    }
    if (!f.sideDoorUnlocked) {
      return has('bolt_cutters')
        ? { key: 'h_r13_cut', text: '挂锁已冻脆！手持【重型断线钳】点击右侧【应急侧门】一举剪断铁链！' }
        : { key: 'h_r13_need_cut', text: '退回 B1 污物通道拿走【重型断线钳】，剪断已冻脆的应急侧门铁锁。' };
    }
    return { key: 'h_r13_go_r14', text: '应急侧门已开！点击右侧通道直奔【B1 地下货运码头】！' };
  }

  if (sc === 'r14') {
    if (state.evidences.length >= 5 && !f.evidenceUploaded) {
      return { key: 'h_r14_upload', text: '已集齐全部 5 份罪证！先点击左侧【紧急加密卫星通信站】上传铁证，再开门即可解锁真结局！' };
    }
    if (!f.dockGateUnlocked) {
      return { key: 'h_r14_pin', text: '点击总门右侧【密码锁】，输入手术室蓝光（85）与红光（29）拼出的密码：8529。' };
    }
    return { key: 'h_r14_escape', text: '货运总门已升起！点击漫天风雪的【B1 货运逃生总门】冲出白塔迎接结局！' };
  }

  // ---------- 2. Global Active-Act Next Bottleneck Fallback (Hub rooms or current room cleared) ----------
  if (!f.door307Unlocked) {
    return { key: 'g_307', text: '当前目标：在 307 病房拼出【带钩长杆】，透过门上气窗勾回黄铜钥匙开门。' };
  }
  if (!f.stairDoorUnlocked) {
    return !f.hidSuccessfully
      ? { key: 'g_308_lure', text: '当前目标：去 308 拿胶带粘死呼叫铃，立刻回走廊躲进【金属杂物柜】引开护工。' }
      : { key: 'g_r04_pc', text: '当前目标：去右侧【3F 护士站】用密码 0473 解锁电脑，解除 2F 楼梯门电磁锁。' };
  }
  if (!f.enteredAct2) {
    return { key: 'g_to_2f', text: '当前目标：返回 3F 东走廊，穿过尽头亮绿灯的【2F 安全楼梯门】进入二楼。' };
  }
  if (!f.powerDoorUnlocked) {
    return has('low_keycard')
      ? { key: 'g_2f_pdoor', text: '当前目标：在 2F 大厅手持【低级门禁卡】，刷开左侧中段的【配电设备间】铁门。' }
      : { key: 'g_2f_need_lowcard', text: '当前目标：先上 3F 护士站打开右侧办公抽屉拿【低级门禁卡】，再来 2F 刷开配电间。' };
  }
  if (!f.guardAsleep && state.power.a) {
    return { key: 'g_2f_off_a', text: '当前目标：进 2F【配电设备间】关掉 A 路（2F 监控），再开启 B 路（放射科灯箱）。' };
  }
  if (!xrayDone) {
    return { key: 'g_2f_xray', text: '当前目标：去 2F【放射科】拿【X光残片B】，在通电灯箱上与残片 A 对齐读出化验室密码 7184。' };
  }
  if (!f.labDoorUnlocked || !f.sawLabTerminal || !f.tookBioBarcode) {
    return { key: 'g_2f_lab', text: '当前目标：在 2F 大厅右侧用密码 7184 打开【检验化验室】，查看手环终端并从冷藏柜撕下【污染血样条码】。' };
  }
  if (!hasSleepPowderDone) {
    return { key: 'g_2f_powder', text: '当前目标：去 2F【西药房】用酒精棉签擦出密码 4926 开药柜，将氯硝西泮用研钵磨成【无味催眠药粉】。' };
  }
  if (!f.enteredAct3) {
    return { key: 'g_to_act3', text: '当前目标：回到 2F 候诊大厅，点击正前方【行政与安保区通道】潜入第三幕！' };
  }
  if (!f.guardAsleep) {
    return { key: 'g_3_guard', text: '当前目标：在 2F 行政走廊把【无味催眠药粉】倒入热咖啡，再按响黄铜呼叫铃放倒保安。' };
  }
  if (!f.directorDoorUnlocked) {
    return { key: 'g_3_dir', text: '当前目标：进【安保监控室】拿【高级安保门禁卡】，刷开走廊正前方的【沈院长办公室】。' };
  }
  if (!f.tookAdminKeycard || !f.tookRedFilter) {
    return { key: 'g_3_safe', text: '当前目标：在【沈院长办公室】用听诊器转开保险柜（35 → 12 → 48），拿走管理员密钥卡与红色滤镜片。' };
  }
  if (!f.wristbandSpoofed) {
    return { key: 'g_3_spoof', text: '当前目标：回 2F【检验化验室】操作【手环写入终端】，插入管理员密钥卡并绑定污染条码伪造手环！' };
  }
  if (!state.power.c) {
    return { key: 'g_3_pow_c', text: '当前目标：去 2F【配电设备间】关掉 B 路，开启【C 路（60kW · B1 污物升降机）】！' };
  }
  if (!f.enteredAct4) {
    return { key: 'g_3_lift', text: '当前目标：回 2F【行政安保走廊】，点击右侧【B1 污物隔离升降机】刷腕直通地下 B1！' };
  }
  if (!f.sideDoorUnlocked) {
    return { key: 'g_4_r13', text: '当前目标：在 B1 预备手术室先用红滤镜照无影灯、反锁周明远拉警报，再用液氮+断线钳破开右侧应急侧门。' };
  }
  return { key: 'g_4_r14', text: '当前目标：在 B1 地下货运码头上传 5 份罪证，用密码 8529 开启卷帘总门冲出白塔！' };
}

function triggerMathHintGate() {
  const stage = getCurrentHintStage();
  openMathHintModal({
    stageKey: stage.key,
    unlockedHintCache: state.unlockedHints,
    getHintText: () => stage.text,
    openModal,
    closeModal,
    onHintUnlocked: (hintText) => {
      say(`【提示已解锁】${hintText}`, '线索提示', 'radio');
    }
  });
}

function triggerRadioHint() {
  sound.playRadioVoice('radio_06_hint_static');
  say(
    '“滋滋……频道杂音太重了，我暂时说不清细节。如果你真卡住了，点屏幕最上方的【提示】试试吧……”',
    '019号（对讲机）',
    'radio'
  );
}

// ===== Endings (Full-Bleed Diagonal-Slash 3-Panel Cinema + Finale Curtain) =====
let comicTimers = [];

function clearComicTimers() {
  comicTimers.forEach((id) => clearTimeout(id));
  comicTimers = [];
}

function hideEndScreenCleanly() {
  clearComicTimers();
  elEndScreen.classList.add('hidden');
  elEndScreen.classList.remove('end-screen-cinema', 'finale-open');
}

function renderEndingComic(
  panels,
  { danger = false, topStamp = '', congratsText = '', isVictory = true } = {}
) {
  clearComicTimers();
  const stage = document.getElementById('end-comic-stage');
  const elCongrats = document.getElementById('end-congrats');
  const btnViewComic = document.getElementById('btn-end-view-comic');
  if (!stage) return;

  if (!panels || panels.length < 3) {
    stage.classList.add('hidden');
    elEndScreen.classList.remove('end-screen-cinema', 'finale-open');
    if (elCongrats) elCongrats.classList.add('hidden');
    if (btnViewComic) btnViewComic.classList.add('hidden');
    return;
  }

  stage.className = `end-comic-stage${danger ? ' comic-danger' : ''}`;
  elEndScreen.classList.add('end-screen-cinema');
  elEndScreen.classList.remove('finale-open');

  if (elCongrats) {
    elCongrats.textContent = congratsText || (danger ? '✦ 命运终结 · 坏结局 ✦' : '✦ 恭喜通关 · 游戏圆满结束 ✦');
    elCongrats.className = `end-congrats${danger ? ' danger' : ''}`;
  }
  if (btnViewComic) {
    btnViewComic.classList.remove('hidden');
  }

  const stampEl = document.getElementById('comic-top-stamp');
  const btnSkip = document.getElementById('btn-comic-skip');
  const hintEl = document.getElementById('comic-tap-hint');
  if (stampEl) stampEl.textContent = topStamp;
  if (btnSkip) btnSkip.textContent = '跳过动画 ▸';
  if (hintEl) {
    hintEl.classList.remove('hidden');
    hintEl.textContent = '轻触画面加速推进 · 1 / 3';
  }

  const panelEls = [1, 2, 3].map((n) => document.getElementById(`slash-p${n}`));
  const imgEls = [1, 2, 3].map((n) => document.getElementById(`slash-img-${n}`));
  const capEls = [1, 2, 3].map((n) => document.getElementById(`slash-cap-${n}`));
  const gutter1 = document.getElementById('slash-gutter-1');
  const blade1 = document.getElementById('slash-blade-1');
  const gutter2 = document.getElementById('slash-gutter-2');
  const blade2 = document.getElementById('slash-blade-2');

  // Preload all 3 comic panels before starting Beat 1 so mobile connections never slash in blank frames!
  const imgPromises = panels.map((p, idx) => {
    const imgEl = imgEls[idx];
    if (!imgEl) return Promise.resolve();
    imgEl.alt = p.tag;
    const url = `${p.img}?v=20261212c`;
    return new Promise((resolve) => {
      let done = false;
      const fin = () => {
        if (done) return;
        done = true;
        resolve();
      };
      imgEl.onload = fin;
      imgEl.onerror = fin;
      imgEl.src = url;
      if (imgEl.complete && imgEl.naturalWidth > 0) fin();
      setTimeout(fin, 2600);
    });
  });

  panels.forEach((p, idx) => {
    if (capEls[idx]) {
      capEls[idx].innerHTML = `<span class="slash-cap-kicker">${p.tag}</span>${p.caption}`;
      capEls[idx].classList.remove('cap-visible');
    }
    if (panelEls[idx]) panelEls[idx].classList.remove('revealed');
  });
  [gutter1, blade1, gutter2, blade2].forEach((el) => el && el.classList.remove('active'));

  // Force reflow so sequential CSS transitions always replay cleanly
  void stage.offsetWidth;

  let currentStep = 0; // 0 -> 1 -> 2 -> 3 -> 4 (finale curtain open)
  let sequenceActive = true;

  const openFinale = () => {
    clearComicTimers();
    currentStep = 4;
    // Ensure all 3 panels & captions are settled cleanly behind the frosted finale card
    panelEls.forEach((el) => el && el.classList.add('revealed'));
    capEls.forEach((el) => el && el.classList.add('cap-visible'));
    [gutter1, blade1, gutter2, blade2].forEach((el) => el && el.classList.add('active'));
    elEndScreen.classList.add('finale-open');
    if (btnSkip) btnSkip.textContent = '查看结算 ▸';
    if (hintEl) hintEl.classList.add('hidden');
    sound.playFinaleChime(isVictory);
  };

  const revealStep = (step, scheduleNext = true) => {
    if (step <= currentStep) return;
    currentStep = step;

    if (step === 1) {
      if (panelEls[0]) panelEls[0].classList.add('revealed');
      sound.playComicSlash(0, danger);
      comicTimers.push(setTimeout(() => capEls[0] && capEls[0].classList.add('cap-visible'), 360));
      if (hintEl) hintEl.textContent = '轻触画面继续 · 1 / 3';
      if (scheduleNext) {
        comicTimers.push(setTimeout(() => revealStep(2, true), 2150));
      }
    } else if (step === 2) {
      if (gutter1) gutter1.classList.add('active');
      if (blade1) blade1.classList.add('active');
      if (panelEls[1]) panelEls[1].classList.add('revealed');
      sound.playComicSlash(1, danger);
      comicTimers.push(setTimeout(() => capEls[1] && capEls[1].classList.add('cap-visible'), 380));
      if (hintEl) hintEl.textContent = '轻触画面继续 · 2 / 3';
      if (scheduleNext) {
        comicTimers.push(setTimeout(() => revealStep(3, true), 2150));
      }
    } else if (step === 3) {
      if (gutter2) gutter2.classList.add('active');
      if (blade2) blade2.classList.add('active');
      if (panelEls[2]) panelEls[2].classList.add('revealed');
      sound.playComicSlash(2, danger);
      comicTimers.push(setTimeout(() => capEls[2] && capEls[2].classList.add('cap-visible'), 380));
      if (btnSkip) btnSkip.textContent = '查看通关结算 ▸';
      if (hintEl) hintEl.textContent = '轻触画面进入结局落幕 ▸';
      if (scheduleNext) {
        comicTimers.push(setTimeout(() => openFinale(), 2450));
      }
    }
  };

  // Interactive tap on full-bleed stage advances cleanly beat-by-beat
  stage.onclick = (e) => {
    if (e.target && e.target.id === 'btn-comic-skip') return;
    if (elEndScreen.classList.contains('finale-open')) return;
    clearComicTimers();
    if (currentStep < 3) {
      // Ensure previous captions are immediately visible when user taps ahead
      for (let i = 0; i < currentStep; i++) {
        if (capEls[i]) capEls[i].classList.add('cap-visible');
      }
      revealStep(currentStep + 1, true);
    } else {
      openFinale();
    }
  };

  if (btnSkip) {
    btnSkip.onclick = (e) => {
      e.stopPropagation();
      sound.playClick();
      openFinale();
    };
  }

  if (btnViewComic) {
    btnViewComic.onclick = () => {
      sound.playClick();
      elEndScreen.classList.remove('finale-open');
      if (btnSkip) btnSkip.textContent = '查看通关结算 ▸';
      if (hintEl) {
        hintEl.classList.remove('hidden');
        hintEl.textContent = '轻触画面返回结算页 ▸';
      }
    };
  }

  // Kick off Beat 1 as soon as all 3 comic images have decoded cleanly (or after short safety cap)
  Promise.all(imgPromises).then(() => {
    if (!sequenceActive || elEndScreen.classList.contains('hidden')) return;
    if (currentStep === 0) {
      comicTimers.push(setTimeout(() => revealStep(1, true), 120));
    }
  });
}

function triggerBadEndingCaught() {
  sound.playError();
  const elBadge = document.getElementById('end-badge');
  const elTitle = document.getElementById('end-title');
  const elDesc = document.getElementById('end-desc');
  const elStats = document.getElementById('end-stats');
  const btnPrimary = document.getElementById('btn-end-primary');
  const btnSecondary = document.getElementById('btn-end-secondary');

  elBadge.textContent = 'BAD END // CAUGHT';
  elBadge.className = 'case-stamp danger';
  elTitle.textContent = '03:00 的手术灯';
  renderEndingComic(
    [
      {
        img: 'assets/endings/end_bad_caught_1.webp',
        tag: '强光截停',
        caption: '刺眼的强光手电瞬间封死退路，值班护工扑上走廊，高压电击棍的蓝弧在你视野里轰然炸开。'
      },
      {
        img: 'assets/endings/end_bad_caught_2.webp',
        tag: '重返囚笼',
        caption: '冰冷的皮质束缚带将你死死锁在转运推车上，左手腕那枚 <strong>NO.047</strong> 手环在暗绿长廊里泛着幽光。'
      },
      {
        img: 'assets/endings/end_bad_caught_3.webp',
        tag: '准时清仓',
        caption: '凌晨 <strong>03:00</strong>，B1-VIP01 手术室的无影灯准时点亮。这一次，再也没有人能听见你的呼救……'
      }
    ],
    {
      danger: true,
      isVictory: false,
      topStamp: 'BAD END · 03:00 的手术灯',
      congratsText: '✦ 命运终结 · 坏结局达成 ✦'
    }
  );
  elDesc.innerHTML = '你在 3F 走廊被巡逻护工截停，最终未能逃出清仓手术的命运。<br/><span style="color:#d98b90;">复盘提示：粘住 308 呼叫铃后退出走廊，立刻躲进左侧【金属杂物柜】避开搜查。</span>';
  elStats.innerHTML = '';

  btnPrimary.textContent = '退回 308 门口重试（不丢进度）';
  btnPrimary.onclick = () => {
    hideEndScreenCleanly();
    state.scene = 'r03';
    state.orderlyAt = 'nurse';
    startCallBellLoop();
    renderAll();
    say('深吸一口气！这次退出 308 后，立刻点击走廊左侧的【金属杂物柜】躲进去！', '林默（重来）', 'danger');
  };

  btnSecondary.classList.remove('hidden');
  btnSecondary.onclick = () => resetFullGame();

  elEndScreen.classList.remove('hidden');
}

const ACT_LABELS = {
  act1: '第一幕 · 3F 隔离病房',
  act2: '第二幕 · 2F 诊疗化验区',
  act3: '第三幕 · 2F 行政安保区',
  act4: '第四幕 · B1 手术终章'
};

const ACT_SHORT_NAMES = ['', '第一幕', '第二幕', '第三幕', '第四幕'];
const NEXT_ACT_MAP = { act1: 'act2', act2: 'act3', act3: 'act4', act4: null };
const SAVE_KEY = 'white_tower_047_save_v1';
const UNLOCK_KEY = 'white_tower_047_max_act_v1';

function getActNumberForScene(sceneId) {
  if (/^r(12|13|14)/.test(sceneId)) return 4;
  if (/^r(10|11)/.test(sceneId)) return 3;
  if (/^r(05|06|07|08|09)/.test(sceneId)) return 2;
  return 1;
}

function getMaxUnlockedAct() {
  try {
    const v = parseInt(localStorage.getItem(UNLOCK_KEY) || '1', 10);
    return Number.isFinite(v) ? Math.max(1, Math.min(4, v)) : 1;
  } catch (_) {
    return 1;
  }
}

function unlockActProgress(actNum) {
  try {
    const cur = getMaxUnlockedAct();
    if (actNum > cur) {
      localStorage.setItem(UNLOCK_KEY, String(Math.min(4, actNum)));
    }
  } catch (_) {}
}

function saveGameState() {
  if (state.stealthActive || guardSequenceRunning) return;
  try {
    const actNum = getActNumberForScene(state.scene);
    unlockActProgress(actNum);
    const payload = {
      version: 1,
      savedAt: Date.now(),
      actNum,
      elapsedSec: Math.max(1, Math.round((Date.now() - state.startTime) / 1000)),
      scene: state.scene,
      inventory: [...state.inventory],
      evidences: [...state.evidences],
      clues: state.clues.map((c) => ({ title: c.title, text: c.text })),
      orderlyAt: state.orderlyAt,
      power: { ...state.power },
      guardCutsceneStage: state.guardCutsceneStage,
      paintingFilterOn: state.paintingFilterOn,
      r13RedLightOn: state.r13RedLightOn,
      unlockedHints: { ...state.unlockedHints },
      flags: { ...state.flags }
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

function loadSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !data.scene || !ROOM_META[data.scene] || !data.flags) return null;
    return data;
  } catch (_) {
    return null;
  }
}

function formatSaveClock(ts) {
  try {
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${mm}-${dd} ${hh}:${mi}`;
  } catch (_) {
    return '';
  }
}

function renderTitleSaveUI() {
  const saved = loadSavedGame();
  const maxAct = Math.max(getMaxUnlockedAct(), saved ? saved.actNum || 1 : 1);

  if (saved && elSaveSlotCard && elBtnContinueSave) {
    const meta = ROOM_META[saved.scene] || { name: '白塔疗养院' };
    document.getElementById('save-act-tag').textContent = `自动存档 · ${ACT_SHORT_NAMES[saved.actNum || 1]}`;
    document.getElementById('save-time-tag').textContent = formatSaveClock(saved.savedAt);
    document.getElementById('save-room-name').textContent = meta.name;
    document.getElementById('save-ev-badge').textContent = `罪证 ${(saved.evidences || []).length} / 5`;
    elSaveSlotCard.classList.remove('hidden');
    elBtnContinueSave.classList.remove('hidden');
    elBtnStartGame.className = 'btn-dossier-secondary';
    elBtnStartGame.innerHTML = '重新开始（第一幕）';
  } else {
    if (elSaveSlotCard) elSaveSlotCard.classList.add('hidden');
    if (elBtnContinueSave) elBtnContinueSave.classList.add('hidden');
    elBtnStartGame.className = 'btn-dossier-primary';
    elBtnStartGame.innerHTML = '<span class="btn-corner tl"></span><span class="btn-corner br"></span>推 门 而 入';
  }

  if (elUnlockedChapters && elUnlockedRow) {
    if (maxAct >= 2) {
      elUnlockedChapters.classList.remove('hidden');
      elUnlockedRow.innerHTML = '';
      for (let a = 1; a <= maxAct; a++) {
        const btn = document.createElement('button');
        btn.className = 'uc-chip';
        btn.textContent = ACT_SHORT_NAMES[a];
        btn.addEventListener('click', () => {
          sound.init();
          sound.playUnlock();
          if (titleAnimId) {
            cancelAnimationFrame(titleAnimId);
            titleAnimId = null;
          }
          const actKey = `act${a}`;
          runWithActPreload(actKey, { includeBgm: true, forceShow: true }, () => {
            if (a === 1) startFreshAct1();
            else if (a === 2) startDirectAct2();
            else if (a === 3) startDirectAct3();
            else if (a === 4) startDirectAct4();
          });
        });
        elUnlockedRow.appendChild(btn);
      }
    } else {
      elUnlockedChapters.classList.add('hidden');
      elUnlockedRow.innerHTML = '';
    }
  }
}

function resumeFromSave(saved) {
  stopStealthCountdown();
  stopCallBellLoop();
  closeModal();
  guardSequenceRunning = false;

  const fresh = createInitialState();
  state = {
    ...fresh,
    scene: saved.scene,
    inventory: Array.isArray(saved.inventory) ? saved.inventory.filter((id) => ITEMS[id]) : [],
    evidences: Array.isArray(saved.evidences) ? saved.evidences : [],
    clues: Array.isArray(saved.clues) && saved.clues.length ? saved.clues : fresh.clues,
    orderlyAt: saved.orderlyAt || 'nurse',
    power: { ...fresh.power, ...(saved.power || {}) },
    guardCutsceneStage: saved.guardCutsceneStage || (saved.flags?.guardAsleep ? 'collapse' : 'none'),
    paintingFilterOn: Boolean(saved.paintingFilterOn),
    r13RedLightOn: Boolean(saved.r13RedLightOn),
    unlockedHints: { ...(saved.unlockedHints || {}) },
    startTime: Date.now() - (saved.elapsedSec || 0) * 1000,
    flags: { ...fresh.flags, ...(saved.flags || {}) }
  };

  elTitleScreen.classList.add('hidden');
  hideEndScreenCleanly();
  elGameShell.classList.remove('hidden');
  startRenderLoop();
  renderAll();
  ensureAmbientEcg();
  const meta = ROOM_META[state.scene] || { name: '白塔疗养院' };
  say(`已续读上次档案，当前位置：【${meta.name}】。`);
}

function setLoaderProgress(pct, statusText) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  if (elLoadRingArc) {
    const circ = 314.16;
    elLoadRingArc.style.strokeDashoffset = String(circ * (1 - clamped / 100));
  }
  if (elLoadPct) elLoadPct.textContent = `${clamped}%`;
  if (elLoadStatus && statusText) elLoadStatus.textContent = statusText;
}

async function runWithActPreload(actKey, { includeBgm = true, forceShow = false } = {}, onReady) {
  const needShow = forceShow || !renderer.isActLoaded(actKey);
  if (includeBgm) {
    sound.playBgm();
  }

  if (needShow && elLoadingScreen) {
    elTitleScreen.classList.add('hidden');
    elEndScreen.classList.add('hidden');
    elLoadingScreen.classList.remove('hidden');
    if (elBtnLoadRetry) elBtnLoadRetry.classList.add('hidden');
    elLoadTitle.textContent = ACT_LABELS[actKey] || '现场档案调取中';
    setLoaderProgress(3, '正在校准现场档案通道……');

    const res = await renderer.preloadActAssets(actKey, {
      onProgress: (done, total) => {
        const pct = total > 0 ? Math.round((done / total) * 100) : 100;
        setLoaderProgress(Math.max(5, pct), `正在核对现场影像 · ${done} / ${total}`);
      }
    });

    if (!res.entryReady) {
      setLoaderProgress(0, '当前网络连接超时，首帧画面尚未到达');
      if (elBtnLoadRetry) {
        elBtnLoadRetry.classList.remove('hidden');
        elBtnLoadRetry.onclick = () => runWithActPreload(actKey, { includeBgm, forceShow: true }, onReady);
      }
      return;
    }

    setLoaderProgress(100, '档案同步完成');
    await new Promise((r) => setTimeout(r, 180));
    elLoadingScreen.classList.add('hidden');
  }

  if (includeBgm) {
    sound.playBgm();
  }
  onReady();

  const nextAct = NEXT_ACT_MAP[actKey];
  if (nextAct) {
    renderer.prefetchActInBackground(nextAct);
  }
}

function enterAct2FromStairs() {
  stopStealthCountdown();
  stopCallBellLoop();
  sound.playDoorOpen();
  const firstTime = !state.flags.enteredAct2;
  state.flags.enteredAct2 = true;
  runWithActPreload('act2', { includeBgm: false, forceShow: false }, () => {
    gotoScene('r05');
    if (firstTime) {
      setTimeout(() => {
        sound.playRadioVoice('radio_02_act2_enter');
        say(
          '“滋滋……干得好，你下到二楼了！前面就是 2F 候诊大厅：左边通往西药房和配电间，右边是放射科和化验室。小心头顶的监控，千万别硬闯正前方的行政闸机……”',
          '019号（对讲机）',
          'radio'
        );
      }, 350);
    } else {
      say('你回到了 2F 候诊与电梯厅。');
    }
  });
}

function triggerAct2Complete() {
  stopStealthCountdown();
  stopCallBellLoop();
  sound.playUnlock();

  const elapsedSec = Math.max(1, Math.round((Date.now() - state.startTime) / 1000));
  const mins = Math.floor(elapsedSec / 60);
  const secs = String(elapsedSec % 60).padStart(2, '0');
  const gotEv1 = state.evidences.includes('ev_012_tag');
  const gotEv2 = state.evidences.includes('ev_pharmacy');

  const elBadge = document.getElementById('end-badge');
  const elTitle = document.getElementById('end-title');
  const elDesc = document.getElementById('end-desc');
  const elStats = document.getElementById('end-stats');
  const btnPrimary = document.getElementById('btn-end-primary');
  const btnSecondary = document.getElementById('btn-end-secondary');

  elBadge.textContent = 'ACT II COMPLETE // 暗影潜入';
  elBadge.className = 'case-stamp';
  elTitle.textContent = '第二幕通关';
  renderEndingComic(null);
  elDesc.innerHTML = `
    2F 监控已彻底黑屏。你攥紧手里研好的【无味催眠药粉】与【污染血样条码】，借着阴影悄无声息滑入 <strong>2F 行政与安保区</strong>。<br/>
    化验室终端里闪现的 <strong>原员工工号 A-0█</strong>，以及门后值班保安监控台里封存的半年前录像——真相就在前方。<br/>
    <span style="color:#c9a25e;font-size:12.5px;">罪证收集进度：${gotEv1 ? '✓ 3F罪证#1 ' : '○ 漏掉3F罪证#1 '}${gotEv2 ? '✓ 2F罪证#2' : '○ 漏掉2F罪证#2'}</span>
  `;

  elStats.innerHTML = `
    <div class="stat-pill">
      <div class="stat-val">${mins}:${secs}</div>
      <div class="stat-lbl">累计耗时</div>
    </div>
    <div class="stat-pill">
      <div class="stat-val">${state.evidences.length} / 5</div>
      <div class="stat-lbl">核心罪证</div>
    </div>
    <div class="stat-pill">
      <div class="stat-val">${state.inventory.length}</div>
      <div class="stat-lbl">携往第三幕道具</div>
    </div>
  `;

  btnPrimary.textContent = '从第一幕重新挑战';
  btnPrimary.onclick = () => resetFullGame();
  btnSecondary.classList.remove('hidden');
  btnSecondary.textContent = '重玩第二幕';
  btnSecondary.onclick = () => startDirectAct2();

  elEndScreen.classList.remove('hidden');
}

function enterAct3FromGate() {
  sound.playDoorOpen();
  const firstTime = !state.flags.enteredAct3;
  state.flags.enteredAct3 = true;
  runWithActPreload('act3', { includeBgm: false, forceShow: false }, () => {
    gotoScene('r10_hall');
    if (firstTime) {
      setTimeout(() => {
        sound.playRadioVoice('radio_03_act3_enter');
        say(
          '“滋滋……干得漂亮！左面是安保监控室，正前方是沈院长办公室，右边就是 B1 污物升降机。先想办法放倒保安！”',
          '019号（对讲机）',
          'radio'
        );
      }, 320);
    } else {
      say('你回到了寂静阴森的 2F 行政安保走廊。');
    }
  });
}

function triggerAct3Complete() {
  stopStealthCountdown();
  stopCallBellLoop();

  const elapsedSec = Math.max(1, Math.round((Date.now() - state.startTime) / 1000));
  const mins = Math.floor(elapsedSec / 60);
  const secs = String(elapsedSec % 60).padStart(2, '0');
  const evMarks = [
    ['ev_012_tag', '#1 012名牌'],
    ['ev_pharmacy', '#2 走私账单'],
    ['ev_cctv_usb', '#3 冷链U盘'],
    ['ev_buyers', '#4 买家名单']
  ]
    .map(([id, name]) => (state.evidences.includes(id) ? `✓ ${name}` : `○ 漏掉${name}`))
    .join(' · ');

  const elBadge = document.getElementById('end-badge');
  const elTitle = document.getElementById('end-title');
  const elDesc = document.getElementById('end-desc');
  const elStats = document.getElementById('end-stats');
  const btnPrimary = document.getElementById('btn-end-primary');
  const btnSecondary = document.getElementById('btn-end-secondary');

  elBadge.textContent = 'ACT III COMPLETE // 烈性报废直通 B1';
  elBadge.className = 'case-stamp';
  elTitle.textContent = '第三幕通关';
  renderEndingComic(null);
  elDesc.innerHTML = `
    你抬起手腕贴向感应区——<strong>“警告！检测到烈性传染病原体报废体！全员紧急避让！”</strong>刺耳的生化隔离警报瞬间炸响，楼道里持械奔来的安保人员脸色剧变、仓皇退避！<br/>
    铅封铁门在你身后缓缓合拢。作为<strong>卧底调查记者 A-09 林默</strong>，你正乘着污物隔离升降机直坠地下 B1 手术室——去救出对讲机另一端的周明远，并彻底掀翻白塔。<br/>
    <span style="color:#c9a25e;font-size:12px;">罪证进度：${evMarks}</span>
  `;

  elStats.innerHTML = `
    <div class="stat-pill">
      <div class="stat-val">${mins}:${secs}</div>
      <div class="stat-lbl">累计耗时</div>
    </div>
    <div class="stat-pill">
      <div class="stat-val">${state.evidences.length} / 5</div>
      <div class="stat-lbl">核心罪证</div>
    </div>
    <div class="stat-pill">
      <div class="stat-val">A-09</div>
      <div class="stat-lbl">真实身份觉醒</div>
    </div>
  `;

  btnPrimary.textContent = '从第一幕重新挑战';
  btnPrimary.onclick = () => resetFullGame();
  btnSecondary.classList.remove('hidden');
  btnSecondary.textContent = '重玩第三幕';
  btnSecondary.onclick = () => startDirectAct3();

  elEndScreen.classList.remove('hidden');
}

function enterAct4FromLift() {
  stopStealthCountdown();
  stopCallBellLoop();
  sound.playBiohazardAlarm();
  const firstTime = !state.flags.enteredAct4;
  state.flags.enteredAct4 = true;
  runWithActPreload('act4', { includeBgm: false, forceShow: false }, () => {
    gotoScene('r12');
    if (firstTime) {
      setTimeout(() => {
        say(
          '“警告！烈性传染病原体报废体，全员避让！”警报掩护下你顺利直坠 B1 污物通道！寒气扑面——左架上有冰霜钢瓶与工具，前方就是 VIP 预备手术室。',
          '林默（终章 · B1）',
          'radio'
        );
      }, 320);
    } else {
      say('你乘污物隔离升降机回到寒冷刺骨的 B1 污物转运通道。');
    }
  });
}

function triggerBadEndingZhou() {
  sound.playError();
  const elBadge = document.getElementById('end-badge');
  const elTitle = document.getElementById('end-title');
  const elDesc = document.getElementById('end-desc');
  const elStats = document.getElementById('end-stats');
  const btnPrimary = document.getElementById('btn-end-primary');
  const btnSecondary = document.getElementById('btn-end-secondary');

  elBadge.textContent = 'BAD END // BETRAYED';
  elBadge.className = 'case-stamp danger';
  elTitle.textContent = '无影灯下的背叛';
  renderEndingComic(
    [
      {
        img: 'assets/endings/end_bad_zhou_1.webp',
        tag: '假面揭晓',
        caption: '隔离舱气锁弹开的一瞬，步出猩红雾气的并非无辜病友“019”，而是被反锁在此的前主刀主任<strong>周明远</strong>！'
      },
      {
        img: 'assets/endings/end_bad_zhou_2.webp',
        tag: '致命冷针',
        caption: '你踉跄后退撞翻器械盘，泛着淡蓝微光的强效镇静剂却已狠狠扎入颈侧：“谢了，林医生，替我开门。”'
      },
      {
        img: 'assets/endings/end_bad_zhou_3.webp',
        tag: '沦为筹码',
        caption: '无影灯刺白的光晕逐渐吞没视线，耳边只剩周明远的冷笑：“你的 <strong>047 罕见血型</strong>，刚好帮我抵掉境外尾款……”'
      }
    ],
    {
      danger: true,
      isVictory: false,
      topStamp: 'BAD END · 无影灯下的背叛',
      congratsText: '✦ 命运终结 · 坏结局达成 ✦'
    }
  );
  elDesc.innerHTML = '轻信对讲机另一端的假面，令你倒在了黎明前的最后一步。<br/><span style="color:#d98b90;">复盘提示：先用【红色光学滤镜片】照亮手术无影灯识破真面目，再反锁隔离舱并拉响警报。</span>';
  elStats.innerHTML = '';

  btnPrimary.textContent = '退回 B1 手术室重试（不丢进度）';
  btnPrimary.onclick = () => {
    hideEndScreenCleanly();
    state.scene = 'r13';
    renderAll();
    say('绝不能轻信单向玻璃后的声音！先用【红色光学滤镜片】照向手术无影灯，看穿他的真面目再反制！', '林默（重来）', 'danger');
  };

  btnSecondary.classList.remove('hidden');
  btnSecondary.textContent = '从头重玩';
  btnSecondary.onclick = () => resetFullGame();

  elEndScreen.classList.remove('hidden');
}

function triggerNormalEnding() {
  stopStealthCountdown();
  stopCallBellLoop();

  const elapsedSec = Math.max(1, Math.round((Date.now() - state.startTime) / 1000));
  const mins = Math.floor(elapsedSec / 60);
  const secs = String(elapsedSec % 60).padStart(2, '0');

  const elBadge = document.getElementById('end-badge');
  const elTitle = document.getElementById('end-title');
  const elDesc = document.getElementById('end-desc');
  const elStats = document.getElementById('end-stats');
  const btnPrimary = document.getElementById('btn-end-primary');
  const btnSecondary = document.getElementById('btn-end-secondary');

  elBadge.textContent = 'NORMAL END // 黎明孤影';
  elBadge.className = 'case-stamp';
  elTitle.textContent = '黎明孤影';
  renderEndingComic(
    [
      {
        img: 'assets/endings/end_normal_1.webp',
        tag: '孤身突围',
        caption: '货运卷帘总门升起，你一头扎进刺骨的破晓暴雪，沿着漆黑的盘山林道拼命奔逃，终于从屠宰场死里逃生。'
      },
      {
        img: 'assets/endings/end_normal_2.webp',
        tag: '焚证灭迹',
        caption: `因未能集齐并上传全部 5 份核心铁证（当前 <strong>${state.evidences.length}/5</strong>${state.flags.evidenceUploaded ? '' : '，未完成加密上传'}），次日警方赶到前，白塔已被蓄意纵火焚成空壳，沈院长与买家趁雾潜逃。`
      },
      {
        img: 'assets/endings/end_normal_3.webp',
        tag: '未竟之誓',
        caption: '苍白晨雾中，你孤身站在公路护栏边回望远处仍在冒烟的白塔残影。你活下来了——但黑幕仍在暗处延续。'
      }
    ],
    {
      danger: false,
      isVictory: true,
      topStamp: 'NORMAL END · 黎明孤影',
      congratsText: '✦ 恭喜逃出生天 · 游戏结束 ✦'
    }
  );
  elDesc.innerHTML = '恭喜你成功逃离白塔疗养院！<br/><span style="color:#c9a25e;">真结局线索：集齐全部 <strong>5 份核心罪证</strong> 并在 B1 码头通信站完成加密上传，即可解锁大结局《白塔倾覆》！</span>';

  elStats.innerHTML = `
    <div class="stat-pill">
      <div class="stat-val">${mins}:${secs}</div>
      <div class="stat-lbl">通关耗时</div>
    </div>
    <div class="stat-pill">
      <div class="stat-val">${state.evidences.length} / 5</div>
      <div class="stat-lbl">收集罪证</div>
    </div>
    <div class="stat-pill">
      <div class="stat-val">NE</div>
      <div class="stat-lbl">普通结局</div>
    </div>
  `;

  btnPrimary.textContent = '退回 B1 码头补全罪证/上传';
  btnPrimary.onclick = () => {
    hideEndScreenCleanly();
    state.scene = 'r14';
    renderAll();
    say('你可以检查左侧通信站上传罪证，或乘污物梯返回上层搜集遗漏的核心罪证！');
  };
  btnSecondary.classList.remove('hidden');
  btnSecondary.textContent = '从第一幕重新挑战';
  btnSecondary.onclick = () => resetFullGame();

  elEndScreen.classList.remove('hidden');
}

function triggerTrueEnding() {
  stopStealthCountdown();
  stopCallBellLoop();

  const elapsedSec = Math.max(1, Math.round((Date.now() - state.startTime) / 1000));
  const mins = Math.floor(elapsedSec / 60);
  const secs = String(elapsedSec % 60).padStart(2, '0');

  const elBadge = document.getElementById('end-badge');
  const elTitle = document.getElementById('end-title');
  const elDesc = document.getElementById('end-desc');
  const elStats = document.getElementById('end-stats');
  const btnPrimary = document.getElementById('btn-end-primary');
  const btnSecondary = document.getElementById('btn-end-secondary');

  elBadge.textContent = 'TRUE END // 白塔倾覆';
  elBadge.className = 'case-stamp';
  elTitle.textContent = '白塔倾覆';
  renderEndingComic(
    [
      {
        img: 'assets/endings/end_true_1.webp',
        tag: '扯断枷锁',
        caption: '全部 <strong>5 份核心铁证</strong> 穿透山雾成功传出！你冲出 B1 货运总门踏入漫天飞雪，狠狠扯断手腕上的 <strong>NO.047</strong> 电子手环扔进雪堆。'
      },
      {
        img: 'assets/endings/end_true_2.webp',
        tag: '警灯围山',
        caption: '破晓微光刺破深山黑夜，盘山公路尽头警笛长鸣——大批专案组警车与特警防暴车呼啸合围，彻底封死白塔疗养院全部出口。'
      },
      {
        img: 'assets/endings/end_true_3.webp',
        tag: '沉冤昭雪',
        caption: '朝阳跃出雪岭，沈院长与周明远戴着手铐被押上警车。卧底调查员 <strong>A-09 林默</strong> 亮出工牌归队——那 68 个被抹去的名字，终于等来了天亮。'
      }
    ],
    {
      danger: false,
      isVictory: true,
      topStamp: 'TRUE END · 白塔倾覆',
      congratsText: '✦ 恭喜通关 · 全案告破 · 游戏圆满结束 ✦'
    }
  );
  elDesc.innerHTML = '恭喜你集齐全部 <strong>5 份核心铁证</strong>，亲手掀翻白塔黑幕、助林默走出长夜！<br/><span style="color:#c9a25e;">《白塔疗养院：047号病历》全剧终 · 感谢游玩。</span>';

  elStats.innerHTML = `
    <div class="stat-pill">
      <div class="stat-val">${mins}:${secs}</div>
      <div class="stat-lbl">通关耗时</div>
    </div>
    <div class="stat-pill">
      <div class="stat-val">5 / 5</div>
      <div class="stat-lbl">铁证圆满</div>
    </div>
    <div class="stat-pill">
      <div class="stat-val">TRUE</div>
      <div class="stat-lbl">真结局达成</div>
    </div>
  `;

  btnPrimary.textContent = '从第一幕重新体验';
  btnPrimary.onclick = () => resetFullGame();
  btnSecondary.classList.remove('hidden');
  btnSecondary.textContent = '重玩第四幕终章';
  btnSecondary.onclick = () => startDirectAct4();

  elEndScreen.classList.remove('hidden');
}

function startDirectAct4() {
  stopStealthCountdown();
  stopCallBellLoop();
  closeModal();
  guardSequenceRunning = false;
  state = createInitialState();
  state.scene = 'r12';
  state.orderlyAt = 'r03';
  state.guardCutsceneStage = 'collapse';
  state.power = { a: false, b: false, c: true, d: true };
  state.inventory = [
    'metal_washer',
    'stethoscope',
    'walkie_talkie',
    'low_keycard',
    'high_keycard',
    'admin_keycard',
    'linmo_dossier',
    'red_filter',
    'biohazard_barcode'
  ];
  state.evidences = ['ev_012_tag', 'ev_pharmacy', 'ev_cctv_usb', 'ev_buyers'];
  state.clues.push(
    { title: '绝密档案·工号 A-09', text: '你的真实身份是卧底调查员林默；原外科主任周明远因内讧被反锁在 B1 单向玻璃隔离舱。' },
    { title: '手环已伪造为烈性污染报废', text: '借生化自动隔离机制避开安保，直达地下 B1 污物通道。' }
  );
  Object.assign(state.flags, {
    tookNote: true, tookHanger: true, tookWasher: true, tookIvTube: true,
    tookKey307: true, door307Unlocked: true, drawer308Opened: true,
    tookTape: true, tookStethoscope: true, ventOpened: true, tookRadio: true,
    tookEv1: true, bellTaped: true, hidSuccessfully: true, nurseDrawerOpened: true,
    tookKeycard: true, tookXrayA: true, sawSchedule: true, pcUnlocked: true,
    stairDoorUnlocked: true, enteredAct2: true,
    powerDoorUnlocked: true, tookAlcohol: true, tookCotton: true, tookMortar: true,
    wipedPrescription: true, pharmacyCabinetUnlocked: true, tookPills: true,
    tookUvSpray: true, tookEv2: true, xrayArchiveOpened: true, tookXrayB: true,
    xraySolved: true, labDoorUnlocked: true, sawLabTerminal: true, tookBioBarcode: true,
    enteredAct3: true, druggedCoffee: true, guardAsleep: true, tookHighKeycard: true,
    sawCctvReplay: true, tookEv3: true, directorDoorUnlocked: true, safeUnlocked: true,
    tookAdminKeycard: true, tookLinmoDossier: true, tookRedFilter: true, tookEv4: true,
    wristbandSpoofed: true, enteredAct4: true
  });
  elTitleScreen.classList.add('hidden');
  hideEndScreenCleanly();
  elGameShell.classList.remove('hidden');
  startRenderLoop();
  renderAll();
  sound.playBiohazardAlarm();
  say(
    '借着“烈性污染报废”生化警报，你顺利直坠 B1 污物转运通道！寒气扑面——左架上有冰霜钢瓶与工具，前方就是 VIP 预备手术室。',
    '林默（终章 · B1）',
    'radio'
  );
}

function startDirectAct3() {
  stopStealthCountdown();
  stopCallBellLoop();
  closeModal();
  guardSequenceRunning = false;
  state = createInitialState();
  state.scene = 'r10_hall';
  state.orderlyAt = 'r03';
  state.power = { a: false, b: true, c: false, d: true };
  state.inventory = [
    'metal_washer',
    'stethoscope',
    'walkie_talkie',
    'low_keycard',
    'sleep_powder',
    'biohazard_barcode'
  ];
  state.evidences = ['ev_012_tag', 'ev_pharmacy'];
  state.clues.push(
    { title: '今夜手术排班表', text: 'NO.047（Rh阴性 · 全器官高匹配），预订手术时间：03:00。' },
    { title: '2F 监控已断开', text: 'A 路已断电，B 路（放射科与化验室 40kW）与 D 路（照明 40kW）开启中。' },
    { title: '手环写入终端情报', text: '篡改手环状态需【管理员密钥卡】（沈院长办公室）+【污染血样条码】；烈性污染报废体可乘 B1 污物隔离升降机（C 路 60kW）。' }
  );
  Object.assign(state.flags, {
    tookNote: true, tookHanger: true, tookWasher: true, tookIvTube: true,
    tookKey307: true, door307Unlocked: true, drawer308Opened: true,
    tookTape: true, tookStethoscope: true, ventOpened: true, tookRadio: true,
    tookEv1: true, bellTaped: true, hidSuccessfully: true, nurseDrawerOpened: true,
    tookKeycard: true, tookXrayA: true, sawSchedule: true, pcUnlocked: true,
    stairDoorUnlocked: true, enteredAct2: true,
    powerDoorUnlocked: true, tookAlcohol: true, tookCotton: true, tookMortar: true,
    wipedPrescription: true, pharmacyCabinetUnlocked: true, tookPills: true,
    tookUvSpray: true, tookEv2: true, xrayArchiveOpened: true, tookXrayB: true,
    xraySolved: true, labDoorUnlocked: true, sawLabTerminal: true, tookBioBarcode: true,
    enteredAct3: true
  });
  elTitleScreen.classList.add('hidden');
  hideEndScreenCleanly();
  elGameShell.classList.remove('hidden');
  startRenderLoop();
  renderAll();
  sound.playRadioVoice('radio_03_act3_enter');
  say(
    '“滋滋……左面是安保监控室，正前方是沈院长办公室，右边是 B1 污物隔离升降机。先想办法放倒屋里的保安！”',
    '019号（对讲机）',
    'radio'
  );
}

function startDirectAct2() {
  stopStealthCountdown();
  stopCallBellLoop();
  closeModal();
  state = createInitialState();
  state.scene = 'r05';
  state.orderlyAt = 'r03';
  state.inventory = ['metal_washer', 'stethoscope', 'walkie_talkie', 'low_keycard', 'xray_a'];
  state.evidences = ['ev_012_tag'];
  state.clues.push(
    { title: '今夜手术排班表', text: 'NO.047（Rh阴性 · 全器官高匹配），预订手术时间：03:00。' },
    { title: '低级门禁卡', text: '限 2F 设备区通行。' },
    { title: 'X光残片A', text: '从 3F 护士站抽屉找到的左半张胸片。' }
  );
  Object.assign(state.flags, {
    tookNote: true, tookHanger: true, tookWasher: true, tookIvTube: true,
    tookKey307: true, door307Unlocked: true, drawer308Opened: true,
    tookTape: true, tookStethoscope: true, ventOpened: true, tookRadio: true,
    tookEv1: true, bellTaped: true, hidSuccessfully: true, nurseDrawerOpened: true,
    tookKeycard: true, tookXrayA: true, sawSchedule: true, pcUnlocked: true,
    stairDoorUnlocked: true, enteredAct2: true
  });
  elTitleScreen.classList.add('hidden');
  hideEndScreenCleanly();
  elGameShell.classList.remove('hidden');
  startRenderLoop();
  renderAll();
  sound.playRadioVoice('radio_02_act2_enter');
  say(
    '“滋滋……干得好，你已经溜下二楼了！这里是 2F 候诊与电梯厅——左边是西药房和配电间，右边是放射科和化验室。小心头顶亮红灯的监控探头。”',
    '019号（对讲机）',
    'radio'
  );
}

function resetFullGame() {
  stopStealthCountdown();
  stopCallBellLoop();
  closeModal();
  hideEndScreenCleanly();
  state = createInitialState();
  renderAll();
  say('头好痛……我为什么会躺在 307 隔离病房里？手腕上这枚冷绿光手环怎么也扯不下来……');
}

function ensureAmbientEcg() {
  if (!ecgIntervalId) {
    ecgIntervalId = setInterval(() => {
      if (state.scene === 'r01' && !elGameShell.classList.contains('hidden')) {
        sound.playEcgBeep();
      }
    }, 3400);
  }
}

function startFreshAct1() {
  stopStealthCountdown();
  stopCallBellLoop();
  closeModal();
  guardSequenceRunning = false;
  state = createInitialState();
  elTitleScreen.classList.add('hidden');
  hideEndScreenCleanly();
  elGameShell.classList.remove('hidden');
  startRenderLoop();
  renderAll();
  ensureAmbientEcg();
  say('头好痛……我为什么会躺在 307 隔离病房里？手腕上这枚冷绿光手环怎么也扯不下来……先检查一下病房四周吧。');
}

// ===== Global Event Wiring =====
elBtnStartGame.addEventListener('click', () => {
  sound.init();
  sound.playUnlock();
  if (titleAnimId) {
    cancelAnimationFrame(titleAnimId);
    titleAnimId = null;
  }
  runWithActPreload('act1', { includeBgm: true, forceShow: true }, () => startFreshAct1());
});

if (elBtnContinueSave) {
  elBtnContinueSave.addEventListener('click', () => {
    const saved = loadSavedGame();
    if (!saved) {
      elBtnStartGame.click();
      return;
    }
    sound.init();
    sound.playUnlock();
    if (titleAnimId) {
      cancelAnimationFrame(titleAnimId);
      titleAnimId = null;
    }
    const actKey = `act${saved.actNum || getActNumberForScene(saved.scene)}`;
    runWithActPreload(actKey, { includeBgm: true, forceShow: true }, () => resumeFromSave(saved));
  });
}

elBtnInspect.addEventListener('click', () => {
  if (state.selectedItem) openInspectModal(state.selectedItem);
});

elBtnCombine.addEventListener('click', () => {
  if (!state.selectedItem) return;
  sound.playClick();
  state.combineMode = !state.combineMode;
  if (state.combineMode) {
    say(`组合模式：请再点击一件物品与【${ITEMS[state.selectedItem].name}】尝试组合。`);
  }
  renderInventory();
});

document.getElementById('btn-cancel-select').addEventListener('click', () => {
  sound.playClick();
  state.selectedItem = null;
  state.combineMode = false;
  renderInventory();
});

document.getElementById('btn-notebook').addEventListener('click', () => openNotebookModal());
document.getElementById('btn-evidence').addEventListener('click', () => openEvidenceModal());
document.getElementById('btn-hint').addEventListener('click', () => triggerMathHintGate());

document.getElementById('btn-sound').addEventListener('click', (e) => {
  const next = !sound.enabled;
  sound.setEnabled(next);
  e.target.textContent = next ? '♪ 开' : '♪ 关';
  if (next) sound.playClick();
});

document.getElementById('btn-modal-close').addEventListener('click', () => {
  sound.playClick();
  closeModal();
});

elModalBackdrop.addEventListener('click', (e) => {
  if (e.target === elModalBackdrop) {
    sound.playClick();
    closeModal();
  }
});

// Keyboard support for PC Terminal PIN, Math Hint Gate & ESC close
window.addEventListener('keydown', (e) => {
  if (elModalBackdrop.classList.contains('hidden')) return;
  if (e.key === 'Escape') {
    closeModal();
    return;
  }
  if (window.__activeMathKeyHandler) {
    window.__activeMathKeyHandler(e);
    return;
  }
  const pinDisp = document.getElementById('pc-pin-display');
  if (pinDisp) {
    if (/^[0-9]$/.test(e.key)) handlePcKey(e.key);
    else if (e.key === 'Backspace') handlePcKey('C');
    else if (e.key === 'Enter') handlePcKey('OK');
  }
});

// Boot title ECG, render LocalStorage save / unlocked chapters & silently prefetch BGM
renderTitleSaveUI();
startTitleEcg();
sound.preloadBgm();
