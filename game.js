const TILE = 16;
const COLS = 16;
const ROWS = 12;
const HUD = 16;
const W = COLS * TILE;
const H = ROWS * TILE + HUD;
const STEP_MS = 1000 / 60;
const HALO_SCORE = 1000;

const POINTS = {
  squirrel: 100,
  burglar: 500,
  scareBurglar: 25,
  goodSniff: 15,
  nap: 1,
  trampleGarden: -10,
  trampleTomato: -20,
  digGrass: -15,
  digGarden: -25,
  digAgain: -5,
  nuisanceBark: -10,
  robbed: -200,
};

// F fence, G gate, T tree, P plants, M tomatoes, H house, D back door, . grass
const MAP = [
  'FFFFFFFGGFFFFFFF',
  'T..............T',
  '................',
  '.PP..........PP.',
  '.PP..........PP.',
  '.PP...MMMM...PP.',
  '.PP...MMMM...PP.',
  '.PP..........PP.',
  '.PP..........PP.',
  '................',
  '................',
  'HHHHHHHDDHHHHHHH',
];
const SOLID = 'FGHDT';

const TREES = [{ x: 8, y: 22 }, { x: W - 8, y: 22 }];
const GATE_X = 8 * TILE;

const PALETTE = {
  k: '#121218', g: '#3a3a48', w: '#f2f2f2', p: '#ff7fa0', e: '#f0dcb0', n: '#000000',
  b: '#8a5a2b', t: '#c99a6b', s: '#f0c090', y: '#e0c050', j: '#2a3a7a', h: '#ffe14d',
};

const DOG_BODY = [
  '................',
  '...........kkk..',
  '..........kkkkk.',
  '.........kkkekkk',
  '.........kkkkkkn',
  'k........gkkkkk.',
  '.k.kkkkkkkkkkp..',
  '..kkkkkkkkkkw...',
  '..kgkkkkkkkkw...',
  '..kkkkkkkkkk....',
];

const ART = {
  dogA: [...DOG_BODY, '..k.k....k.k....', '..k.k....k.k....'],
  dogB: [...DOG_BODY, '..kk......kk....', '.k..k....k..k...'],
  dogNap: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '.....kkkkkk.....',
    '...kkkkkkkkkk...',
    '..kkgkkkkkkkkk..',
    '.kkkkkkkkkkkkkk.',
    'kkkkkkkkkkkkkkkn',
    '.kkkkkkkkkkkkkk.',
    '..k.........kk..',
  ],
  squirrel: [
    '.tt.....',
    'tttt....',
    'tt....b.',
    't....bbn',
    '.bbbbbbb',
    'bbbbbbb.',
    '.b.b..b.',
    '........',
  ],
  burglar: [
    '....kkkk....',
    '...kkkkkk...',
    '...ssssss...',
    '...kwkkwk...',
    '...ssssss...',
    '....ssss....',
    '..wkwkwkwk..',
    '.swkwkwkwks.',
    '.s.wkwkwk.s.',
    '.s.wkwkwkyyy',
    '...jjjjjjyyy',
    '...jj..jjyyy',
    '...jj..jj...',
    '...jj..jj...',
    '..kkk..kkk..',
    '............',
  ],
  halo: ['.hhhhhh.', 'h......h', '.hhhhhh.'],
};

function bake(rows, flip) {
  const c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = PALETTE[ch];
    g.fillRect(flip ? c.width - 1 - x : x, y, 1, 1);
  }));
  return c;
}

const SPR = Object.fromEntries(
  Object.entries(ART).map(([name, rows]) => [name, { R: bake(rows, false), L: bake(rows, true) }]),
);

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const bg = document.createElement('canvas');
bg.width = W;
bg.height = ROWS * TILE;
const bctx = bg.getContext('2d');

let audio;
function beep(freq, dur = 0.08, type = 'square', vol = 0.06, slideTo = 0) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch {}
}
const tune = (notes, step = 0.09) => notes.forEach((f, i) => setTimeout(() => beep(f, step), i * step * 1000));

