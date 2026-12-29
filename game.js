'use strict';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const ui = Object.fromEntries([
  'stage', 'level-select', 'level-title', 'crystals', 'timer', 'objective',
  'naiwa-hint', 'dog-hint', 'pause', 'pause-label', 'restart', 'overlay',
  'overlay-title', 'overlay-detail', 'overlay-action',
].map(id => [id, document.getElementById(id)]));
const WIDTH = 1200;
const HEIGHT = 560;
const GOLD = '#ffc565';
const MINT = '#7de8cf';
const FLOOR = 486;
const STEP = 1 / 120;
const LAUGH_FRAMES = [60, 110, 170, 220, 280, 330, 390, 440, 500, 560, 610, 670, 720, 780, 830, 890];
const LAUGH_TIME = LAUGH_FRAMES.at(-1) / 1000;
const DOG_DUCK_HEIGHT = 19;
const LAVA = '#ff8953';
const FROST = '#a5ebff';
const LEAF = '#bcec81';
const walls = [{ x: 0, y: 0, w: 40, h: HEIGHT }, { x: 1160, y: 0, w: 40, h: HEIGHT }];
const ceiling = { x: 40, y: 0, w: 1120, h: 91 };

const levels = [
  {
    id: 'water', title: '地下水闸', start: [{ x: 92, y: FLOOR }, { x: 156, y: FLOOR }],
    description: '奶娃推进上高台，小狗钻矮洞踩踏板，两人合作打开闸门',
    platforms: [
      { x: 40, y: FLOOR, w: 253, h: 74 }, { x: 406, y: FLOOR, w: 164, h: 74 },
      { x: 692, y: FLOOR, w: 468, h: 74 }, { x: 692, y: 426, w: 119, h: 19 },
      { x: 822, y: 290, w: 106, h: 19 }, { x: 914, y: 304, w: 246, h: 23 },
    ],
    tunnel: [{ x: 899, y: 327, w: 117, h: 136 }, { x: 1016, y: 327, w: 144, h: 79 }],
    pools: [
      { x: 293, y: FLOOR, w: 113, h: 74, owner: 0, color: GOLD, dark: '#a85b2e', label: '金色池' },
      { x: 570, y: FLOOR, w: 122, h: 74, owner: 1, color: MINT, dark: '#256862', label: '青色池' },
    ],
    gate: { x: 1001, y: 91, w: 17, h: 213 }, plate: { x: 1038, y: FLOOR, w: 53 },
    lever: { x: 1049, y: 264, w: 24, h: 40 },
    wire: [[1064, 360], [1009, 360], [1009, 303]],
    signs: { thrust: [866, 269], arrow: [[782, 399], [818, 336]], crawl: [862, 438] },
    exits: [{ x: 1103, y: 237, w: 48, h: 67 }, { x: 1103, y: FLOOR - 56, w: 48, h: 56 }],
    crystals: [
      { x: 348, y: 453, owner: 0 }, { x: 742, y: 394, owner: 0 },
      { x: 627, y: 453, owner: 1 }, { x: 1047, y: 451, owner: 1 },
    ],
  },
  {
    id: 'lava', title: '岩浆熔炉', start: [{ x: 79, y: 460 }, { x: 137, y: 460 }],
    description: '趁浮台靠岸横渡岩浆，打开铁桥，避开喷口并同时踩住上下踏板',
    platforms: [
      { x: 40, y: 460, w: 169, h: 100 }, { x: 448, y: 460, w: 303, h: 100 },
      { x: 628, y: 312, w: 190, h: 22 },
      { x: 936, y: 286, w: 224, h: 26 }, { x: 936, y: 460, w: 224, h: 100 },
    ],
    tunnel: [{ x: 519, y: 312, w: 109, h: 125 }],
    pools: [
      { x: 209, y: 506, w: 239, h: 54, color: LAVA, dark: '#d94c2a', label: '岩浆' },
      { x: 751, y: 506, w: 185, h: 54, color: LAVA, dark: '#d94c2a', label: '岩浆' },
    ],
    gate: { x: 717, y: 91, w: 17, h: 221 }, plate: { x: 650, y: 460, w: 56 },
    lever: { x: 760, y: 270, w: 24, h: 42 },
    wire: [[678, 365], [725, 365], [725, 312]],
    signs: { thrust: [550, 286], arrow: [[477, 390], [515, 333]], crawl: [568, 483] },
    exits: [{ x: 1103, y: 219, w: 48, h: 67 }, { x: 1103, y: 404, w: 48, h: 56 }],
    crystals: [
      { x: 179, y: 426, owner: 0 }, { x: 598, y: 276, owner: 0 }, { x: 884, y: 216, owner: 0 },
      { x: 479, y: 438, owner: 1 }, { x: 638, y: 427, owner: 1 }, { x: 975, y: 426, owner: 1 },
    ],
    ferry: { x: 209, y: 435, w: 80, h: 16, travel: 190, seconds: 5.6 },
    bridge: { x: 751, y: 460, w: 185, h: 18 },
    vent: { x: 836, y: 354, w: 32, h: 152 },
    checkpoint: [{ x: 755, y: 312 }, { x: 659, y: 460 }],
    exitPlates: [{ x: 948, y: 286, w: 53 }, { x: 947, y: 460, w: 54 }],
    barriers: [{ x: 1016, y: 91, w: 16, h: 195 }, { x: 1016, y: 312, w: 16, h: 148 }],
  },
  {
    id: 'ice', title: '寒晶升降井', start: [{ x: 60, y: 467 }, { x: 118, y: 467 }],
    description: '在冰面留出刹车距离，通过升降台和落冰，依次踩下接力踏板',
    platforms: [
      { x: 40, y: 467, w: 72, h: 93 }, { x: 112, y: 467, w: 145, h: 93, ice: true },
      { x: 404, y: 453, w: 222, h: 107, ice: true }, { x: 626, y: 453, w: 109, h: 107 },
      { x: 595, y: 306, w: 91, h: 22, ice: true },
      { x: 865, y: 184, w: 77, h: 24, ice: true }, { x: 942, y: 184, w: 218, h: 24 },
      { x: 915, y: 453, w: 245, h: 107 },
    ],
    tunnel: [{ x: 486, y: 306, w: 109, h: 124 }],
    pools: [
      { x: 257, y: 507, w: 147, h: 53, color: '#93e0fb', dark: '#22617e', label: '冰隙' },
      { x: 735, y: 507, w: 180, h: 53, color: '#93e0fb', dark: '#22617e', label: '冰隙' },
    ],
    gate: { x: 643, y: 91, w: 17, h: 215 }, plate: { x: 636, y: 453, w: 57 },
    lever: { x: 887, y: 142, w: 27, h: 42 },
    wire: [[665, 388], [651, 369], [651, 306]],
    signs: { thrust: [519, 276], arrow: [[443, 393], [479, 331]], crawl: [540, 479] },
    exits: [{ x: 1102, y: 117, w: 48, h: 67 }, { x: 1102, y: 397, w: 48, h: 56 }],
    crystals: [
      { x: 298, y: 365, owner: 0 }, { x: 552, y: 272, owner: 0 },
      { x: 769, y: 279, owner: 0 }, { x: 965, y: 147, owner: 0 },
      { x: 226, y: 435, owner: 1 }, { x: 608, y: 430, owner: 1 },
      { x: 824, y: 412, owner: 1 }, { x: 1007, y: 420, owner: 1 },
    ],
    lift: { x: 732, y: 429, w: 81, h: 18, top: 315 },
    bridge: { x: 735, y: 453, w: 180, h: 18, ice: true },
    fallingIce: [{ x: 784, y: 367, w: 20, travel: 62, offset: 0 }, { x: 859, y: 367, w: 20, travel: 62, offset: 1.55 }],
    checkpoint: [{ x: 882, y: 184 }, { x: 653, y: 453 }],
    exitPlates: [{ x: 963, y: 184, w: 55 }, { x: 930, y: 453, w: 55 }],
    barriers: [{ x: 1041, y: 91, w: 16, h: 93 }, { x: 1041, y: 322, w: 16, h: 131 }],
    relaySeconds: 3.6,
  },
  {
    id: 'forest', title: '缠藤古庭', start: [{ x: 74, y: 460 }, { x: 135, y: 460 }],
    description: '小狗钻洞放下藤蔓，奶娃摆荡过断崖，两人在上下层交替开启机关',
    platforms: [
      { x: 40, y: 460, w: 630, h: 100 }, { x: 399, y: 313, w: 90, h: 22 },
      { x: 756, y: 290, w: 143, h: 24 }, { x: 1025, y: 276, w: 135, h: 27 },
      { x: 879, y: 460, w: 281, h: 100 },
    ],
    tunnel: [{ x: 277, y: 313, w: 122, h: 124 }],
    pools: [{ x: 670, y: 513, w: 209, h: 47, color: '#e0b08a', dark: '#855747', label: '荆棘沟' }],
    gate: { x: 440, y: 91, w: 17, h: 222 }, plate: { x: 458, y: 460, w: 63 },
    lever: { x: 788, y: 249, w: 23, h: 41 },
    wire: [[489, 371], [448, 344], [448, 310]],
    signs: { thrust: [294, 278], arrow: [[224, 392], [268, 333]], crawl: [340, 480] },
    exits: [{ x: 1103, y: 209, w: 48, h: 67 }, { x: 1103, y: 404, w: 48, h: 56 }],
    crystals: [
      { x: 192, y: 428, owner: 0 }, { x: 336, y: 277, owner: 0 }, { x: 620, y: 326, owner: 0 },
      { x: 792, y: 250, owner: 0 }, { x: 1083, y: 241, owner: 0 },
      { x: 253, y: 427, owner: 1 }, { x: 420, y: 441, owner: 1 }, { x: 554, y: 430, owner: 1 },
      { x: 778, y: 365, owner: 1 }, { x: 1037, y: 430, owner: 1 },
    ],
    vine: { x: 622, y: 86, rest: 110, length: 231, arc: .52, seconds: 4.2 },
    bridge: { x: 670, y: 460, w: 209, h: 18 },
    canopyBridge: { x: 899, y: 290, w: 126, h: 14 },
    crawler: { x: 706, y: 440, w: 21, travel: 111, seconds: 2.85 },
    thorn: { x: 979, y: 166, length: 108, arc: .58, seconds: 3.1 },
    checkpoint: [{ x: 779, y: 290 }, { x: 534, y: 460 }],
    exitPlates: [{ x: 824, y: 290, w: 58 }, { x: 1019, y: 460, w: 53 }],
    barriers: [{ x: 1041, y: 91, w: 16, h: 185 }, { x: 982, y: 310, w: 16, h: 150 }],
  },
];

