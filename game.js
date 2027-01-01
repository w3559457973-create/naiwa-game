'use strict';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const ui = Object.fromEntries([
  'stage', 'playfield', 'title-p1', 'title-p2', 'level-select', 'level-title', 'crystals', 'timer', 'objective',
  'naiwa-hint', 'dog-hint', 'skin-toggle', 'skin-label', 'mode-toggle', 'mode-label', 'cam-toggle', 'cam-label',
  'fullscreen', 'fullscreen-label', 'mute', 'mute-label',
  'pause', 'pause-label', 'restart', 'overlay', 'overlay-stars',
  'overlay-title', 'overlay-detail', 'overlay-sub', 'overlay-summary',
  'overlay-share', 'overlay-secondary', 'overlay-action',
  'touch-controls', 'touch-switch', 'touch-switch-img', 'touch-switch-label',
  'touch-skill', 'touch-skill-key', 'touch-skill-label', 'touch-p1', 'touch-p1-skill-label', 'touch-p2',
  'card-p1', 'card-p2', 'p1-portrait', 'p1-name', 'p1-skill-label', 'p2-portrait', 'p2-name', 'footnote',
].map(id => [id, document.getElementById(id)]));

const WIDTH = 1200;
const HEIGHT = 560;
const GOLD = '#ffc565';
const MINT = '#7de8cf';
const FLOOR = 486;
const STEP = 1 / 120;
const LAUGH_FRAMES = [31, 57, 88, 114, 145, 171, 202, 228, 259, 290, 316, 347, 373, 404, 430, 460];
const LAUGH_TIME = LAUGH_FRAMES[LAUGH_FRAMES.length - 1] / 1000;
function replaceAllText(str, find, repl) {
  return String(str).split(find).join(repl);
}
function drawRoundRectPath(context, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  context.beginPath();
  context.moveTo(x + rad, y);
  context.arcTo(x + w, y, x + w, y + h, rad);
  context.arcTo(x + w, y + h, x, y + h, rad);
  context.arcTo(x, y + h, x, y, rad);
  context.arcTo(x, y, x + w, y, rad);
  context.closePath();
}
const DOG_DUCK_HEIGHT = 19;
const NAIWA_DUCK_HEIGHT = 20;
const LAVA = '#ff8953';
const FROST = '#a5ebff';
const LEAF = '#bcec81';
const BRASS = '#f0c478';
const CYAN = '#00f5ff';
const NEON = '#ff2e93';
const LIME = '#22ff99';
const VIOLET = '#a855f7';
const CYBER_YEL = '#ffe600';
const PROGRESS_KEY = 'naiwa-progress-v1';
const MUTE_KEY = 'naiwa-muted';
const SKIN_KEY = 'naiwa-skin-v1';
const SKINS = [
  {
    id: 'classic',
    label: '经典',
    titleP1: '奶娃',
    titleP2: '丢你老母',
    gameTitle: '奶娃与丢你老母',
    p1: { label: '奶娃', cardName: '奶娃', url: 'assets/naiwa.webp', portraitUrl: 'assets/naiwa.webp', crop: [38, 11, 198, 238], drawH: 62, laughSprite: true, skillType: 'fart', skillLabel: '推进' },
    p2: { label: '小狗', cardName: '丢你老母', url: 'assets/dog.webp', portraitUrl: 'assets/dog.webp', crop: [22, 4, 209, 251], drawH: 51 },
  },
  {
    id: 'thanos-raccoon',
    label: '灭霸浣熊',
    titleP1: '灭霸',
    titleP2: '小浣熊',
    gameTitle: '灭霸与小浣熊',
    p1: { label: '灭霸', cardName: '灭霸', url: 'assets/thanos.webp', portraitUrl: 'assets/thanos.webp', crop: [76, 6, 104, 244], drawH: 66, laughSprite: false, skillType: 'snap', skillLabel: '响指' },
    p2: { label: '小浣熊', cardName: '小浣熊', url: 'assets/raccoon.webp', portraitUrl: 'assets/raccoon-portrait.webp', crop: [55, 6, 146, 244], drawH: 56 },
  },
];
const skinImages = new Map();
for (const skin of SKINS) {
  for (const part of [skin.p1, skin.p2]) {
    if (!skinImages.has(part.url)) {
      const img = new Image();
      img.src = part.url;
      skinImages.set(part.url, img);
    }
    if (part.portraitUrl && !skinImages.has(part.portraitUrl)) {
      const pimg = new Image();
      pimg.src = part.portraitUrl;
      skinImages.set(part.portraitUrl, pimg);
    }
  }
}
const walls = [{ x: 0, y: 0, w: 40, h: HEIGHT }, { x: 1160, y: 0, w: 40, h: HEIGHT }];
const ceiling = { x: 40, y: 0, w: 1120, h: 91 };

const levels = [
  {
    id: 'water', title: '地下水闸', parTime: 35, start: [{ x: 92, y: FLOOR }, { x: 156, y: FLOOR }],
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
    signs: { thrust: [866, 266], arrow: [[782, 399], [818, 336]], crawl: [856, 434] },
    exits: [{ x: 1103, y: 237, w: 48, h: 67 }, { x: 1103, y: FLOOR - 56, w: 48, h: 56 }],
    crystals: [
      { x: 348, y: 453, owner: 0 }, { x: 742, y: 394, owner: 0 },
      { x: 627, y: 453, owner: 1 }, { x: 1047, y: 451, owner: 1 },
    ],
  },
  {
    id: 'lava', title: '岩浆熔炉', parTime: 55, start: [{ x: 79, y: 460 }, { x: 137, y: 460 }],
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
    signs: { thrust: [550, 282], arrow: [[477, 390], [515, 333]], crawl: [568, 483] },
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
    id: 'ice', title: '寒晶升降井', parTime: 65, start: [{ x: 60, y: 467 }, { x: 118, y: 467 }],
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
    signs: { thrust: [519, 272], arrow: [[443, 393], [479, 331]], crawl: [540, 479] },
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
    id: 'forest', title: '缠藤古庭', parTime: 70, start: [{ x: 74, y: 460 }, { x: 135, y: 460 }],
    description: '小狗钻洞放下藤蔓，奶娃跳上藤蔓摆荡过断崖，两人在上下层交替开启机关',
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
    signs: { thrust: [294, 276], arrow: [[224, 392], [268, 333]], crawl: [340, 480] },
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
  {
    id: 'tower', title: '古塔回廊', parTime: 80, start: [{ x: 82, y: 496 }, { x: 142, y: 496 }],
    description: '奶娃留守一层踩金板开门，小狗领路盘旋上二层拉杆铺桥，两人协作登顶古塔',
    platforms: [
      { x: 40, y: 496, w: 280, h: 64 }, { x: 440, y: 496, w: 720, h: 64 },
      { x: 1045, y: 426, w: 115, h: 18 },
      { x: 760, y: 356, w: 265, h: 20 }, { x: 40, y: 356, w: 590, h: 20 },
      { x: 40, y: 286, w: 115, h: 18 },
      { x: 185, y: 216, w: 975, h: 20 },
    ],
    tunnel: [{ x: 790, y: 356, w: 125, h: 116 }],
    pools: [{ x: 320, y: 496, w: 120, h: 64, owner: 1, color: MINT, dark: '#256862', label: '青色池' }],
    plateOwner: 0, dogLever: true,
    gate: { x: 390, y: 236, w: 17, h: 120 }, plate: { x: 560, y: 496, w: 58 },
    lever: { x: 240, y: 314, w: 24, h: 42 },
    wire: [[589, 430], [398, 430], [398, 356]],
    signs: { thrust: [695, 396], arrow: [[668, 474], [692, 422]], crawl: [852, 456] },
    exits: [{ x: 1028, y: 149, w: 48, h: 67 }, { x: 1094, y: 160, w: 48, h: 56 }],
    crystals: [
      { x: 245, y: 462, owner: 0 }, { x: 695, y: 390, owner: 0 },
      { x: 325, y: 322, owner: 0 }, { x: 550, y: 176, owner: 0 },
      { x: 380, y: 462, owner: 1 }, { x: 852, y: 472, owner: 1 },
      { x: 1098, y: 392, owner: 1 }, { x: 710, y: 176, owner: 1 },
    ],
    bridge: { x: 630, y: 426, w: 130, h: 18 },
    towerGear: { x: 430, y: 334, w: 22, travel: 145, seconds: 2.7 },
    fallingIce: [{ x: 470, y: 98, w: 20, travel: 83, offset: 0 }, { x: 630, y: 98, w: 20, travel: 83, offset: 1.55 }],
    checkpoint: [{ x: 480, y: 356 }, { x: 270, y: 356 }],
    exitPlates: [{ x: 785, y: 216, w: 54 }, { x: 868, y: 216, w: 54 }],
    barriers: [{ x: 965, y: 91, w: 16, h: 125 }],
  },
  {
    id: 'cyber', title: '霓虹飞城', parTime: 110, extreme: true, cyber: true,
    start: [{ x: 58, y: 486 }, { x: 106, y: 486 }],
    description: '极限霓虹飞城：相位开关切换青粉光桥与激光、反重力跳板、量子传送门、双巡逻无人机、电磁落刺与限时接力！',
    platforms: [
      { x: 40, y: 486, w: 120, h: 74 },
      { x: 40, y: 342, w: 125, h: 18 },
      { x: 465, y: 472, w: 285, h: 88, ice: true },
      { x: 750, y: 472, w: 65, h: 88 },
      { x: 430, y: 342, w: 125, h: 18 },
      { x: 555, y: 342, w: 165, h: 18, ice: true },
      { x: 720, y: 342, w: 125, h: 18 },
      { x: 225, y: 204, w: 320, h: 20, ice: true },
      { x: 695, y: 204, w: 135, h: 20 },
      { x: 945, y: 204, w: 215, h: 22 },
      { x: 990, y: 472, w: 170, h: 88 },
    ],
    tunnel: [{ x: 555, y: 342, w: 165, h: 107 }],
    pools: [
      { x: 160, y: 518, w: 305, h: 42, color: NEON, dark: '#6d1254', label: '高压电浆' },
      { x: 815, y: 518, w: 175, h: 42, color: NEON, dark: '#6d1254', label: '高压电浆' },
    ],
    ferry: { x: 170, y: 454, w: 66, h: 14, travel: 215, seconds: 3.8 },
    phaseSwitches: [
      { x: 76, y: 304, w: 28, h: 38 },
      { x: 724, y: 434, w: 26, h: 38 },
    ],
    phasePlatforms: [
      { x: 185, y: 342, w: 145, h: 16, phase: 1 },
      { x: 565, y: 204, w: 110, h: 16, phase: 1 },
    ],
    pads: [
      { x: 480, y: 464, w: 44, h: 8, vy: -610 },
    ],
    portals: [
      { x: 816, y: 294, w: 26, h: 48, color: CYAN, oneWay: true },
      { x: 245, y: 156, w: 26, h: 48, color: NEON },
    ],
    gate: { x: 710, y: 224, w: 17, h: 118 },
    plate: { x: 756, y: 472, w: 54 },
    lever: { x: 774, y: 300, w: 24, h: 42 },
    wire: [[783, 405], [718, 405], [718, 342]],
    bridge: { x: 815, y: 472, w: 175, h: 16, ice: true },
    lasers: [
      { x: 312, y: 316, w: 12, h: 202, phaseOnly: 0 },
      { x: 388, y: 358, w: 12, h: 160, period: 3.0, warnStart: 1.25, activeStart: 1.75, activeEnd: 2.45 },
      { x: 635, y: 449, w: 12, h: 23, period: 2.6, warnStart: 1.05, activeStart: 1.50, activeEnd: 2.15 },
      { x: 642, y: 224, w: 12, h: 118, phaseOnly: 1 },
      { x: 882, y: 91, w: 12, h: 160, period: 2.8, warnStart: 1.15, activeStart: 1.65, activeEnd: 2.30 },
    ],
    drones: [
      { x: 565, y: 316, w: 22, travel: 118, seconds: 2.2 },
      { x: 705, y: 178, w: 22, travel: 92, seconds: 2.0 },
    ],
    fallingIce: [
      { x: 858, y: 342, w: 20, travel: 95, offset: 0 },
      { x: 932, y: 342, w: 20, travel: 95, offset: 1.55 },
    ],
    checkpoint: [{ x: 760, y: 342 }, { x: 770, y: 472 }],
    exitPlates: [{ x: 966, y: 204, w: 50 }, { x: 1002, y: 472, w: 50 }],
    barriers: [{ x: 1068, y: 91, w: 16, h: 113 }, { x: 1068, y: 270, w: 16, h: 202 }],
    relaySeconds: 3.2,
    exits: [{ x: 1100, y: 137, w: 48, h: 67 }, { x: 1100, y: 416, w: 48, h: 56 }],
    signs: { thrust: [104, 412], arrow: [[92, 466], [104, 424]], crawl: [524, 452] },
    crystals: [
      { x: 258, y: 304, owner: 0 }, { x: 642, y: 288, owner: 0 },
      { x: 395, y: 168, owner: 0 }, { x: 756, y: 148, owner: 0 }, { x: 890, y: 158, owner: 0 },
      { x: 295, y: 412, owner: 1 }, { x: 595, y: 452, owner: 1 },
      { x: 688, y: 452, owner: 1 }, { x: 898, y: 432, owner: 1 }, { x: 1038, y: 434, owner: 1 },
    ],
  },
  {
    id: 'space', title: '星际奇点', parTime: 105, extreme: true, space: true, noBoost: true, piggyback: true,
    start: [{ x: 64, y: 486 }, { x: 122, y: 486 }],
    description: '星际奇点：技能禁用！灭霸踩小浣熊头登高台启动星桥，小浣熊穿黑洞激光舱激活星核，两人借失重星云躲陨石登逃生舱！',
    platforms: [
      { x: 40, y: 486, w: 225, h: 74 },
      { x: 375, y: 486, w: 345, h: 74 },
      { x: 850, y: 486, w: 310, h: 74 },
      { x: 425, y: 372, w: 280, h: 18 },
      { x: 325, y: 296, w: 95, h: 16 },
      { x: 830, y: 332, w: 120, h: 16 },
      { x: 1015, y: 372, w: 145, h: 18 },
      { x: 495, y: 224, w: 365, h: 20 },
      { x: 945, y: 224, w: 215, h: 20 },
    ],
    tunnel: [{ x: 865, y: 372, w: 135, h: 90 }],
    pools: [],
    blackHoles: [
      { x: 265, y: 504, w: 110, h: 56, pullRadius: 40, pullStrength: 105, label: '黑洞' },
      { x: 720, y: 504, w: 130, h: 56, pullRadius: 80, pullStrength: 115, bridgeShield: true, label: '黑洞' },
    ],
    gravityZones: [
      { x: 705, y: 175, w: 310, h: 205, scale: 0.56 },
    ],
    gate: null,
    plate: null,
    lever: { x: 660, y: 330, w: 24, h: 42 },
    bridge: { x: 720, y: 486, w: 130, h: 16 },
    beamHatch: { x: 860, y: 224, w: 85, h: 20 },
    beamSwitch: { x: 816, y: 182, w: 26, h: 42 },
    tractorBeam: { x: 866, y: 190, w: 72, h: 150 },
    spaceCore: { x: 1038, y: 444, w: 28, h: 42 },
    portals: [
      { x: 1108, y: 438, w: 28, h: 48, color: CYAN, oneWay: true },
      { x: 1086, y: 324, w: 28, h: 48, color: LIME },
    ],
    lasers: [
      { x: 932, y: 462, w: 12, h: 24, period: 2.1, warnStart: 0.85, activeStart: 1.25, activeEnd: 1.75 },
    ],
    meteors: [
      { x0: 695, x1: 455, y: 453, h: 11, w: 26, period: 3.1, warn: 0.65, fly: 0.95, offset: 0.0, kind: 'duck' },
      { x0: 695, x1: 455, y: 471, h: 11, w: 26, period: 3.1, warn: 0.65, fly: 0.95, offset: 1.55, kind: 'jump' },
      { x0: 845, x1: 505, y: 191, h: 11, w: 26, period: 2.7, warn: 0.60, fly: 0.95, offset: 0.6, kind: 'duck' },
    ],
    drones: [
      { x: 455, y: 348, w: 22, travel: 110, seconds: 1.75 },
      { x: 645, y: 200, w: 22, travel: 110, seconds: 1.65 },
    ],
    fallingIce: [
      { x: 580, y: 98, w: 20, travel: 120, offset: 0 },
    ],
    checkpoint: [{ x: 655, y: 372 }, { x: 418, y: 486 }],
    signs: { crawl: [932, 444] },
    barriers: [{ x: 985, y: 91, w: 16, h: 133 }],
    exits: [{ x: 1028, y: 157, w: 48, h: 67 }, { x: 1094, y: 168, w: 48, h: 56 }],
    crystals: [
      { x: 320, y: 446, owner: 0 }, { x: 520, y: 336, owner: 0 }, { x: 902, y: 278, owner: 0 },
      { x: 660, y: 186, owner: 0 }, { x: 940, y: 186, owner: 0 },
      { x: 550, y: 446, owner: 1 }, { x: 902, y: 468, owner: 1 }, { x: 1118, y: 412, owner: 1 },
      { x: 1068, y: 336, owner: 1 }, { x: 785, y: 186, owner: 1 },
    ],
  },
];

const ropes = [
  { x: 194, y: 334, top: 121 }, { x: 483, y: 337, top: 79 },
  { x: 747, y: 253, top: 53 }, { x: 937, y: 190, top: 48 },
];

const players = [
  { label: '奶娃', color: GOLD, w: 31, standingH: 37, left: 'KeyA', right: 'KeyD', jump: 'KeyW', url: 'assets/naiwa.webp', portraitUrl: 'assets/naiwa.webp', crop: [38, 11, 198, 238], drawH: 62 },
  { label: '小狗', color: MINT, w: 31, standingH: 33, left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', url: 'assets/dog.webp', portraitUrl: 'assets/dog.webp', crop: [22, 4, 209, 251], drawH: 51 },
];
const [naiwa, dog] = players;
const laughImage = new Image();
laughImage.src = 'assets/naiwa-laugh.webp';
const waterScenery = new Image();
waterScenery.onload = () => { if (level.id === 'water') createBackdrop(); };
waterScenery.src = 'assets/water-sluice.webp';
const lavaScenery = new Image();
lavaScenery.onload = () => { if (level.id === 'lava') createBackdrop(); };
lavaScenery.src = 'assets/lava-forge.webp';
const iceScenery = new Image();
iceScenery.onload = () => { if (level.id === 'ice') createBackdrop(); };
iceScenery.src = 'assets/ice-cavern.webp';
const forestScenery = new Image();
forestScenery.onload = () => { if (level.id === 'forest') createBackdrop(); };
forestScenery.src = 'assets/forest-ruins.webp';
const towerScenery = new Image();
towerScenery.onload = () => { if (level.id === 'tower') createBackdrop(); };
towerScenery.src = 'assets/ancient-tower.webp';

players[0].image = skinImages.get(players[0].url);
players[1].image = skinImages.get(players[1].url);

const queryParams = new URLSearchParams(window.location.search);
function resolveSkinId(raw) {
  if (!raw) return null;
  const v = String(raw).toLowerCase();
  if (v === 'thanos' || v === 'thanos-raccoon') return 'thanos-raccoon';
  if (v === 'classic') return 'classic';
  return null;
}
let savedSkinId = null;
try { savedSkinId = resolveSkinId(localStorage.getItem(SKIN_KEY)); } catch {}
let currentSkin = SKINS.find(s => s.id === (resolveSkinId(queryParams.get('skin')) || savedSkinId || 'classic')) || SKINS[0];
const forceTouch = queryParams.get('touch') === '1';
const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches || forceTouch;
if (forceTouch) document.body.classList.add('touch-ui');
let controlMode = isCoarsePointer ? 'single' : 'dual';
const isInitialLandscapePhone = isCoarsePointer && window.innerHeight < 540 && window.innerWidth > window.innerHeight;
let cameraMode = isInitialLandscapePhone ? 'follow' : 'full';
const camera = { x: WIDTH / 2, y: HEIGHT / 2, zoom: 1 };
let activePlayer = 0;
let muted = false;
try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch {}
let progress = loadProgress();

const keysHeld = new Set();
const touchActive = new Map(); // pointerId -> action string
const touchDpad = new Map(); // pointerId -> { dpad, prefix }
const movementKeys = new Set(players.flatMap(player => [player.left, player.right, player.jump]));

const cues = {
  laugh: new Audio('assets/laugh.wav'),
  boost: new Audio('assets/boost.wav'),
  dog: new Audio('assets/dog-reply.wav'),
  raccoonReply: new Audio('assets/raccoon-reply.wav'),
  thanosSnap: new Audio('assets/thanos-snap.wav'),
};
for (const clip of Object.values(cues)) clip.preload = 'auto';

let audioCtx = null;
function unlockAudio() {
  if (!audioCtx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) audioCtx = new AudioCtor();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
}

function vibrate(pattern) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch {}
}

function playSfx(type, extra = 0) {
  if (muted) return;
  if (!audioCtx || audioCtx.state !== 'running') return;
  const now = audioCtx.currentTime;
  const tone = (freq, endFreq, duration, gainVal = 0.08, wave = 'sine', delay = 0) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + delay);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + delay + duration);
    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.linearRampToValueAtTime(gainVal, now + delay + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.02);
  };
  if (type === 'jump') tone(220, 440, 0.12, 0.06, 'triangle');
  else if (type === 'land') tone(110, 58, 0.07, 0.045, 'sine');
  else if (type === 'crystal') {
    const base = 520 + extra * 58;
    tone(base, base * 1.25, 0.09, 0.07, 'sine', 0);
    tone(base * 1.5, base * 1.5, 0.14, 0.05, 'triangle', 0.05);
  } else if (type === 'plate') tone(196, 262, 0.09, 0.06, 'square');
  else if (type === 'lever') {
    tone(294, 440, 0.1, 0.08, 'triangle', 0);
    tone(587, 587, 0.18, 0.07, 'sine', 0.08);
  } else if (type === 'vine') tone(320, 520, 0.08, 0.055, 'triangle');
  else if (type === 'switch') tone(extra === 0 ? 520 : 420, extra === 0 ? 660 : 520, 0.06, 0.05, 'sine');
  else if (type === 'fail') {
    tone(240, 95, 0.24, 0.09, 'sawtooth', 0);
    tone(160, 62, 0.3, 0.07, 'triangle', 0.06);
  } else if (type === 'phase') {
    tone(extra === 0 ? 440 : 620, extra === 0 ? 740 : 340, 0.14, 0.065, 'triangle', 0);
    tone(extra === 0 ? 660 : 410, extra === 0 ? 920 : 280, 0.12, 0.04, 'sine', 0.04);
  } else if (type === 'portal') {
    tone(320, 960, 0.2, 0.07, 'sine', 0);
    tone(480, 1180, 0.18, 0.05, 'triangle', 0.03);
  } else if (type === 'pad') {
    tone(260, 780, 0.16, 0.075, 'triangle', 0);
  } else if (type === 'charge') {
    tone(140, 320, 0.28, 0.055, 'sine', 0);
    tone(210, 480, 0.26, 0.032, 'triangle', 0.02);
  } else if (type === 'snap') {
    tone(1950, 520, 0.045, 0.075, 'triangle', 0);
    tone(1318, 2637, 0.16, 0.045, 'sine', 0.015);
  } else if (type === 'win') {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.22, 0.075, 'triangle', i * 0.09));
  }
}

function loadProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveProgress(id, elapsed, crystalCount, totalCrystals, parTime) {
  const stars = 1 + (crystalCount >= totalCrystals ? 1 : 0) + (elapsed <= parTime ? 1 : 0);
  const prev = progress[id] || { cleared: false, bestTime: Infinity, bestCrystals: 0, stars: 0 };
  const isNewRecord = !prev.cleared || elapsed < prev.bestTime || stars > prev.stars;
  progress[id] = {
    cleared: true,
    bestTime: Math.min(prev.bestTime ?? Infinity, elapsed),
    bestCrystals: Math.max(prev.bestCrystals ?? 0, crystalCount),
    stars: Math.max(prev.stars ?? 0, stars),
  };
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); } catch {}
  refreshLevelOptions();
  return { stars, isNewRecord };
}

function getCampaignSummary() {
  let clearedCount = 0;
  let totalStars = 0;
  let totalBestTime = 0;
  for (const lv of levels) {
    const rec = progress[lv.id];
    if (rec?.cleared) {
      clearedCount++;
      totalStars += rec.stars || 0;
      totalBestTime += Number.isFinite(rec.bestTime) ? rec.bestTime : 0;
    }
  }
  const maxStars = levels.length * 3;
  const rankTitle = totalStars >= maxStars ? '极限全三星·赛博传说'
    : totalStars >= Math.round(maxStars * 0.8) ? '放屁推进大师'
    : totalStars >= Math.round(maxStars * 0.53) ? '黄金搭档'
    : '通关勇者';
  return { clearedCount, totalStars, maxStars, totalBestTime, rankTitle };
}

function refreshLevelOptions() {
  Array.from(ui['level-select'].options).forEach((opt, i) => {
    const lv = levels[i];
    if (!lv) return;
    const rec = progress[lv.id];
    const base = lv.extreme ? `第 ${String(i + 1).padStart(2, '0')} 关 ★ 极限` : `第 ${String(i + 1).padStart(2, '0')} 关`;
    opt.textContent = rec?.cleared ? `${base} · ${'★'.repeat(rec.stars)}${'☆'.repeat(3 - rec.stars)}` : base;
  });
}

function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function relayWindowSeconds() {
  if (!level.relaySeconds) return 0;
  return controlMode === 'single' ? Math.max(level.relaySeconds + 1.6, 4.8) : level.relaySeconds;
}

const particles = [];
const callouts = [];
const snapWaves = [];
let state;
let levelIndex = 0;
let level = levels[0];
let ambient = 0;
let lastUI = '';

function addCallout(x, y, text, color = '#f0ece2', duration = 1.25) {
  callouts.push({ x, y, text, color, life: duration, maxLife: duration });
}

function addShake(magnitude, duration = 0.16) {
  state.shake = Math.max(state.shake, duration);
  state.shakeMag = Math.max(state.shakeMag, magnitude);
}

function clearTouchInputs() {
  touchActive.clear();
  touchDpad.clear();
  syncPressedButtons();
}

function clearInputs() {
  keysHeld.clear();
  clearTouchInputs();
}

function syncPressedButtons() {
  const activeSet = new Set(touchActive.values());
  ui['touch-controls'].querySelectorAll('.touch-btn').forEach(btn => {
    btn.classList.toggle('is-pressed', activeSet.has(btn.dataset.touch));
  });
}

function hasTouch(action) {
  for (const val of touchActive.values()) {
    if (val === action) return true;
  }
  return false;
}

function inputLeft(index) {
  if (controlMode === 'single') {
    if (activePlayer !== index) return false;
    return keysHeld.has('KeyA') || keysHeld.has('ArrowLeft') || hasTouch('single-left');
  }
  return keysHeld.has(players[index].left) || hasTouch(index === 0 ? 'p1-left' : 'p2-left');
}

function inputRight(index) {
  if (controlMode === 'single') {
    if (activePlayer !== index) return false;
    return keysHeld.has('KeyD') || keysHeld.has('ArrowRight') || hasTouch('single-right');
  }
  return keysHeld.has(players[index].right) || hasTouch(index === 0 ? 'p1-right' : 'p2-right');
}

function inputDownDog() {
  if (controlMode === 'single') {
    if (activePlayer !== 1) return false;
    return keysHeld.has('ArrowDown') || keysHeld.has('KeyS') || keysHeld.has('KeyF') || hasTouch('single-skill');
  }
  return keysHeld.has('ArrowDown') || hasTouch('p2-skill');
}

function inputDownNaiwa() {
  if (!level.noBoost) return false;
  if (controlMode === 'single') return activePlayer === 0 && (keysHeld.has('KeyS') || keysHeld.has('ArrowDown') || hasTouch('single-skill'));
  return keysHeld.has('KeyS') || hasTouch('p1-skill');
}

function syncSkillLabels() {
  const noBoost = Boolean(level && level.noBoost);
  if (ui['p1-skill-label']) ui['p1-skill-label'].textContent = noBoost ? '禁用/S蹲' : currentSkin.p1.skillLabel;
  if (ui['touch-p1-skill-label']) ui['touch-p1-skill-label'].textContent = noBoost ? '下蹲' : currentSkin.p1.skillLabel;
  if (ui['touch-skill-key']) ui['touch-skill-key'].textContent = activePlayer === 0 ? (noBoost ? '↓' : 'F') : '↓';
  if (ui['touch-skill-label']) ui['touch-skill-label'].textContent = activePlayer === 0 ? (noBoost ? '下蹲' : currentSkin.p1.skillLabel) : '钻洞';
}

function syncControlModeUI() {
  document.body.dataset.controlMode = controlMode;
  ui['touch-controls'].dataset.controlMode = controlMode;
  ui['touch-controls'].dataset.activePlayer = String(activePlayer);
  ui['mode-label'].textContent = controlMode === 'single' ? '单人' : '双人';
  ui['mode-toggle'].setAttribute('aria-label', controlMode === 'single' ? '当前单人切换模式，点击切回双人' : '当前双人模式，点击切为单人切换');
  ui['cam-label'].textContent = cameraMode === 'follow' ? '特写' : '全局';
  ui['cam-toggle'].setAttribute('aria-pressed', String(cameraMode === 'follow'));
  ui['card-p1'].classList.toggle('is-active', controlMode === 'single' && activePlayer === 0);
  ui['card-p2'].classList.toggle('is-active', controlMode === 'single' && activePlayer === 1);
  const current = players[activePlayer];
  ui['touch-switch-img'].src = current.portraitUrl || current.url;
  ui['touch-switch-label'].textContent = current.label;
  syncSkillLabels();
  ui.footnote.textContent = controlMode === 'single'
    ? applySkinNames('单人切换模式：WASD / 方向键移动 · Tab 或 空格 切换奶娃/小狗 · K 换肤 · C 切换视角 · M 静音')
    : '同一台电脑，两人同键盘游玩 · K 换肤 · C 切换视角 · M 静音 · 也可点右上角切换「单人」模式。';
}

function applySkinNames(text) {
  if (!text) return text;
  let out = replaceAllText(
    replaceAllText(
      replaceAllText(text, '丢你老母', currentSkin.titleP2),
      '奶娃', currentSkin.p1.label
    ),
    '小狗', currentSkin.p2.label
  );
  if (currentSkin.p1.skillType === 'snap') {
    out = replaceAllText(out, '按 F 推进', '按 F 打响指');
    out = replaceAllText(out, 'F 推进', 'F 打响指');
    out = replaceAllText(out, '推进去拉杆', '打响指去拉杆');
    out = replaceAllText(out, '推进上高台', '打响指上高台');
  }
  return out;
}

function applySkin(skinId, announce = false) {
  const next = SKINS.find(s => s.id === skinId) || SKINS[0];
  currentSkin = next;
  try { localStorage.setItem(SKIN_KEY, currentSkin.id); } catch {}
  document.body.dataset.skin = currentSkin.id;

  const p1 = currentSkin.p1;
  const p2 = currentSkin.p2;
  Object.assign(players[0], { label: p1.label, url: p1.url, portraitUrl: p1.portraitUrl || p1.url, crop: p1.crop, drawH: p1.drawH, image: skinImages.get(p1.url) });
  Object.assign(players[1], { label: p2.label, url: p2.url, portraitUrl: p2.portraitUrl || p2.url, crop: p2.crop, drawH: p2.drawH, image: skinImages.get(p2.url) });

  if (ui['title-p1']) ui['title-p1'].textContent = currentSkin.titleP1;
  if (ui['title-p2']) ui['title-p2'].textContent = currentSkin.titleP2;
  if (ui['p1-portrait']) ui['p1-portrait'].src = p1.portraitUrl || p1.url;
  if (ui['p1-name']) ui['p1-name'].textContent = p1.cardName;
  syncSkillLabels();
  if (ui['p2-portrait']) ui['p2-portrait'].src = p2.portraitUrl || p2.url;
  if (ui['p2-name']) ui['p2-name'].textContent = p2.cardName;
  if (ui['touch-p1']) ui['touch-p1'].setAttribute('aria-label', `${p1.label}触控`);
  if (ui['touch-p2']) ui['touch-p2'].setAttribute('aria-label', `${p2.label}触控`);
  if (ui['skin-toggle']) {
    const nextSkin = SKINS[(SKINS.indexOf(currentSkin) + 1) % SKINS.length];
    ui['skin-toggle'].title = `当前皮肤：${currentSkin.gameTitle}，点击切为${nextSkin.gameTitle} (K)`;
    ui['skin-toggle'].setAttribute('aria-label', `当前皮肤${currentSkin.gameTitle}，点击切换为${nextSkin.gameTitle}`);
  }
  if (typeof level !== 'undefined' && level) {
    document.title = `${currentSkin.gameTitle} · ${level.title}`;
    canvas.setAttribute('aria-label', applySkinNames(level.description));
  }
  syncControlModeUI();
  lastUI = '';
  refreshUI();
  if (announce) {
    playSfx('switch', currentSkin.id === 'thanos-raccoon' ? 1 : 0);
    vibrate(14);
    for (const p of players) burst(p.x + p.w / 2, p.y + p.h / 2, currentSkin.id === 'thanos-raccoon' ? '#c084fc' : p.color, 14);
    const active = players[activePlayer];
    addCallout(active.x + active.w / 2, active.y - 34, `皮肤：${currentSkin.gameTitle}`, currentSkin.id === 'thanos-raccoon' ? '#d8b4fe' : GOLD, 1.15);
  }
}

function cycleSkin() {
  const idx = SKINS.indexOf(currentSkin);
  applySkin(SKINS[(idx + 1) % SKINS.length].id, true);
}

function setControlMode(nextMode) {
  if (controlMode === nextMode) return;
  controlMode = nextMode;
  clearInputs();
  for (const player of players) player.buffer = 0;
  syncControlModeUI();
  playSfx('switch', activePlayer);
  vibrate(12);
  lastUI = '';
  refreshUI();
}

function setCameraMode(nextMode) {
  cameraMode = nextMode;
  syncControlModeUI();
  playSfx('switch', cameraMode === 'follow' ? 0 : 1);
  vibrate(10);
}

function switchActivePlayer(targetIndex) {
  const next = typeof targetIndex === 'number' ? targetIndex : (activePlayer === 0 ? 1 : 0);
  if (next === activePlayer) return;
  activePlayer = next;
  keysHeld.clear();
  for (const [pid, action] of touchActive.entries()) {
    if (action !== 'switch') {
      touchActive.delete(pid);
      touchDpad.delete(pid);
    }
  }
  syncPressedButtons();
  for (const player of players) player.buffer = 0;
  syncControlModeUI();
  playSfx('switch', activePlayer);
  vibrate(12);
  const p = players[activePlayer];
  addCallout(p.x + p.w / 2, p.y - 26, p.label, p.color, 0.75);
}

function setMuted(nextMuted) {
  muted = nextMuted;
  try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch {}
  if (muted) stopCues();
  ui.mute.setAttribute('aria-pressed', String(muted));
  ui.mute.setAttribute('aria-label', muted ? '取消静音' : '静音');
  ui['mute-label'].textContent = muted ? '静音' : '音效';
}

function syncCanvasViewport() {
  if (typeof state === 'undefined' || !state || !Number.isFinite(naiwa.x) || !Number.isFinite(dog.x)) return;
  const isTouchLayout = isCoarsePointer || document.body.classList.contains('touch-ui');
  const rect = (ui.playfield || canvas).getBoundingClientRect();
  let targetW = WIDTH;
  let targetH = HEIGHT;
  if (isTouchLayout && rect.width >= 100 && rect.height >= 100 && (rect.width / rect.height) < 1.65) {
    targetH = HEIGHT;
    targetW = Math.max(360, Math.min(WIDTH, Math.round(HEIGHT * (rect.width / rect.height))));
  }
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
    snapCamera();
  }
}

function getCameraTarget() {
  const viewW = canvas.width || WIDTH;
  const viewH = canvas.height || HEIGHT;
  const isNarrowViewport = viewW < WIDTH;
  const zoom = cameraMode === 'follow' ? (isNarrowViewport ? 1.32 : 1.45) : 1;
  const halfW = viewW / (2 * zoom);
  const halfH = viewH / (2 * zoom);
  let focusX = (naiwa.x + naiwa.w / 2 + dog.x + dog.w / 2) / 2;
  let focusY = (naiwa.y + naiwa.h / 2 + dog.y + dog.h / 2) / 2;
  if (controlMode === 'single') {
    const p = players[activePlayer];
    focusX = p.x + p.w / 2;
    focusY = p.y + p.h / 2 - 12;
  }
  if (!Number.isFinite(focusX)) focusX = WIDTH / 2;
  if (!Number.isFinite(focusY)) focusY = HEIGHT / 2;
  return {
    x: halfW >= WIDTH / 2 ? WIDTH / 2 : Math.max(halfW, Math.min(WIDTH - halfW, focusX)),
    y: halfH >= HEIGHT / 2 ? HEIGHT / 2 : Math.max(halfH, Math.min(HEIGHT - halfH, focusY)),
    zoom,
  };
}

function snapCamera() {
  const t = getCameraTarget();
  camera.x = t.x;
  camera.y = t.y;
  camera.zoom = t.zoom;
}

function selectLevel(index) {
  if (!levels[index]) return;
  levelIndex = index;
  level = levels[index];
  document.title = `${currentSkin.gameTitle} · ${level.title}`;
  ui['level-select'].value = String(index);
  ui['level-title'].textContent = level.title;
  if (level.space) {
    ui['naiwa-hint'].textContent = '禁用技能 · 踩队友头 / S 下蹲';
    ui['dog-hint'].textContent = '托举队友 · ↓ 蹲躲陨石';
  } else if (level.cyber) {
    ui['naiwa-hint'].textContent = '滑玻璃 · 躲激光与无人机';
    ui['dog-hint'].textContent = '钻激光隧道 · 踩稳接力板';
  } else if (level.towerGear) {
    ui['naiwa-hint'].textContent = '留守踩金板开门';
    ui['dog-hint'].textContent = '领路上二层拉杆';
  } else if (level.vine) {
    ui['naiwa-hint'].textContent = '靠近藤蔓自动抓 · W 跳离';
    ui['dog-hint'].textContent = '负责下层机关';
  } else {
    ui['naiwa-hint'].textContent = index === 0 ? '可过金色池' : '走上层';
    ui['dog-hint'].textContent = index === 0 ? '可过青色池' : '走下层';
  }
  ui.stage.dataset.level = level.id;
  ui.stage.setAttribute('aria-label', `${level.title}关卡`);
  canvas.setAttribute('aria-label', applySkinNames(level.description));
  syncSkillLabels();
  refreshLevelOptions();
  createBackdrop();
  reset();
}