const SFX = {
  bark: () => { beep(320, 0.07, 'square', 0.08, 160); setTimeout(() => beep(300, 0.09, 'square', 0.08, 130), 90); },
  sniff: () => beep(1400, 0.03, 'triangle', 0.04),
  good: () => tune([523, 659, 784]),
  great: () => tune([523, 659, 784, 1047, 784, 1047], 0.08),
  bad: () => beep(140, 0.25, 'sawtooth', 0.06, 60),
  alarm: () => tune([880, 660, 880, 660], 0.12),
  angel: () => tune([784, 988, 1175, 1568, 1175, 1568, 2093], 0.12),
};

let state;
function reset() {
  state = {
    score: 0,
    tick: 0,
    paused: false,
    tiles: MAP.map(row => [...row]),
    bgDirty: true,
    dog: { x: 120, y: 140, dir: 1, mode: 'idle', timer: 0, walk: 0, sprinting: false, barkCooldown: 0, barkAnim: 0, barks: [], napTicks: 0 },
    squirrels: [],
    burglar: null,
    spots: [],
    floats: [],
    particles: [],
    banner: null,
    haloEarned: false,
    nextSquirrel: 180,
    nextBurglar: 1200,
    nextSpot: 90,
  };
}

const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function tileAt(px, py) {
  const c = Math.floor(px / TILE);
  const r = Math.floor(py / TILE);
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return 'F';
  return state.tiles[r][c];
}

function setTile(px, py, ch) {
  state.tiles[Math.floor(py / TILE)][Math.floor(px / TILE)] = ch;
  state.bgDirty = true;
}

const dogBox = d => ({ x: d.x + 2, y: d.y + 3, w: 12, h: 9 });
const dogBlocked = (x, y) =>
  [[x + 3, y + 7], [x + 12, y + 7], [x + 3, y + 11], [x + 12, y + 11]].some(([px, py]) => SOLID.includes(tileAt(px, py)));

function say(text, x, y, color = '#ffffff') {
  state.floats.push({ text, x, y, color, t: 70 });
}

function award(n, label, x, y) {
  state.score += n;
  say(`${label} ${n > 0 ? '+' : ''}${n}`, x, y, n > 0 ? '#ffe14d' : '#ff5a5a');
}

function banner(text, t = 120) {
  state.banner = { text, t };
}

function moveToward(e, tx, ty, speed) {
  const dx = tx - e.x;
  const dy = ty - e.y;
  const len = Math.hypot(dx, dy);
  if (len <= speed) {
    e.x = tx;
    e.y = ty;
  } else {
    e.x += (dx / len) * speed;
    e.y += (dy / len) * speed;
  }
  if (Math.abs(dx) > 0.5) e.dir = Math.sign(dx);
}

const held = new Set();
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k.startsWith('arrow') || k === ' ') e.preventDefault();
  held.add(k);
  if (e.repeat) return;
  if (k === 'r') return reset();
  if (k === 'p') state.paused = !state.paused;
  if (state.paused) return;
  if (k === 'b') bark();
  if (k === 's') startAction('sniff', 45);
  if (k === 'd') startAction('dig', 40);
  if (k === 'n') toggleNap();
});
addEventListener('keyup', e => held.delete(e.key.toLowerCase()));
addEventListener('blur', () => held.clear());

const busy = d => d.mode === 'sniff' || d.mode === 'dig';

function bark() {
  const d = state.dog;
  if (d.barkCooldown > 0 || busy(d)) return;
  if (d.mode === 'nap') d.mode = 'idle';
  d.barkCooldown = 20;
  d.barkAnim = 12;
  SFX.bark();

  const cx = d.x + 8;
  const cy = d.y + 6;
  let hadTarget = false;

  const b = state.burglar;
  if (b && dist(cx, cy, b.x + 6, b.y + 8) < 72) {
    hadTarget = true;
    if (b.frozen <= 0) {
      b.frozen = 90;
      award(POINTS.scareBurglar, 'SCARED', b.x + 6, b.y - 6);
    }
  }
  for (const s of state.squirrels) {
    if (dist(cx, cy, s.x, s.y) < 64) {
      hadTarget = true;
      s.scared = 60;
    }
  }

  d.barks = d.barks.filter(t => state.tick - t < 300);
  d.barks.push(state.tick);
  if (!hadTarget && d.barks.length > 3) {
    award(POINTS.nuisanceBark, 'HUSH', cx, cy - 10);
    SFX.bad();
    d.barks = [];
  }
}