const ropes = [
  { x: 194, y: 334, top: 121 }, { x: 483, y: 337, top: 79 },
  { x: 747, y: 253, top: 53 }, { x: 937, y: 190, top: 48 },
];

const players = [
  { label: '奶娃', color: GOLD, w: 31, standingH: 37, left: 'KeyA', right: 'KeyD', jump: 'KeyW', url: 'assets/naiwa.png', crop: [150, 43, 792, 951], drawH: 62 },
  { label: '小狗', color: MINT, w: 31, standingH: 33, left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', url: 'assets/dog.png', crop: [108, 19, 1025, 1232], drawH: 51 },
];
const [naiwa, dog] = players;
const laughImage = new Image();
laughImage.src = 'assets/naiwa-laugh.webp';
const iceScenery = new Image();
iceScenery.onload = () => { if (level.id === 'ice') createBackdrop(); };
iceScenery.src = 'assets/ice-cavern.webp';
const forestScenery = new Image();
forestScenery.onload = () => { if (level.id === 'forest') createBackdrop(); };
forestScenery.src = 'assets/forest-ruins.webp';

for (const player of players) {
  player.image = new Image();
  player.image.src = player.url;
}

const held = new Set();
const movement = new Set(players.flatMap(player => [player.left, player.right, player.jump]));
const cues = {
  laugh: new Audio('assets/laugh.wav'),
  boost: new Audio('assets/boost.wav'),
  dog: new Audio('assets/dog-reply.wav'),
};
for (const clip of Object.values(cues)) clip.preload = 'auto';
const particles = [];
let state;
let levelIndex = 0;
let level = levels[0];
let ambient = 0;
let lastUI = '';

function selectLevel(index) {
  if (!levels[index]) return;
  levelIndex = index;
  level = levels[index];
  document.title = `奶娃与小狗 · ${level.title}`;
  ui['level-select'].value = String(index);
  ui['level-title'].textContent = level.title;
  ui['naiwa-hint'].textContent = level.vine ? 'W 抓藤／跳离' : index === 0 ? '可过金色池' : '走上层';
  ui['dog-hint'].textContent = level.vine ? '负责下层机关' : index === 0 ? '可过青色池' : '走下层';
  ui.stage.dataset.level = level.id;
  ui.stage.setAttribute('aria-label', `${level.title}关卡`);
  canvas.setAttribute('aria-label', level.description);
  createBackdrop();
  reset();
}

function reset(fromCheckpoint = false) {
  held.clear();
  stopCues();
  particles.length = 0;
  const saved = fromCheckpoint && level.checkpoint && state.latched ? state : null;
  state = {
    mode: 'playing', started: Boolean(saved), time: saved?.time ?? 0, motion: 0,
    plate: false, latched: Boolean(saved), gateLift: Number(Boolean(saved)),
    ferry: level.ferry && { ...level.ferry },
    lift: level.lift && { ...level.lift, y: saved ? level.lift.top : level.lift.y },
    vine: level.vine && { x: level.vine.x, y: level.vine.y + level.vine.rest, vx: 0, length: saved ? level.vine.length : level.vine.rest },
    vineUsed: Boolean(saved), lowerLift: 0,
    liftReady: Boolean(saved), exitPower: false, exitLift: 0, charge: 0,
    exitPressed: [false, false], crystals: saved?.crystals ?? new Set(), death: '',
    deathSource: '', deathClock: 0, replyIn: 0,
  };
  const spawns = saved ? level.checkpoint : level.start;
  for (const [index, player] of players.entries()) {
    const { x, y } = spawns[index];
    Object.assign(player, { x, y: y - player.standingH, h: player.standingH, vx: 0, vy: 0, face: 1, grounded: true, grace: 0, buffer: 0, stride: 0, atExit: false, surface: null, iceTrail: 0 });
  }
  Object.assign(naiwa, { laugh: 0, boost: 0, spentBoost: false, hanging: false, grabDelay: 0, swingMomentum: 0 });
  dog.react = 0;
  lastUI = '';
  refreshUI();
}

function playCue(name) {
  const clip = cues[name];
  clip.currentTime = 0;
  void clip.play().catch(() => {});
}

function stopCues() {
  for (const clip of Object.values(cues)) clip.pause();
}

function gateOpen() {
  return state.plate || state.latched;
}

function exitsOpen() {
  return level.exitPlates ? state.exitPower : state.latched;
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function isOn(player, surface) {
  const center = player.x + player.w / 2;
  return Math.abs(player.y + player.h - surface.y) < 2 && center >= surface.x && center <= surface.x + surface.w;
}

function refreshUI() {
  const elapsed = Math.floor(state.time);
  const charge = Math.ceil(state.charge * 10) / 10;
  const uiState = `${elapsed}/${state.crystals.size}/${state.mode}/${state.plate}/${state.liftReady}/${state.latched}/${state.exitPower}/${state.exitPressed.join()}/${charge}/${naiwa.hanging}/${state.death}`;
  if (lastUI === uiState) return;
  lastUI = uiState;
  ui.timer.textContent = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
  ui.crystals.textContent = `${state.crystals.size} / ${level.crystals.length}`;
  let objective = '越过水池后，奶娃按 F 推进上高台，小狗按住 ↓ 钻洞。';
  if (state.plate) objective = '小狗踩住踏板，奶娃去拉杆锁定闸门。';
  if (state.latched) objective = '闸门已锁定。奶娃走上层出口，小狗走下层出口。';
  if (level.ferry) {
    objective = '等浮台靠岸再跳。过河后，小狗钻洞踩踏板，奶娃推进去拉杆。';
    if (state.plate) objective = '小狗踩住第一块踏板，奶娃去拉杆，放下前方的铁桥。';
    if (state.latched) objective = '铁桥已放下。小狗看准喷口过桥，奶娃走上层，两人同时踩住出口踏板。';
    if (state.exitPower) objective = '两道出口闸门已开启。奶娃走上层，小狗走下层。';
  }
  if (level.lift) {
    objective = '冰面松键后还会滑行，反向可以刹车。过冰隙后，小狗钻洞，奶娃上高台。';
    if (state.plate) objective = '小狗留在踏板上。奶娃跳上升降台，先踩亮触点。';
    if (state.liftReady) objective = '升降台触点已亮。小狗继续压住踏板，奶娃按 F 冲向右上方绞盘。';
    if (state.latched) objective = '冰桥已接通。小狗躲过落冰后先踩接力踏板，奶娃再踩上层踏板。';
    if (state.latched && !charge && state.exitPressed[1]) objective = '接力超时。小狗离开踏板后再踩一次即可重试。';
    if (charge) {
      const nextAction = state.exitPressed[0] ? '奶娃先离开上层踏板，再踩一次。' : '奶娃现在踩上层踏板。';
      objective = `还剩 ${charge.toFixed(1)} 秒。${nextAction}`;
    }
    if (state.exitPower) objective = '接力成功。两人进入各自的出口。';
  }
  if (level.vine) {
    objective = '小狗钻过树根，踩住下层踏板。奶娃按 F 上石台。';
    if (state.plate) objective = '等藤蔓摆到左边。奶娃从石台起跳，按住 W 抓藤。';
    if (naiwa.hanging) objective = '等藤蔓摆向右边，再按 W 跳离，荡到对岸启动机关。';
    if (state.latched) objective = '根桥已铺好。小狗跳过滚刺，奶娃留在金色踏板上帮小狗开门。';
    if (state.exitPower) objective = '小狗踩亮了回程机关。奶娃看准摆刺通过上层，两人各进出口。';
  }
  if (state.mode === 'failed') {
    const destination = level.checkpoint && state.latched ? '检查点' : '起点';
    objective = `${state.death}${state.deathSource}。两人将回到${destination}。`;
  }
  if (state.mode === 'won') objective = '两人都已抵达出口。';
  if (ui.objective.textContent !== objective) ui.objective.textContent = objective;
  const paused = state.mode === 'paused';
  ui['pause-label'].textContent = paused ? '继续' : '暂停';
  ui.pause.setAttribute('aria-label', paused ? '继续' : '暂停');
  ui.pause.title = paused ? '继续 (P)' : '暂停 (P)';
  ui.pause.querySelector('.pause-icon').classList.toggle('play', paused);
  ui.pause.disabled = state.mode === 'won' || state.mode === 'failed';
  ui.overlay.hidden = !paused && state.mode !== 'won';
  if (paused) {
    ui['overlay-title'].textContent = '已暂停';
    ui['overlay-detail'].textContent = '按 P 或 Esc 继续';
    ui['overlay-action'].textContent = '继续游戏';
  }
  if (state.mode === 'won') {
    ui['overlay-title'].textContent = '合作通关！';
    ui['overlay-detail'].textContent = `用时 ${ui.timer.textContent}　·　水晶 ${ui.crystals.textContent}`;
    ui['overlay-action'].textContent = levels[levelIndex + 1] ? '下一关' : '重玩本关';
  }
}

function togglePause() {
  if (state.mode !== 'playing' && state.mode !== 'paused') return;
  state.mode = state.mode === 'paused' ? 'playing' : 'paused';
  if (state.mode === 'paused') stopCues();
  held.clear();
  for (const player of players) player.buffer = 0;
  refreshUI();
}

function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 28 + Math.random() * 105;
    particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: .25 + Math.random() * .35, color });
  }
}