function reset(fromCheckpoint = false) {
  clearInputs();
  stopCues();
  particles.length = 0;
  callouts.length = 0;
  snapWaves.length = 0;
  const saved = fromCheckpoint && level.checkpoint && state.latched ? state : null;
  state = {
    mode: 'playing', started: Boolean(saved), time: saved?.time ?? 0, motion: 0,
    plate: false, prevPlate: false, latched: Boolean(saved), gateLift: Number(Boolean(saved)),
    ferry: level.ferry && { ...level.ferry },
    lift: level.lift && { ...level.lift, y: saved ? level.lift.top : level.lift.y },
    vine: level.vine && { x: level.vine.x, y: level.vine.y + level.vine.rest, vx: 0, length: saved ? level.vine.length : level.vine.rest },
    vineUsed: Boolean(saved), lowerLift: 0,
    liftReady: Boolean(saved), exitPower: false, exitLift: 0, charge: 0,
    exitPressed: [false, false], crystals: saved?.crystals ? new Set(saved.crystals) : new Set(),
    death: '', deathSource: '', deathClock: 0, replyIn: 0,
    shake: 0, shakeMag: 0, flash: 0,
    usedBoost: Boolean(saved), usedCrawl: Boolean(saved),
    phase: 0, phaseCooldown: 0,
    spaceTask2: Boolean(saved?.spaceTask2), beamOpen: Boolean(saved?.beamOpen), ridingDog: false, wasRidingDog: false, rideVoiceCd: 0,
    winResult: null,
  };
  const spawns = saved ? level.checkpoint : level.start;
  for (const [index, player] of players.entries()) {
    const { x, y } = spawns[index];
    Object.assign(player, {
      x, y: y - player.standingH, h: player.standingH,
      vx: 0, vy: 0, face: 1, grounded: true, wasGrounded: true,
      grace: 0, buffer: 0, stride: 0, atExit: false, surface: null,
      iceTrail: 0, crawlTrail: 0, scaleX: 1, scaleY: 1, portalCd: 0,
    });
  }
  Object.assign(naiwa, { laugh: 0, boost: 0, spentBoost: false, hanging: false, grabDelay: 0, swingMomentum: 0 });
  dog.react = 0;
  snapCamera();
  lastUI = '';
  refreshUI();
}

function playCue(name) {
  if (muted) return;
  const clip = cues[name];
  clip.currentTime = 0;
  void clip.play().catch(() => {});
}

function stopCues() {
  for (const clip of Object.values(cues)) clip.pause();
}

function gateOpen() {
  return !level.gate || state.plate || state.latched;
}

function exitsOpen() {
  if (level.space) return state.latched && state.spaceTask2;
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
  const uiState = `${elapsed}/${state.crystals.size}/${state.mode}/${state.plate}/${state.liftReady}/${state.latched}/${state.spaceTask2}/${state.beamOpen}/${state.exitPower}/${state.exitPressed.join()}/${charge}/${naiwa.hanging}/${state.phase}/${state.death}/${controlMode}/${activePlayer}`;
  if (lastUI === uiState) return;
  lastUI = uiState;
  ui.timer.textContent = formatTime(elapsed);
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
    if (state.latched) objective = `冰桥已接通。小狗躲过落冰后先踩接力踏板，奶娃在 ${relayWindowSeconds().toFixed(1)} 秒内接力。`;
    if (state.latched && !charge && state.exitPressed[1]) objective = '接力超时。小狗离开踏板后再踩一次即可重试。';
    if (charge) {
      const nextAction = state.exitPressed[0] ? '奶娃先离开上层踏板，再踩一次。' : '奶娃现在踩上层踏板。';
      objective = `还剩 ${charge.toFixed(1)} 秒。${nextAction}`;
    }
    if (state.exitPower) objective = '接力成功。两人进入各自的出口。';
  }
  if (level.vine) {
    objective = '小狗钻过树根，踩住下层踏板。奶娃按 F 上石台。';
    if (state.plate) objective = '等藤蔓摆到左边。奶娃跳向藤蔓自动抓住，再按 W 荡向对岸。';
    if (naiwa.hanging) objective = '等藤蔓摆向右边，按 W（或跳键）跳离，荡到对岸启动机关。';
    if (state.latched) objective = '根桥已铺好。小狗跳过滚刺，奶娃留在金色踏板上帮小狗开门。';
    if (state.exitPower) objective = '小狗踩亮了回程机关。奶娃看准摆刺通过上层，两人各进出口。';
  }
  if (level.towerGear) {
    objective = '奶娃留守一层踩住金色踏板，小狗过青色池盘旋上二层拉杆！';
    if (state.plate) objective = '二层闸门已开！小狗跳过齿轮去拉杆，铺出中央断桥接奶娃上来。';
    if (state.latched) objective = '中央踏板已铺好，闸门锁定！两人盘旋登顶三层，躲过落晶并同时踩板开门。';
    if (state.exitPower) objective = '古塔顶门已开启！奶娃和丢你老母进入各自出口通关！';
  }
  if (level.cyber) {
    objective = state.phase === 0
      ? '【相位：青】奶娃 F 推进上左上平台踩相位开关切粉色！粉桥出现、青激光关闭！'
      : '【相位：粉】粉桥已亮！奶娃过桥去二层，小狗趁浮台过电浆钻隧道后切回青色！';
    if (state.plate) objective = '小狗压板开门！奶娃躲无人机去拉杆激活量子传送门和全息冰桥！';
    if (state.latched) objective = state.phase === 0
      ? '跃迁门已开！奶娃钻传送门上顶层后，小狗碰一下相位开关切粉色铺出顶层粉桥！'
      : `顶层粉桥已实体化！小狗躲落刺先踩接力板，奶娃过无人机在 ${relayWindowSeconds().toFixed(1)} 秒内接力！`;
    if (state.latched && !charge && state.exitPressed[1]) objective = '接力超时！小狗离板再踩即可重试。';
    if (charge) {
      const nextAction = state.exitPressed[0] ? '奶娃离板再踩一次！' : '奶娃立刻踩上层板！';
      objective = `核芯接力倒计时 ${charge.toFixed(1)} 秒！${nextAction}`;
    }
    if (state.exitPower) objective = '飞城终极闸门开启！冲进出口拿下传说！';
  }
  if (level.space) {
    objective = '【禁用技能】躲黑洞和陨石（↓/S下蹲躲高陨石，跳躲低陨石），灭霸踩小浣熊头登中层拉杆！';
    if (state.latched && !state.spaceTask2 && !state.beamOpen) objective = '星桥已铺好！灭霸踏左侧陨石上三层开光束开关，小浣熊过黑洞钻激光底舱激活星核！';
    if (state.latched && !state.spaceTask2 && state.beamOpen) objective = '牵引光束已开启！小浣熊快去激活底舱星核，再从跃迁门踏上失重光束浮向三层！';
    if (state.latched && state.spaceTask2 && !state.beamOpen) objective = '星核激活、顶门已开！请灭霸踏左侧陨石上三层打开光束开关，放小浣熊浮上来！';
    if (state.latched && state.spaceTask2 && state.beamOpen) objective = '牵引光束启动！小浣熊进右下跃迁门到失重星云，顺光束直飘三层会合冲进逃生舱！';
    if (!state.latched && state.spaceTask2) objective = '星核已激活！还需灭霸踩小浣熊头登中层拉杆铺出星桥，并上三层开光束开关！';
  }
  if (state.mode === 'failed') {
    const destination = level.checkpoint && state.latched ? '检查点' : '起点';
    objective = `${state.death}${state.deathSource}。按跳键立即回到${destination}。`;
  }
  if (state.mode === 'won') objective = '两人都已抵达出口。';
  objective = applySkinNames(objective);
  if (ui.objective.textContent !== objective) ui.objective.textContent = objective;

  const paused = state.mode === 'paused';
  ui['pause-label'].textContent = paused ? '继续' : '暂停';
  ui.pause.setAttribute('aria-label', paused ? '继续' : '暂停');
  ui.pause.title = paused ? '继续 (P)' : '暂停 (P)';
  ui.pause.querySelector('.pause-icon').classList.toggle('play', paused);
  ui.pause.disabled = state.mode === 'won' || state.mode === 'failed';
  ui.overlay.hidden = !paused && state.mode !== 'won';

  if (paused) {
    ui['overlay-stars'].hidden = true;
    ui['overlay-sub'].hidden = true;
    ui['overlay-summary'].hidden = true;
    ui['overlay-share'].hidden = true;
    ui['overlay-secondary'].hidden = true;
    ui['overlay-title'].textContent = '已暂停';
    ui['overlay-detail'].textContent = '按 P 或 Esc 继续';
    ui['overlay-action'].textContent = '继续游戏';
  }
  if (state.mode === 'won') {
    const { stars, isNewRecord } = state.winResult || { stars: 1, isNewRecord: false };
    ui['overlay-stars'].hidden = false;
    ui['overlay-stars'].innerHTML = [1, 2, 3].map(n => `<span class="star ${n <= stars ? 'lit' : ''}">★</span>`).join('')
      + (isNewRecord ? '<span class="record-badge">新纪录</span>' : '');
    ui['overlay-title'].textContent = levelIndex === levels.length - 1 ? '全塔制霸！' : '合作通关！';
    ui['overlay-detail'].textContent = `用时 ${ui.timer.textContent}　·　水晶 ${ui.crystals.textContent}`;
    const missing = [];
    if (state.crystals.size < level.crystals.length) missing.push('集齐全部水晶');
    if (state.time > level.parTime) missing.push(`用时 ≤ ${level.parTime} 秒`);
    ui['overlay-sub'].hidden = missing.length === 0;
    ui['overlay-sub'].textContent = missing.length ? `三星目标：${missing.join(' · ')}` : '已达成三星满分！';

    const summary = getCampaignSummary();
    const showCampaign = levelIndex === levels.length - 1 || summary.clearedCount === levels.length;
    ui['overlay-summary'].hidden = !showCampaign;
    ui['overlay-share'].hidden = !showCampaign;
    if (showCampaign) {
      ui['overlay-share'].textContent = '复制战绩';
      ui['overlay-summary'].textContent = `全 ${levels.length} 关进度 ${summary.clearedCount}/${levels.length} · 总星级 ${summary.totalStars}/${summary.maxStars} ★ · 称号：${summary.rankTitle}`;
    }
    ui['overlay-secondary'].hidden = !levels[levelIndex + 1];
    ui['overlay-secondary'].textContent = '重玩本关';
    ui['overlay-action'].textContent = levels[levelIndex + 1] ? '下一关' : '重玩本关';
  }
}

function togglePause() {
  if (state.mode !== 'playing' && state.mode !== 'paused') return;
  state.mode = state.mode === 'paused' ? 'playing' : 'paused';
  if (state.mode === 'paused') stopCues();
  clearInputs();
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
  const duck = (inputDownDog() && dog.grounded) || cannotStand;
  const h = duck ? DOG_DUCK_HEIGHT : dog.standingH;
  if (duck && !state.usedCrawl) state.usedCrawl = true;
  dog.y += dog.h - h;
  dog.h = h;
  if (duck) dog.buffer = 0;
}

function fitNaiwa(solids) {
  if (!level.noBoost) {
    if (naiwa.h !== naiwa.standingH) {
      naiwa.y += naiwa.h - naiwa.standingH;
      naiwa.h = naiwa.standingH;
    }
    return;
  }
  const standing = { ...naiwa, y: naiwa.y + naiwa.h - naiwa.standingH, h: naiwa.standingH };
  const cannotStand = naiwa.h === NAIWA_DUCK_HEIGHT && solids.some(solid => overlap(standing, solid));
  const duck = (inputDownNaiwa() && naiwa.grounded) || cannotStand;
  const h = duck ? NAIWA_DUCK_HEIGHT : naiwa.standingH;
  naiwa.y += naiwa.h - h;
  naiwa.h = h;
  if (duck) naiwa.buffer = 0;
}

function startBoost() {
  if (level.noBoost) {
    playSfx('plate');
    vibrate(10);
    addCallout(naiwa.x + naiwa.w / 2, naiwa.y - 26, '本关禁用技能！踩队友头上去！', '#ffae94', 1.15);
    return;
  }
  if (naiwa.spentBoost || naiwa.hanging) return;
  naiwa.spentBoost = true;
  naiwa.laugh = LAUGH_TIME;
  naiwa.buffer = 0;
  state.usedBoost = true;
  if (currentSkin.p1.skillType === 'snap') {
    playSfx('charge');
  } else {
    playCue('laugh');
  }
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
  naiwa.scaleX = 0.82;
  naiwa.scaleY = 1.22;
  addShake(4.2, 0.16);
  vibrate(18);
  if (currentSkin.p1.skillType === 'snap') {
    const sx = naiwa.x + naiwa.w / 2 + naiwa.face * 12;
    const sy = naiwa.y + naiwa.h - 40;
    snapWaves.push({ x: sx, y: sy, r: 6, maxR: 62, life: 0.34, maxLife: 0.34 });
    const gemColors = ['#ffd36e', '#c084fc', '#00f5ff', '#ff3b7f', '#22ff99', '#ff8c3a'];
    for (let i = 0; i < 24; i++) {
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const spd = 75 + Math.random() * 145;
      particles.push({
        x: sx, y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.34 + Math.random() * 0.28,
        color: gemColors[i % gemColors.length],
        spark: true,
      });
    }
    playCue('thanosSnap');
    playSfx('snap');
    addCallout(sx, sy - 16, '啪！✨', '#ffd36e', 0.72);
    state.replyIn = 0.12;
  } else {
    const x = naiwa.x + naiwa.w / 2 - naiwa.face * 14;
    const y = naiwa.y + naiwa.h - 13;
    for (let i = 0; i < 19; i++) {
      particles.push({ x, y, vx: -naiwa.face * (35 + Math.random() * 105), vy: 25 + Math.random() * 85, life: .28 + Math.random() * .25, color: i % 3 ? '#f0d48d' : '#adbd83', smoke: true });
    }
    playCue('boost');
    state.replyIn = .32;
  }
}