function startAction(mode, frames) {
  const d = state.dog;
  if (busy(d)) return;
  d.mode = mode;
  d.timer = frames;
}

function toggleNap() {
  const d = state.dog;
  if (busy(d)) return;
  if (d.mode === 'nap') {
    d.mode = 'idle';
    return;
  }
  d.mode = 'nap';
  d.napTicks = 0;
}

function finishAction() {
  const d = state.dog;
  const fx = d.x + 8;
  const fy = d.y + 10;

  if (d.mode === 'sniff') {
    const i = state.spots.findIndex(s => dist(fx, fy, s.x, s.y) < 20);
    if (i >= 0) {
      const [spot] = state.spots.splice(i, 1);
      award(POINTS.goodSniff, 'GOOD SMELL', spot.x, spot.y - 10);
      SFX.good();
    } else {
      say('sniff...', fx, fy - 14);
    }
  }

  if (d.mode === 'dig') {
    const t = tileAt(fx, fy);
    if (t === '.') {
      setTile(fx, fy, 'h');
      award(POINTS.digGrass, 'HOLE', fx, fy - 14);
    } else if (t === 'P' || t === 'M') {
      setTile(fx, fy, 'x');
      award(POINTS.digGarden, 'GARDEN', fx, fy - 14);
    } else {
      award(POINTS.digAgain, 'DIRT', fx, fy - 14);
    }
    SFX.bad();
  }

  d.mode = 'idle';
}

function trample() {
  const d = state.dog;
  const fx = d.x + 8;
  const fy = d.y + 10;
  const t = tileAt(fx, fy);
  if (t === 'P') {
    setTile(fx, fy, 'x');
    award(POINTS.trampleGarden, 'PLANTS', fx, fy - 14);
    SFX.bad();
  } else if (t === 'M') {
    setTile(fx, fy, 'x');
    award(POINTS.trampleTomato, 'TOMATOES', fx, fy - 14);
    SFX.bad();
  }
}

function updateDog() {
  const d = state.dog;
  d.barkCooldown = Math.max(0, d.barkCooldown - 1);
  const dx = (held.has('arrowright') ? 1 : 0) - (held.has('arrowleft') ? 1 : 0);
  const dy = (held.has('arrowdown') ? 1 : 0) - (held.has('arrowup') ? 1 : 0);

  if (d.mode === 'nap') {
    if (!dx && !dy) {
      d.napTicks++;
      if (d.napTicks % 120 === 0) award(POINTS.nap, 'Zzz', d.x + 12, d.y + 2);
      return;
    }
    d.mode = 'idle';
  }

  if (busy(d)) {
    d.timer--;
    if (d.mode === 'sniff' && d.timer % 12 === 0) SFX.sniff();
    if (d.mode === 'dig' && state.tick % 3 === 0) dirt(d.x + 8, d.y + 11, '#6b4423');
    if (d.timer <= 0) finishAction();
    return;
  }

  d.sprinting = held.has('shift') && (dx !== 0 || dy !== 0);
  if (!dx && !dy) {
    d.mode = 'idle';
    return;
  }

  const speed = d.sprinting ? 1.9 : 1;
  const len = Math.hypot(dx, dy);
  const mx = (dx / len) * speed;
  const my = (dy / len) * speed;
  if (!dogBlocked(d.x + mx, d.y)) d.x += mx;
  if (!dogBlocked(d.x, d.y + my)) d.y += my;
  if (dx) d.dir = dx;
  d.mode = 'walk';
  d.walk++;
  if (d.sprinting && state.tick % 5 === 0) dirt(d.x + (d.dir > 0 ? 2 : 14), d.y + 11, '#c8d8a0');
  trample();
}