function fitDog(solids) {
  const standing = { ...dog, y: dog.y + dog.h - dog.standingH, h: dog.standingH };
  const cannotStand = dog.h === DOG_DUCK_HEIGHT && solids.some(solid => overlap(standing, solid));
  const duck = (held.has('ArrowDown') && dog.grounded) || cannotStand;
  const h = duck ? DOG_DUCK_HEIGHT : dog.standingH;
  dog.y += dog.h - h;
  dog.h = h;
  if (duck) dog.buffer = 0;
}

function startBoost() {
  if (naiwa.spentBoost || naiwa.hanging) return;
  naiwa.spentBoost = true;
  naiwa.laugh = LAUGH_TIME;
  naiwa.buffer = 0;
  playCue('laugh');
}

function advanceBoost(dt) {
  naiwa.boost = Math.max(0, naiwa.boost - dt);
  if (naiwa.laugh <= 0) return;
  naiwa.laugh = Math.max(0, naiwa.laugh - dt);
  if (naiwa.laugh > 0) return;

  naiwa.vy = -650;
  naiwa.vx = naiwa.face * 138;
  naiwa.boost = .31;
  naiwa.grounded = false;
  naiwa.grace = 0;
  naiwa.buffer = 0;
  const x = naiwa.x + naiwa.w / 2 - naiwa.face * 14;
  const y = naiwa.y + naiwa.h - 13;
  for (let i = 0; i < 19; i++) {
    particles.push({ x, y, vx: -naiwa.face * (35 + Math.random() * 105), vy: 25 + Math.random() * 85, life: .28 + Math.random() * .25, color: i % 3 ? '#f0d48d' : '#adbd83', smoke: true });
  }
  playCue('boost');
  state.replyIn = .32;
}

function movePlayer(player, solids, dt) {
  const direction = Number(held.has(player.right)) - Number(held.has(player.left));
  const ducking = player === dog && player.h === DOG_DUCK_HEIGHT;
  const laughing = player === naiwa && player.laugh > 0;
  const boosting = player === naiwa && player.boost > 0;
  const icy = player.grounded && player.surface?.ice;
  const maxSpeed = ducking ? 145 : boosting ? 285 : icy ? (player === dog ? 257 : 278) : 229;
  const driftingFromVine = player === naiwa && player.swingMomentum > 0 && !direction;
  const drift = driftingFromVine ? player.vx : boosting && !direction ? player.face * 105 : 0;
  const target = laughing ? 0 : direction * maxSpeed + drift;
  let acceleration = direction ? 2200 : 2750;
  if (icy && !laughing && !boosting) {
    if (!direction) acceleration = player === dog ? 365 : 280;
    else acceleration = Math.sign(player.vx) === -direction ? 1680 : 930;
  }
  const change = acceleration * dt;
  player.vx += Math.max(-change, Math.min(change, target - player.vx));
  if (direction) player.face = direction;
  player.grace = player.grounded ? .085 : Math.max(0, player.grace - dt);
  if (player.buffer > 0 && player.grace > 0 && !ducking && !laughing && !boosting) {
    player.vy = -463;
    player.grounded = false;
    player.grace = 0;
    player.buffer = 0;
    burst(player.x + player.w / 2, player.y + player.h, player.color, 5);
  }
  player.buffer = Math.max(0, player.buffer - dt);

  player.x += player.vx * dt;
  for (const solid of solids) {
    if (!overlap(player, solid)) continue;
    if (player.vx > 0) player.x = solid.x - player.w;
    if (player.vx < 0) player.x = solid.x + solid.w;
    player.vx = 0;
  }
  player.vy = laughing && !player.grounded ? 0 : Math.min(650, player.vy + 1120 * dt);
  player.y += player.vy * dt;
  player.grounded = false;
  player.surface = null;
  for (const solid of solids) {
    if (!overlap(player, solid)) continue;
    if (player.vy > 0) {
      player.y = solid.y - player.h;
      player.grounded = true;
      player.surface = solid;
    } else if (player.vy < 0) {
      player.y = solid.y + solid.h;
    }
    player.vy = 0;
  }
  if (player.grounded) player.stride += Math.abs(player.vx) * dt * .095;
  player.iceTrail = Math.max(0, player.iceTrail - dt);
  if (player.surface?.ice && Math.abs(player.vx) > 75 && player.iceTrail === 0) {
    particles.push({ x: player.x + player.w / 2, y: player.y + player.h - 2, vx: -player.vx * .35, vy: -24, life: .28, color: '#caedff' });
    player.iceTrail = .043;
  }
}

function moveFerry() {
  if (!state.ferry) return;
  const { x, travel, seconds } = level.ferry;
  const nextX = x + travel * (1 - Math.cos(state.motion / seconds * Math.PI * 2)) / 2;
  const ferry = state.ferry;
  for (const player of players) {
    if (player.grounded && isOn(player, ferry)) player.x += nextX - ferry.x;
  }
  ferry.x = nextX;
}

function ventStage() {
  const phase = state.motion % 4.5;
  if (phase >= 2.75 && phase < 3.58) return 'active';
  if (phase >= 2.10 && phase < 2.75) return 'warning';
  return 'idle';
}

function moveLift(dt) {
  if (!state.lift) return;
  const lift = state.lift;
  const destination = gateOpen() ? level.lift.top : level.lift.y;
  const delta = Math.max(-106 * dt, Math.min(106 * dt, destination - lift.y));
  for (const player of players) {
    if (player.grounded && isOn(player, lift)) player.y += delta;
  }
  lift.y += delta;
}

function fallingIceAt(trap) {
  const phase = (state.motion + trap.offset) % 3.6;
  const warning = phase >= 1.56 && phase < 2.27;
  const active = phase >= 2.27 && phase < 2.96;
  const tip = Math.min(1, Math.max(0, (phase - 2.27) / .37));
  const y = trap.y + trap.travel * (tip * tip);
  return { x: trap.x, y, w: trap.w, h: 35, warning, active };
}

function hangingPoint(pivot, length, phase) {
  const angle = Math.sin(phase) * pivot.arc;
  return { x: pivot.x + Math.sin(angle) * length, y: pivot.y + Math.cos(angle) * length };
}

function updateVine(dt) {
  if (!state.vine) return;
  const spec = level.vine;
  const vine = state.vine;
  const desired = gateOpen() || naiwa.hanging ? spec.length : spec.rest;
  const length = vine.length + Math.max(-162 * dt, Math.min(162 * dt, desired - vine.length));
  const { x, y } = hangingPoint(spec, length, state.motion * Math.PI * 2 / spec.seconds - Math.PI / 2);
  Object.assign(vine, { x, y, vx: (x - vine.x) / dt, length });
  naiwa.grabDelay = Math.max(0, naiwa.grabDelay - dt);
  naiwa.swingMomentum = Math.max(0, naiwa.swingMomentum - dt);
}

function tryGrabVine() {
  const vine = state.vine;
  if (!vine || !gateOpen() || vine.length < level.vine.length - 10 || naiwa.hanging || naiwa.grounded || naiwa.grabDelay || !held.has(naiwa.jump)) return;
  const reach = Math.hypot(vine.x - (naiwa.x + naiwa.w / 2), vine.y - (naiwa.y + 8));
  if (reach > 37) return;
  Object.assign(naiwa, { hanging: true, laugh: 0, boost: 0, spentBoost: false, buffer: 0, grace: 0, vy: 0 });
  state.vineUsed = true;
  burst(vine.x, vine.y, LEAF, 9);
}

function releaseVine() {
  const direction = Number(held.has(naiwa.right)) - Number(held.has(naiwa.left));
  const vx = Math.max(-270, Math.min(270, state.vine.vx + direction * 70));
  Object.assign(naiwa, { hanging: false, vx, vy: -401, grabDelay: .44, swingMomentum: .23, buffer: 0 });
}

function forestThorns() {
  const { thorn, crawler } = level;
  const seed = hangingPoint(thorn, thorn.length, state.motion * Math.PI * 2 / thorn.seconds);
  const rollX = crawler.x + crawler.travel * (1 - Math.cos(state.motion * Math.PI * 2 / crawler.seconds)) / 2;
  return [
    { x: seed.x - 15, y: seed.y - 15, w: 30, h: 30 },
    { x: rollX, y: crawler.y, w: crawler.w, h: crawler.w, rolling: true },
  ];
}