function movePlayer(player, index, solids, dt, oneWayHead = null) {
  const direction = Number(inputRight(index)) - Number(inputLeft(index));
  const ducking = (player === dog && player.h === DOG_DUCK_HEIGHT) || (player === naiwa && player.h === NAIWA_DUCK_HEIGHT);
  const laughing = player === naiwa && player.laugh > 0;
  const boosting = player === naiwa && player.boost > 0;
  const icy = player.grounded && player.surface?.ice;
  const maxSpeed = ducking ? 185 : boosting ? 285 : icy ? (player === dog ? 257 : 278) : 229;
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
  // Subtle gravitational pull from nearby cosmic black holes
  if (level.blackHoles) {
    const px = player.x + player.w / 2;
    const py = player.y + player.h;
    for (const bh of level.blackHoles) {
      if (bh.bridgeShield && state.latched) continue;
      const bcx = bh.x + bh.w / 2;
      const distX = bcx - px;
      if (Math.abs(distX) < (bh.w / 2 + bh.pullRadius) && py >= bh.y - 115 && py <= bh.y + 50) {
        const strength = (1 - Math.abs(distX) / (bh.w / 2 + bh.pullRadius)) * bh.pullStrength;
        player.vx += Math.sign(distX) * strength * dt;
      }
    }
  }
  player.grace = player.grounded ? .085 : Math.max(0, player.grace - dt);
  if (player.buffer > 0 && player.grace > 0 && !ducking && !laughing && !boosting) {
    player.vy = -463;
    player.grounded = false;
    player.grace = 0;
    player.buffer = 0;
    player.scaleX = 0.86;
    player.scaleY = 1.16;
    burst(player.x + player.w / 2, player.y + player.h, player.color, 5);
    playSfx('jump');
    vibrate(10);
  }
  player.buffer = Math.max(0, player.buffer - dt);

  player.x += player.vx * dt;
  for (const solid of solids) {
    if (!overlap(player, solid)) continue;
    if (player.vx > 0) player.x = solid.x - player.w;
    if (player.vx < 0) player.x = solid.x + solid.w;
    player.vx = 0;
  }
  const prevVy = player.vy;
  const prevBottom = player.y + player.h;
  const wasGrounded = player.grounded;
  let gravScale = 1;
  if (level.gravityZones) {
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    const zone = level.gravityZones.find(z => cx >= z.x && cx <= z.x + z.w && cy >= z.y && cy <= z.y + z.h);
    if (zone) gravScale = zone.scale;
  }
  const inBeam = Boolean(level.tractorBeam && state.beamOpen && overlap(player, level.tractorBeam));
  if (inBeam) {
    const beamVy = player.y + player.h > 224 ? -215 : -45;
    player.vy += (beamVy - player.vy) * Math.min(1, dt * 10);
    if (Math.random() < dt * 18) {
      particles.push({ x: player.x + Math.random() * player.w, y: player.y + player.h, vx: (Math.random() - 0.5) * 16, vy: -90 - Math.random() * 60, life: 0.38, color: Math.random() < 0.5 ? '#38bdf8' : '#fde68a' });
    }
  } else {
    player.vy = laughing && !player.grounded ? 0 : Math.min(gravScale < 1 ? 420 : 650, player.vy + 1120 * gravScale * dt);
    if (player === dog && !wasGrounded && inputDownDog()) {
      player.vy = Math.max(player.vy, 440);
    }
  }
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
  // One-way piggyback landing on teammate's head (Level 7!)
  if (oneWayHead && player.vy >= 0 && prevBottom <= oneWayHead.y + 11 && overlap(player, oneWayHead)) {
    player.y = oneWayHead.y - player.h;
    player.grounded = true;
    player.surface = oneWayHead;
    player.vy = 0;
  }
  if (gravScale < 1 && Math.random() < dt * 7) {
    particles.push({ x: player.x + Math.random() * player.w, y: player.y + player.h, vx: (Math.random() - 0.5) * 18, vy: -35 - Math.random() * 25, life: 0.35, color: '#c084fccc' });
  }
  if (!wasGrounded && player.grounded && prevVy > 150) {
    player.scaleX = 1.18;
    player.scaleY = 0.84;
    if (prevVy > 220) {
      burst(player.x + player.w / 2, player.y + player.h, player.color, 4);
      playSfx('land');
    }
  }
  const lerp = Math.min(1, dt * 16);
  player.scaleX += (1 - player.scaleX) * lerp;
  player.scaleY += (1 - player.scaleY) * lerp;

  if (player.grounded) player.stride += Math.abs(player.vx) * dt * .095;
  player.iceTrail = Math.max(0, player.iceTrail - dt);
  if (player.surface?.ice && Math.abs(player.vx) > 75 && player.iceTrail === 0) {
    particles.push({ x: player.x + player.w / 2, y: player.y + player.h - 2, vx: -player.vx * .35, vy: -24, life: .28, color: '#caedff' });
    player.iceTrail = .043;
  }
  player.crawlTrail = Math.max(0, player.crawlTrail - dt);
  if (ducking && Math.abs(player.vx) > 35 && player.crawlTrail === 0) {
    particles.push({ x: player.x + player.w / 2 - player.face * 8, y: player.y + player.h - 2, vx: -player.vx * .22, vy: -18, life: .22, color: `${MINT}cc` });
    player.crawlTrail = .06;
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

function laserStage(laser) {
  if (laser.phaseOnly !== undefined) {
    return state.phase === laser.phaseOnly ? 'active' : 'idle';
  }
  const phase = state.motion % laser.period;
  if (phase >= laser.activeStart && phase < laser.activeEnd) return 'active';
  if (phase >= laser.warnStart && phase < laser.activeStart) return 'warning';
  return 'idle';
}

function cyberDrones() {
  if (!level.drones) return [];
  return level.drones.map(d => {
    const dx = d.x + d.travel * (1 - Math.cos(state.motion * Math.PI * 2 / d.seconds)) / 2;
    return { x: dx, y: d.y, w: d.w, h: d.w };
  });
}

function towerGearHazard() {
  if (!level.towerGear) return null;
  const g = level.towerGear;
  const gx = g.x + g.travel * (1 - Math.cos(state.motion * Math.PI * 2 / g.seconds)) / 2;
  return { x: gx, y: g.y, w: g.w, h: g.w, rolling: true };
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
  if (!vine || !gateOpen() || vine.length < level.vine.length - 10 || naiwa.hanging || naiwa.grounded || naiwa.grabDelay) return;
  const reach = Math.hypot(vine.x - (naiwa.x + naiwa.w / 2), vine.y - (naiwa.y + 8));
  if (reach > 42) return;
  Object.assign(naiwa, { hanging: true, laugh: 0, boost: 0, spentBoost: false, buffer: 0, grace: 0, vy: 0, scaleX: 1, scaleY: 1 });
  state.vineUsed = true;
  burst(vine.x, vine.y, LEAF, 9);
  playSfx('vine');
  vibrate(12);
}

function releaseVine() {
  const direction = Number(inputRight(0)) - Number(inputLeft(0));
  const vx = Math.max(-270, Math.min(270, state.vine.vx + direction * 70));
  Object.assign(naiwa, { hanging: false, vx, vy: -401, grabDelay: .44, swingMomentum: .23, buffer: 0, scaleX: 0.85, scaleY: 1.16 });
  playSfx('jump');
  vibrate(10);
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

function meteorState(m) {
  const phase = (state.motion + (m.offset || 0)) % m.period;
  if (phase < m.warn) {
    return { warning: true, active: false, x: m.x0, y: m.y, w: m.w, h: m.h, prog: phase / m.warn };
  }
  if (phase < m.warn + m.fly) {
    const t = (phase - m.warn) / m.fly;
    return { warning: false, active: true, x: m.x0 + (m.x1 - m.x0) * t, y: m.y, w: m.w, h: m.h, prog: t };
  }
  return { warning: false, active: false, x: m.x0, y: m.y, w: m.w, h: m.h, prog: 0 };
}

function updateMechanisms(dt) {
  if (level.plate) {
    state.prevPlate = state.plate;
    const platePlayer = players[level.plateOwner ?? 1];
    state.plate = isOn(platePlayer, level.plate);
    if (state.plate && !state.prevPlate) {
      playSfx('plate');
      vibrate(12);
    }
  }
  if (state.lift && !state.liftReady && state.plate && state.lift.y <= level.lift.top + 1 && isOn(naiwa, state.lift)) {
    state.liftReady = true;
    burst(state.lift.x + state.lift.w / 2, state.lift.y - 2, GOLD, 16);
    addCallout(state.lift.x + state.lift.w / 2, state.lift.y - 36, '绞盘已通电', GOLD, 1.3);
    playSfx('lever');
    vibrate(20);
  }
  const leverPlayer = level.dogLever ? dog : naiwa;
  const leverAllowed = level.dogLever || !level.plate ? true : state.plate;
  if (level.lever && !state.latched && leverAllowed && (!state.lift || state.liftReady) && (!state.vine || state.vineUsed) && overlap(leverPlayer, level.lever)) {
    state.latched = true;
    burst(level.lever.x + level.lever.w / 2, level.lever.y + 12, MINT, 18);
    playSfx('lever');
    vibrate(22);
    addShake(2.8, 0.14);
    if (level.checkpoint) {
      addCallout(level.checkpoint[0].x, level.checkpoint[0].y - 76, '检查点已激活', MINT, 1.6);
    }
  }
  if (level.spaceCore && !state.spaceTask2 && overlap(dog, level.spaceCore)) {
    state.spaceTask2 = true;
    burst(level.spaceCore.x + level.spaceCore.w / 2, level.spaceCore.y + 14, LIME, 22);
    playSfx('lever');
    vibrate(24);
    addShake(3.0, 0.16);
    addCallout(level.spaceCore.x + level.spaceCore.w / 2, level.spaceCore.y - 26, '星核激活！跃迁开启！', LIME, 1.35);
  }
  if (level.beamSwitch && !state.beamOpen && overlap(naiwa, level.beamSwitch)) {
    state.beamOpen = true;
    burst(level.beamSwitch.x + level.beamSwitch.w / 2, level.beamSwitch.y + 12, '#38bdf8', 18);
    if (level.beamHatch) burst(level.beamHatch.x + level.beamHatch.w / 2, level.beamHatch.y + 10, GOLD, 22);
    playSfx('lever');
    vibrate(24);
    addShake(3.0, 0.16);
    addCallout(level.beamSwitch.x + level.beamSwitch.w / 2, level.beamSwitch.y - 26, '缺口已开！牵引光束启动！', '#38bdf8', 1.5);
  }
  if (level.space) {
    if (state.latched && state.spaceTask2) state.exitLift = Math.min(1, state.exitLift + dt * 4);
    return;
  }
  if (!level.exitPlates) return;
  const previous = state.exitPressed;
  state.exitPressed = level.exitPlates.map((plate, index) => isOn(players[index], plate));
  state.exitPressed.forEach((p, idx) => {
    if (p && !previous[idx]) {
      playSfx('plate');
      vibrate(12);
    }
  });
  let ready = state.vine ? state.exitPressed[1] : state.exitPressed.every(Boolean);
  if (level.relaySeconds && state.latched && !state.exitPower) {
    state.charge = Math.max(0, state.charge - dt);
    if (state.exitPressed[1] && !previous[1]) state.charge = relayWindowSeconds();
    ready = state.charge > 0 && state.exitPressed[0] && !previous[0];
  }
  if (state.latched && !state.exitPower && ready) {
    state.exitPower = true;
    state.charge = 0;
    level.exitPlates.forEach((plate, index) => burst(plate.x + plate.w / 2, plate.y - 2, players[index].color, 18));
    playSfx('lever');
    vibrate(22);
    addShake(2.5, 0.12);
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
  state.shake = Math.max(0, state.shake - dt);
  if (state.shake === 0) state.shakeMag = 0;
  state.flash = Math.max(0, state.flash - dt);

  for (let i = particles.length - 1; i >= 0; i--) {
    const particle = particles[i];
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 145 * dt;
    if (particle.life <= 0) particles.splice(i, 1);
  }
  for (let i = callouts.length - 1; i >= 0; i--) {
    const c = callouts[i];
    c.life -= dt;
    c.y -= 26 * dt;
    if (c.life <= 0) callouts.splice(i, 1);
  }
  for (let i = snapWaves.length - 1; i >= 0; i--) {
    const wv = snapWaves[i];
    wv.life -= dt;
    const t = 1 - Math.max(0, wv.life / wv.maxLife);
    wv.r = 6 + (wv.maxR - 6) * (1 - (1 - t) * (1 - t));
    if (wv.life <= 0) snapWaves.splice(i, 1);
  }
  if (state.mode === 'failed') {
    state.deathClock -= dt;
    if (state.deathClock <= 0) reset(true);
    return;
  }
  if (state.started) state.time += dt;
  const prevVent = level.vent ? ventStage() : null;
  state.motion += dt;
  if (level.vent && prevVent !== 'active' && ventStage() === 'active') addShake(1.6, 0.12);

  moveFerry();
  moveLift(dt);
  updateVine(dt);

  const blocked = level.gate && !gateOpen() && !players.some(player => overlap(player, level.gate));
  if (level.gate) state.gateLift += Math.max(-dt * 4, Math.min(dt * 4, Number(!blocked) - state.gateLift));
  const solids = [...walls, ceiling, ...level.platforms, ...level.pools, ...level.tunnel];
  if (state.ferry) solids.push(state.ferry);
  if (state.lift) solids.push(state.lift);
  if (level.bridge && state.latched) solids.push(level.bridge);
  if (level.beamHatch && !state.beamOpen) solids.push(level.beamHatch);
  if (level.canopyBridge && state.exitPower) solids.push(level.canopyBridge);
  if (level.phasePlatforms) {
    solids.push(...level.phasePlatforms.filter(p => p.phase === state.phase));
  }
  const gates = [...(level.gate ? [gateCollider(level.gate, state.gateLift)] : []), ...(level.barriers ?? []).map((barrier, i) => gateCollider(barrier, state.vine && i === 1 ? state.lowerLift : state.exitLift))];
  solids.push(...gates.filter(gate => gate.h > 1));
  fitDog(solids);
  fitNaiwa(solids);
  advanceBoost(dt);
  state.rideVoiceCd = Math.max(0, state.rideVoiceCd - dt);
  const prevDogX = dog.x;
  movePlayer(dog, 1, solids, dt);
  if (level.piggyback) {
    if (state.ridingDog) {
      naiwa.x += dog.x - prevDogX;
      for (const solid of solids) {
        if (!overlap(naiwa, solid)) continue;
        if (dog.x - prevDogX > 0) naiwa.x = solid.x - naiwa.w;
        else if (dog.x - prevDogX < 0) naiwa.x = solid.x + solid.w;
      }
    }
    const dogHead = { x: dog.x - 4, y: dog.y, w: dog.w + 8, h: 10, isDogHead: true };
    if (!naiwa.hanging) movePlayer(naiwa, 0, solids, dt, dogHead);
    state.ridingDog = Boolean(naiwa.grounded && naiwa.surface?.isDogHead);
    if (state.ridingDog && !state.wasRidingDog && state.rideVoiceCd <= 0) {
      dog.scaleX = 1.28;
      dog.scaleY = 0.72;
      dog.react = 0.9;
      vibrate(14);
      burst(dog.x + dog.w / 2, dog.y, MINT, 10);
      if (currentSkin.id === 'thanos-raccoon') {
        playCue('raccoonReply');
        addCallout(dog.x + dog.w / 2, dog.y - 34, '灭霸你个扎啤！', MINT, 1.35);
      } else {
        playCue('dog');
        addCallout(dog.x + dog.w / 2, dog.y - 34, '别踩我头！', MINT, 1.15);
      }
      state.rideVoiceCd = 2.2;
    }
    state.wasRidingDog = state.ridingDog;
  } else {
    state.ridingDog = false;
    state.wasRidingDog = false;
    if (!naiwa.hanging) movePlayer(naiwa, 0, solids, dt);
  }
  tryGrabVine();
  if (naiwa.hanging) {
    naiwa.x = state.vine.x - naiwa.w / 2;
    naiwa.y = state.vine.y - 4;
  }
  if (naiwa.grounded && naiwa.laugh <= 0 && naiwa.boost <= 0) naiwa.spentBoost = false;

  // Phase switches, jump pads, and paired quantum portals
  state.phaseCooldown = Math.max(0, state.phaseCooldown - dt);
  for (const player of players) player.portalCd = Math.max(0, player.portalCd - dt);
  if (level.phaseSwitches && state.phaseCooldown === 0) {
    const hitSw = level.phaseSwitches.find(sw => players.some(p => overlap(p, sw)));
    if (hitSw) {
      state.phase = state.phase === 0 ? 1 : 0;
      state.phaseCooldown = 0.75;
      const pColor = state.phase === 0 ? CYAN : NEON;
      burst(hitSw.x + hitSw.w / 2, hitSw.y + hitSw.h / 2, pColor, 20);
      addCallout(hitSw.x + hitSw.w / 2, hitSw.y - 14, state.phase === 0 ? '青色相位' : '粉色相位', pColor, 0.95);
      playSfx('phase', state.phase);
      vibrate(16);
      addShake(2.0, 0.1);
    }
  }
  if (level.pads) {
    for (const player of players) {
      for (const pad of level.pads) {
        if (pad.requiresTask2 && !state.spaceTask2) continue;
        if (player.vy >= -50 && overlap(player, pad)) {
          player.vy = pad.vy;
          player.grounded = false;
          player.grace = 0;
          player.scaleX = 0.76;
          player.scaleY = 1.28;
          burst(pad.x + pad.w / 2, pad.y, LIME, 14);
          playSfx('pad');
          vibrate(14);
          addShake(2.0, 0.1);
        }
      }
    }
  }
  if (level.portals && (level.space ? state.spaceTask2 : state.latched)) {
    const [pA, pB] = level.portals;
    for (const player of players) {
      if (player.portalCd > 0) continue;
      const hitA = overlap(player, pA);
      const hitB = !pA.oneWay && overlap(player, pB);
      if (hitA || hitB) {
        const dest = hitA ? pB : pA;
        const src = hitA ? pA : pB;
        burst(src.x + src.w / 2, src.y + src.h / 2, src.color, 16);
        player.x = dest.x + (dest.w - player.w) / 2;
        player.y = dest.y + dest.h - player.h;
        player.vx = 0;
        player.vy = -120;
        player.grounded = false;
        player.portalCd = 0.85;
        burst(dest.x + dest.w / 2, dest.y + dest.h / 2, dest.color, 18);
        addCallout(dest.x + dest.w / 2, dest.y - 14, '量子跃迁!', dest.color, 0.9);
        playSfx('portal');
        vibrate(18);
        addShake(2.2, 0.12);
      }
    }
  }

  updateMechanisms(dt);

  const camTarget = getCameraTarget();
  const camLerp = Math.min(1, dt * 7.5);
  camera.x += (camTarget.x - camera.x) * camLerp;
  camera.y += (camTarget.y - camera.y) * camLerp;
  camera.zoom += (camTarget.zoom - camera.zoom) * camLerp;

  const fallingIce = level.fallingIce?.map(fallingIceAt) ?? [];
  const thorns = state.vine ? forestThorns() : [];
  const gear = towerGearHazard();
  const activeLasers = level.lasers ? level.lasers.filter(l => laserStage(l) === 'active') : [];
  const drones = cyberDrones();
  const activeMeteors = level.meteors ? level.meteors.map(meteorState).filter(m => m.active) : [];
  for (const [index, player] of players.entries()) {
    const unsafe = level.pools.find(pool => pool.owner !== index && isOn(player, pool));
    const burned = level.vent && ventStage() === 'active' && overlap(player, level.vent);
    const struck = fallingIce.some(ice => ice.active && overlap(player, ice));
    const pricked = thorns.some(thorn => (!thorn.rolling || state.latched) && overlap(player, thorn));
    const crushed = gear && overlap(player, gear);
    const zapped = activeLasers.some(l => overlap(player, l));
    const sliced = drones.some(d => overlap(player, d));
    const swallowed = level.blackHoles && level.blackHoles.some(bh => overlap(player, bh));
    const meteorHit = activeMeteors.some(m => overlap(player, m));
    if (unsafe || burned || struck || pricked || crushed || zapped || sliced || swallowed || meteorHit) {
      state.mode = 'failed';
      stopCues();
      state.death = player.label;
      state.deathSource = swallowed ? '被黑洞吞噬'
        : meteorHit ? '被高速陨石击中'
        : zapped ? (level.space ? '被星核激光切断' : '被霓虹激光切断')
        : sliced ? (level.space ? '撞上了轨道卫星' : '撞上了巡逻无人机')
        : crushed ? '撞上了铜齿轮'
        : pricked ? '撞上了荆棘'
        : struck ? (level.space ? '被坠落陨石砸中' : level.cyber ? '被电磁脉冲刺击中' : level.towerGear ? '被落晶砸中' : '被落冰砸中')
        : burned ? '被岩浆喷口烫到'
        : `掉进了${unsafe.owner === undefined ? unsafe.label : '异色池'}`;
      state.deathClock = .95;
      state.flash = 0.28;
      addShake(6.5, 0.26);
      vibrate([28, 36, 44]);
      const deathColor = unsafe?.color ?? (swallowed ? VIOLET : meteorHit ? '#ff8c3a' : zapped || sliced ? NEON : crushed ? BRASS : pricked ? LEAF : struck ? (level.space ? '#ff8c3a' : level.cyber ? NEON : level.towerGear ? BRASS : FROST) : LAVA);
      burst(player.x + player.w / 2, player.y + player.h - 3, deathColor, 26);
      addCallout(player.x + player.w / 2, player.y - 22, `${state.deathSource}!`, '#ffae94', 0.95);
      playSfx('fail');
      refreshUI();
      return;
    }
    for (const [id, gem] of level.crystals.entries()) {
      if (gem.owner !== index || state.crystals.has(id)) continue;
      if (overlap(player, { x: gem.x - 12, y: gem.y - 15, w: 24, h: 30 })) {
        state.crystals.add(id);
        burst(gem.x, gem.y, player.color, 13);
        addCallout(gem.x, gem.y - 14, '+1', player.color, 0.72);
        playSfx('crystal', state.crystals.size);
        vibrate(14);
      }
    }
    const exit = level.exits[index];
    player.atExit = exitsOpen() && player.grounded && isOn(player, { ...exit, y: exit.y + exit.h });
  }
  if (state.replyIn > 0) {
    state.replyIn = Math.max(0, state.replyIn - dt);
    if (state.replyIn === 0) {
      if (currentSkin.p1.skillType === 'snap') {
        dog.react = 0.95;
        playCue('raccoonReply');
        addCallout(dog.x + dog.w / 2, dog.y - 28, '灭霸你个扎啤！', MINT, 1.25);
      } else {
        dog.react = .85;
        playCue('dog');
      }
    }
  }
  dog.react = Math.max(0, dog.react - dt);
  if (players.every(player => player.atExit)) {
    state.mode = 'won';
    state.winResult = saveProgress(level.id, state.time, state.crystals.size, level.crystals.length, level.parTime);
    playSfx('win');
    vibrate([18, 30, 18, 30, 36]);
  }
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
  if (level.space) {
    createSpaceBackdrop(bg);
    return;
  }
  if (level.cyber) {
    createCyberBackdrop(bg);
    return;
  }
  if (level.towerGear) {
    createTowerBackdrop(bg);
    return;
  }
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

  if (waterScenery.complete && waterScenery.naturalWidth > 0) {
    bg.drawImage(waterScenery, 0, 0, WIDTH, HEIGHT);
    const haze = bg.createLinearGradient(0, 0, 0, HEIGHT);
    haze.addColorStop(0, '#0d191b40');
    haze.addColorStop(.58, '#10222414');
    haze.addColorStop(1, '#0b1819c4');
    bg.fillStyle = haze;
    bg.fillRect(0, 0, WIDTH, HEIGHT);
    for (const wall of walls) {
      const face = wall.x === 0 ? wall.w : wall.x;
      bg.fillStyle = '#0c181ab0';
      bg.fillRect(wall.x, wall.y, wall.w, wall.h);
      line(bg, [[face, 0], [face, HEIGHT]], '#49686055', 2);
    }
    return;
  }

  const glow = bg.createRadialGradient(538, 243, 30, 538, 243, 459);
  glow.addColorStop(0, '#50736377');
  glow.addColorStop(1, '#29413800');
  bg.fillStyle = glow;
  bg.fillRect(0, 0, WIDTH, HEIGHT);
  polygon(bg, [[0, 48], [124, 82], [175, 165], [223, 123], [315, 217], [368, 387], [454, 394], [525, 317], [563, 344], [637, 218], [697, 239], [763, 168], [836, 213], [899, 132], [952, 98], [1062, 117], [1200, 49], [1200, 560], [0, 560]], '#233b3b');
  for (const wall of walls) {
    bg.fillStyle = '#182426';
    bg.fillRect(wall.x, wall.y, wall.w, wall.h);
  }
}

const cyberShips = [
  { y: 118, speed: 128, dir: 1, w: 42, h: 10, color: CYAN, tail: '#00f5ff' },
  { y: 136, speed: 94, dir: -1, w: 32, h: 8, color: NEON, tail: '#ff2e93' },
  { y: 158, speed: 165, dir: 1, w: 26, h: 7, color: CYBER_YEL, tail: '#ffe600' },
  { y: 184, speed: 78, dir: -1, w: 50, h: 11, color: VIOLET, tail: '#c084fc' },
  { y: 215, speed: 142, dir: 1, w: 30, h: 7, color: LIME, tail: '#22ff99' },
  { y: 248, speed: 110, dir: -1, w: 38, h: 9, color: CYAN, tail: '#00f5ff' },
  { y: 274, speed: 180, dir: 1, w: 22, h: 6, color: NEON, tail: '#ff6ab5' },
  { y: 312, speed: 88, dir: 1, w: 46, h: 10, color: CYBER_YEL, tail: '#ffd93d' },
  { y: 348, speed: 122, dir: -1, w: 34, h: 8, color: LIME, tail: '#22ff99' },
  { y: 382, speed: 152, dir: 1, w: 28, h: 7, color: NEON, tail: '#ff2e93' },
  { y: 416, speed: 72, dir: -1, w: 44, h: 9, color: CYAN, tail: '#3ff5ff' },
  { y: 448, speed: 105, dir: 1, w: 36, h: 8, color: VIOLET, tail: '#a855f7' },
];

function renderCyberTraffic() {
  // Subtle colorful sweeping city searchlights
  ctx.save();
  for (const [bx, col, ph] of [[240, CYAN, 0], [600, NEON, 2.1], [960, CYBER_YEL, 4.2]]) {
    const angle = Math.sin(ambient * 0.65 + ph) * 0.36;
    ctx.globalAlpha = 0.085;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(bx - 12, HEIGHT);
    ctx.lineTo(bx + 12, HEIGHT);
    ctx.lineTo(bx + Math.sin(angle) * 480 + 70, 0);
    ctx.lineTo(bx + Math.sin(angle) * 480 - 70, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Live flying cyber-ships streaking across 3 parallax skyway lanes
  for (const [i, ship] of cyberShips.entries()) {
    const span = WIDTH + 260;
    const raw = (i * 217 + ambient * ship.speed) % span;
    const x = ship.dir > 0 ? raw - 130 : WIDTH + 130 - raw;
    const y = ship.y + Math.sin(ambient * 2.2 + i * 1.7) * 2.5;
    const tailLen = 36 + (ship.speed / 180) * 58;

    ctx.save();
    // Engine contrail gradient
    const tg = ctx.createLinearGradient(x, y, x - ship.dir * tailLen, y);
    tg.addColorStop(0, `${ship.tail}cc`);
    tg.addColorStop(1, `${ship.tail}00`);
    ctx.strokeStyle = tg;
    ctx.lineWidth = Math.max(2, ship.h * 0.42);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - ship.dir * tailLen, y);
    ctx.stroke();

    // Sleek cruiser hull
    ctx.shadowColor = ship.color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#1b1636';
    ctx.beginPath();
    ctx.moveTo(x + ship.dir * ship.w * 0.62, y);
    ctx.lineTo(x - ship.dir * ship.w * 0.25, y - ship.h * 0.55);
    ctx.lineTo(x - ship.dir * ship.w * 0.55, y - ship.h * 0.22);
    ctx.lineTo(x - ship.dir * ship.w * 0.55, y + ship.h * 0.42);
    ctx.lineTo(x + ship.dir * ship.w * 0.35, y + ship.h * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ship.color;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Cockpit glow + blinking beacon
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - ship.dir * ship.w * 0.32, y + 0.5, Math.max(1.8, ship.h * 0.22), 0, Math.PI * 2);
    ctx.fill();
    if (Math.sin(ambient * 12 + i * 2) > 0.25) {
      ctx.fillStyle = ship.color;
      ctx.fillRect(x + ship.dir * ship.w * 0.15 - 1.5, y - ship.h * 0.58, 3, 2);
    }
    ctx.restore();
  }
}

function createCyberBackdrop(bg) {
  const sky = bg.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#140a33');
  sky.addColorStop(0.42, '#2d1254');
  sky.addColorStop(0.75, '#191f4d');
  sky.addColorStop(1, '#100c26');
  bg.fillStyle = sky;
  bg.fillRect(0, 0, WIDTH, HEIGHT);

  // Rich colorful multi-layered cyberpunk metropolis skyline!
  const moon = bg.createRadialGradient(600, 145, 20, 600, 145, 360);
  moon.addColorStop(0, '#ff2e9366');
  moon.addColorStop(0.45, '#a855f742');
  moon.addColorStop(1, '#00f5ff00');
  bg.fillStyle = moon;
  bg.fillRect(0, 0, WIDTH, HEIGHT);

  // Far horizon towers
  const neonPalette = [CYAN, NEON, CYBER_YEL, VIOLET, LIME];
  for (let i = 0; i < 20; i++) {
    const bx = i * 64 - 10;
    const bw = 54 + (i % 3) * 18;
    const bh = 180 + ((i * 73) % 210);
    const by = HEIGHT - bh;
    bg.fillStyle = i % 2 ? '#1a1140' : '#1f1548';
    bg.fillRect(bx, by, bw, bh);
    const accent = neonPalette[i % neonPalette.length];
    bg.fillStyle = `${accent}aa`;
    bg.fillRect(bx, by, bw, 3);
    bg.fillRect(bx + (i % 2 ? 2 : bw - 5), by + 10, 2, bh - 40);
    for (let wy = by + 16; wy < HEIGHT - 60; wy += 16) {
      for (let wx = bx + 8; wx < bx + bw - 10; wx += 11) {
        if (((wx * 13 + wy * 7 + i * 19) % 4) === 0) {
          bg.fillStyle = `${neonPalette[(wx + wy) % neonPalette.length]}88`;
          bg.fillRect(wx, wy, 5, 6);
        }
      }
    }
    if (i % 3 === 0) {
      const billCol = neonPalette[(i + 2) % neonPalette.length];
      bg.fillStyle = `${billCol}30`;
      bg.strokeStyle = `${billCol}cc`;
      bg.lineWidth = 1.5;
      bg.fillRect(bx + 8, by + 34, bw - 16, 28);
      bg.strokeRect(bx + 8, by + 34, bw - 16, 28);
    }
  }

  // Mid-ground vivid skyway arches
  bg.strokeStyle = '#ff2e9355';
  bg.lineWidth = 3;
  bg.beginPath();
  bg.moveTo(0, 385);
  bg.quadraticCurveTo(600, 320, WIDTH, 385);
  bg.stroke();
  bg.strokeStyle = '#00f5ff55';
  bg.lineWidth = 2;
  bg.beginPath();
  bg.moveTo(0, 240);
  bg.quadraticCurveTo(600, 290, WIDTH, 240);
  bg.stroke();

  // Subtle floor mist so foreground platforms pop cleanly
  const mist = bg.createLinearGradient(0, HEIGHT - 180, 0, HEIGHT);
  mist.addColorStop(0, '#00f5ff00');
  mist.addColorStop(1, '#12082bcc');
  bg.fillStyle = mist;
  bg.fillRect(0, HEIGHT - 180, WIDTH, 180);
  for (const wall of walls) {
    const face = wall.x === 0 ? wall.w : wall.x;
    bg.fillStyle = '#0d0720cc';
    bg.fillRect(wall.x, wall.y, wall.w, wall.h);
    line(bg, [[face, 0], [face, HEIGHT]], `${CYAN}aa`, 2);
  }
}

function createTowerBackdrop(bg) {
  const sky = bg.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#121526');
  sky.addColorStop(.55, '#20243d');
  sky.addColorStop(1, '#101222');
  bg.fillStyle = sky;
  bg.fillRect(0, 0, WIDTH, HEIGHT);

  if (towerScenery.complete && towerScenery.naturalWidth > 0) {
    bg.drawImage(towerScenery, 0, 0, WIDTH, HEIGHT);
    const haze = bg.createLinearGradient(0, 0, 0, HEIGHT);
    haze.addColorStop(0, '#0d0f1d55');
    haze.addColorStop(.55, '#13162b1c');
    haze.addColorStop(1, '#0b0c18bd');
    bg.fillStyle = haze;
    bg.fillRect(0, 0, WIDTH, HEIGHT);
  } else {
    for (const [x, w] of [[140, 180], [420, 210], [720, 190], [990, 160]]) {
      bg.fillStyle = '#191d33';
      bg.beginPath();
      bg.moveTo(x, HEIGHT);
      bg.lineTo(x, 190);
      bg.arc(x + w / 2, 190, w / 2, Math.PI, Math.PI * 2);
      bg.lineTo(x + w, HEIGHT);
      bg.fill();
    }
  }
  for (const wall of walls) {
    const face = wall.x === 0 ? wall.w : wall.x;
    bg.fillStyle = '#0d0f1fb8';
    bg.fillRect(wall.x, wall.y, wall.w, wall.h);
    line(bg, [[face, 0], [face, HEIGHT]], '#7c71985e', 2);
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

function createSpaceBackdrop(bg) {
  const sky = bg.createLinearGradient(0, 0, WIDTH, HEIGHT);
  sky.addColorStop(0, '#050312');
  sky.addColorStop(0.45, '#12082e');
  sky.addColorStop(0.8, '#0b1838');
  sky.addColorStop(1, '#040614');
  bg.fillStyle = sky;
  bg.fillRect(0, 0, WIDTH, HEIGHT);

  // Colorful nebula clouds
  for (const [cx, cy, r, col] of [
    [260, 185, 240, 'rgba(168, 85, 247, 0.24)'],
    [760, 150, 260, 'rgba(56, 189, 248, 0.18)'],
    [980, 390, 230, 'rgba(255, 46, 147, 0.16)'],
    [520, 420, 210, 'rgba(255, 211, 110, 0.10)'],
  ]) {
    const g = bg.createRadialGradient(cx, cy, 10, cx, cy, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    bg.fillStyle = g;
    bg.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Ringed gas giant planet in upper-left sky
  bg.save();
  const px = 210, py = 155, pr = 64;
  const planet = bg.createRadialGradient(px - 22, py - 24, 6, px, py, pr);
  planet.addColorStop(0, '#fcd38d');
  planet.addColorStop(0.45, '#c084fc');
  planet.addColorStop(0.85, '#3b1d70');
  planet.addColorStop(1, '#12082e');
  bg.beginPath();
  bg.arc(px, py, pr, 0, Math.PI * 2);
  bg.fillStyle = planet;
  bg.fill();
  bg.translate(px, py);
  bg.rotate(-0.28);
  bg.strokeStyle = 'rgba(255, 218, 138, 0.55)';
  bg.lineWidth = 7;
  bg.beginPath();
  bg.ellipse(0, 0, pr * 1.85, pr * 0.34, 0, 0.1, Math.PI - 0.1);
  bg.stroke();
  bg.strokeStyle = 'rgba(192, 132, 252, 0.45)';
  bg.lineWidth = 3.5;
  bg.beginPath();
  bg.ellipse(0, 0, pr * 2.15, pr * 0.42, 0, 0.15, Math.PI - 0.15);
  bg.stroke();
  bg.restore();

  // Distant glowing moon
  const moon = bg.createRadialGradient(970, 125, 3, 976, 132, 26);
  moon.addColorStop(0, '#e0f2fe');
  moon.addColorStop(0.7, '#38bdf8');
  moon.addColorStop(1, '#0b1838');
  bg.beginPath();
  bg.arc(976, 132, 26, 0, Math.PI * 2);
  bg.fillStyle = moon;
  bg.fill();

  // Static starfield dots
  for (let i = 0; i < 95; i++) {
    const sx = (i * 197.3 + 41) % WIDTH;
    const sy = (i * 89.7 + 19) % HEIGHT;
    const sr = i % 7 === 0 ? 2.1 : i % 3 === 0 ? 1.4 : 0.9;
    bg.fillStyle = ['#ffffffcc', '#fde68acc', '#a5f3fccc', '#e9d5ffbb'][i % 4];
    bg.fillRect(sx, sy, sr, sr);
  }
  for (const wall of walls) {
    const face = wall.x === 0 ? wall.w : wall.x;
    bg.fillStyle = '#09061ccc';
    bg.fillRect(wall.x, 0, wall.w, HEIGHT);
    line(bg, [[face, 0], [face, HEIGHT]], '#a855f799', 2);
  }
}

function renderSpaceCosmos() {
  for (let i = 0; i < 2; i++) {
    const t = (ambient * 0.28 + i * 0.5) % 1;
    if (t < 0.22) {
      const p = t / 0.22;
      const sx = 180 + i * 480 + p * 340;
      const sy = 50 + i * 45 + p * 120;
      ctx.save();
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.85;
      line(ctx, [[sx - 44, sy - 15], [sx, sy]], '#fff8d6', 2.2);
      ctx.restore();
    }
  }
  if (level.gravityZones) {
    for (const z of level.gravityZones) {
      ctx.save();
      const grad = ctx.createLinearGradient(z.x, z.y, z.x, z.y + z.h);
      grad.addColorStop(0, 'rgba(192, 132, 252, 0.08)');
      grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
      grad.addColorStop(1, 'rgba(168, 85, 247, 0.20)');
      ctx.fillStyle = grad;
      ctx.fillRect(z.x, z.y, z.w, z.h);
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(z.x, z.y, z.w, z.h);
      ctx.setLineDash([]);
      for (let i = 0; i < 8; i++) {
        const px = z.x + 18 + ((i * 39 + ambient * 10) % (z.w - 36));
        const py = z.y + z.h - ((ambient * (28 + (i % 3) * 14) + i * 31) % z.h);
        ctx.fillStyle = i % 2 ? 'rgba(216, 180, 254, 0.72)' : 'rgba(125, 211, 252, 0.72)';
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      drawText('失重星云 ↑', z.x + 56, z.y + z.h - 14, '#e9d5ff', 11, 800);
      ctx.restore();
    }
  }
  if (level.blackHoles) {
    for (const bh of level.blackHoles) {
      const cx = bh.x + bh.w / 2;
      const cy = bh.y + 18;
      ctx.save();
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, bh.w * 0.65);
      glow.addColorStop(0, '#000000');
      glow.addColorStop(0.38, 'rgba(168, 85, 247, 0.65)');
      glow.addColorStop(0.68, 'rgba(255, 140, 58, 0.45)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(bh.x - 16, bh.y - 36, bh.w + 32, 92);
      ctx.strokeStyle = '#ff9a3c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, bh.w * 0.48, 12, Math.sin(ambient * 2) * 0.08, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, bh.w * 0.36, 9, -ambient * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#020108';
      ctx.beginPath();
      ctx.ellipse(cx, cy, bh.w * 0.28, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        const a = ambient * 3.5 + i * Math.PI / 2;
        const r = 34 - ((ambient * 28 + i * 8) % 24);
        ctx.fillStyle = i % 2 ? '#ffd36e' : '#c084fc';
        ctx.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * (r * 0.45), 2.5, 2.5);
      }
      drawText(bh.label, cx, bh.y + 42, '#f5d0fe', 11, 800);
      ctx.restore();
    }
  }
}

function renderSpaceMachinery() {
  const { bridge, beamHatch, beamSwitch, tractorBeam, spaceCore, portals, lasers, meteors, fallingIce, barriers } = level;
  if (tractorBeam && state.beamOpen) {
    const bx = tractorBeam.x;
    const bw = tractorBeam.w;
    const topY = 188;
    const botY = 340;
    const cx = bx + bw / 2;
    ctx.save();
    const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    grad.addColorStop(0.22, 'rgba(56, 189, 248, 0.24)');
    grad.addColorStop(0.5, 'rgba(224, 242, 254, 0.42)');
    grad.addColorStop(0.78, 'rgba(192, 132, 252, 0.26)');
    grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(bx - 4, topY, bw + 8, botY - topY);

    const vFade = ctx.createLinearGradient(0, botY, 0, topY);
    vFade.addColorStop(0, 'rgba(253, 230, 138, 0.45)');
    vFade.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
    vFade.addColorStop(1, 'rgba(192, 132, 252, 0)');
    ctx.fillStyle = vFade;
    ctx.fillRect(bx + 8, topY, bw - 16, botY - topY);

    // Animated upward chevrons
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const p = ((state.motion * 0.95 + i * 0.25) % 1);
      const y = botY - 12 - p * (botY - topY - 18);
      const alpha = Math.sin(p * Math.PI);
      ctx.globalAlpha = alpha * 0.85;
      ctx.beginPath();
      ctx.moveTo(cx - 14, y + 7);
      ctx.lineTo(cx, y - 3);
      ctx.lineTo(cx + 14, y + 7);
      ctx.stroke();
    }
    // Drifting starlight motes
    for (let i = 0; i < 6; i++) {
      const p = ((state.motion * 0.65 + i * 0.173) % 1);
      const mx = bx + 14 + ((i * 19) % (bw - 28)) + Math.sin(state.motion * 3 + i) * 4;
      const my = botY - p * (botY - topY);
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9;
      ctx.fillStyle = i % 2 ? '#fde68a' : '#bae6fd';
      ctx.beginPath();
      ctx.arc(mx, my, i % 3 ? 1.8 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawText('牵引光束 ↑', cx, topY - 10, '#bae6fd', 10, 800);
    ctx.restore();
  }
  if (beamHatch) {
    ctx.save();
    if (!state.beamOpen) {
      ctx.fillStyle = '#251a54';
      ctx.fillRect(beamHatch.x, beamHatch.y, beamHatch.w, beamHatch.h);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fillRect(beamHatch.x + 2, beamHatch.y + 4, beamHatch.w - 4, beamHatch.h - 8);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(beamHatch.x + 1, beamHatch.y + 1, beamHatch.w - 2, beamHatch.h - 2);
      ctx.setLineDash([]);
      drawText('封闭缺口', beamHatch.x + beamHatch.w / 2, beamHatch.y - 10, '#7dd3fc', 10, 800);
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.fillRect(beamHatch.x - 3, beamHatch.y, 6, beamHatch.h);
      ctx.fillRect(beamHatch.x + beamHatch.w - 3, beamHatch.y, 6, beamHatch.h);
    }
    ctx.restore();
  }
  if (beamSwitch) {
    const cx = beamSwitch.x + beamSwitch.w / 2;
    const on = state.beamOpen;
    ctx.save();
    ctx.fillStyle = '#1b143b';
    ctx.fillRect(beamSwitch.x, beamSwitch.y + 28, beamSwitch.w, 14);
    ctx.fillStyle = on ? '#38bdf8' : GOLD;
    ctx.fillRect(cx - 2, beamSwitch.y + 10, 4, 20);
    ctx.shadowColor = on ? '#38bdf8' : GOLD;
    ctx.shadowBlur = on ? 16 : 8;
    ctx.beginPath();
    ctx.arc(on ? cx + 6 : cx - 6, beamSwitch.y + 10, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = on ? '#bae6fd' : '#fde68a';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    drawText(on ? '光束已开' : `${naiwa.label}开光束`, cx, beamSwitch.y - 16, on ? '#7dd3fc' : '#fde68a', 10, 800);
  }
  if (bridge) {
    ctx.save();
    if (state.latched) {
      ctx.fillStyle = '#251a54';
      ctx.fillRect(bridge.x, bridge.y, bridge.w, bridge.h);
      ctx.fillStyle = GOLD;
      ctx.shadowColor = GOLD;
      ctx.shadowBlur = 10;
      ctx.fillRect(bridge.x, bridge.y, bridge.w, 3);
      drawText('星桥已通', bridge.x + bridge.w / 2, bridge.y - 10, '#fde68a', 10, 800);
    } else {
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = 'rgba(255, 211, 110, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bridge.x + 1, bridge.y + 1, bridge.w - 2, bridge.h - 2);
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
  if (spaceCore) {
    const cx = spaceCore.x + spaceCore.w / 2;
    const cy = spaceCore.y + 16;
    const on = state.spaceTask2;
    ctx.fillStyle = '#1b143b';
    ctx.fillRect(spaceCore.x, spaceCore.y + 26, spaceCore.w, 16);
    ctx.save();
    ctx.shadowColor = on ? LIME : '#ff4d6d';
    ctx.shadowBlur = on ? 16 : 8;
    polygon(ctx, [[cx, cy - 12], [cx + 10, cy], [cx, cy + 12], [cx - 10, cy]], on ? LIME : '#ff4d6d', '#ffffff');
    ctx.restore();
    drawText(on ? '星核已激活' : `${dog.label}激活星核`, cx, spaceCore.y - 12, on ? LIME : '#fda4af', 10, 800);
  }
  if (portals) {
    const ready = state.spaceTask2;
    for (const [i, pt] of portals.entries()) {
      const cx = pt.x + pt.w / 2;
      const cy = pt.y + pt.h / 2;
      ctx.save();
      if (ready) {
        const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 32);
        glow.addColorStop(0, `${pt.color}cc`);
        glow.addColorStop(0.55, `${pt.color}44`);
        glow.addColorStop(1, `${pt.color}00`);
        ctx.fillStyle = glow;
        ctx.fillRect(cx - 32, cy - 32, 64, 64);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 3;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(cx, cy, pt.w * 0.46, pt.h * 0.46, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffffcc';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, pt.w * 0.28, pt.h * 0.30, ambient * 2.5 * (i === 0 ? 1 : -1), 0, Math.PI * 1.4);
        ctx.stroke();
        drawText(i === 0 ? '量子跃迁 ↑' : '跃迁出口', cx, pt.y - 10, pt.color, 10, 800);
      } else {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, pt.w * 0.44, pt.h * 0.44, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        drawText(i === 0 ? '跃迁待激活' : '跃迁出口', cx, pt.y - 10, '#9ca3af', 9, 700);
      }
      ctx.restore();
    }
  }
  if (lasers) {
    for (const l of lasers) {
      const st = laserStage(l);
      const mid = l.x + l.w / 2;
      ctx.fillStyle = '#312159';
      ctx.fillRect(l.x - 2, l.y - 4, l.w + 4, 4);
      ctx.fillRect(l.x - 2, l.y + l.h, l.w + 4, 4);
      if (st === 'warning') {
        const pulse = 0.4 + 0.5 * Math.sin(state.motion * 32);
        ctx.fillStyle = `rgba(255, 230, 0, ${pulse})`;
        ctx.fillRect(mid - 1.5, l.y, 3, l.h);
      } else if (st === 'active') {
        ctx.save();
        ctx.shadowColor = NEON;
        ctx.shadowBlur = 14;
        ctx.fillStyle = NEON;
        ctx.fillRect(mid - 3.5, l.y, 7, l.h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mid - 1, l.y, 2, l.h);
        ctx.restore();
      }
    }
  }
  if (meteors) {
    for (const m of meteors) {
      const st = meteorState(m);
      if (st.warning) {
        const pulse = 0.45 + 0.45 * Math.sin(state.motion * 28);
        ctx.save();
        ctx.strokeStyle = m.kind === 'duck' ? `rgba(255, 197, 101, ${pulse})` : `rgba(255, 77, 109, ${pulse})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        line(ctx, [[m.x0, m.y + m.h / 2], [m.x1, m.y + m.h / 2]], ctx.strokeStyle, 2);
        ctx.setLineDash([]);
        const hint = m.kind === 'duck' ? '↓蹲' : '↑跳';
        const hintY = m.y < 240 ? m.y + m.h + 10 : m.y - 8;
        drawText(hint, m.x0 - 18, hintY, m.kind === 'duck' ? GOLD : '#ff8fa3', 10, 800);
        ctx.restore();
      } else if (st.active) {
        const cx = st.x + st.w / 2;
        const cy = st.y + st.h / 2;
        ctx.save();
        const tail = ctx.createLinearGradient(st.x + st.w, cy, st.x + st.w + 46, cy);
        tail.addColorStop(0, 'rgba(255, 140, 58, 0.92)');
        tail.addColorStop(0.5, 'rgba(255, 46, 147, 0.55)');
        tail.addColorStop(1, 'rgba(255, 46, 147, 0)');
        ctx.fillStyle = tail;
        polygon(ctx, [[st.x + st.w * 0.6, st.y], [st.x + st.w + 46, cy], [st.x + st.w * 0.6, st.y + st.h]], tail);
        ctx.translate(cx, cy);
        ctx.rotate(-ambient * 11);
        polygon(ctx, [[-12, -4], [-5, -7], [6, -6], [12, -1], [10, 6], [-2, 7], [-11, 4]], '#6b4238', '#ffad66');
        ctx.restore();
      }
    }
  }
  for (const d of cyberDrones()) {
    const cx = d.x + d.w / 2;
    const cy = d.y + d.h / 2;
    const r = d.w / 2;
    const rot = state.motion * 11;
    const blades = Array.from({ length: 8 }, (_, i) => {
      const a = rot + i * Math.PI / 4;
      const len = r * (i % 2 ? 0.62 : 1.28);
      return [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
    });
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    polygon(ctx, blades, '#1e3a8a', '#bae6fd');
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = '#ff6b6b';
    ctx.fill();
    ctx.restore();
  }
  for (const trap of fallingIce || []) {
    const spike = fallingIceAt(trap);
    const mid = spike.x + spike.w / 2;
    const floorY = 224;
    if (spike.warning) {
      ctx.fillStyle = 'rgba(255, 140, 58, 0.22)';
      ctx.fillRect(spike.x - 2, trap.y, spike.w + 4, floorY - trap.y);
      drawText('!', mid, trap.y - 10, '#ffd36e', 14, 900);
    }
    if (spike.active || spike.warning) {
      ctx.save();
      ctx.shadowColor = '#ff8c3a';
      ctx.shadowBlur = spike.active ? 14 : 4;
      polygon(ctx, [[spike.x, spike.y], [spike.x + spike.w, spike.y], [mid, spike.y + spike.h]], '#fb923c', '#fff7ed');
      ctx.restore();
    }
  }
  if (barriers) {
    for (const b of barriers) renderGate(b, state.exitLift, exitsOpen());
  }
  if (!state.latched) {
    drawText('禁技能·踩队友头↑', 155, 402, '#e9d5ff', 11, 800);
    drawText('↓/S 下蹲躲高陨石', 515, 428, GOLD, 10, 700);
  }
}

function createLavaBackdrop(bg) {
  const air = bg.createLinearGradient(0, 0, 0, HEIGHT);
  air.addColorStop(0, '#1f1724');
  air.addColorStop(.67, '#64332e');
  air.addColorStop(1, '#b75132');
  bg.fillStyle = air;
  bg.fillRect(0, 0, WIDTH, HEIGHT);

  if (lavaScenery.complete && lavaScenery.naturalWidth > 0) {
    bg.drawImage(lavaScenery, 0, 0, WIDTH, HEIGHT);
    const haze = bg.createLinearGradient(0, 0, 0, HEIGHT);
    haze.addColorStop(0, '#150d1852');
    haze.addColorStop(.6, '#1f121512');
    haze.addColorStop(1, '#26100db8');
    bg.fillStyle = haze;
    bg.fillRect(0, 0, WIDTH, HEIGHT);
    for (const wall of walls) {
      const face = wall.x === 0 ? wall.w : wall.x;
      bg.fillStyle = '#181016b8';
      bg.fillRect(wall.x, 0, wall.w, HEIGHT);
      line(bg, [[face, 0], [face, HEIGHT]], '#7a4a3f5e', 2);
    }
    return;
  }

  polygon(bg, [[0, 184], [108, 154], [141, 207], [197, 200], [263, 280], [295, 209], [368, 139], [420, 225], [473, 258], [521, 208], [598, 189], [661, 254], [709, 273], [793, 164], [864, 219], [894, 172], [957, 225], [1024, 165], [1200, 143], [1200, 560], [0, 560]], '#482b33');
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

function drawKeyBadge(key, label, x, y, color, dimmed = false) {
  ctx.save();
  ctx.globalAlpha = dimmed ? 0.36 : 0.94;
  ctx.font = '700 11px "Microsoft YaHei UI", "PingFang SC", sans-serif';
  const labelW = ctx.measureText(label).width;
  const keyW = Math.max(18, ctx.measureText(key).width + 9);
  const pad = 6;
  const totalW = pad + keyW + 5 + labelW + pad;
  const h = 22;
  const rx = x - totalW / 2;
  const ry = y - h / 2;
  ctx.fillStyle = '#0e191bd9';
  ctx.strokeStyle = `${color}80`;
  ctx.lineWidth = 1;
  drawRoundRectPath(ctx, rx, ry, totalW, h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = `${color}28`;
  ctx.strokeStyle = color;
  drawRoundRectPath(ctx, rx + pad, ry + 3, keyW, h - 6, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 11px ui-monospace, Consolas, monospace';
  ctx.fillText(key, rx + pad + keyW / 2, y + 0.5);

  ctx.fillStyle = '#edf3ef';
  ctx.textAlign = 'left';
  ctx.font = '700 11px "Microsoft YaHei UI", "PingFang SC", sans-serif';
  ctx.fillText(label, rx + pad + keyW + 5, y + 0.5);
  ctx.restore();
}

function drawStepBadge(num, label, x, y, color) {
  ctx.save();
  ctx.font = '700 11px "Microsoft YaHei UI", "PingFang SC", sans-serif';
  const textW = ctx.measureText(label).width;
  const totalW = 16 + 4 + textW;
  const sx = x - totalW / 2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(sx + 8, y, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14221f';
  ctx.font = '800 10px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), sx + 8, y + 0.5);
  ctx.fillStyle = color;
  ctx.font = '700 11px "Microsoft YaHei UI", "PingFang SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, sx + 20, y + 0.5);
  ctx.restore();
}

function drawAnimatedWire(points, active, color = '#83dfb8', width = 2) {
  line(ctx, points, '#132421', width + 4);
  line(ctx, points, active ? color : '#708477', width);
  if (!active) return;
  let total = 0;
  const segs = [];
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1][0] - points[i][0];
    const dy = points[i + 1][1] - points[i][1];
    const len = Math.hypot(dx, dy);
    segs.push({ a: points[i], b: points[i + 1], len, start: total });
    total += len;
  }
  if (total <= 0) return;
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffffff';
  for (let k = 0; k < 2; k++) {
    const d = ((ambient * 120 + k * total / 2) % total);
    const seg = segs.find(s => d <= s.start + s.len) || segs[segs.length - 1];
    const t = seg.len ? (d - seg.start) / seg.len : 0;
    const px = seg.a[0] + (seg.b[0] - seg.a[0]) * t;
    const py = seg.a[1] + (seg.b[1] - seg.a[1]) * t;
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderPlatform({ x, y, w, h, ice }) {
  if (level.cyber) {
    const tint = ctx.createLinearGradient(0, y, 0, y + h);
    tint.addColorStop(0, ice ? '#185478' : '#261852');
    tint.addColorStop(1, ice ? '#0e1f3e' : '#120e2a');
    ctx.fillStyle = tint;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    for (let off = 14; off < w; off += 34) {
      line(ctx, [[x + off, y + 6], [x + off - 12, y + Math.min(h, 46)]], ice ? '#00f5ff44' : '#ff2e9338', 1.5);
    }
    const rim = ctx.createLinearGradient(x, y, x + w, y);
    if (ice) {
      rim.addColorStop(0, CYAN);
      rim.addColorStop(0.5, LIME);
      rim.addColorStop(1, CYAN);
    } else {
      rim.addColorStop(0, CYAN);
      rim.addColorStop(0.5, NEON);
      rim.addColorStop(1, CYBER_YEL);
    }
    ctx.fillStyle = rim;
    ctx.fillRect(x, y, w, ice ? 3.5 : 3);
    ctx.fillStyle = ice ? '#baffffbb' : '#ffe6ff66';
    ctx.fillRect(x, y + 3, w, 1.5);
    ctx.restore();
    return;
  }
  const hot = Boolean(level.ferry);
  const tower = Boolean(level.towerGear);
  ctx.fillStyle = tower ? '#2a2b46' : hot ? '#3c282d' : '#253834';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = tower ? '#57537c' : hot ? '#704a42' : '#3e5144';
  ctx.fillRect(x, y, w, 9);
  ctx.fillStyle = tower ? '#d9b57b' : hot ? '#bc8065' : '#82957b';
  ctx.fillRect(x, y, w, 2);
  ctx.fillStyle = tower ? '#1a1b2e' : hot ? '#291d25' : '#142625';
  ctx.fillRect(x, y + 9, w, Math.min(2, h - 9));
  for (let j = 0; j < Math.ceil((h - 10) / 22); j++) {
    for (let off = j % 2 ? 31 : 12; off < w; off += 44) {
      const yy = y + 10 + j * 22;
      line(ctx, [[x + off, yy + 2], [x + off - 4, Math.min(y + h, yy + 21)]], tower ? '#131424aa' : hot ? '#1c1218aa' : '#131f21aa');
    }
    if (j > 0) line(ctx, [[x, y + 10 + 22 * j], [x + w, y + 10 + 22 * j]], tower ? '#1a1b30' : hot ? '#291c24' : '#172728');
  }
  if (h < 30 && !tower) {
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
    ctx.save();
    ctx.globalAlpha = 0.65;
    drawText(pool.label, x + w / 2, y + 27, color, 11);
    ctx.restore();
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
  ctx.save();
  ctx.globalAlpha = 0.68;
  drawText(pool.label, x + w / 2, y + 36, color, 11);
  ctx.restore();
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
  drawText(label, x + w / 2, y - 12, color, 11);
}

function renderCheckpointLanterns() {
  if (!level.checkpoint) return;
  const active = state.latched;
  level.checkpoint.forEach((pt, idx) => {
    const color = players[idx].color;
    const x = pt.x - 10;
    const y = pt.y;
    ctx.fillStyle = active ? '#4c665f' : '#3a4a48';
    ctx.fillRect(x - 6, y - 5, 12, 5);
    ctx.fillStyle = active ? '#354d47' : '#263434';
    ctx.fillRect(x - 2.5, y - 34, 5, 29);
    ctx.strokeStyle = active ? color : '#9db0a988';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x - 2.5, y - 34, 5, 29);
    ctx.save();
    if (active) {
      const pulse = 0.78 + 0.22 * Math.sin(ambient * 5 + idx);
      const glow = ctx.createRadialGradient(x, y - 39, 2, x, y - 39, 30);
      glow.addColorStop(0, `${color}${Math.round(pulse * 195).toString(16).padStart(2, '0')}`);
      glow.addColorStop(1, `${color}00`);
      ctx.fillStyle = glow;
      ctx.fillRect(x - 30, y - 69, 60, 60);
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = active ? color : '#8ea39d';
    ctx.strokeStyle = active ? '#fff8df' : '#d5dfd8aa';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 46);
    ctx.lineTo(x + 7, y - 39);
    ctx.lineTo(x, y - 32);
    ctx.lineTo(x - 7, y - 39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (idx === 0 && !active) {
      drawText('存', x, y - 54, '#e6ede8aa', 10);
    }
  });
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
  if (plate && gate && wire) {
    const active = gateOpen();
    const plateColor = players[level.plateOwner ?? 1].color;
    const wiring = [[plate.x + plate.w / 2, plate.y - 3], ...wire];
    drawAnimatedWire(wiring, active, plateColor, 2);
    renderPlate(plate, state.plate, plateColor);
    if (level.vine) drawText('放藤', plate.x + plate.w / 2, plate.y + 21, MINT, 11);
    if (level.towerGear) drawText(`${naiwa.label}开门`, plate.x + plate.w / 2, plate.y + 21, GOLD, 11);
    renderGate(gate, state.gateLift, active);
  }
  if (!lever) return;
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
  const label = level.space ? (state.latched ? '星桥已开' : `${naiwa.label}拉杆`)
    : level.cyber ? (state.latched ? '传送已开' : '激活跃迁')
    : level.towerGear ? (state.latched ? '已铺桥' : `${dog.label}拉杆`)
    : level.vine ? (state.latched ? '已铺桥' : '根桥')
    : level.lift ? (state.latched ? '已接通' : state.liftReady ? '绞盘' : '未通电')
    : level.bridge ? (state.latched ? '已放桥' : '铁桥')
    : (state.latched ? '已锁定' : '拉杆');
  drawText(label, pivot[0], base - (level.vine ? 50 : 40), state.latched ? MINT : '#dbeacb', 11);
}

function renderTunnel() {
  const hot = Boolean(level.ferry) && !level.cyber;
  const tower = Boolean(level.towerGear);
  const cyber = Boolean(level.cyber);
  for (const roof of level.tunnel) {
    const { x, y, w, h } = roof;
    const fill = ctx.createLinearGradient(0, y, 0, y + h);
    fill.addColorStop(0, cyber ? '#22184a' : tower ? '#444169' : level.vine ? '#526a4c' : level.lift ? '#4a8196' : hot ? '#704a42' : '#344844');
    fill.addColorStop(1, cyber ? '#120d2a' : tower ? '#23243e' : level.vine ? '#31473b' : level.lift ? '#233c58' : hot ? '#36252b' : '#223531');
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = cyber ? '#3ff5ff66' : tower ? '#9d8ec275' : '#70847775';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    ctx.fillStyle = cyber ? '#ff3e9d99' : tower ? '#665e8a' : hot ? '#805a4e' : '#475e53';
    ctx.fillRect(x, y + h - 4, w, 4);
    if (level.lift) renderIcePlatform({ x, y, w, h: 18, ice: true });
    if (level.vine) renderForestPlatform({ x, y, w, h: 20 });
    if (tower || cyber) renderPlatform({ x, y, w, h: 20, ice: cyber });
  }
  const { x, y, w, h } = level.tunnel[0];
  for (let i = x + 12; i < x + w - 5; i += 12) {
    line(ctx, [[i, y + h - 1], [i + 4, y + h - 6]], (cyber || level.space) ? CYAN : '#87cfb6', 2);
  }
  const { crawl, thrust, arrow } = level.signs || {};
  if (crawl) drawKeyBadge('↓', '钻洞', crawl[0], crawl[1], MINT, state.usedCrawl);
  if (!tower && !level.noBoost && thrust && arrow) {
    drawKeyBadge('F', currentSkin.p1.skillLabel, thrust[0], thrust[1], GOLD, state.usedBoost);
    const [, [ax, ay]] = arrow;
    line(ctx, [...arrow, [ax, ay + 15]], cyber ? `${CYAN}aa` : '#ffc56588', 2);
    line(ctx, [[ax, ay], [ax - 13, ay + 7]], cyber ? `${CYAN}aa` : '#ffc56588', 2);
  }
}

function renderCyberMachinery() {
  const { ferry, bridge, phasePlatforms, phaseSwitches, pads, portals, lasers, fallingIce, exitPlates, barriers } = level;

  // Phase platforms (solid glowing when active, dashed hologram ghost when inactive)
  if (phasePlatforms) {
    for (const p of phasePlatforms) {
      const col = p.phase === 0 ? CYAN : NEON;
      const solid = state.phase === p.phase;
      ctx.save();
      if (solid) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 14;
        ctx.fillStyle = p.phase === 0 ? '#0c435a' : '#5c1444';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#ffffffaa';
        ctx.fillRect(p.x + 2, p.y + 1.5, p.w - 4, 2);
      } else {
        ctx.globalAlpha = 0.45;
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }

  // Phase-toggle energy switches
  if (phaseSwitches) {
    const activeCol = state.phase === 0 ? CYAN : NEON;
    for (const sw of phaseSwitches) {
      const cx = sw.x + sw.w / 2;
      const cy = sw.y + sw.h / 2 - 2 + Math.sin(ambient * 4.5) * 3;
      ctx.fillStyle = '#1b1138';
      ctx.fillRect(sw.x + 3, sw.y + sw.h - 6, sw.w - 6, 6);
      ctx.save();
      ctx.shadowColor = activeCol;
      ctx.shadowBlur = 14;
      ctx.translate(cx, cy);
      ctx.rotate(ambient * 2.1);
      polygon(ctx, [[0, -11], [10, 0], [0, 11], [-10, 0]], activeCol, '#ffffff');
      ctx.restore();
      drawText(state.phase === 0 ? '青→粉' : '粉→青', cx, sw.y - 12, activeCol, 10, 800);
    }
  }

  // Anti-gravity neon jump pad(s)
  if (pads) {
    for (const pad of pads) {
      const cx = pad.x + pad.w / 2;
      const pulse = 0.72 + 0.28 * Math.sin(ambient * 8);
      ctx.save();
      ctx.shadowColor = LIME;
      ctx.shadowBlur = 14;
      ctx.fillStyle = LIME;
      ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
      ctx.strokeStyle = `rgba(34, 255, 153, ${pulse})`;
      ctx.lineWidth = 2;
      const liftOff = (ambient * 26) % 16;
      line(ctx, [[cx - 9, pad.y - 3 - liftOff], [cx, pad.y - 10 - liftOff], [cx + 9, pad.y - 3 - liftOff]], LIME, 2);
      ctx.restore();
    }
  }

  // Paired Quantum Portals
  if (portals) {
    for (const [i, pt] of portals.entries()) {
      const cx = pt.x + pt.w / 2;
      const cy = pt.y + pt.h / 2;
      ctx.save();
      if (state.latched) {
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 18;
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy, pt.w / 2 + 2, pt.h / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `${pt.color}44`;
        ctx.fill();
        ctx.strokeStyle = '#ffffffcc';
        ctx.lineWidth = 1.6;
        const r = 7 + Math.sin(ambient * 7) * 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.65, r * 1.35, ambient * 3, 0, Math.PI * 2);
        ctx.stroke();
        drawText(i === 0 ? '传送 ↑' : '传送出口', cx, pt.y - 12, pt.color, 10, 800);
      } else {
        ctx.strokeStyle = `${pt.color}55`;
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, pt.w / 2, pt.h / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }

  // High-speed neon hover-ferry + mag-rail track
  const trackY = ferry.y + 7;
  ctx.setLineDash([6, 6]);
  line(ctx, [[ferry.x + 8, trackY], [ferry.x + ferry.travel + ferry.w - 8, trackY]], `${CYBER_YEL}aa`, 2);
  ctx.setLineDash([]);
  ctx.save();
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 12;
  renderPlatform({ ...state.ferry, ice: true });
  ctx.fillStyle = NEON;
  ctx.fillRect(state.ferry.x + 8, state.ferry.y + state.ferry.h - 3, 12, 3);
  ctx.fillRect(state.ferry.x + state.ferry.w - 20, state.ferry.y + state.ferry.h - 3, 12, 3);
  ctx.restore();

  // Holographic icy bridge
  if (state.latched) {
    ctx.save();
    ctx.shadowColor = CYAN;
    ctx.shadowBlur = 10;
    renderPlatform(bridge);
    ctx.restore();
  } else {
    ctx.setLineDash([7, 7]);
    line(ctx, [[bridge.x, bridge.y], [bridge.x + bridge.w, bridge.y]], `${CYAN}77`, 2);
    ctx.setLineDash([]);
  }

  // Phase-linked AND timed neon lasers
  for (const l of lasers) {
    const stage = laserStage(l);
    const mid = l.x + l.w / 2;
    const col = l.phaseOnly === 0 ? CYAN : NEON;
    ctx.fillStyle = '#2d1a46';
    ctx.fillRect(l.x - 4, l.y - 5, l.w + 8, 6);
    ctx.fillStyle = stage === 'active' ? '#fff4fc' : stage === 'warning' ? col : `${col}44`;
    ctx.fillRect(l.x, l.y - 2, l.w, 3);
    if (stage === 'warning') {
      const blink = 0.3 + 0.4 * Math.sin(state.motion * 40);
      ctx.setLineDash([5, 5]);
      line(ctx, [[mid, l.y], [mid, l.y + l.h]], `${col}${Math.round(blink * 255).toString(16).padStart(2, '0')}`, 2);
      ctx.setLineDash([]);
      if (l.h > 40) drawText('!', mid, l.y + 18, CYBER_YEL, 14, 900);
    } else if (stage === 'active') {
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 18;
      ctx.fillStyle = col;
      ctx.fillRect(l.x, l.y, l.w, l.h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mid - 2, l.y, 4, l.h);
      ctx.restore();
    } else if (l.phaseOnly !== undefined) {
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.setLineDash([4, 6]);
      line(ctx, [[mid, l.y], [mid, l.y + l.h]], col, 1.5);
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // Spinning patrol saw-drones
  for (const d of cyberDrones()) {
    const cx = d.x + d.w / 2;
    const cy = d.y + d.h / 2;
    const r = d.w / 2;
    const rot = state.motion * 9;
    const blades = Array.from({ length: 12 }, (_, i) => {
      const a = rot + i * Math.PI / 6;
      const len = r * (i % 2 ? 0.65 : 1.24);
      return [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
    });
    ctx.save();
    ctx.shadowColor = NEON;
    ctx.shadowBlur = 14;
    polygon(ctx, blades, '#7d1451', '#ff99cd');
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = CYBER_YEL;
    ctx.fill();
    ctx.restore();
  }

  // EMP magenta-yellow drop spikes
  for (const trap of fallingIce) {
    const spike = fallingIceAt(trap);
    const mid = spike.x + spike.w / 2;
    const floorY = 472;
    ctx.fillStyle = '#3d215c';
    ctx.fillRect(trap.x - 6, trap.y - 6, trap.w + 12, 5);
    if (spike.warning) {
      ctx.fillStyle = '#ff2e9326';
      ctx.fillRect(spike.x - 3, trap.y, spike.w + 6, floorY - trap.y);
      const pulse = 0.62 + 0.3 * Math.sin(state.motion * 30);
      ctx.strokeStyle = `rgba(255, 230, 0, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(spike.x - 5, floorY - 8, spike.w + 10, 6);
      drawText('!', mid, trap.y - 12, CYBER_YEL, 14, 900);
    }
    if (spike.active || spike.warning) {
      ctx.save();
      ctx.shadowColor = NEON;
      ctx.shadowBlur = spike.active ? 14 : 4;
      polygon(ctx, [[spike.x, spike.y], [spike.x + spike.w, spike.y], [mid + 1, spike.y + spike.h]], '#ff6ab5', '#fff4cc');
      polygon(ctx, [[mid - 2, spike.y], [spike.x + spike.w, spike.y], [mid + 1, spike.y + spike.h]], '#a81260');
      ctx.restore();
    }
  }

  // Relay exit plates + countdown bar + barriers
  for (const [index, plate] of exitPlates.entries()) {
    const color = players[index].color;
    renderPlate(plate, state.exitPressed[index] || state.exitPower, color);
    drawStepBadge(index === 1 ? 1 : 2, index === 1 ? '先踩' : '接力', plate.x + plate.w / 2, plate.y + 23, color);
    renderGate(barriers[index], state.exitLift, state.exitPower);
  }
  if (state.charge > 0) {
    const x = exitPlates[0].x;
    const y = exitPlates[0].y - 68;
    ctx.fillStyle = '#120d28';
    ctx.fillRect(x - 6, y - 4, 68, 12);
    ctx.fillStyle = state.charge < 1 ? NEON : LIME;
    ctx.fillRect(x, y, 56 * state.charge / relayWindowSeconds(), 4);
  }
}

function renderTowerMachinery() {
  const { bridge, fallingIce, exitPlates, barriers } = level;
  if (state.latched) {
    renderPlatform(bridge);
  } else {
    ctx.setLineDash([8, 6]);
    line(ctx, [[bridge.x, bridge.y], [bridge.x + bridge.w, bridge.y]], '#e8c4887a', 2);
    ctx.setLineDash([]);
  }

  // Rolling brass clockwork gear on Floor 2
  const gear = towerGearHazard();
  if (gear) {
    const cx = gear.x + gear.w / 2;
    const cy = gear.y + gear.h / 2;
    const r = gear.w / 2;
    const rot = gear.x * 0.14;
    const teeth = Array.from({ length: 16 }, (_, i) => {
      const a = rot + i * Math.PI / 8;
      const len = r * (i % 2 ? 0.78 : 1.18);
      return [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
    });
    ctx.save();
    ctx.shadowColor = BRASS;
    ctx.shadowBlur = 8;
    polygon(ctx, teeth, '#8c6036', BRASS);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = '#252640';
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // Falling golden spire shards on Floor 3
  for (const trap of fallingIce) {
    const shard = fallingIceAt(trap);
    const mid = shard.x + shard.w / 2;
    const floorY = 216;
    ctx.fillStyle = '#605a84';
    ctx.fillRect(trap.x - 6, trap.y - 6, trap.w + 12, 5);
    if (shard.warning) {
      ctx.fillStyle = '#f0c47824';
      ctx.fillRect(shard.x - 3, trap.y, shard.w + 6, floorY - trap.y);
      const pulse = 0.65 + 0.25 * Math.sin(state.motion * 26);
      ctx.strokeStyle = `rgba(240, 196, 120, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(shard.x - 5, floorY - 8, shard.w + 10, 6);
      drawText('!', mid, trap.y - 12, '#ffe0a0', 15, 900);
    }
    if (shard.active || shard.warning) {
      ctx.save();
      ctx.shadowColor = BRASS;
      ctx.shadowBlur = shard.active ? 12 : 4;
      polygon(ctx, [[shard.x, shard.y], [shard.x + shard.w, shard.y], [mid + 1, shard.y + shard.h]], '#f2cb85', '#fff2cf');
      polygon(ctx, [[mid - 2, shard.y], [shard.x + shard.w, shard.y], [mid + 1, shard.y + shard.h]], '#b87f3c');
      ctx.restore();
    }
  }

  exitPlates.forEach((plate, index) => {
    renderPlate(plate, state.exitPressed[index] || state.exitPower, players[index].color);
  });
  for (const barrier of barriers) renderGate(barrier, state.exitLift, state.exitPower);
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
    drawText('!', center, vent.y - 12, '#ffd096', 17, 900);
  } else if (phase === 'active') {
    const jets = ctx.createLinearGradient(0, vent.y, 0, vent.y + vent.h);
    jets.addColorStop(0, '#ff77377d');
    jets.addColorStop(.55, '#ff9349ee');
    jets.addColorStop(1, '#ffda8b');
    polygon(ctx, [[vent.x, vent.y + vent.h], [vent.x + 4, vent.y + 45], [center - 8, vent.y + 12], [center + 1, vent.y], [center + 12, vent.y + 22], [vent.x + vent.w - 3, vent.y + 72], [vent.x + vent.w, vent.y + vent.h]], jets);
    line(ctx, [[center - 4, vent.y + vent.h], [center + 4, vent.y + 57], [center, vent.y + 24]], '#fff0af', 3);
  }

  exitPlates.forEach((plate, index) => {
    const color = players[index].color;
    renderPlate(plate, state.exitPressed[index] || state.exitPower, color);
  });
  for (const barrier of barriers) renderGate(barrier, state.exitLift, state.exitPower);
}

function renderIceMachinery() {
  const { lift, bridge, fallingIce, exitPlates, barriers } = level;
  const raised = gateOpen();
  const cable = raised ? '#98eafe' : '#698e9c';
  for (const x of [lift.x + 15, lift.x + lift.w - 15]) {
    line(ctx, [[x, lift.top - 11], [x, lift.y + 16]], '#0a2637', 7);
    line(ctx, [[x, lift.top - 11], [x, lift.y + 16]], cable, 1.5);
  }
  drawAnimatedWire([[level.plate.x + level.plate.w / 2, level.plate.y + 4], [lift.x - 9, level.plate.y + 4], [lift.x - 9, lift.y + 17]], raised, '#98eafe', 1.5);
  const deck = state.lift;
  renderIcePlatform(deck);
  ctx.fillStyle = state.liftReady ? GOLD : raised ? FROST : '#718994';
  ctx.fillRect(deck.x + 11, deck.y + 8, deck.w - 22, 3);

  if (state.latched) {
    renderIcePlatform(bridge);
  } else {
    ctx.setLineDash([7, 7]);
    line(ctx, [[bridge.x, bridge.y], [bridge.x + bridge.w, bridge.y]], '#b0eeff74', 1.5);
    ctx.setLineDash([]);
  }
  for (const trap of fallingIce) {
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
  }

  for (const [index, plate] of exitPlates.entries()) {
    const color = players[index].color;
    renderPlate(plate, state.exitPressed[index] || state.exitPower, color);
    drawStepBadge(index === 1 ? 1 : 2, index === 1 ? '先踩' : '接力', plate.x + plate.w / 2, plate.y + 23, color);
    renderGate(barriers[index], state.exitLift, state.exitPower);
  }
  if (state.charge > 0) {
    const x = exitPlates[0].x;
    const y = exitPlates[0].y - 71;
    ctx.fillStyle = '#132638';
    ctx.fillRect(x - 6, y - 4, 68, 12);
    ctx.fillStyle = state.charge < 1 ? '#ffae8a' : GOLD;
    ctx.fillRect(x, y, 56 * state.charge / relayWindowSeconds(), 4);
  }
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
  if (naiwa.hanging) drawKeyBadge('W', '跳离', 608, 222, GOLD, false);
  else if (open && !state.latched) drawText('靠近自动抓藤', 608, 222, '#e3efb7cc', 11);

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
  drawAnimatedWire(wire, state.exitPressed[0] || state.exitPower, GOLD, 1.5);
  renderPlate(upper, state.exitPressed[0] || state.exitPower, GOLD);
  renderPlate(lower, state.exitPower, MINT);
  renderGate(barriers[0], state.exitLift, state.exitPower);
  renderGate(barriers[1], state.lowerLift, state.exitPressed[0] || state.exitPower);
  drawStepBadge(1, '开门', upper.x + upper.w / 2, upper.y + 24, GOLD);
  drawStepBadge(2, '放桥', lower.x + lower.w / 2, lower.y + 23, MINT);
}

function renderPlayer(player, index) {
  const center = player.x + player.w / 2;
  const feet = player.y + player.h;
  const moving = player.grounded && Math.abs(player.vx) > 16;
  const ducking = (player === dog && player.h === DOG_DUCK_HEIGHT) || (player === naiwa && player.h === NAIWA_DUCK_HEIGHT);
  const laughing = Boolean(currentSkin.p1.laughSprite) && player === naiwa && player.laugh > 0 && laughImage.complete && laughImage.naturalWidth > 0;
  const reacting = player === dog && dog.react > 0;
  const isActiveSingle = controlMode === 'single' && activePlayer === index;
  const isParkedSingle = controlMode === 'single' && activePlayer !== index && state.mode === 'playing';
  const bob = moving && !ducking ? -Math.abs(Math.sin(player.stride)) * 3.2 : 0;
  const drawH = ducking ? (player === dog ? 21 : Math.round(player.drawH * 0.56)) : player.drawH;
  if (state.mode === 'failed' && state.death === player.label && state.deathClock < .72) return;

  ctx.save();
  const ringR = isActiveSingle ? 22 + Math.sin(ambient * 7) * 2.5 : 19;
  ctx.strokeStyle = player.color;
  ctx.globalAlpha = isActiveSingle ? 0.9 : 0.45;
  ctx.lineWidth = isActiveSingle ? 2.2 : 1.3;
  ctx.beginPath();
  ctx.ellipse(center, feet + 1, ringR, isActiveSingle ? 5.2 : 3.8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = `${player.color}55`;
  ctx.beginPath();
  ctx.ellipse(center, feet + 1, 17, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const haloY = feet - drawH * 0.45;
  const halo = ctx.createRadialGradient(center, haloY, 4, center, haloY, player === dog ? 33 : 35);
  halo.addColorStop(0, `${player.color}${player === dog ? '52' : '30'}`);
  halo.addColorStop(1, `${player.color}00`);
  ctx.fillStyle = halo;
  ctx.fillRect(center - 38, haloY - 38, 76, 76);

  if (laughing) {
    const time = (LAUGH_TIME - player.laugh) * 1000;
    const frame = Math.max(0, Math.min(LAUGH_FRAMES.length - 1, LAUGH_FRAMES.findIndex(end => time < end)));
    ctx.translate(center, feet);
    ctx.scale(-player.face * player.scaleX, player.scaleY);
    ctx.drawImage(laughImage, frame % 4 * 200, Math.floor(frame / 4) * 200, 200, 200, -33, -64, 66, 66);
  } else if (player.image.complete && player.image.naturalWidth > 0) {
    const [x, y, w, h] = player.crop;
    const drawW = (w / h) * player.drawH;
    ctx.translate(center, feet + bob + (player === naiwa && naiwa.hanging ? 12 : 0));
    ctx.scale(player.face * player.scaleX, player.scaleY);
    ctx.rotate(moving && !ducking ? .065 : 0);
    const squash = reacting && !ducking ? Math.sin(dog.react * 48) * 2.5 : 0;
    if (!currentSkin.p1.laughSprite && player === naiwa && player.laugh > 0) {
      const charge = 1 - player.laugh / LAUGH_TIME;
      const pulse = 1 + Math.sin(ambient * 26) * 0.055;
      ctx.scale(pulse, pulse);
      const hx = 12;
      const hy = -drawH * 0.65;
      const gemColors = ['#ffd36e', '#c084fc', '#00f5ff', '#ff3b7f', '#22ff99', '#ff8c3a'];
      ctx.save();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(0, -drawH * 0.48, drawH * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = ambient * 9 + (Math.PI * 2 * i) / 6;
        const rad = 28 * (1 - charge * 0.72);
        const ox = hx + Math.cos(ang) * rad;
        const oy = hy + Math.sin(ang) * rad;
        ctx.fillStyle = gemColors[i];
        ctx.shadowColor = gemColors[i];
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(ox, oy, 2.8 + charge * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (charge > 0.55) {
        const flashR = (charge - 0.55) / 0.45 * 8;
        ctx.fillStyle = '#fff7d6';
        ctx.shadowColor = '#ffd36e';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(hx, hy, flashR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.shadowColor = '#ffd386';
      ctx.shadowBlur = 12;
    } else if (player === dog) {
      ctx.shadowColor = MINT;
      ctx.shadowBlur = 10;
    }
    ctx.drawImage(player.image, x, y, w, h, -drawW / 2 - (player === naiwa && naiwa.hanging ? 12 : 0), -drawH - squash, drawW, drawH + squash);
    ctx.shadowBlur = 0;
  } else {
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.ellipse(center, feet - 17 + bob, 18, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (player === naiwa && naiwa.laugh > 0) {
    const ratio = 1 - naiwa.laugh / LAUGH_TIME;
    ctx.fillStyle = '#0f1c1d';
    ctx.fillRect(center - 19, feet + 6, 38, 6);
    ctx.fillStyle = GOLD;
    ctx.fillRect(center - 18, feet + 7, 36 * ratio, 4);
  }

  const top = feet + bob - drawH - (ducking ? 6 : 8);
  if (!(player === naiwa && naiwa.hanging)) {
    if (isParkedSingle) {
      const holdingPlate = Boolean(level.plate && (level.plateOwner ?? 1) === index && isOn(player, level.plate))
        || Boolean(level.exitPlates ? isOn(player, level.exitPlates[index]) : false);
      const tag = (state.ridingDog && player === dog) ? '托举中' : holdingPlate ? '压板中' : '待命';
      const tagColor = holdingPlate ? player.color : '#a4b4af';
      ctx.save();
      ctx.font = '700 10px "Microsoft YaHei UI", "PingFang SC", sans-serif';
      const tw = ctx.measureText(tag).width + 10;
      ctx.fillStyle = '#0e191bd9';
      ctx.strokeStyle = `${tagColor}99`;
      ctx.lineWidth = 1;
      drawRoundRectPath(ctx, center - tw / 2, top - 16, tw, 15, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = tagColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, center, top - 8.2);
      ctx.restore();
    } else {
      const chevronSize = isActiveSingle ? 5.5 : 4;
      polygon(ctx, [[center - chevronSize, top - chevronSize], [center + chevronSize, top - chevronSize], [center, top + 2]], player.color);
      if (player === naiwa && !level.noBoost && !naiwa.spentBoost && !naiwa.hanging && naiwa.laugh <= 0) {
        ctx.fillStyle = '#fff3be';
        ctx.beginPath();
        ctx.arc(center + 9, top - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (reacting) {
    const y = feet - drawH * .64;
    const x = center + player.face * 23;
    line(ctx, [[x, y - 3], [x + player.face * 7, y - 8]], MINT, 2);
    line(ctx, [[x + player.face * 2, y + 2], [x + player.face * 10, y + 2]], MINT, 2);
  }
}

function render() {
  ctx.save();
  try {
    // Camera zoom/follow transform + screen shake
    const sx = state.shake > 0 ? (Math.random() * 2 - 1) * state.shakeMag * Math.min(1, state.shake / 0.16) : 0;
    const sy = state.shake > 0 ? (Math.random() * 2 - 1) * state.shakeMag * Math.min(1, state.shake / 0.16) : 0;
    const effZoom = camera.zoom * (state.shake > 0 ? 1.014 : 1);
    ctx.translate(canvas.width / 2 + sx, canvas.height / 2 + sy);
    ctx.scale(effZoom, effZoom);
    ctx.translate(-camera.x, -camera.y);

  ctx.drawImage(background, 0, 0);
  if (level.space) renderSpaceCosmos();
  if (level.cyber) renderCyberTraffic();
  for (let i = 0; i < 39; i++) {
    const x = 55 + ((i * 139.19 + ambient * (3 + i % 4)) % 1090);
    const y = level.lift ? 45 + (i * 73 + ambient * (8 + i % 17)) % 463 : level.ferry ? 120 + ((i * 79 + 360 - (ambient * (15 + i % 8)) % 360) % 360) : 113 + ((i * 67.41 + 7 * Math.sin(ambient + i)) % 353);
    const size = i % 4 === 0 ? 2.2 : 1.3;
    ctx.fillStyle = level.space ? (['#fde68acc', '#c084fccc', '#7dd3fccc', '#ffffffaa'][i % 4]) : level.cyber ? ([`${CYAN}cc`, `${NEON}bb`, `${CYBER_YEL}aa`, `${LIME}aa`][i % 4]) : level.towerGear ? (i % 4 === 0 ? '#f0c47888' : '#a49bc948') : level.vine ? (i % 4 === 0 ? '#fbdd8ba1' : '#c4d87a55') : level.lift ? (i % 4 === 0 ? '#e2f8ff93' : '#94d6ef5d') : level.ferry ? (i % 4 === 0 ? '#ffbe7baf' : '#ed783066') : (i % 4 === 0 ? '#e1d39c42' : '#abcdb231');
    ctx.fillRect(x, y, size, size);
  }
  for (const pool of level.pools) renderPool(pool);
  for (const platform of level.platforms) {
    if (level.vine) renderForestPlatform(platform);
    else if (level.lift) renderIcePlatform(platform);
    else renderPlatform(platform);
  }
  renderTunnel();
  if (level.space) renderSpaceMachinery();
  else if (level.cyber) renderCyberMachinery();
  else if (level.ferry) renderLavaMachinery();
  if (level.lift) renderIceMachinery();
  if (level.vine) renderForestMachinery();
  if (level.towerGear) renderTowerMachinery();
  level.exits.forEach(renderExit);
  renderMechanism();
  renderCheckpointLanterns();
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
  players.forEach((p, idx) => renderPlayer(p, idx));
  for (const wv of snapWaves) {
    const ratio = Math.max(0, wv.life / wv.maxLife);
    ctx.save();
    ctx.globalAlpha = ratio * 0.92;
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 6 * ratio + 1.5;
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fff6c2';
    ctx.lineWidth = 2.6 * ratio + 0.8;
    ctx.shadowColor = '#ffd36e';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(wv.x, wv.y, wv.r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    if (ratio > 0.45) {
      const starR = (1 - (ratio - 0.45) / 0.55) * 26 + 10;
      ctx.strokeStyle = '#fff8dc';
      ctx.lineWidth = 2.4;
      line(ctx, [[wv.x - starR, wv.y], [wv.x + starR, wv.y]], '#fff8dc', 2.4);
      line(ctx, [[wv.x, wv.y - starR], [wv.x, wv.y + starR]], '#fff8dc', 2.4);
    }
    ctx.restore();
  }
  for (const particle of particles) {
    ctx.globalAlpha = Math.min(1, particle.life * 3);
    ctx.fillStyle = particle.color;
    if (particle.smoke) {
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 3 + (1 - particle.life) * 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (particle.spark) {
      const sr = 3.2 + Math.min(2.2, particle.life * 4);
      ctx.save();
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 8;
      polygon(ctx, [[particle.x, particle.y - sr], [particle.x + sr * 0.72, particle.y], [particle.x, particle.y + sr], [particle.x - sr * 0.72, particle.y]], particle.color);
      ctx.restore();
    } else {
      ctx.fillRect(particle.x, particle.y, 3, 3);
    }
  }
  ctx.globalAlpha = 1;
  for (const c of callouts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (c.life / c.maxLife) * 1.4);
    ctx.font = '800 13px "Microsoft YaHei UI", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#0d1517cc';
    ctx.strokeText(c.text, c.x, c.y);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, c.x, c.y);
    ctx.restore();
  }
  } finally {
    ctx.restore();
  }

  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255, 92, 68, ${Math.min(0.28, state.flash)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function triggerJump(index) {
  if (state.mode === 'failed' && state.deathClock < 0.70) {
    reset(true);
    return;
  }
  if (state.mode !== 'playing') return;
  state.started = true;
  if (index === 0 && naiwa.hanging) {
    releaseVine();
    return;
  }
  players[index].buffer = .12;
}

window.addEventListener('keydown', event => {
  unlockAudio();
  if (event.target === ui['level-select']) return;
  if (event.code === 'KeyM' && !event.repeat) {
    setMuted(!muted);
    return;
  }
  if (event.code === 'KeyC' && !event.repeat) {
    setCameraMode(cameraMode === 'follow' ? 'full' : 'follow');
    return;
  }
  if (event.code === 'KeyK' && !event.repeat) {
    unlockAudio();
    cycleSkin();
    return;
  }
  if (state.mode === 'failed' && state.deathClock < 0.70 && !event.repeat && (movementKeys.has(event.code) || event.code === 'Space' || event.code === 'KeyR')) {
    event.preventDefault();
    reset(true);
    return;
  }
  if (controlMode === 'single' && (event.code === 'Tab' || event.code === 'Space')) {
    event.preventDefault();
    if (!event.repeat && state.mode === 'playing') switchActivePlayer();
    return;
  }
  if (event.code === 'KeyF' || event.code === 'ArrowDown' || event.code === 'KeyS') {
    event.preventDefault();
    if (state.mode !== 'playing') return;
    state.started = true;
    if (event.code === 'KeyS') {
      keysHeld.add('KeyS');
      return;
    }
    if (controlMode === 'single') {
      if (activePlayer === 0 && event.code === 'KeyF' && !event.repeat) startBoost();
      else if (activePlayer === 1 || level.noBoost) keysHeld.add(event.code);
    } else {
      if (event.code === 'ArrowDown') keysHeld.add(event.code);
      if (event.code === 'KeyF' && !event.repeat) startBoost();
    }
    return;
  }
  if (movementKeys.has(event.code)) {
    event.preventDefault();
    if (state.mode !== 'playing') return;
    keysHeld.add(event.code);
    state.started = true;
    if (!event.repeat) {
      if (controlMode === 'single') {
        if (event.code === 'KeyW' || event.code === 'ArrowUp') triggerJump(activePlayer);
      } else {
        const jumperIndex = players.findIndex(player => player.jump === event.code);
        if (jumperIndex >= 0) triggerJump(jumperIndex);
      }
    }
  }
  if (event.repeat) return;
  if (event.code === 'KeyR') reset();
  if (event.code === 'KeyP' || event.code === 'Escape') togglePause();
});
window.addEventListener('keyup', event => keysHeld.delete(event.code));
window.addEventListener('blur', clearInputs);
window.addEventListener('orientationchange', () => {
  clearInputs();
  requestAnimationFrame(syncCanvasViewport);
});
window.addEventListener('resize', () => {
  if (touchActive.size > 0) clearTouchInputs();
  syncCanvasViewport();
});
if (typeof ResizeObserver === 'function' && ui.playfield) {
  new ResizeObserver(() => syncCanvasViewport()).observe(ui.playfield);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) clearInputs(); });

// Triple-safety multi-touch controls (anti-stuck-key on window release & touchend)
function applyTouchAction(pointerId, action) {
  const prev = touchActive.get(pointerId);
  if (prev === action) return;
  touchActive.set(pointerId, action);
  syncPressedButtons();
  if (!action) return;
  if (state.mode === 'failed' && state.deathClock < 0.70 && action.includes('jump')) {
    reset(true);
    return;
  }
  if (state.mode !== 'playing') return;
  state.started = true;
  if (action === 'switch') {
    switchActivePlayer();
  } else if (action === 'single-jump') {
    triggerJump(activePlayer);
  } else if (action === 'p1-jump') {
    triggerJump(0);
  } else if (action === 'p2-jump') {
    triggerJump(1);
  } else if (action === 'p1-skill') {
    if (!level.noBoost) startBoost();
  } else if (action === 'single-skill' && activePlayer === 0) {
    if (!level.noBoost) startBoost();
  }
}

function releasePointer(pointerId) {
  touchDpad.delete(pointerId);
  if (touchActive.has(pointerId)) {
    touchActive.delete(pointerId);
    syncPressedButtons();
  }
}

// Nuclear anti-selection, anti-mistap & anti-zoom shield across mobile browsers
for (const evName of ['contextmenu', 'selectstart', 'dragstart', 'dblclick']) {
  document.addEventListener(evName, event => {
    if (event.target?.closest?.('.stage') || event.target === document.body) {
      event.preventDefault();
    }
  }, true);
}
for (const evName of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(evName, event => {
    event.preventDefault();
  }, { passive: false });
}
document.addEventListener('touchmove', event => {
  if (event.touches.length > 1 && !event.target?.closest?.('select')) {
    event.preventDefault();
  }
}, { passive: false });
let lastTouchEndAt = 0;
document.addEventListener('touchend', event => {
  const now = Date.now();
  if (
    event.touches.length === 0 &&
    now - lastTouchEndAt <= 350 &&
    !event.target?.closest?.('button, select, a, input, textarea')
  ) {
    event.preventDefault();
  }
  lastTouchEndAt = now;
}, { passive: false });
document.addEventListener('selectionchange', () => {
  if (touchActive.size > 0 || document.body.classList.contains('touch-ui') || isCoarsePointer) {
    window.getSelection?.()?.removeAllRanges?.();
  }
});

canvas.addEventListener('touchstart', event => {
  unlockAudio();
  event.preventDefault();
}, { passive: false });
canvas.addEventListener('touchmove', event => {
  event.preventDefault();
}, { passive: false });
canvas.addEventListener('touchend', event => {
  event.preventDefault();
}, { passive: false });

for (const evName of ['touchstart', 'touchmove', 'touchend']) {
  ui['touch-controls'].addEventListener(evName, event => {
    event.preventDefault();
  }, { passive: false });
}

ui['touch-controls'].addEventListener('pointerdown', event => {
  unlockAudio();
  const btn = event.target.closest('.touch-btn');
  if (!btn) return;
  event.preventDefault();
  try { btn.setPointerCapture?.(event.pointerId); } catch {}
  const dpad = btn.closest('[data-dpad]');
  if (dpad && btn.classList.contains('touch-dir')) {
    const prefix = btn.dataset.touch.split('-')[0];
    touchDpad.set(event.pointerId, { dpad, prefix });
  }
  applyTouchAction(event.pointerId, btn.dataset.touch);
});

window.addEventListener('pointermove', event => {
  const drag = touchDpad.get(event.pointerId);
  if (!drag) return;
  const rect = drag.dpad.getBoundingClientRect();
  const mid = rect.left + rect.width / 2;
  if (Math.abs(event.clientX - mid) < 5) return;
  const side = event.clientX < mid ? 'left' : 'right';
  applyTouchAction(event.pointerId, `${drag.prefix}-${side}`);
});

for (const evName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  window.addEventListener(evName, event => releasePointer(event.pointerId), { passive: true });
}
for (const evName of ['touchend', 'touchcancel']) {
  window.addEventListener(evName, event => {
    if (event.touches.length === 0 && (touchActive.size > 0 || touchDpad.size > 0)) {
      clearTouchInputs();
    }
  }, { passive: true });
}

// Fullscreen toggle (auto-hides if unsupported, e.g. iOS Safari non-PWA)
const canFullscreen = Boolean(document.fullscreenEnabled || document.documentElement.webkitRequestFullscreen);
if (!canFullscreen) {
  ui.fullscreen.hidden = true;
} else {
  const updateFullscreenLabel = () => {
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    ui['fullscreen-label'].textContent = isFs ? '退出' : '全屏';
  };
  ui.fullscreen.addEventListener('click', () => {
    unlockAudio();
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    if (isFs) {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    } else {
      const target = document.documentElement;
      (target.requestFullscreen || target.webkitRequestFullscreen)?.call(target)?.catch?.(() => {});
    }
  });
  document.addEventListener('fullscreenchange', updateFullscreenLabel);
  document.addEventListener('webkitfullscreenchange', updateFullscreenLabel);
}

ui['level-select'].addEventListener('change', event => {
  selectLevel(Number(event.target.value));
  event.target.blur();
});
ui['skin-toggle'].addEventListener('click', () => {
  unlockAudio();
  cycleSkin();
});
ui['mode-toggle'].addEventListener('click', () => {
  unlockAudio();
  setControlMode(controlMode === 'single' ? 'dual' : 'single');
});
ui['cam-toggle'].addEventListener('click', () => {
  unlockAudio();
  setCameraMode(cameraMode === 'follow' ? 'full' : 'follow');
});
ui.mute.addEventListener('click', () => {
  unlockAudio();
  setMuted(!muted);
});
ui.pause.addEventListener('click', () => {
  unlockAudio();
  togglePause();
});
ui.restart.addEventListener('click', () => {
  unlockAudio();
  reset();
});
ui['card-p1'].addEventListener('click', () => {
  unlockAudio();
  if (controlMode === 'single') switchActivePlayer(0);
});
ui['card-p2'].addEventListener('click', () => {
  unlockAudio();
  if (controlMode === 'single') switchActivePlayer(1);
});
ui['overlay-share'].addEventListener('click', async () => {
  unlockAudio();
  const s = getCampaignSummary();
  const text = `我在《${currentSkin.gameTitle}》拿下 ${s.totalStars}/${s.maxStars} ★（称号：${s.rankTitle}，总最佳 ${formatTime(s.totalBestTime)}）！来挑战我的纪录：https://naiwa.dawanghua.ccwu.cc/`;
  let copied = false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      copied = true;
    }
  } catch {}
  if (!copied) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    try { copied = document.execCommand('copy'); } catch {}
    ta.remove();
  }
  ui['overlay-share'].textContent = copied ? '已复制 ✓' : '请手动截图分享';
  setTimeout(() => { ui['overlay-share'].textContent = '复制战绩'; }, 1800);
});
ui['overlay-secondary'].addEventListener('click', () => {
  unlockAudio();
  reset();
});
ui['overlay-action'].addEventListener('click', () => {
  unlockAudio();
  if (state.mode === 'paused') togglePause();
  if (state.mode === 'won') selectLevel(levels[levelIndex + 1] ? levelIndex + 1 : levelIndex);
});

setMuted(muted);
syncControlModeUI();
refreshLevelOptions();
const requestedLevel = Number(queryParams.get('level')) - 1;
selectLevel(levels[requestedLevel] ? requestedLevel : 0);
applySkin(currentSkin.id, false);
syncCanvasViewport();
requestAnimationFrame(syncCanvasViewport);

let previous;
let lag = 0;
function frame(timestamp) {
  requestAnimationFrame(frame);
  try {
    if (previous !== undefined) lag += Math.min((timestamp - previous) / 1000, .07);
    previous = timestamp;
    while (lag >= STEP) {
      update(STEP);
      lag -= STEP;
    }
    render();
  } catch (err) {
    console.error('Frame error:', err);
  }
}
requestAnimationFrame(frame);