function randomYardPoint() {
  return { x: 24 + Math.random() * (W - 48), y: 30 + Math.random() * 130 };
}

function spawnSquirrel() {
  const home = TREES[Math.floor(Math.random() * TREES.length)];
  const target = randomYardPoint();
  state.squirrels.push({ x: home.x, y: home.y, home, dir: 1, life: 0, scared: 0, tx: target.x, ty: target.y });
}

function updateSquirrels() {
  const d = state.dog;
  const awake = d.mode !== 'nap';
  const dcx = d.x + 8;
  const dcy = d.y + 8;

  for (const s of state.squirrels) {
    s.life++;
    s.scared = Math.max(0, s.scared - 1);
    const near = dist(dcx, dcy, s.x, s.y);

    if ((awake && near < 44) || s.scared) {
      const away = near || 1;
      const jitter = Math.sin(s.life / 9) * 20;
      moveToward(s, s.x + ((s.x - dcx) / away) * 30 + jitter, s.y + ((s.y - dcy) / away) * 30 - jitter, s.scared ? 1.7 : 1.5);
    } else if (s.life > 600) {
      moveToward(s, s.home.x, s.home.y, 1.3);
      if (dist(s.x, s.y, s.home.x, s.home.y) < 2) {
        s.gone = true;
        say('got away', s.x + (s.home.x < W / 2 ? 20 : -20), s.y + 4);
      }
    } else {
      if (dist(s.x, s.y, s.tx, s.ty) < 3) {
        const next = randomYardPoint();
        s.tx = next.x;
        s.ty = next.y;
      }
      moveToward(s, s.tx, s.ty, 0.7);
    }

    s.x = clamp(s.x, 4, W - 4);
    s.y = clamp(s.y, 20, ROWS * TILE - 20);

    if (!s.gone && awake && overlap(dogBox(d), { x: s.x - 4, y: s.y - 3, w: 8, h: 6 })) {
      s.gone = true;
      award(POINTS.squirrel, 'SQUIRREL', s.x, s.y - 12);
      SFX.great();
    }
  }
  state.squirrels = state.squirrels.filter(s => !s.gone);
}

function spawnBurglar() {
  state.burglar = {
    x: GATE_X - 6,
    y: -4,
    dir: 1,
    frozen: 0,
    step: 0,
    path: [
      { x: 30 + Math.random() * (W - 72), y: 88 },
      { x: GATE_X - 6, y: ROWS * TILE - 24 },
    ],
  };
  banner('INTRUDER!');
  SFX.alarm();
}

function updateBurglar() {
  const b = state.burglar;
  if (!b) return;
  const d = state.dog;

  if (b.frozen > 0) {
    b.frozen--;
  } else {
    const p = b.path[b.step];
    moveToward(b, p.x, p.y, 0.4);
    if (b.x === p.x && b.y === p.y && ++b.step >= b.path.length) {
      award(POINTS.robbed, 'ROBBED', b.x + 6, b.y - 6);
      banner('BURGLAR GOT IN!');
      SFX.bad();
      state.burglar = null;
      return;
    }
  }

  if (d.mode !== 'nap' && overlap(dogBox(d), { x: b.x + 2, y: b.y + 2, w: 8, h: 14 })) {
    award(POINTS.burglar, 'GOTCHA', b.x + 6, b.y - 6);
    banner('BURGLAR CAUGHT!');
    SFX.great();
    state.burglar = null;
  }
}

function spawnSpot() {
  for (let tries = 0; tries < 20; tries++) {
    const p = randomYardPoint();
    if (tileAt(p.x, p.y) === '.' && !state.spots.some(s => dist(s.x, s.y, p.x, p.y) < 40)) {
      state.spots.push(p);
      return;
    }
  }
}