function gateCollider(gate, lift) {
  return { ...gate, h: gate.h * (1 - lift) };
}

function updateMechanisms(dt) {
  state.plate = isOn(dog, level.plate);
  if (state.lift && !state.liftReady && state.plate && state.lift.y <= level.lift.top + 1 && isOn(naiwa, state.lift)) {
    state.liftReady = true;
    burst(state.lift.x + state.lift.w / 2, state.lift.y - 2, GOLD, 16);
  }
  if (!state.latched && state.plate && (!state.lift || state.liftReady) && (!state.vine || state.vineUsed) && overlap(naiwa, level.lever)) {
    state.latched = true;
    burst(level.lever.x + level.lever.w / 2, level.lever.y + 12, MINT, 18);
  }
  if (!level.exitPlates) return;
  const previous = state.exitPressed;
  state.exitPressed = level.exitPlates.map((plate, index) => isOn(players[index], plate));
  let ready = state.vine ? state.exitPressed[1] : state.exitPressed.every(Boolean);
  if (level.relaySeconds && state.latched && !state.exitPower) {
    state.charge = Math.max(0, state.charge - dt);
    if (state.exitPressed[1] && !previous[1]) state.charge = level.relaySeconds;
    ready = state.charge > 0 && state.exitPressed[0] && !previous[0];
  }
  if (state.latched && !state.exitPower && ready) {
    state.exitPower = true;
    state.charge = 0;
    level.exitPlates.forEach((plate, index) => burst(plate.x + plate.w / 2, plate.y - 2, players[index].color, 18));
  }
  if (state.exitPower) state.exitLift = Math.min(1, state.exitLift + dt * 4);
  if (state.vine) {
    const heldOpen = state.latched && (state.exitPressed[0] || state.exitPower || overlap(dog, level.barriers[1]));
    state.lowerLift += Math.max(-dt * 4, Math.min(dt * 4, Number(heldOpen) - state.lowerLift));
  }
}

function update(dt) {
  if (state.mode === 'paused' || state.mode === 'won') return;
  ambient += dt;
  for (let i = particles.length - 1; i >= 0; i--) {
    const particle = particles[i];
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 145 * dt;
    if (particle.life <= 0) particles.splice(i, 1);
  }
  if (state.mode === 'failed') {
    state.deathClock -= dt;
    if (state.deathClock <= 0) reset(true);
    return;
  }
  if (state.started) state.time += dt;
  state.motion += dt;
  moveFerry();
  moveLift(dt);
  updateVine(dt);

  // The gate doesn't close through someone holding the doorway open with their body.
  const blocked = !gateOpen() && !players.some(player => overlap(player, level.gate));
  state.gateLift += Math.max(-dt * 4, Math.min(dt * 4, Number(!blocked) - state.gateLift));
  const solids = [...walls, ceiling, ...level.platforms, ...level.pools, ...level.tunnel];
  if (state.ferry) solids.push(state.ferry);
  if (state.lift) solids.push(state.lift);
  if (level.bridge && state.latched) solids.push(level.bridge);
  if (level.canopyBridge && state.exitPower) solids.push(level.canopyBridge);
  const gates = [gateCollider(level.gate, state.gateLift), ...(level.barriers ?? []).map((barrier, i) => gateCollider(barrier, state.vine && i === 1 ? state.lowerLift : state.exitLift))];
  solids.push(...gates.filter(gate => gate.h > 1));
  fitDog(solids);
  advanceBoost(dt);
  movePlayer(dog, solids, dt);
  if (!naiwa.hanging) movePlayer(naiwa, solids, dt);
  tryGrabVine();
  if (naiwa.hanging) {
    naiwa.x = state.vine.x - naiwa.w / 2;
    naiwa.y = state.vine.y - 4;
  }
  if (naiwa.grounded && naiwa.laugh <= 0 && naiwa.boost <= 0) naiwa.spentBoost = false;
  updateMechanisms(dt);

  const fallingIce = level.fallingIce?.map(fallingIceAt) ?? [];
  const thorns = state.vine ? forestThorns() : [];
  for (const [index, player] of players.entries()) {
    const unsafe = level.pools.find(pool => pool.owner !== index && isOn(player, pool));
    const burned = level.vent && ventStage() === 'active' && overlap(player, level.vent);
    const struck = fallingIce.some(ice => ice.active && overlap(player, ice));
    const pricked = thorns.some(thorn => (!thorn.rolling || state.latched) && overlap(player, thorn));
    if (unsafe || burned || struck || pricked) {
      state.mode = 'failed';
      stopCues();
      state.death = player.label;
      state.deathSource = pricked ? '撞上了荆棘' : struck ? '被落冰砸中' : burned ? '被岩浆喷口烫到' : `掉进了${unsafe.owner === undefined ? unsafe.label : '异色池'}`;
      state.deathClock = .95;
      burst(player.x + player.w / 2, player.y + player.h - 3, unsafe?.color ?? (pricked ? LEAF : struck ? FROST : LAVA), 26);
      refreshUI();
      return;
    }
    for (const [id, gem] of level.crystals.entries()) {
      if (gem.owner !== index || state.crystals.has(id)) continue;
      if (overlap(player, { x: gem.x - 12, y: gem.y - 15, w: 24, h: 30 })) {
        state.crystals.add(id);
        burst(gem.x, gem.y, player.color, 13);
      }
    }
    const exit = level.exits[index];
    player.atExit = exitsOpen() && player.grounded && isOn(player, { ...exit, y: exit.y + exit.h });
  }
  if (state.replyIn > 0) {
    state.replyIn = Math.max(0, state.replyIn - dt);
    if (state.replyIn === 0) {
      dog.react = .85;
      playCue('dog');
    }
  }
  dog.react = Math.max(0, dog.react - dt);
  if (players.every(player => player.atExit)) state.mode = 'won';
  refreshUI();
}

const background = document.createElement('canvas');
background.width = WIDTH;
background.height = HEIGHT;

function polygon(context, points, fill, stroke) {
  context.beginPath();
  points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
  context.closePath();
  if (fill) { context.fillStyle = fill; context.fill(); }
  if (stroke) { context.strokeStyle = stroke; context.stroke(); }
}

function line(context, points, stroke, width = 1) {
  context.beginPath();
  context.lineWidth = width;
  points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
  context.strokeStyle = stroke;
  context.stroke();
}

function createBackdrop() {
  const bg = background.getContext('2d');
  if (level.vine) {
    createForestBackdrop(bg);
    return;
  }
  if (level.lift) {
    createIceBackdrop(bg);
    return;
  }
  if (level.ferry) {
    createLavaBackdrop(bg);
    return;
  }
  const sky = bg.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#1a2528');
  sky.addColorStop(.66, '#2e4946');
  sky.addColorStop(1, '#182d2d');
  bg.fillStyle = sky;
  bg.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = bg.createRadialGradient(538, 243, 30, 538, 243, 459);
  glow.addColorStop(0, '#50736377');
  glow.addColorStop(1, '#29413800');
  bg.fillStyle = glow;
  bg.fillRect(0, 0, WIDTH, HEIGHT);

  polygon(bg, [[0, 48], [124, 82], [175, 165], [223, 123], [315, 217], [368, 387], [454, 394], [525, 317], [563, 344], [637, 218], [697, 239], [763, 168], [836, 213], [899, 132], [952, 98], [1062, 117], [1200, 49], [1200, 560], [0, 560]], '#233b3b');
  polygon(bg, [[0, 223], [110, 273], [136, 367], [222, 329], [277, 379], [368, 358], [406, 428], [488, 396], [568, 444], [641, 395], [709, 403], [790, 336], [828, 362], [916, 313], [1015, 294], [1200, 247], [1200, 560], [0, 560]], '#1b3334');

  for (const [x, top, w] of [[322, 149, 91], [535, 118, 105], [818, 99, 90], [1091, 60, 92]]) {
    const bottom = 498;
    bg.fillStyle = '#162b2e';
    bg.beginPath();
    bg.moveTo(x, bottom);
    bg.lineTo(x, top + w / 2);
    bg.arc(x + w / 2, top + w / 2, w / 2, Math.PI, Math.PI * 2);
    bg.lineTo(x + w, bottom);
    bg.fill();
    bg.strokeStyle = '#79968622';
    bg.lineWidth = 5;
    bg.stroke();
    for (let y = top + w / 2 + 29; y < bottom; y += 38) {
      line(bg, [[x - 8, y], [x + 9, y], [x + 9, y + 6]], '#70877925');
      line(bg, [[x + w - 9, y + 14], [x + w + 8, y + 14]], '#70877925');
    }
  }
  line(bg, [[25, 160], [222, 160], [222, 209], [670, 209], [670, 105], [1175, 105]], '#101e23', 11);
  line(bg, [[25, 157], [222, 157], [222, 206], [670, 206], [670, 102], [1175, 102]], '#647d6b43', 2);
  line(bg, [[26, 385], [273, 385], [273, 411], [517, 411], [517, 386], [682, 386]], '#3a514c', 5);
  for (const x of [104, 174, 341, 461, 606]) {
    const y = x > 273 && x < 517 ? 411 : 385;
    bg.fillStyle = '#53655b';
    bg.fillRect(x, y - 6, 7, 12);
  }
  polygon(bg, [[0, 0], [1200, 0], [1200, 82], [1106, 64], [1004, 83], [957, 63], [900, 68], [856, 101], [821, 62], [759, 56], [691, 79], [638, 62], [576, 81], [507, 59], [447, 64], [416, 106], [375, 87], [337, 115], [269, 89], [214, 112], [158, 79], [113, 107], [0, 86]], '#111e22', '#40524a');
  polygon(bg, [[0, 0], [1200, 0], [1200, 29], [1124, 17], [1031, 40], [959, 23], [871, 41], [801, 32], [725, 46], [625, 28], [544, 38], [482, 25], [414, 45], [351, 26], [226, 52], [131, 36], [57, 65], [0, 54]], '#0e171b');

  for (const { x, y, top } of ropes) {
    line(bg, [[x, top], [x, y - 9]], '#77877a56', 2);
    const halo = bg.createRadialGradient(x, y, 3, x, y, 78);
    halo.addColorStop(0, '#edca7880');
    halo.addColorStop(.25, '#edca7824');
    halo.addColorStop(1, '#edca7800');
    bg.fillStyle = halo;
    bg.fillRect(x - 78, y - 78, 156, 156);
    bg.fillStyle = '#111b1a';
    bg.fillRect(x - 8, y - 8, 16, 15);
    bg.fillStyle = '#ffda88';
    bg.fillRect(x - 5, y - 4, 10, 8);
    bg.fillStyle = '#f7e3af';
    bg.fillRect(x - 6, y + 1, 12, 3);
  }

  for (const wall of walls) {
    bg.fillStyle = '#182426';
    bg.fillRect(wall.x, wall.y, wall.w, wall.h);
    bg.fillStyle = '#32413c';
    bg.fillRect(wall.x === 0 ? 38 : 1160, 0, 3, HEIGHT);
    for (let y = 10; y < HEIGHT; y += 53) {
      line(bg, [[wall.x, y], [wall.x + 25, y + 6], [wall.x + 38, y + 2]], '#43544868');
    }
  }
}