function updateSpawns() {
  if (--state.nextSquirrel <= 0) {
    if (state.squirrels.length < 2) spawnSquirrel();
    state.nextSquirrel = 300 + Math.random() * 300;
  }
  if (!state.burglar && --state.nextBurglar <= 0) {
    spawnBurglar();
    state.nextBurglar = 1500 + Math.random() * 900;
  }
  if (--state.nextSpot <= 0) {
    if (state.spots.length < 2) spawnSpot();
    state.nextSpot = 360;
  }
}

function dirt(x, y, color) {
  state.particles.push({ x, y, vx: (Math.random() - 0.5) * 1.5, vy: -1 - Math.random(), t: 20, color });
}

function updateEffects() {
  for (const f of state.floats) { f.t--; f.y -= 0.35; }
  state.floats = state.floats.filter(f => f.t > 0);
  for (const p of state.particles) { p.t--; p.x += p.vx; p.y += p.vy; p.vy += 0.15; }
  state.particles = state.particles.filter(p => p.t > 0);
  if (state.banner && --state.banner.t <= 0) state.banner = null;
  if (state.dog.barkAnim > 0) state.dog.barkAnim--;
}

function update() {
  state.tick++;
  updateDog();
  updateSquirrels();
  updateBurglar();
  updateSpawns();
  updateEffects();
  if (state.score >= HALO_SCORE && !state.haloEarned) {
    state.haloEarned = true;
    banner('DOGGY ANGEL!', 240);
    SFX.angel();
  }
}

function px(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

function blob(g, cx, cy, r, color) {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r + r) px(g, cx + x, cy + y, 1, 1, color);
}

function hash(...nums) {
  let h = 2166136261;
  for (const n of nums) h = Math.imul(h ^ n, 16777619);
  return h >>> 0;
}

function grass(g, x, y, c, r) {
  px(g, x, y, 16, 16, '#5aa83c');
  for (let i = 0; i < 8; i++) {
    const h = hash(c, r, i);
    px(g, x + (h % 16), y + ((h >> 5) % 15), 1, 2, i % 3 ? '#4a9430' : '#7cc850');
  }
}

function soil(g, x, y, c, r, base = '#7a4e2a') {
  px(g, x, y, 16, 16, base);
  for (let i = 0; i < 6; i++) {
    const h = hash(c, r, i, 7);
    px(g, x + (h % 15), y + ((h >> 4) % 16), 2, 1, '#5e3a1e');
  }
}

function house(g, x, y) {
  px(g, x, y, 16, 16, '#d9c7a5');
  for (let i = 3; i < 16; i += 4) px(g, x, y + i, 16, 1, '#b8a37f');
  px(g, x, y, 16, 2, '#7a6a50');
}

const TILE_ART = {
  '.': grass,
  F(g, x, y) {
    px(g, x, y, 16, 16, '#9b6a3a');
    for (let i = 0; i < 16; i += 4) px(g, x + i, y, 1, 16, '#6b4423');
    px(g, x, y + 4, 16, 2, '#7a5030');
    px(g, x, y + 11, 16, 2, '#7a5030');
  },
  G(g, x, y, c) {
    px(g, x, y, 16, 16, '#c08850');
    for (let i = 0; i < 16; i++) px(g, x + i, y + (c === 7 ? i : 15 - i), 1, 1, '#6b4423');
    px(g, x, y, 16, 1, '#6b4423');
    px(g, x + (c === 7 ? 0 : 15), y, 1, 16, '#6b4423');
  },
  T(g, x, y, c, r) {
    grass(g, x, y, c, r);
    px(g, x + 6, y + 4, 4, 12, '#6b4423');
  },
  P(g, x, y, c, r) {
    soil(g, x, y, c, r);
    blob(g, x + 5, y + 5, 4, '#2f8a3a');
    blob(g, x + 11, y + 11, 4, '#2f8a3a');
    blob(g, x + 4, y + 4, 1, '#4cb050');
    const flower = hash(c, r) % 2 ? '#ff8fc8' : '#ffe14d';
    px(g, x + 3, y + 2, 2, 2, flower);
    px(g, x + 7, y + 6, 1, 1, flower);
    px(g, x + 12, y + 9, 2, 2, flower);
  },
  M(g, x, y, c, r) {
    soil(g, x, y, c, r);
    px(g, x + 7, y + 1, 2, 14, '#c8a070');
    blob(g, x + 8, y + 8, 6, '#2f7a30');
    blob(g, x + 6, y + 6, 3, '#3f9a40');
    for (const [tx, ty] of [[3, 8], [10, 4], [9, 11], [4, 12]]) {
      if (hash(c, r, tx) % 4 === 0) continue;
      px(g, x + tx, y + ty, 3, 3, '#e53935');
      px(g, x + tx, y + ty, 1, 1, '#ff9a8a');
    }
  },
  x(g, x, y, c, r) {
    soil(g, x, y, c, r, '#5e3a1e');
    for (let i = 0; i < 5; i++) {
      const h = hash(c, r, i, 3);
      px(g, x + (h % 14), y + ((h >> 4) % 14), 2, 1, i % 2 ? '#2f8a3a' : '#8a5a2b');
    }
  },
  h(g, x, y, c, r) {
    grass(g, x, y, c, r);
    blob(g, x + 8, y + 9, 4, '#6b4423');
    blob(g, x + 8, y + 9, 3, '#2a180a');
  },
  H: house,
  D(g, x, y, c) {
    house(g, x, y);
    const left = c === 7;
    px(g, x + (left ? 3 : 0), y + 1, 13, 15, '#4a2410');
    px(g, x + (left ? 4 : 0), y + 2, 12, 14, '#7a3b1d');
    px(g, x + (left ? 12 : 2), y + 8, 2, 2, '#ffe14d');
  },
};

function drawBackground() {
  state.tiles.forEach((row, r) => row.forEach((ch, c) => TILE_ART[ch](bctx, c * TILE, r * TILE, c, r)));
  state.tiles.forEach((row, r) => row.forEach((ch, c) => {
    if (ch !== 'T') return;
    const x = c * TILE + 8;
    const y = r * TILE + 2;
    blob(bctx, x, y, 9, '#2e6b2e');
    blob(bctx, x - 2, y - 2, 5, '#3f8a3a');
    blob(bctx, x - 3, y - 4, 2, '#5aa83c');
  }));
  state.bgDirty = false;
}

function shadow(x, y, w) {
  px(ctx, Math.round(x), Math.round(y), w, 2, 'rgba(0,0,0,0.25)');
}

function drawDog() {
  const d = state.dog;
  const side = d.dir > 0 ? 'R' : 'L';
  const stride = d.sprinting ? 2 : 3;
  let sprite = SPR.dogA[side];
  if (d.mode === 'nap') sprite = SPR.dogNap[side];
  else if (d.mode === 'walk' && (d.walk >> stride) % 2) sprite = SPR.dogB[side];

  const bob = d.mode === 'sniff' ? (state.tick >> 3) % 2 : d.mode === 'dig' ? (state.tick >> 2) % 2 : 0;
  const x = Math.round(d.x);
  const y = Math.round(d.y) + bob;
  shadow(x + 2, d.y + 11, 12);
  ctx.drawImage(sprite, x, y);

  if (d.barkAnim > 0) {
    const mx = x + (d.dir > 0 ? 16 : -1);
    for (let i = 0; i < 3; i++) {
      const len = 2 + i * 2;
      px(ctx, mx + d.dir * (2 + i * 3), y + 6 - len / 2, 1, len, '#ffffff');
    }
  }

  if (d.mode === 'nap' && (state.tick >> 5) % 2) {
    text('z', x + (d.dir > 0 ? 14 : -4), y - 2 - ((state.tick >> 3) % 4), '#ffffff');
  }

  if (state.score >= HALO_SCORE) {
    const hx = x + (d.dir > 0 ? 12 : 3) - 4;
    const hy = y + (d.mode === 'nap' ? 4 : -3) + Math.round(Math.sin(state.tick / 15));
    ctx.drawImage(SPR.halo.R, hx, hy);
  }
}