function createForestBackdrop(bg) {
  bg.fillStyle = '#102c26';
  bg.fillRect(0, 0, WIDTH, HEIGHT);
  if (forestScenery.complete && forestScenery.naturalWidth > 0) bg.drawImage(forestScenery, 0, 0, WIDTH, HEIGHT);
  const haze = bg.createLinearGradient(0, 0, 0, HEIGHT);
  haze.addColorStop(0, '#1523190a');
  haze.addColorStop(.55, '#142e2113');
  haze.addColorStop(1, '#0c261cb2');
  bg.fillStyle = haze;
  bg.fillRect(0, 0, WIDTH, HEIGHT);
  for (const [x, y, spread] of [[90, 460, 43], [383, 460, 39], [648, 459, 40], [912, 460, 38], [1139, 459, 52]]) {
    for (let i = 0; i < 5; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tip = [x + side * (spread - i * 4), y - (14 + i * 7)];
      const mid = [(x + tip[0]) / 2, (y + tip[1]) / 2];
      polygon(bg, [[x, y], [mid[0] - 9, mid[1] - 4], tip, [mid[0] + 7, mid[1] + 1]], i % 2 ? '#365d426d' : '#5d875456');
      line(bg, [[x, y], tip], '#77945d3d');
    }
  }
  for (const side of walls) {
    bg.fillStyle = '#0b1a12a6';
    bg.fillRect(side.x, 0, side.w, HEIGHT);
  }
}

function createLavaBackdrop(bg) {
  const air = bg.createLinearGradient(0, 0, 0, HEIGHT);
  air.addColorStop(0, '#1f1724');
  air.addColorStop(.67, '#64332e');
  air.addColorStop(1, '#b75132');
  bg.fillStyle = air;
  bg.fillRect(0, 0, WIDTH, HEIGHT);

  polygon(bg, [[0, 184], [108, 154], [141, 207], [197, 200], [263, 280], [295, 209], [368, 139], [420, 225], [473, 258], [521, 208], [598, 189], [661, 254], [709, 273], [793, 164], [864, 219], [894, 172], [957, 225], [1024, 165], [1200, 143], [1200, 560], [0, 560]], '#482b33');
  polygon(bg, [[0, 361], [119, 329], [200, 411], [262, 323], [290, 361], [329, 385], [409, 339], [477, 385], [547, 347], [659, 404], [744, 365], [804, 434], [874, 368], [945, 411], [1018, 353], [1200, 304], [1200, 560], [0, 560]], '#35242c');

  for (const [x, y, w] of [[327, 165, 25], [420, 238, 13], [864, 186, 35]]) {
    const heat = bg.createRadialGradient(x, 423, 20, x, 423, 190);
    heat.addColorStop(0, '#ee693566');
    heat.addColorStop(1, '#ee693500');
    bg.fillStyle = heat;
    bg.fillRect(x - 190, 213, 380, 347);
    polygon(bg, [[x - w / 2, y], [x + w / 2, y + 14], [x + w * .37, 430], [x + w, 522], [x - w, 522], [x - w * .25, 364]], '#b65b3e93');
    line(bg, [[x + 3, y + 15], [x, 333], [x + 2, 427], [x + 7, 516]], '#ffad6c99', 3);
  }

  polygon(bg, [[0, 0], [1200, 0], [1200, 80], [1128, 112], [1089, 78], [1048, 92], [992, 70], [929, 85], [890, 126], [839, 94], [798, 92], [743, 69], [691, 83], [622, 124], [572, 96], [508, 70], [452, 82], [387, 129], [352, 93], [301, 78], [245, 112], [174, 88], [119, 118], [50, 94], [0, 120]], '#221b24', '#885448');
  polygon(bg, [[0, 0], [1200, 0], [1200, 37], [1101, 53], [1010, 32], [910, 56], [813, 35], [739, 43], [622, 60], [518, 41], [428, 55], [318, 40], [209, 65], [103, 48], [0, 71]], '#18141c');

  for (const [x, y] of [[140, 244], [484, 271], [659, 217], [1074, 195]]) {
    line(bg, [[x, 75], [x, y - 8]], '#8b615255', 2);
    bg.fillStyle = '#291b22';
    bg.fillRect(x - 10, y - 8, 20, 16);
    bg.fillStyle = '#f09b60';
    bg.fillRect(x - 6, y - 3, 12, 6);
  }

  for (const wall of walls) {
    bg.fillStyle = '#241b23';
    bg.fillRect(wall.x, 0, wall.w, HEIGHT);
    line(bg, [[wall.x === 0 ? 39 : wall.x, 0], [wall.x === 0 ? 39 : wall.x, HEIGHT]], '#6a423b', 3);
  }
}

function createIceBackdrop(bg) {
  const cold = bg.createLinearGradient(0, 0, 0, HEIGHT);
  cold.addColorStop(0, '#142a40');
  cold.addColorStop(1, '#102333');
  bg.fillStyle = cold;
  bg.fillRect(0, 0, WIDTH, HEIGHT);
  if (iceScenery.complete && iceScenery.naturalWidth > 0) bg.drawImage(iceScenery, 0, 0, WIDTH, HEIGHT);

  const haze = bg.createLinearGradient(0, 0, 0, HEIGHT);
  haze.addColorStop(0, '#05111a1c');
  haze.addColorStop(.6, '#041e2b05');
  haze.addColorStop(1, '#081925b8');
  bg.fillStyle = haze;
  bg.fillRect(0, 0, WIDTH, HEIGHT);
  for (const [x, y, size] of [[82, 465, 50], [432, 451, 36], [707, 452, 45], [1137, 453, 51]]) {
    const shard = [[x - size * .31, y], [x - size * .38, y - size * .55], [x - size * .15, y - size], [x + size * .12, y - size * .56], [x + size * .28, y]];
    polygon(bg, shard, '#265f7194', '#83b6c477');
    polygon(bg, [[x - size * .15, y - size], [x + size * .12, y - size * .56], [x + size * .28, y], [x - size * .03, y]], '#9bd7e752');
    polygon(bg, [[x + size * .13, y], [x + size * .24, y - size * .53], [x + size * .46, y - size * .74], [x + size * .52, y - size * .3], [x + size * .37, y]], '#5094a85c', '#a7d9f253');
  }
  for (const side of walls) {
    const face = side.x === 0 ? side.w : side.x;
    bg.fillStyle = '#07141d99';
    bg.fillRect(side.x, 0, side.w, HEIGHT);
    line(bg, [[face, 0], [face, HEIGHT]], '#528aa44c', 2);
  }
}

function renderPlatform({ x, y, w, h }) {
  const hot = Boolean(level.ferry);
  ctx.fillStyle = hot ? '#3c282d' : '#253834';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = hot ? '#704a42' : '#3e5144';
  ctx.fillRect(x, y, w, 9);
  ctx.fillStyle = hot ? '#bc8065' : '#82957b';
  ctx.fillRect(x, y, w, 2);
  ctx.fillStyle = hot ? '#291d25' : '#142625';
  ctx.fillRect(x, y + 9, w, Math.min(2, h - 9));
  for (let j = 0; j < Math.ceil((h - 10) / 22); j++) {
    for (let off = j % 2 ? 31 : 12; off < w; off += 44) {
      const yy = y + 10 + j * 22;
      line(ctx, [[x + off, yy + 2], [x + off - 4, Math.min(y + h, yy + 21)]], hot ? '#1c1218aa' : '#131f21aa');
    }
    if (j > 0) line(ctx, [[x, y + 10 + 22 * j], [x + w, y + 10 + 22 * j]], hot ? '#291c24' : '#172728');
  }
  if (h < 30) {
    for (let off = 15; off < w - 8; off += 29) {
      polygon(ctx, [[x + off, y + h], [x + off + 17, y + h], [x + off, y + h + 16]], hot ? '#302229' : '#1b2b29', hot ? '#704a42' : '#415247');
    }
  }
}