function drawSquirrel(s) {
  const hop = s.life % 16 < 8 ? 0 : -1;
  shadow(s.x - 4, s.y + 3, 8);
  ctx.drawImage(SPR.squirrel[s.dir > 0 ? 'R' : 'L'], Math.round(s.x - 4), Math.round(s.y - 4 + hop));
}

function drawBurglar(b) {
  const bob = b.frozen > 0 ? 0 : (state.tick >> 3) % 2;
  shadow(b.x + 2, b.y + 15, 8);
  ctx.drawImage(SPR.burglar[b.dir > 0 ? 'R' : 'L'], Math.round(b.x), Math.round(b.y) - bob);
  if (b.frozen > 0) text('!!', b.x + 2, b.y - 10, '#ffe14d');
}

function drawSpot(s) {
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 4; k++) {
      const wiggle = ((k + (state.tick >> 3)) % 2);
      px(ctx, s.x - 4 + i * 4 + wiggle, s.y - k * 3 - ((state.tick >> 4) % 2), 1, 2, 'rgba(230,255,140,0.85)');
    }
}

function text(str, x, y, color, align = 'left') {
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.textBaseline = 'top';
  ctx.textAlign = align;
  ctx.fillStyle = '#000000';
  ctx.fillText(str, Math.round(x) + 1, Math.round(y) + 1);
  ctx.fillStyle = color;
  ctx.fillText(str, Math.round(x), Math.round(y));
}

function drawFloat(f) {
  ctx.font = '8px "Press Start 2P", monospace';
  const w = ctx.measureText(f.text).width;
  ctx.globalAlpha = Math.min(1, f.t / 20);
  text(f.text, clamp(f.x - w / 2, 1, W - w - 2), f.y, f.color);
  ctx.globalAlpha = 1;
}

function drawHud() {
  px(ctx, 0, 0, W, HUD, '#0c120a');
  text(`SCORE ${state.score}`, 4, 4, state.score < 0 ? '#ff5a5a' : '#ffffff');
  const goal = state.score >= HALO_SCORE ? 'DOGGY ANGEL' : `HALO AT ${HALO_SCORE}`;
  text(goal, W - 4, 4, '#ffe14d', 'right');
}

function drawBanner(str) {
  ctx.font = '8px "Press Start 2P", monospace';
  const w = ctx.measureText(str).width + 16;
  const x = (W - w) / 2;
  const y = H / 2 - 10;
  px(ctx, x - 2, y - 2, w + 4, 24, '#000000');
  px(ctx, x, y, w, 20, '#3a1d6e');
  text(str, W / 2, y + 6, '#ffe14d', 'center');
}

function draw() {
  if (state.bgDirty) drawBackground();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bg, 0, HUD);

  ctx.save();
  ctx.translate(0, HUD);
  state.spots.forEach(drawSpot);

  const actors = [
    { y: state.dog.y + 12, draw: drawDog },
    ...state.squirrels.map(s => ({ y: s.y + 4, draw: () => drawSquirrel(s) })),
    ...(state.burglar ? [{ y: state.burglar.y + 16, draw: () => drawBurglar(state.burglar) }] : []),
  ];
  actors.sort((a, b) => a.y - b.y).forEach(a => a.draw());

  for (const p of state.particles) px(ctx, Math.round(p.x), Math.round(p.y), 1, 1, p.color);
  state.floats.forEach(drawFloat);
  ctx.restore();

  drawHud();
  if (state.banner && (state.banner.t > 30 || (state.banner.t >> 2) % 2)) drawBanner(state.banner.text);
  if (state.paused) drawBanner('PAUSED');
}

reset();
let last = performance.now();
let acc = 0;
function frame(now) {
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= STEP_MS) {
    if (!state.paused) update();
    acc -= STEP_MS;
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