function renderIcePlatform({ x, y, w, h, ice }) {
  const tint = ctx.createLinearGradient(0, y, 0, y + h);
  tint.addColorStop(0, ice ? '#4c9cb1' : '#476b82');
  tint.addColorStop(1, ice ? '#142f42' : '#203249');
  ctx.fillStyle = tint;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let off = 7; off < w + 20; off += 31) {
    const bottom = Math.min(h, 34 + (off % 4) * 14);
    polygon(ctx, [[x + off - 12, y + 4], [x + off + 13, y + 4], [x + off + 10, y + bottom], [x + off - 4, y + bottom * .68]], off % 3 ? '#82c9e120' : '#142c4555');
    if (h > 34) line(ctx, [[x + off + 3, y + 8], [x + off - 2, y + 21], [x + off + 5, y + bottom]], '#c3eef52e');
  }
  ctx.fillStyle = ice ? '#d5fcff' : '#d5deec';
  ctx.fillRect(x, y, w, ice ? 3 : 4);
  ctx.fillStyle = ice ? '#a6f2fb96' : '#9baacb8a';
  ctx.fillRect(x, y + 3, w, 3);
  if (!ice) {
    for (let off = 5; off < w - 9; off += 19) {
      ctx.fillStyle = '#eefaff';
      ctx.fillRect(x + off, y + 3, Math.min(6 + off % 5, w - off), 2);
    }
  }
  ctx.restore();
  if (ice && h < 26) {
    for (let off = 11; off < w - 7; off += 24) {
      polygon(ctx, [[x + off - 3, y + h - 2], [x + off + 6, y + h - 2], [x + off + 1, y + h + 6 + off % 6]], '#73bdcfb0');
    }
  }
}

function renderForestPlatform({ x, y, w, h }, roots = false) {
  const stone = ctx.createLinearGradient(0, y, 0, y + h);
  stone.addColorStop(0, roots ? '#526842' : '#526c56');
  stone.addColorStop(1, roots ? '#314532' : '#1e382f');
  ctx.fillStyle = stone;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let row = 0; row * 26 + 12 < h; row++) {
    const ry = y + 10 + 26 * row;
    line(ctx, [[x, ry + 6], [x + w, ry + 6]], '#1d3025aa', 1.5);
    for (let off = row % 2 ? 28 : 13; off < w; off += 42) {
      line(ctx, [[x + off, ry + 7], [x + off + 3, ry + 26], [x + off + 11, ry + 31]], '#26382aa6', 1.5);
      line(ctx, [[x + off + 4, ry + 9], [x + off + 25, ry + 9]], '#b3c7992a');
    }
  }
  const moss = Array.from({ length: Math.ceil(w / 9) + 1 }, (_, i) => [Math.min(x + w, x + i * 9), y + 4 + Math.sin(i * 4.5 + x) * 2 + i % 3]);
  polygon(ctx, [[x, y], [x + w, y], ...moss.reverse()], roots ? '#b3cf79' : '#99bd78');
  line(ctx, [[x, y + 1], [x + w, y + 1]], '#cadfa1c7', 2);
  if (roots) {
    for (let off = -4; off < w; off += 15) {
      line(ctx, [[x + off, y + h], [x + off + 12, y + 3], [x + off + 20, y]], '#263e2f9c', 2);
    }
  }
  ctx.restore();
  if (h <= 28) {
    for (let off = 13; off < w - 7; off += 29) {
      const drape = 6 + ((off + x) % 13);
      line(ctx, [[x + off, y + h - 8], [x + off + 3, y + h + 2], [x + off - 3, y + h + drape]], '#708e548d', 2);
      polygon(ctx, [[x + off + 1, y + h + 1], [x + off + 8, y + h + 5], [x + off, y + h + 11]], '#789a57b3');
    }
  }
}

function renderPool(pool) {
  const { x, y, w, h, color, dark } = pool;
  if (level.vine) {
    ctx.fillStyle = '#1d2423';
    ctx.fillRect(x, y + 4, w, h - 4);
    for (let i = 2; i < w - 8; i += 13) {
      const tall = 9 + i % 8;
      polygon(ctx, [[x + i, y + 10], [x + i + 5, y - tall], [x + i + 11, y + 10]], '#715447', '#ca9f7e');
    }
    drawText(pool.label, x + w / 2, y + 27, color, 13);
    return;
  }
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, dark);
  fill.addColorStop(1, level.lift ? '#14213d' : pool.owner === undefined ? '#652424' : '#192430');
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.shadowColor = color;
  ctx.shadowBlur = 13;
  const waves = Array.from({ length: 31 }, (_, i) => [x + (w * i) / 30, y + Math.sin(i * .48 + ambient * 5) * 2]);
  line(ctx, waves, color, 2);
  ctx.shadowBlur = 0;
  for (let i = 0; i < 7; i++) {
    const xp = x + 12 + ((17 * i + ambient * (6 + i)) % (w - 24));
    const yp = y + 8 + ((i * 19 + ambient * 8) % (h - 14));
    ctx.fillStyle = `${color}66`;
    ctx.fillRect(xp, yp, 2 + i % 3, 2);
  }
  if (level.lift) {
    for (let offset = 9; offset < w - 8; offset += 16) {
      const tip = y + Math.sin(offset * .8) * 6 - 5;
      polygon(ctx, [[x + offset - 7, y + 8], [x + offset, tip], [x + offset + 7, y + 8]], '#8fdcf7aa', '#c4efff66');
    }
  }
  drawText(pool.label, x + w / 2, y + 36, color, 13);
}

function drawText(value, x, y, color, size = 12, weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px 'Microsoft YaHei UI', 'PingFang SC', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function renderExit(exit, index) {
  const { x, y, w, h } = exit;
  const { color, label, atExit } = players[index];
  const lit = exitsOpen();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 23);
  ctx.arc(x + w / 2, y + 23, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = lit ? `${color}37` : '#111e21';
  ctx.fill();
  ctx.strokeStyle = lit ? color : `${color}88`;
  ctx.lineWidth = 3;
  if (lit) { ctx.shadowColor = color; ctx.shadowBlur = 14; }
  ctx.stroke();
  ctx.restore();
  drawText(atExit ? '✓' : '◆', x + w / 2, y + 30, color, 17);
  drawText(label, x + w / 2, y - 12, color, 12);
}

function renderPlate(plate, active, color) {
  ctx.fillStyle = '#263c34';
  ctx.fillRect(plate.x - 3, plate.y - 4, plate.w + 6, 5);
  ctx.fillStyle = active ? color : `${color}a8`;
  ctx.fillRect(plate.x, plate.y - (active ? 4 : 8), plate.w, 4);
}

function renderGate(gate, lift, active) {
  ctx.fillStyle = '#344742';
  ctx.fillRect(gate.x - 6, gate.y - 8, gate.w + 12, 11);
  ctx.fillStyle = active ? MINT : '#f39b60';
  ctx.fillRect(gate.x + 3, gate.y - 5, 11, 5);
  const gateHeight = gate.h * (1 - lift);
  ctx.fillStyle = '#62766b';
  ctx.fillRect(gate.x, gate.y, gate.w, gateHeight);
  for (let y = gate.y + 7; y < gate.y + gateHeight - 2; y += 13) {
    line(ctx, [[gate.x + 1, y], [gate.x + gate.w - 1, y - 5]], '#212d2b', 3);
  }
}

function renderMechanism() {
  const { gate, plate, lever, wire } = level;
  const active = gateOpen();
  const wiring = [[plate.x + plate.w / 2, plate.y - 3], ...wire];
  line(ctx, wiring, '#132421', 6);
  line(ctx, wiring, active ? '#83dfb8' : '#708477', 2);
  renderPlate(plate, state.plate, MINT);
  drawText(level.vine ? '放藤踏板' : '小狗踏板', plate.x + plate.w / 2, plate.y + 23, MINT, 13);
  renderGate(gate, state.gateLift, active);
  ctx.fillStyle = '#2e443d';
  const base = lever.y + lever.h - 8;
  ctx.fillRect(lever.x - 3, base, lever.w + 6, 8);
  const pivot = [lever.x + lever.w / 2, base];
  const tip = [pivot[0] + (state.latched ? 12 : -12), base - 24];
  line(ctx, [pivot, tip], '#bcc0a1', 5);
  ctx.beginPath();
  ctx.arc(...tip, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = state.latched ? MINT : '#fcad66';
  ctx.fill();
  const label = level.vine ? (state.latched ? '根桥已铺好' : '根桥拉杆') : level.lift ? (state.latched ? '冰桥已接通' : state.liftReady ? '冰桥绞盘' : '绞盘未供电') : level.bridge ? (state.latched ? '铁桥已放下' : '铁桥拉杆') : (state.latched ? '已锁定' : '拉杆');
  drawText(label, pivot[0], base - (level.vine ? 55 : 44), '#dbeacb', 12);
}

function renderTunnel() {
  const hot = Boolean(level.ferry);
  for (const roof of level.tunnel) {
    const { x, y, w, h } = roof;
    const fill = ctx.createLinearGradient(0, y, 0, y + h);
    fill.addColorStop(0, level.vine ? '#526a4c' : level.lift ? '#4a8196' : hot ? '#704a42' : '#344844');
    fill.addColorStop(1, level.vine ? '#31473b' : level.lift ? '#233c58' : hot ? '#36252b' : '#223531');
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#70847775';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    ctx.fillStyle = hot ? '#805a4e' : '#475e53';
    ctx.fillRect(x, y + h - 4, w, 4);
    if (level.lift) renderIcePlatform({ x, y, w, h: 18, ice: true });
    if (level.vine) renderForestPlatform({ x, y, w, h: 20 });
  }
  const { x, y, w, h } = level.tunnel[0];
  for (let i = x + 12; i < x + w - 5; i += 12) {
    line(ctx, [[i, y + h - 1], [i + 4, y + h - 6]], '#87cfb6', 2);
  }
  const { crawl, thrust, arrow } = level.signs;
  drawText('↓ 钻洞', ...crawl, MINT, 15);
  drawText('F 推进', ...thrust, GOLD, 15);
  const [, [ax, ay]] = arrow;
  line(ctx, [...arrow, [ax, ay + 15]], '#ffc565a6', 2);
  line(ctx, [[ax, ay], [ax - 13, ay + 7]], '#ffc565a6', 2);
}

function renderLavaMachinery() {
  const { ferry, bridge, vent, exitPlates, barriers } = level;
  const y = ferry.y + 6;
  ctx.setLineDash([5, 7]);
  line(ctx, [[ferry.x + 8, y], [ferry.x + ferry.travel + ferry.w - 8, y]], '#d8a17c71', 2);
  ctx.setLineDash([]);
  renderPlatform(state.ferry);
  ctx.fillStyle = '#ffd181';
  ctx.fillRect(state.ferry.x + 9, state.ferry.y + 4, 6, 3);
  ctx.fillRect(state.ferry.x + state.ferry.w - 15, state.ferry.y + 4, 6, 3);
  drawText('往返浮台', 330, 398, '#efc8a9', 14);

  if (state.latched) {
    renderPlatform(bridge);
  } else {
    ctx.setLineDash([9, 6]);
    line(ctx, [[bridge.x, bridge.y], [bridge.x + bridge.w, bridge.y]], '#bd886377', 2);
    ctx.setLineDash([]);
  }

  const phase = ventStage();
  const center = vent.x + vent.w / 2;
  ctx.fillStyle = phase === 'idle' ? '#aa553e' : '#ff985b';
  ctx.fillRect(vent.x - 6, vent.y + vent.h - 7, vent.w + 12, 7);
  if (phase === 'warning') {
    const blink = .45 + .28 * Math.sin(state.motion * 36);
    ctx.fillStyle = `rgba(255, 142, 69, ${blink})`;
    ctx.fillRect(vent.x, vent.y + 22, vent.w, vent.h - 22);
    drawText('即将喷发', center, vent.y - 14, '#ffd096', 13);
  } else if (phase === 'active') {
    const jets = ctx.createLinearGradient(0, vent.y, 0, vent.y + vent.h);
    jets.addColorStop(0, '#ff77377d');
    jets.addColorStop(.55, '#ff9349ee');
    jets.addColorStop(1, '#ffda8b');
    polygon(ctx, [[vent.x, vent.y + vent.h], [vent.x + 4, vent.y + 45], [center - 8, vent.y + 12], [center + 1, vent.y], [center + 12, vent.y + 22], [vent.x + vent.w - 3, vent.y + 72], [vent.x + vent.w, vent.y + vent.h]], jets);
    line(ctx, [[center - 4, vent.y + vent.h], [center + 4, vent.y + 57], [center, vent.y + 24]], '#fff0af', 3);
  } else {
    drawText('岩浆喷口', center, vent.y - 14, '#e6a881', 13);
  }

  exitPlates.forEach((plate, index) => {
    const color = players[index].color;
    renderPlate(plate, state.exitPressed[index] || state.exitPower, color);
    drawText('出口踏板', plate.x + plate.w / 2, plate.y + 22, color, 12);
  });
  for (const barrier of barriers) renderGate(barrier, state.exitLift, state.exitPower);
}

function renderIceMachinery() {
  const { lift, bridge, fallingIce, exitPlates, barriers, relaySeconds } = level;
  const raised = gateOpen();
  const cable = raised ? '#98eafe' : '#698e9c';
  for (const x of [lift.x + 15, lift.x + lift.w - 15]) {
    line(ctx, [[x, lift.top - 11], [x, lift.y + 16]], '#0a2637', 7);
    line(ctx, [[x, lift.top - 11], [x, lift.y + 16]], cable, 1.5);
  }
  line(ctx, [[level.plate.x + level.plate.w / 2, level.plate.y + 4], [lift.x - 9, level.plate.y + 4], [lift.x - 9, lift.y + 17]], cable, 1.5);
  const deck = state.lift;
  renderIcePlatform(deck);
  ctx.fillStyle = state.liftReady ? GOLD : raised ? FROST : '#718994';
  ctx.fillRect(deck.x + 11, deck.y + 8, deck.w - 22, 3);
  drawText('升降台', lift.x + lift.w / 2, lift.top - 68, '#cceef9', 14);

  if (state.latched) {
    renderIcePlatform(bridge);
  } else {
    ctx.setLineDash([7, 7]);
    line(ctx, [[bridge.x, bridge.y], [bridge.x + bridge.w, bridge.y]], '#b0eeff74', 1.5);
    ctx.setLineDash([]);
  }
  for (const [index, trap] of fallingIce.entries()) {
    const ice = fallingIceAt(trap);
    const mid = ice.x + ice.w / 2;
    const base = bridge.y;
    ctx.fillStyle = '#4f7690';
    ctx.fillRect(trap.x - 6, trap.y - 6, trap.w + 12, 5);
    if (ice.warning) {
      ctx.fillStyle = '#a5eeff21';
      ctx.fillRect(ice.x - 3, trap.y, ice.w + 6, base - trap.y);
      const pulse = .68 + .22 * Math.sin(state.motion * 26);
      ctx.strokeStyle = `rgba(255, 211, 152, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(ice.x - 5, base - 9, ice.w + 10, 6);
      drawText('!', mid, trap.y - 16, '#ffd493', 16, 900);
    }
    if (ice.active || ice.warning) {
      ctx.save();
      ctx.shadowColor = '#80d9fb';
      ctx.shadowBlur = ice.active ? 13 : 3;
      polygon(ctx, [[ice.x, ice.y], [ice.x + ice.w, ice.y], [mid + 1, ice.y + ice.h]], '#aee8f4', '#def9ff');
      polygon(ctx, [[mid - 2, ice.y], [ice.x + ice.w, ice.y], [mid + 1, ice.y + ice.h]], '#4c9fc2');
      ctx.restore();
    }
    if (index === 0 && !state.latched) drawText('落冰区', 829, 477, '#b3dbe9', 11);
  }

  for (const [index, plate] of exitPlates.entries()) {
    const color = players[index].color;
    renderPlate(plate, state.exitPressed[index] || state.exitPower, color);
    drawText(index === 1 ? '① 小狗先踩' : '② 奶娃接力', plate.x + plate.w / 2, plate.y + 24, color, 13);
    const gate = barriers[index];
    renderGate(gate, state.exitLift, state.exitPower);
  }
  if (state.charge > 0) {
    const x = exitPlates[0].x;
    const y = exitPlates[0].y - 71;
    ctx.fillStyle = '#132638';
    ctx.fillRect(x - 6, y - 4, 68, 12);
    ctx.fillStyle = state.charge < 1 ? '#ffae8a' : GOLD;
    ctx.fillRect(x, y, 56 * state.charge / relaySeconds, 4);
  }
  drawText('冰面', 182, 490, '#c8f5ff', 13);
}

function renderForestMachinery() {
  const { vine, bridge, canopyBridge, thorn, exitPlates, barriers } = level;
  const hook = state.vine;
  const open = gateOpen();
  const bark = open ? '#b4d781' : '#77936e';
  if (state.latched) renderForestPlatform(bridge, true);
  if (state.exitPower) renderForestPlatform(canopyBridge, true);

  if (open && !state.latched) {
    ctx.setLineDash([3, 7]);
    const sweep = Array.from({ length: 21 }, (_, i) => {
      const { x, y } = hangingPoint(vine, vine.length, -Math.PI / 2 + i * Math.PI / 20);
      return [x, y + 13];
    });
    line(ctx, sweep, '#bcdb9782', 1.5);
    ctx.setLineDash([]);
  }
  const middleX = (vine.x + hook.x) / 2 + Math.sin(state.motion * 3) * 5;
  const middleY = (vine.y + hook.y) / 2;
  ctx.beginPath();
  ctx.moveTo(vine.x, vine.y);
  ctx.quadraticCurveTo(middleX, middleY, hook.x, hook.y);
  ctx.strokeStyle = '#283f26';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = bark;
  ctx.lineWidth = 4;
  ctx.stroke();
  for (const [i, ratio] of [.18, .40, .59, .78].entries()) {
    const x = vine.x * (1 - ratio) ** 2 + middleX * 2 * ratio * (1 - ratio) + hook.x * ratio ** 2;
    const y = vine.y + (hook.y - vine.y) * ratio;
    const side = i % 2 ? -1 : 1;
    polygon(ctx, [[x, y], [x + side * 6, y - 8], [x + side * 16, y - 11], [x + side * 13, y - 1]], '#87aa5de0', '#c5df96bd');
  }
  ctx.save();
  ctx.shadowColor = LEAF;
  ctx.shadowBlur = open ? 14 : 0;
  ctx.beginPath();
  ctx.arc(hook.x, hook.y, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#253c29';
  ctx.fill();
  ctx.strokeStyle = open ? LEAF : '#839b72';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  drawText(naiwa.hanging ? 'W 跳离' : open ? 'W 抓藤' : '摆荡藤蔓', 608, 222, '#e3efb7', 14);

  const [pendulum, rolling] = forestThorns();
  line(ctx, [[thorn.x, thorn.y], [pendulum.x + pendulum.w / 2, pendulum.y + pendulum.h / 2]], '#c69e75', 2.5);
  for (const seed of state.latched ? [pendulum, rolling] : [pendulum]) {
    const x = seed.x + seed.w / 2;
    const y = seed.y + seed.h / 2;
    const radius = seed.w / 2;
    const rotation = seed.rolling ? seed.x * .12 : Math.sin(state.motion * 3) * .4;
    const star = Array.from({ length: 20 }, (_, i) => {
      const angle = rotation + i * Math.PI / 10;
      const length = radius * (i % 2 ? .74 : 1.17);
      return [x + Math.cos(angle) * length, y + Math.sin(angle) * length];
    });
    polygon(ctx, star, '#803f36', '#e4a178');
    ctx.beginPath();
    ctx.arc(x, y, radius * .50, 0, Math.PI * 2);
    ctx.fillStyle = '#ad6948';
    ctx.fill();
    line(ctx, [[x - radius / 4, y - radius / 5], [x + radius / 5, y + radius / 4]], '#f2c08f', 1.5);
  }

  const [upper, lower] = exitPlates;
  const wire = [[upper.x + upper.w * .56, upper.y + 2], [upper.x + upper.w * .56, 349], [990, 367], [990, 312]];
  line(ctx, wire, '#203127', 5);
  line(ctx, wire, state.exitPressed[0] || state.exitPower ? GOLD : '#8a9872', 1.5);
  renderPlate(upper, state.exitPressed[0] || state.exitPower, GOLD);
  renderPlate(lower, state.exitPower, MINT);
  renderGate(barriers[0], state.exitLift, state.exitPower);
  renderGate(barriers[1], state.lowerLift, state.exitPressed[0] || state.exitPower);
  drawText('① 奶娃开下层门', upper.x + upper.w / 2, upper.y + 26, GOLD, 12);
  drawText('② 小狗放上层桥', lower.x + lower.w / 2, lower.y + 23, MINT, 12);
}

function renderPlayer(player) {
  const center = player.x + player.w / 2;
  const feet = player.y + player.h;
  const moving = player.grounded && Math.abs(player.vx) > 16;
  const ducking = player === dog && player.h === DOG_DUCK_HEIGHT;
  const laughing = player === naiwa && player.laugh > 0 && laughImage.complete && laughImage.naturalWidth > 0;
  const reacting = player === dog && dog.react > 0;
  const bob = moving && !ducking ? -Math.abs(Math.sin(player.stride)) * 3.2 : 0;
  const drawH = ducking ? 21 : player.drawH;
  if (state.mode === 'failed' && state.death === player.label && state.deathClock < .72) return;
  ctx.save();
  ctx.fillStyle = `${player.color}55`;
  ctx.beginPath();
  ctx.ellipse(center, feet + 1, 18, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  if (laughing) {
    const time = (LAUGH_TIME - player.laugh) * 1000;
    const frame = LAUGH_FRAMES.findIndex(end => time < end);
    ctx.translate(center, feet);
    ctx.scale(-player.face, 1);
    ctx.drawImage(laughImage, frame % 4 * 200, Math.floor(frame / 4) * 200, 200, 200, -33, -64, 66, 66);
  } else if (player.image.complete && player.image.naturalWidth > 0) {
    const [x, y, w, h] = player.crop;
    const drawW = (w / h) * player.drawH;
    ctx.translate(center, feet + bob + (player === naiwa && naiwa.hanging ? 12 : 0));
    ctx.scale(player.face, 1);
    ctx.rotate(moving && !ducking ? .065 : 0);
    const squash = reacting && !ducking ? Math.sin(dog.react * 48) * 2.5 : 0;
    ctx.drawImage(player.image, x, y, w, h, -drawW / 2 - (player === naiwa && naiwa.hanging ? 12 : 0), -drawH - squash, drawW, drawH + squash);
  } else {
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.ellipse(center, feet - 17 + bob, 18, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const top = feet + bob - drawH - 8;
  if (!ducking && !(player === naiwa && naiwa.hanging)) polygon(ctx, [[center - 4, top - 4], [center + 4, top - 4], [center, top + 2]], player.color);
  if (reacting) {
    const y = feet - drawH * .64;
    const x = center + player.face * 23;
    line(ctx, [[x, y - 3], [x + player.face * 7, y - 8]], MINT, 2);
    line(ctx, [[x + player.face * 2, y + 2], [x + player.face * 10, y + 2]], MINT, 2);
  }
}

function render() {
  ctx.drawImage(background, 0, 0);
  for (let i = 0; i < 39; i++) {
    const x = 55 + ((i * 139.19 + ambient * (3 + i % 4)) % 1090);
    const y = level.lift ? 45 + (i * 73 + ambient * (8 + i % 17)) % 463 : level.ferry ? 120 + ((i * 79 + 360 - (ambient * (15 + i % 8)) % 360) % 360) : 113 + ((i * 67.41 + 7 * Math.sin(ambient + i)) % 353);
    const size = i % 4 === 0 ? 2.2 : 1.3;
    ctx.fillStyle = level.vine ? (i % 4 === 0 ? '#fbdd8ba1' : '#c4d87a55') : level.lift ? (i % 4 === 0 ? '#e2f8ff93' : '#94d6ef5d') : level.ferry ? (i % 4 === 0 ? '#ffbe7baf' : '#ed783066') : (i % 4 === 0 ? '#e1d39c42' : '#abcdb231');
    ctx.fillRect(x, y, size, size);
  }
  for (const pool of level.pools) renderPool(pool);
  for (const platform of level.platforms) {
    if (level.vine) renderForestPlatform(platform);
    else if (level.lift) renderIcePlatform(platform);
    else renderPlatform(platform);
  }
  renderTunnel();
  if (level.ferry) renderLavaMachinery();
  if (level.lift) renderIceMachinery();
  if (level.vine) renderForestMachinery();
  level.exits.forEach(renderExit);
  renderMechanism();
  for (const [i, gem] of level.crystals.entries()) {
    if (state.crystals.has(i)) continue;
    const { x } = gem;
    const y = gem.y + Math.sin(ambient * 3 + i) * 3;
    ctx.save();
    ctx.shadowBlur = 13;
    ctx.shadowColor = players[gem.owner].color;
    polygon(ctx, [[x, y - 10], [x + 7, y - 4], [x + 7, y + 4], [x, y + 11], [x - 7, y + 4], [x - 7, y - 4]], players[gem.owner].color);
    polygon(ctx, [[x, y - 10], [x + 7, y - 4], [x, y + 11]], '#16292229');
    ctx.restore();
  }
  players.forEach(renderPlayer);
  for (const particle of particles) {
    ctx.globalAlpha = Math.min(1, particle.life * 3);
    ctx.fillStyle = particle.color;
    if (particle.smoke) {
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 3 + (1 - particle.life) * 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(particle.x, particle.y, 3, 3);
    }
  }
  ctx.globalAlpha = 1;
}

window.addEventListener('keydown', event => {
  if (event.target === ui['level-select']) return;
  if (event.code === 'KeyF' || event.code === 'ArrowDown') {
    event.preventDefault();
    if (state.mode !== 'playing') return;
    state.started = true;
    if (event.code === 'ArrowDown') held.add(event.code);
    if (event.code === 'KeyF' && !event.repeat) startBoost();
    return;
  }
  if (movement.has(event.code)) {
    event.preventDefault();
    if (state.mode !== 'playing') return;
    held.add(event.code);
    state.started = true;
    if (!event.repeat) {
      const jumper = players.find(player => player.jump === event.code);
      if (jumper === naiwa && naiwa.hanging) {
        releaseVine();
        return;
      }
      if (jumper) jumper.buffer = .12;
    }
  }
  if (event.repeat) return;
  if (event.code === 'KeyR') reset();
  if (event.code === 'KeyP' || event.code === 'Escape') togglePause();
});
window.addEventListener('keyup', event => held.delete(event.code));
window.addEventListener('blur', () => held.clear());
ui['level-select'].addEventListener('change', event => {
  selectLevel(Number(event.target.value));
  event.target.blur();
});
ui.pause.addEventListener('click', togglePause);
ui.restart.addEventListener('click', () => reset());
ui['overlay-action'].addEventListener('click', () => {
  if (state.mode === 'paused') togglePause();
  if (state.mode === 'won') selectLevel(levels[levelIndex + 1] ? levelIndex + 1 : levelIndex);
});

const requestedLevel = Number(new URLSearchParams(window.location.search).get('level')) - 1;
selectLevel(levels[requestedLevel] ? requestedLevel : 0);
let previous;
let lag = 0;
function frame(timestamp) {
  if (previous !== undefined) lag += Math.min((timestamp - previous) / 1000, .07);
  previous = timestamp;
  while (lag >= STEP) {
    update(STEP);
    lag -= STEP;
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
