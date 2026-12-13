const TILE = 16;
const COLS = 21;
const ROWS = 12;
const HUD = 26;
const SCALE = 2;
const W = COLS * TILE;
const H = ROWS * TILE + HUD;
const STEP_MS = 1000 / 60;
const HALO_SCORE = 1000;
const LEGEND_SCORE = 10000;
const YARD_X = 5 * TILE;
const GATE_X = 13 * TILE;

const SPEED = {
  walk: 1.6,
  chase: 2.8,
  squirrelRoam: 0.8,
  squirrelFlee: 2.2,
  squirrelScared: 2.4,
  squirrelHome: 1.8,
  rabbitRoam: 1.3,
  rabbitFlee: 2.6,
  rabbitScared: 3.0,
  rabbitHome: 2.6,
  skunk: 0.35,
  skunkLeaving: 0.7,
  burglar: 0.5,
  delivery: 0.7,
  visitor: 0.5,
  kid: 0.6,
  catSneak: 0.35,
  catFlee: 1.8,
  neighbor: 0.4,
  santa: 0.5,
  hero: 0.8,
  heroHunting: 1.4,
};

const POINTS = {
  squirrel: 75,
  rabbit: 150,
  catHome: 75,
  burglar: 500,
  heroCatch: 250,
  scareBurglar: 25,
  nap: 1,
  quietDog: 5,
  trampleGarden: -30,
  trampleTomato: -50,
  trampleLilac: -100,
  plantGrew: 250,
  ruinSeedling: -50,
  ruinPlant: -250,
  digGrass: -15,
  digGarden: -25,
  digAgain: -5,
  nuisanceBark: -10,
  nightBark: -5,
  barkAtFriend: -50,
  jumpOnFriend: -250,
  tidyDay: 500,
  pets: 50,
  petsFromBurglar: -100,
  scareOffBurglar: 100,
  fastScareBonus: 300,
  squirrelAte: -5,
  rabbitAte: -10,
  catGotAway: -150,
  stinky: -25,
  stinkyPets: -50,
  thirsty: -2,
  muddyDeck: -10,
  harvest: 5,
  holdingIt: -2,
  savedPlant: 25,
  drink: 15,
  peeRelief: 20,
  deadGrass: -20,
  peeOnPlants: -25,
  peeOnDeck: -25,
  poopOnDeck: -25,
  mud: -5,
  food: 50,
  worthIt: 1000,
  poopMine: 150,
  stinkyBurglar: 250,
  skunkedBurglar: 1000,
  guarded: 50,
  burglarBlocked: 100,
  ateBurger: -300,
  scaredOffUnseenFriend: -150,
  robbed: -1000,
  robbedGifts: -2000,
  robbedPackage: -1500,
  poopOnFriend: -100,
  poopOnFamily: -500,
  friendTripped: -50,
  poopOnPlants: -25,
};

const BARK_METER = { perBark: 12, atNothing: 6, atFriend: 12, drain: 0.1, warn: 70 };
const CLOCK = { minutesPerTick: 0.1, lateNightVisitsFaster: 2, dawn: 5 };
const RACHEL = { chance: 0.3, walkTicks: 480 };
const SANTA = { giftTicks: 6000 };
const SEASONS = ['SPRING', 'SUMMER', 'FALL', 'WINTER'];
const SEASON_BANNERS = { SPRING: 'SPRING! APRIL SHOWERS', SUMMER: 'SUMMER! HOT DOG', FALL: 'FALL! LEAVES EVERYWHERE', WINTER: 'WINTER!' };
const SEASON_COLORS = { SPRING: '#8fd14f', SUMMER: '#ffe14d', FALL: '#e0902a', WINTER: '#bfe9ff' };
const WEATHER = {
  rainStart: 0.3, rainStop: 0.4, summerGrowth: 2, summerRefill: 2, thirstTicks: 2400,
  fallSquirrels: 2, snowPace: 0.8, winterSkunks: 0.5, winterDeliveries: 3, trackTicks: 2400, trackStep: 7, maxTracks: 500, muddyPrints: 12,
};
let seasonsOn = (() => {
  try {
    return localStorage.getItem('sadie.seasons') !== 'off';
  } catch {
    return true;
  }
})();
const seasonsAreOn = () => seasonsOn;
const season = () => (seasonsOn ? SEASONS[state.season] : 'CLASSIC');
const santaTonight = () => isWinter() || !seasonsOn;
const isWinter = () => season() === 'WINTER';
const snowPace = () => (isWinter() ? WEATHER.snowPace : 1);
const NIGHTLY = { visits: { santa: 1, hero: 2 }, hurry: [23, 6], retryTicks: 120 };
const isNightly = k => k in NIGHTLY.visits;
const visitsTonight = k => (state.visited[k]?.night === nightOf() ? state.visited[k].n : 0);
const owesVisit = k => visitsTonight(k) < NIGHTLY.visits[k];
const nightOf = () => state.day - (hour() < 12 ? 1 : 0);
const inHours = (h, [open, close]) => (open < close ? h >= open && h < close : h >= open || h < close);
const nightlyDue = () =>
  inHours(hour(), NIGHTLY.hurry) &&
  Object.keys(NIGHTLY.visits).some(k => owesVisit(k) && (k !== 'santa' || santaTonight()) && !state.people.some(p => p.kind === k));
const PACKAGE_TICKS = 3000;
const realMinutes = () => new Date().getHours() * 60 + new Date().getMinutes();
const HEARING_TICKS = 180;
const FAST_SCARE_TICKS = 600;
const REGROW_TICKS = 1800;
const HOLE_TICKS = 10800;
const SPROUT = { growTicks: 3600 };
const isSprout = t => t === 'e' || t === 'g';
const GRASS = { thinAt: 3, deadAt: 6, perPee: 3 };
const WORN_LOOK = { walk: ['l', 'w'], pee: ['y', 'z'] };
const BLADDER = { fillPerTick: 100 / (60 * 120), perDrink: 40, reliefAt: 50, emptyAt: 15, warnAt: 80 };
const PEE_TICKS = 50;
const DRINK_TICKS = 45;
const BOWL_REFILL_TICKS = 1800;
const BOWL = { x: 15 * 16 + 8, y: 9 * 16 + 8 };
const FOOD_BOWL = { x: 17 * 16 + 8, y: 9 * 16 + 8 };
const BURGER = { x: 19 * 16 + 8, y: 9 * 16 + 2 };
const PUDDLE = { lastsTicks: 3600, radius: 12, slowTicks: 90, slowBy: 0.35 };
const POOP = { ticks: 60, lastsTicks: 18000, stepRadius: 8, fillPerTick: 100 / (60 * 150), perMeal: 25, readyAt: 40, warnAt: 85 };
const WORTH_IT_CHANCE = 0.2;
const EAT_TICKS = 60;
const MEALS = [7, 18];
const COOKOUTS = [[12, 14], [17, 19]];
const SQUIRREL_MUNCH_TICKS = 90;
const STINK = { ticks: 7200, every: 120, spookRadius: 80, shooRadius: 160, touchRadius: 30, sprayRadius: 96, stays: 2400 };
const HOLDING_EVERY = 120;
const DREAM = { bones: 12, every: 45, spacing: 36 };
const CAT = { spookRadius: 80, touchRadius: 34, scaredTicks: 120 };
const QUIET = { ticks: 600, maxStreak: 5 };
const SPAWN = { squirrel: [480, 900], rabbit: [2400, 4200], skunk: [1800, 3600], cat: [3600, 7200], burglar: [3000, 4800], nightBurglars: 2, friend: [1500, 2700] };
const GUARD = { radius: 56, patience: 480, stuckTicks: 90, slipTicks: 120, rethinkTicks: 30 };
const between = ([lo, hi]) => lo + Math.random() * (hi - lo);
const FLEE_SPEEDUP = 2.5;
const NERVE = { friend: 2, burglar: 3, unseen: 2 };
const GATE_GAP_TICKS = 120;
const SNEAK_CHANCE = 0.5;
const SNEAK_TICKS = 50;
const AVOID_RADIUS = 44;
const HEARING_RANGE = 120;

// Neighbor side: N their house, O their door, q their yard, V fence between yards.
// Our side: F fence, G gate, T tree, P plants, L lettuce, M tomatoes, H house, W window, D back door, K deck, R grill, . grass
const GARDEN_MAP = [
  'NFFFF' + 'FFFFFFFGGFFFFFFF',
  'NqqqV' + 'T..B.B.........T',
  'NqqqV' + '................',
  'NqqqV' + '.LL..........PP.',
  'NqqqV' + '.LL..........PP.',
  'OqqqV' + '.LL...MMMM...PP.',
  'OqqqV' + '.LL...MMMM...PP.',
  'NqqqV' + '.LL..........PP.',
  'NqqqV' + '.LL..........PP.',
  'NqqqV' + '.......KKKKKKKRK',
  'NqqqV' + '.......KKKKKKKKK',
  'NFFFF' + 'HHWWHHHDDHHHHHHH',
];
const TOUCH_GARDEN_MAP = [
  'NFFFF' + 'FFFFFFFGGFFFFFFF',
  'NqqqV' + 'T..B.B.........T',
  'NqqqV' + '................',
  'NqqqV' + '.LL...........P.',
  'NqqqV' + '.LL...........P.',
  'OqqqV' + '.LL....MM.....P.',
  'OqqqV' + '.LL....MM.....P.',
  'NqqqV' + '..............P.',
  'NqqqV' + '..............P.',
  'NqqqV' + '.......KKKKKKKRK',
  'NqqqV' + '.......KKKKKKKKK',
  'NFFFF' + 'HHWWHHHDDHHHHHHH',
];
const MAP = document.documentElement.classList.contains?.('touch') ? TOUCH_GARDEN_MAP : GARDEN_MAP;
const SOLID = 'FGHDWTNOqVR';
const LILAC = { hits: 3 };

const TREES = [{ x: YARD_X + 8, y: 22 }, { x: W - 8, y: 22 }];
const GATE_SPOT = { x: GATE_X - 12, y: -16 };
const SIDE_SPOT = { x: W - 4, y: 10 * TILE + 8 - 30 };
const DOOR_SPOT = { x: GATE_X - 12, y: 146 };
const WINDOW_SPOT = { x: 8 * TILE - 12, y: 146 };
const NEIGHBOR_DOOR = { x: -6, y: 74 };

const PALETTE = {
  k: '#121218', g: '#3a3a48', w: '#f2f2f2', p: '#ff7fa0', e: '#f0dcb0', n: '#000000',
  b: '#8a5a2b', t: '#c99a6b', s: '#f0c090', y: '#e0c050', j: '#2a3a7a', h: '#ffe14d',
  u: '#6b4a2b', c: '#c8945a', d: '#3a2816', r: '#8a3a1a', v: '#2aa198', f: '#ff8fc8',
  l: '#3f9a40', o: '#a8c8e8', a: '#b0b0b8', R: '#d42a2a', L: '#7a4fa8',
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

const DELIVERY_HEAD = [
  '....uuuu....',
  '...uuuuuu...',
  '..uuuuuuuu..',
  '...skssks...',
  '...ssssss...',
  '....ssss....',
  '..uuuuuuuu..',
  '.uuuuuuuuuu.',
];
const DELIVERY_LEGS = [
  '...uuuuuu...',
  '...uu..uu...',
  '...ss..ss...',
  '...ss..ss...',
  '..ddd..ddd..',
  '............',
];

const ART = {
  dogA: [...DOG_BODY, '..k.k....k.k....', '..k.k....k.k....'],
  dogB: [...DOG_BODY, '..kk......kk....', '.k..k....k..k...'],
  dogPee: [...DOG_BODY.slice(0, 9), 'kkkkkkkkkkkk....', '....k....k.k....', '....k....k.k....'],
  dogSit: [
    '................',
    '..........kkk...',
    '.........kkkkk..',
    '........kkkekkk.',
    '........kkkkkkkn',
    '.......gkkkkkk..',
    '......kkkkkkp...',
    '.....kkkkkkw....',
    '....kkkkkkkw....',
    '...kkkkkkkkk....',
    '..kkkkkkkk.k....',
    'kkkkkkkkkk.k....',
  ],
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
  rabbit: [
    '.....a.a',
    '.....a.a',
    '....aaaa',
    '....aana',
    'waaaaaa.',
    'aaaaaaa.',
    '.aa..aa.',
    '........',
  ],
  skunk: [
    '.ww.........',
    'wkkw........',
    'wkkw..wwww..',
    '.wkkwwkkkkk.',
    '..kkkkkkkkwk',
    '..kkkkkkkkk.',
    '...k.k..k.k.',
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
  deliveryBox: [...DELIVERY_HEAD, '.sccccccccs.', '.scccddcccs.', '.sccccccccs.', ...DELIVERY_LEGS.slice(0, 5)],
  delivery: [...DELIVERY_HEAD, '.s.uuuuuu.s.', '.s.uuuuuu.s.', '...uuuuuu...', ...DELIVERY_LEGS.slice(0, 5)],
  visitor: [
    '...rrrrrr...',
    '..rrrrrrrr..',
    '..rssssssr..',
    '..rskssksr..',
    '..rssssssr..',
    '...rssssr...',
    '....ssss....',
    '..vvvvvvvv..',
    '.vvvvvvvvvv.',
    '.svvvvvvvvs.',
    '.s.vvvvvv.ff',
    '...vvvvvv.ff',
    '...jjjjjj.l.',
    '...jj..jj...',
    '...ss..ss...',
    '..kkk..kkk..',
  ],
  kid: [
    '............',
    '............',
    '............',
    '............',
    '............',
    '....cccc....',
    '...cccccc...',
    '...skssks...',
    '....ssss....',
    '...pppppp...',
    '..s.pppp.s..',
    '....pppp....',
    '....jjjj....',
    '....j..j....',
    '....s..s....',
    '...kk..kk...',
  ],
  cat: [
    '.......g.g',
    'g......aaa',
    'g......ana',
    '.g.aaaaaaa',
    '..aaagaaa.',
    '..aaaaaa..',
    '..g.g.g.g.',
  ],
  neighbor: [
    '............',
    '...aaaaaa...',
    '..assssssa..',
    '..askssksa..',
    '...ssssss...',
    '....ssss....',
    '..oooooooo..',
    '.oooooooooo.',
    '.sooooooooww',
    '.s.oooooo.ww',
    '...oooooo...',
    '...oooooo...',
    '...ss..ss...',
    '...ss..ss...',
    '..ddd..ddd..',
    '............',
  ],
  santa: [
    '....RRRR..w.',
    '...RRRRRRRw.',
    '..wwwwwwww..',
    '..wskssksw..',
    '..wssssssw..',
    '..wwwwwwww..',
    '..RwwwwwwR..',
    '.RRRwwwwRRR.',
    'kRRRRRRRRRRk',
    '.RRRRRRRRRR.',
    '..kkkhhkkk..',
    '..RRRRRRRR..',
    '..wwwwwwww..',
    '...RR..RR...',
    '...RR..RR...',
    '..kkk..kkk..',
  ],
  rachel: [
    '...uuuuuu...',
    '..uuuuuuuu..',
    '..ussssssu..',
    '..uskssksu..',
    '..ussssssu..',
    '..uussssuu..',
    '..uLssssLu..',
    '..LLLLLLLL..',
    '.LLLLLLLLLL.',
    '.sLLLLLLLLs.',
    '.s.LLLLLL.s.',
    '...jjjjjj...',
    '...jj..jj...',
    '...jj..jj...',
    '...ss..ss...',
    '..www..www..',
  ],
  hero: HERO.art,
  bone: ['ww....ww', 'wwwwwwww', 'waaaaaaw', 'ww....ww'],
  halo: ['.hhhhhh.', 'h......h', '.hhhhhh.'],
  poop: ['..u...', '.uuu..', '.uddu.', 'uuuuuu', 'dddddd'],
  burger: ['.cccc.', 'cccccc', 'llllll', 'dddddd', '.cccc.'],
  heart: ['.ff.ff.', 'fffffff', 'fffffff', '.fffff.', '..fff..', '...f...'],
  wingUp: ['......ww', '....wwww', '..wwwwwa', 'wwwwwaa.', '.aaaa...'],
  wingDown: ['wwwwwaa.', '.wwwwwww', '...wwwww', '.....www', '.......a'],
};

const RAINBOW = ['#ff5a5a', '#ffa64d', '#ffe14d', '#8fd14f', '#4dc3ff', '#b07cff'];

const PERSON_FEET = { x: 12, y: 30 };
const tilePoint = (c, r) => ({ x: c * TILE + 8 - PERSON_FEET.x, y: r * TILE + 8 - PERSON_FEET.y });

function mid() {
  for (let tries = 0; tries < 30; tries++) {
    const c = 6 + Math.floor(Math.random() * 14);
    const r = 3 + Math.floor(Math.random() * 6);
    if (MAP[r][c] === '.') return tilePoint(c, r);
  }
  return tilePoint(12, 9);
}

const GATE_CUES = ['crunch', 'thud', 'rustle'];
const randomGateCue = () => GATE_CUES[Math.floor(Math.random() * GATE_CUES.length)];

const FRIENDS = {
  delivery: {
    label: 'DELIVERY DRIVER',
    hours: [8, 21],
    exit: GATE_SPOT,
    speed: SPEED.delivery,
    path: () => [GATE_SPOT, mid(), { ...DOOR_SPOT, wait: 60, drop: true }, mid(), GATE_SPOT],
  },
  visitor: {
    label: 'GUEST',
    hours: [9, 23],
    exit: GATE_SPOT,
    speed: SPEED.visitor,
    path: () => [GATE_SPOT, mid(), DOOR_SPOT],
  },
  kid: {
    label: 'SOPHIE',
    hours: [8, 20],
    exit: DOOR_SPOT,
    speed: SPEED.kid,
    path: () => [DOOR_SPOT, ...[1, 2, 3, 4, 5].map(() => ({ ...mid(), wait: 240 })), DOOR_SPOT],
  },
  neighbor: {
    label: 'NEIGHBOR',
    hours: [7, 22],
    exit: NEIGHBOR_DOOR,
    speed: SPEED.neighbor,
    path: () =>
      state.burglar || sideBusy() || Math.random() < 0.5
        ? [NEIGHBOR_DOOR, { x: 22, y: 70 }, { x: 36, y: 24, wait: 150 }, { x: 30, y: 76, wait: 120 }, NEIGHBOR_DOOR]
        : [SIDE_SPOT, { ...tilePoint(14, 10), wait: 180 }, SIDE_SPOT],
  },
  rachel: {
    label: 'RACHEL',
    hours: [9, 18],
    exit: DOOR_SPOT,
    speed: SPEED.visitor,
    path: () => [DOOR_SPOT, { ...mid(), wait: 300 }, { ...mid(), wait: 300 }, DOOR_SPOT],
  },
  santa: {
    label: 'SANTA',
    hours: [21, 6],
    exit: GATE_SPOT,
    speed: SPEED.santa,
    path: () => [GATE_SPOT, mid(), { ...DOOR_SPOT, wait: 90, drop: true }, mid(), GATE_SPOT],
  },
  hero: {
    label: HERO.label,
    hours: [21, 6],
    exit: SIDE_SPOT,
    speed: SPEED.hero,
    path: () => [SIDE_SPOT, { ...mid(), wait: 150 }, { ...mid(), wait: 150 }, SIDE_SPOT],
  },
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
    if (audio.state === 'suspended') audio.resume();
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
  good: () => tune([523, 659, 784]),
  great: () => tune([523, 659, 784, 1047, 784, 1047], 0.08),
  bad: () => beep(140, 0.25, 'sawtooth', 0.06, 60),
  wipeout: () => tune([392, 330, 262, 196, 131], 0.14),
  thud: () => beep(90, 0.12, 'square', 0.07, 60),
  crunch: () => { beep(180, 0.04, 'triangle', 0.05); setTimeout(() => beep(160, 0.04, 'triangle', 0.05), 200); },
  creak: () => beep(300, 0.35, 'sawtooth', 0.025, 520),
  rustle: () => beep(1800, 0.06, 'triangle', 0.02, 1100),
  alarm: () => tune([880, 660, 880, 660], 0.12),
  angel: () => tune([784, 988, 1175, 1568, 1175, 1568, 2093], 0.12),
};

let state;
function reset() {
  state = {
    score: 0,
    tick: 0,
    day: 1,
    minutes: realMinutes(),
    tiles: MAP.map(row => [...row]),
    bgDirty: true,
    dog: {
      x: 192, y: 100, dir: 1, mode: 'idle', timer: 0, walk: 0, sprinting: false,
      barkCooldown: 0, barkAnim: 0, barks: [], barkMeter: 0, napTicks: 0, lastBark: 0, quietStreak: 0, lastTile: -1, bladder: 30, bowels: 10, stink: 0, lastDrink: 0,
    },
    squirrels: [],
    burglar: null,
    people: [],
    packages: [],
    poops: [],
    puddles: [],
    tallies: {},
    mapVersion: 0,
    regrow: [],
    floats: [],
    particles: [],
    hearts: [],
    bones: [],
    banner: null,
    haloEarned: false,
    legendEarned: false,
    tidyToday: true,
    wear: new Map(),
    bowl: { full: true, refill: 0 },
    food: true,
    burger: false,
    nextSquirrel: 180,
    nextRabbit: 1800,
    nextSkunk: 600,
    skunk: null,
    nextCat: 2400,
    cat: null,
    nextBurglar: 1200,
    nextFriend: 480,
    visited: {},
    walkAway: 0,
    season: Math.floor(Math.random() * SEASONS.length),
    raining: false,
    tracks: [],
    lilacHits: {},
    sprouts: [],
    peek: 0,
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
  state.mapVersion++;
}

function fillHole(px, py) {
  const c = Math.floor(px / TILE);
  const r = Math.floor(py / TILE);
  setTile(px, py, MAP[r][c]);
  state.regrow = state.regrow.filter(g => g.c !== c || g.r !== r);
}

function damage(px, py, ch, regrows = true) {
  const c = Math.floor(px / TILE);
  const r = Math.floor(py / TILE);
  setTile(px, py, ch);
  state.regrow = state.regrow.filter(g => g.c !== c || g.r !== r);
  if (regrows) state.regrow.push({ c, r, t: ch === 'h' ? HOLE_TICKS : REGROW_TICKS });
}

const HALFWAY_BACK = { x: 's', w: 'l', z: 'y' };

function updateRegrow() {
  for (const g of state.regrow) {
    g.t--;
    const key = g.r * COLS + g.c;
    const halfway = HALFWAY_BACK[state.tiles[g.r][g.c]];
    if (g.t === REGROW_TICKS / 2 && halfway) {
      state.tiles[g.r][g.c] = halfway;
      if (halfway === 'l' || halfway === 'y') state.wear.set(key, GRASS.thinAt);
      state.bgDirty = true;
      state.mapVersion++;
    }
    if (g.t <= 0) {
      state.tiles[g.r][g.c] = MAP[g.r][g.c];
      state.wear.delete(key);
      state.bgDirty = true;
      state.mapVersion++;
    }
  }
  state.regrow = state.regrow.filter(g => g.t > 0);
}

function wearGrass(d) {
  const { x, y } = dogFeet(d);
  const c = Math.floor(x / TILE);
  const r = Math.floor(y / TILE);
  const key = r * COLS + c;
  if (key === d.lastTile) return;
  d.lastTile = key;

  if (wear(x, y, d.sprinting ? 2 : 1, 'walk') === 'dead') award(POINTS.mud, 'MUD', x, d.y - 10);
}

function wear(x, y, amount, cause) {
  const c = Math.floor(x / TILE);
  const r = Math.floor(y / TILE);
  const key = r * COLS + c;
  const t = state.tiles[r][c];
  if (!'.ly'.includes(t)) return null;
  const total = (state.wear.get(key) ?? 0) + amount;
  state.wear.set(key, total);
  const [thin, dead] = WORN_LOOK[cause];
  if (total >= GRASS.deadAt) {
    damage(x, y, dead);
    return 'dead';
  }
  if (total >= GRASS.thinAt && t === '.') damage(x, y, thin);
  return 'worn';
}

const isGarden = t => t === 'P' || t === 'M' || t === 'L';

const dogFeet = d => ({ x: d.x + 16, y: d.y + 21 });
const dogBox = d => ({ x: d.x + 4, y: d.y + 6, w: 24, h: 18 });
const personBox = p => ({ x: p.x + 4, y: p.y + 4, w: 16, h: 28 });
const dogHead = d => ({ x: d.x + (d.dir > 0 ? 28 : 4), y: d.y + 8 });

function jumpedOn(d, p) {
  if (d.mode !== 'walk') return false;
  const head = dogHead(d);
  const towardThem = (d.heading?.x ?? 0) * (p.x + 12 - (d.x + 16)) + (d.heading?.y ?? 0) * (p.y + 18 - (d.y + 12)) > 0;
  return towardThem && head.x > p.x + 5 && head.x < p.x + 19 && head.y > p.y + 8 && head.y < p.y + 28;
}
const dogBlocked = (x, y) =>
  [[x + 6, y + 16], [x + 25, y + 16], [x + 6, y + 23], [x + 25, y + 23]].some(([px, py]) => SOLID.includes(tileAt(px, py)));

function say(text, x, y, color = '#ffffff') {
  state.floats.push({ text, x, y, color, t: 70 });
}

const hasHalo = () => state.score >= HALO_SCORE;
const isLegend = () => state.score >= LEGEND_SCORE;
const pace = () => (hasHalo() ? 2 : 1);
const BAD_DOG_PACE = 0.6;
const dogPace = () => (state.score < 0 ? BAD_DOG_PACE : pace());

function award(points, label, x, y) {
  const n = points > 0 && hasHalo() ? points * 2 : points;
  state.score += n;
  say(`${label} ${n > 0 ? '+' : ''}${n}`, x, y, n > 0 ? '#ffe14d' : '#ff5a5a');
}

function banner(text, t = 120) {
  state.banner = { text, t };
}

const PEEK_TICKS = 90;

function badDog(reason, x, y, twice = false) {
  state.score = twice ? (state.score > 0 ? -state.score : state.score * 2) : Math.min(state.score, 0);
  state.dog.barkMeter = 0;
  state.haloEarned = false;
  state.legendEarned = false;
  say(reason, x, y, '#ff5a5a');
  banner(twice ? 'VERY BAD DOG!' : 'BAD DOG!', 180);
  state.peek = PEEK_TICKS;
  SFX.wipeout();
}

function moveToward(e, tx, ty, baseSpeed) {
  const speed = baseSpeed * pace();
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

const PEOPLE_WALK_ON = '.hlwyzKGDqOegf';

function feetTile(p) {
  return {
    c: clamp(Math.floor((p.x + PERSON_FEET.x) / TILE), 0, COLS - 1),
    r: clamp(Math.floor((p.y + PERSON_FEET.y) / TILE), 0, ROWS - 1),
  };
}

const TRIPS_TO_GIVE_UP = 2;
const HOLE_DETOUR = 100;
const walkable = ch => PEOPLE_WALK_ON.includes(ch);

function personCanStand(p, x, y) {
  const here = feetTile(p);
  const there = feetTile({ x, y });
  if (here.c === there.c && here.r === there.r) return true;
  return walkable(state.tiles[there.r][there.c]);
}

function routeTo(p, target) {
  const start = feetTile(p);
  const goal = feetTile(target);
  const key = t => t.r * COLS + t.c;
  const cost = new Map([[key(start), 0]]);
  const cameFrom = new Map([[key(start), null]]);
  const open = [start];

  while (open.length) {
    let best = 0;
    for (let i = 1; i < open.length; i++) if (cost.get(key(open[i])) < cost.get(key(open[best]))) best = i;
    const cur = open.splice(best, 1)[0];
    if (key(cur) === key(goal)) break;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = { c: cur.c + dc, r: cur.r + dr };
      if (next.r < 0 || next.r >= ROWS || next.c < 0 || next.c >= COLS) continue;
      const ch = state.tiles[next.r][next.c];
      const isGoal = key(next) === key(goal);
      if (!isGoal && !walkable(ch)) continue;
      const total = cost.get(key(cur)) + 1 + (('hf'.includes(ch) || isSprout(ch)) && !isGoal ? HOLE_DETOUR : 0);
      if (total >= (cost.get(key(next)) ?? Infinity)) continue;
      cost.set(key(next), total);
      cameFrom.set(key(next), cur);
      open.push(next);
    }
  }

  if (!cameFrom.has(key(goal))) return null;
  const route = [target];
  let holes = 0;
  for (let t = cameFrom.get(key(goal)); t && key(t) !== key(start); t = cameFrom.get(key(t))) {
    route.unshift(tilePoint(t.c, t.r));
    if (state.tiles[t.r][t.c] === 'h') holes++;
  }
  route.holes = holes;
  return route;
}

function tripped(p) {
  if (p.fleeing) return false;
  const f = feetTile(p);
  const here = f.r * COLS + f.c;
  if (state.tiles[f.r][f.c] !== 'h' || p.trippedAt === here) return false;
  p.trippedAt = here;
  p.trips = (p.trips ?? 0) + 1;
  say('WHOA', p.x + 12, p.y - 20);
  return true;
}

function steerAroundDog(p, dx, dy) {
  const d = state.dog;
  const ax = p.x + PERSON_FEET.x - (d.x + 16);
  const ay = p.y + PERSON_FEET.y - (d.y + 20);
  const gap = Math.hypot(ax, ay);
  if (gap === 0 || gap > AVOID_RADIUS) return [dx, dy];
  const push = ((AVOID_RADIUS - gap) / AVOID_RADIUS) * 1.5;
  const sx = dx + (ax / gap) * push;
  const sy = dy + (ay / gap) * push;
  const len = Math.hypot(sx, sy) || 1;
  return [sx / len, sy / len];
}

function walk(p, tx, ty, baseSpeed) {
  const speed = baseSpeed * pace();
  const remaining = Math.hypot(tx - p.x, ty - p.y);
  if (remaining <= speed) {
    p.x = tx;
    p.y = ty;
    return;
  }
  let dx = (tx - p.x) / remaining;
  let dy = (ty - p.y) / remaining;
  if (p.avoidDog) [dx, dy] = steerAroundDog(p, dx, dy);
  if (personCanStand(p, p.x + dx * speed, p.y)) p.x += dx * speed;
  if (personCanStand(p, p.x, p.y + dy * speed)) p.y += dy * speed;
  if (Math.abs(dx) > 0.1) p.dir = Math.sign(dx);
}

function followPath(p, speed) {
  if (p.wait > 0) {
    p.wait--;
    return false;
  }
  let w = p.path[p.step];
  if (p.step < p.path.length - 1 && !w.wait && !w.drop && tileAt(w.x + PERSON_FEET.x, w.y + PERSON_FEET.y) === 'h') {
    w = p.path[++p.step];
    p.route = null;
  }
  if (!p.route || p.routeVersion !== state.mapVersion) {
    p.route = routeTo(p, w) ?? [w];
    p.routeVersion = state.mapVersion;
  }
  const next = p.route[0];
  walk(p, next.x, next.y, speed);
  if (p.x !== next.x || p.y !== next.y) return false;
  p.route.shift();
  if (p.route.length) return false;
  p.route = null;
  if (w.wait) p.wait = w.wait;
  if (w.drop) dropPackage(p);
  return ++p.step >= p.path.length;
}

function tally(who, what) {
  const row = (state.tallies[who] ??= { pets: 0, scared: 0 });
  row[what]++;
}

function scareOff(p, exit) {
  if (!p.fleeing) tally(p.kind ?? 'burglar', 'scared');
  if (p.kind === 'rachel' && !p.fleeing) badDog('SCARED RACHEL', p.x + 12, p.y - 22, true);
  p.fleeing = true;
  p.path = [exit];
  p.step = 0;
  p.wait = 0;
  p.route = null;
}

const unseen = () => [...state.people, state.burglar].filter(p => p?.hidden > 0 && !p.silent);
const somethingHeard = () => unseen().length > 0;
const cueSpot = p => ({ x: Math.min(W - 10, p.path[0].x + 12), y: Math.max(6, p.path[0].y + 16) });

function stinkyBonus(x, y) {
  if (state.dog.stink > 0) award(POINTS.stinkyBurglar, 'STINKY DOG', x, y);
}

function scareOffUnseen(p, spot) {
  const y = spot.y + 18;
  tally(p.kind ?? 'burglar', 'scared');
  if (p === state.burglar) {
    award(POINTS.scareOffBurglar + POINTS.fastScareBonus, 'BURGLAR', spot.x, y);
    stinkyBonus(spot.x, y - 8);
    banner('IT WAS A BURGLAR!');
    SFX.great();
    state.burglar = null;
    return;
  }
  const { label } = FRIENDS[p.kind];
  award(POINTS.scaredOffUnseenFriend, label, spot.x, y);
  const named = ['kid', 'rachel', 'santa'].includes(p.kind) || (p.kind === 'hero' && !HERO.the);
  banner(`OOPS, IT WAS ${named ? '' : 'THE '}${label}`);
  SFX.bad();
  if (p.kind === 'rachel') badDog('SCARED RACHEL', spot.x, y - 8, true);
  state.people = state.people.filter(other => other !== p);
}

const hour = () => state.minutes / 60;

const held = new Set();

function pressKey(k) {
  held.add(k);
  if (k === 'r') return reset();
  if (k === 'y') return toggleSeasons();
  if (k === 'b' || k === ' ') bark();
  if (k === 's' || k === 'p') startAction('beg', 60);
  if (k === 'd') startAction('dig', 40);
  if (k === 'n') toggleNap();
  if (k === 'e') startPee();
  if (k === 'o') startPoop();
}

const releaseKey = k => held.delete(k);

addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase();
  if (k.startsWith('arrow') || k === ' ') e.preventDefault();
  if (e.repeat) return held.add(k);
  pressKey(k);
});
addEventListener('keyup', e => releaseKey(e.key.toLowerCase()));
addEventListener('blur', () => held.clear());

const busy = d => ['dig', 'beg', 'pee', 'poop', 'drink', 'eat', 'walkies'].includes(d.mode);

function bark() {
  const d = state.dog;
  if (d.barkCooldown > 0 || busy(d)) return;
  if (d.mode === 'nap') d.mode = 'idle';
  d.barkCooldown = 20;
  d.lastBark = state.tick;
  d.quietStreak = 0;
  d.barkAnim = 12;
  SFX.bark();

  const cx = d.x + 16;
  const cy = d.y + 10;
  if (isNight()) award(POINTS.nightBark, 'SHH', cx, cy - 22);
  let hadTarget = false;
  let rude = false;

  for (const p of unseen()) {
    hadTarget = true;
    const spot = cueSpot(p);
    if (dist(cx, cy, spot.x, spot.y) > HEARING_RANGE) continue;
    if (++p.barked >= NERVE.unseen) scareOffUnseen(p, spot);
    else say('...', spot.x, spot.y + 18);
  }

  const k = state.skunk;
  const skunkDist = k && !k.leaving ? dist(cx, cy, k.x, k.y) : Infinity;
  if (skunkDist < STINK.spookRadius) {
    hadTarget = true;
    spookSkunk(k);
  } else if (k && !k.leaving && skunkTarget(k)) {
    hadTarget = true;
    skunkBurglar(k, state.burglar);
  } else if (skunkDist < STINK.shooRadius) {
    hadTarget = true;
    tally('skunk', 'scared');
    k.leaving = true;
    say('shoo', k.x, k.y - 16);
  }

  const b = state.burglar;
  if (b && !b.hidden && !b.fleeing && dist(cx, cy, b.x + 12, b.y + 16) < 80) {
    hadTarget = true;
    if (++b.barked >= NERVE.burglar) {
      b.frozen = 0;
      scareOff(b, b.from);
      const elapsed = state.tick - b.shownAt;
      const bonus = Math.round(POINTS.fastScareBonus * Math.max(0, 1 - elapsed / FAST_SCARE_TICKS));
      award(POINTS.scareOffBurglar + bonus, bonus > 150 ? 'FAST SCARE' : 'RAN OFF', b.x + 12, b.y - 10);
      stinkyBonus(b.x + 12, b.y - 18);
      banner(`BURGLAR RAN OFF IN ${(elapsed / 60).toFixed(1)} SECONDS!`);
    } else if (b.frozen <= 0) {
      b.frozen = 90;
      award(POINTS.scareBurglar, 'SCARED', b.x + 12, b.y - 10);
    }
  }

  for (const s of state.squirrels) {
    if (dist(cx, cy, s.x, s.y) < 72) {
      hadTarget = true;
      if (!s.tallied) tally(s.kind, 'scared');
      s.tallied = true;
      s.scared = 60;
    }
  }

  if (state.cat && dist(cx, cy, state.cat.x, state.cat.y) < CAT.spookRadius) {
    hadTarget = true;
    spookCat(state.cat);
  }

  for (const p of state.people) {
    if (p.hidden || dist(cx, cy, p.x + 12, p.y + 16) >= 80) continue;
    hadTarget = true;
    rude = true;
    p.startled = 45;
    award(POINTS.barkAtFriend, FRIENDS[p.kind].label, p.x + 12, p.y - 10);
    if (++p.barked >= NERVE.friend && !p.fleeing) {
      scareOff(p, p.from);
      say('SCARED OFF', p.x + 12, p.y - 22, '#ff5a5a');
    }
  }
  if (rude) SFX.bad();

  d.barks = d.barks.filter(t => state.tick - t < 300);
  d.barks.push(state.tick);
  if (!hadTarget && d.barks.length > 3) {
    award(POINTS.nuisanceBark, 'HUSH', cx, cy - 14);
    SFX.bad();
    d.barks = [];
  }

  d.barkMeter += BARK_METER.perBark + (hadTarget ? 0 : BARK_METER.atNothing) + (rude ? BARK_METER.atFriend : 0);
  if (d.barkMeter >= 100) badDog('TOO MUCH BARKING', cx, cy - 26);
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

const PET_AGAIN_TICKS = { kid: 300 };
const PETS_FROM = { santa: [1000, 'HO HO HO'] };

function askForPets() {
  const d = state.dog;
  const cx = d.x + 16;
  const cy = d.y + 12;
  const inReach = p => p && !p.hidden && dist(cx, cy, p.x + 12, p.y + 16) < 52;

  const friend = state.people.find(inReach);
  if (friend && d.stink > 0) {
    if (friend.pettedAt !== undefined && state.tick - friend.pettedAt < (PET_AGAIN_TICKS[friend.kind] ?? Infinity)) return say('already petted', cx, d.y - 10);
    friend.pettedAt = state.tick;
    award(POINTS.stinkyPets, 'PEW', friend.x + 12, friend.y - 10);
    say('NOT NOW', friend.x + 12, friend.y - 20);
    return SFX.bad();
  }
  if (friend?.kind === 'rachel' && !friend.fleeing) return startWalk(friend);
  if (friend) {
    const again = PET_AGAIN_TICKS[friend.kind];
    const ready = friend.pettedAt === undefined || (again && state.tick - friend.pettedAt >= again);
    if (!ready) return say(again ? 'again in a bit' : 'already petted', cx, d.y - 10);
    friend.pettedAt = state.tick;
    const [points, label] = PETS_FROM[friend.kind] ?? [POINTS.pets, 'PETS'];
    award(points, label, friend.x + 12, friend.y - 10);
    tally(friend.kind, 'pets');
    for (let i = 0; i < 3; i++) state.hearts.push({ x: cx - 10 + i * 8, y: d.y - 4 - i * 4, t: 60 });
    SFX.good();
    return;
  }

  const b = state.burglar;
  if (inReach(b) && !b.petted) {
    b.petted = true;
    award(POINTS.petsFromBurglar, 'TRAITOR', b.x + 12, b.y - 10);
    tally('burglar', 'pets');
    SFX.bad();
    return;
  }

  say('no one to pet me', cx, d.y - 10);
}

function startWalk(r) {
  r.leash = true;
  r.path = [GATE_SPOT];
  r.step = 0;
  r.wait = 0;
  r.route = null;
  state.dog.mode = 'walkies';
  tally('rachel', 'pets');
  banner('WALKIES!', 120);
  SFX.great();
}

function walkies(d) {
  if (state.walkAway > 0) {
    if (--state.walkAway === 0) comeHome(d);
    return;
  }
  const r = state.people.find(p => p.leash);
  if (!r) {
    d.mode = 'idle';
    return;
  }
  moveToward(d, r.x - 4 - 16 * r.dir, r.y + 10, SPEED.walk);
  d.walk++;
}

function comeHome(d) {
  const old = state.tiles;
  state.tiles = MAP.map((row, r) => [...row].map((ch, c) => (isSprout(old[r][c]) ? old[r][c] : ch)));
  state.regrow = [];
  state.wear = new Map();
  state.lilacHits = {};
  state.bgDirty = true;
  state.mapVersion++;
  Object.assign(d, { mode: 'idle', x: GATE_X - 16, y: TILE + 2, dir: 1, bladder: 0, barkMeter: 0 });
  const wasNegative = state.score < 0;
  state.score = Math.max(state.score, 0);
  banner(wasNegative ? 'BACK FROM A WALK! FRESH START' : 'BACK FROM A WALK! YARD GOOD AS NEW', 180);
  SFX.great();
}

function startPee() {
  const d = state.dog;
  if (busy(d)) return;
  if (d.bladder < BLADDER.emptyAt) return say('nothing to pee', d.x + 16, d.y - 10);
  startAction('pee', PEE_TICKS);
}

function pee() {
  const d = state.dog;
  const relief = d.bladder >= BLADDER.reliefAt && !d.accident;
  d.accident = false;
  d.bladder = 0;
  const { x, y } = dogFeet(d);
  const t = tileAt(x, y);
  if (t === 'f' && !isWinter()) return plantSeed(x, y);
  if (isSprout(t)) return ruinSprout(x, y);

  if (!isWinter() && (isGarden(t) || t === 's')) {
    damage(x, y, 'x');
    state.tidyToday = false;
    award(POINTS.peeOnPlants, 'PEED ON PLANTS', x, d.y - 10);
    return SFX.bad();
  }
  if (t === 'K') {
    award(POINTS.peeOnDeck, 'PEED ON DECK', x, d.y - 10);
    return SFX.bad();
  }
  state.puddles.push({ x, y, t: PUDDLE.lastsTicks });
  const result = t === 'w' || t === 'z' ? (damage(x, y, 'z'), 'dead') : wear(x, y, GRASS.perPee, 'pee');
  if (result === 'dead') {
    state.tidyToday = false;
    award(POINTS.deadGrass, 'DEAD GRASS', x, d.y - 10);
    return SFX.bad();
  }
  if (relief) award(POINTS.peeRelief, 'RELIEF', x, d.y - 10);
  else say('pee', x, d.y - 10);
}

function startPoop() {
  const d = state.dog;
  if (busy(d)) return;
  if (d.bowels < POOP.readyAt) return say('not yet', d.x + 16, d.y - 10);
  startAction('poop', POOP.ticks);
}

function poop() {
  const d = state.dog;
  d.bowels = 0;
  const { x, y } = dogFeet(d);
  const t = tileAt(x, y);
  if (t === 'h') return fertilize(x, y);
  if (isSprout(t)) return ruinSprout(x, y);
  if (!isWinter() && (isGarden(t) || t === 's')) {
    damage(x, y, 'x');
    state.tidyToday = false;
    award(POINTS.poopOnPlants, 'POOPED ON PLANTS', x, d.y - 10);
    return SFX.bad();
  }
  state.poops.push({ x: d.x + (d.dir > 0 ? 4 : 22), y, t: POOP.lastsTicks });
  if (t === 'K') {
    award(POINTS.poopOnDeck, 'POOPED ON DECK', x, d.y - 10);
    return SFX.bad();
  }
  say('plop', x, d.y - 10);
}

function fertilize(x, y) {
  setTile(x, y, 'f');
  say('fertilized', x, y - 30, '#c8945a');
  SFX.good();
}

function plantSeed(x, y) {
  const c = Math.floor(x / TILE);
  const r = Math.floor(y / TILE);
  setTile(x, y, 'e');
  state.regrow = state.regrow.filter(g => g.c !== c || g.r !== r);
  state.sprouts.push({ c, r, t: SPROUT.growTicks });
  say('watered!', x, y - 30, '#8fd14f');
  SFX.good();
}

function ruinSprout(x, y) {
  const c = Math.floor(x / TILE);
  const r = Math.floor(y / TILE);
  const grown = state.tiles[r][c] === 'g';
  setTile(x, y, MAP[r][c]);
  state.sprouts = state.sprouts.filter(s => s.c !== c || s.r !== r);
  state.tidyToday = false;
  award(grown ? POINTS.ruinPlant : POINTS.ruinSeedling, grown ? 'YOUR PLANT' : 'SEEDLING', x, y - 30);
  SFX.bad();
}

function updateSprouts() {
  if (state.raining && state.tick % 60 === 0) {
    state.tiles.forEach((row, r) => row.forEach((ch, c) => ch === 'f' && plantSeed(c * TILE + 8, r * TILE + 8)));
  }
  if (isWinter()) return;
  for (const s of state.sprouts) {
    s.t -= season() === 'SUMMER' ? WEATHER.summerGrowth : 1;
    if (s.t > 0) continue;
    state.tiles[s.r][s.c] = 'g';
    state.bgDirty = true;
    state.mapVersion++;
    award(POINTS.plantGrew, 'IT GREW', s.c * TILE + 8, s.r * TILE - 4);
    SFX.great();
  }
  state.sprouts = state.sprouts.filter(s => s.t > 0);
}

function inPuddle(p) {
  const fx = p.x + PERSON_FEET.x;
  const fy = p.y + PERSON_FEET.y;
  return state.puddles.some(m => dist(fx, fy, m.x, m.y) < PUDDLE.radius);
}

function steppedInPoop(p) {
  const fx = p.x + PERSON_FEET.x;
  const fy = p.y + PERSON_FEET.y;
  const hit = state.poops.find(m => dist(fx, fy, m.x, m.y) < POOP.stepRadius);
  if (hit) state.poops = state.poops.filter(m => m !== hit);
  return !!hit;
}

function drink() {
  const d = state.dog;
  state.bowl.full = false;
  state.bowl.refill = BOWL_REFILL_TICKS * (season() === 'SUMMER' ? WEATHER.summerRefill : 1);
  d.lastDrink = state.tick;
  d.bladder = Math.min(100, d.bladder + BLADDER.perDrink);
  award(POINTS.drink, 'SLURP', BOWL.x, BOWL.y - 20);
  SFX.good();
}

function eatFood() {
  state.food = false;
  state.dog.bowels = Math.min(100, state.dog.bowels + POOP.perMeal);
  award(POINTS.food, 'YUM', FOOD_BOWL.x, FOOD_BOWL.y - 20);
  SFX.great();
}

function checkBurger(d) {
  const mouth = { x: d.x + (d.dir > 0 ? 30 : 2), y: d.y + 10 };
  const reach = dist(mouth.x, mouth.y, BURGER.x, BURGER.y);
  if (reach < 14) {
    state.burger = false;
    if (Math.random() < WORTH_IT_CHANCE) {
      award(POINTS.worthIt, 'WORTH IT', BURGER.x, BURGER.y - 16);
      banner('WORTH IT!', 180);
      SFX.great();
      return;
    }
    award(POINTS.ateBurger, 'ATE THE BURGER', BURGER.x, BURGER.y - 16);
    banner('BAD DOG! THAT WAS FOR DINNER', 180);
    SFX.wipeout();
  } else if (reach < 48 && state.tick % 60 === 0) {
    say('sniff sniff', d.x + 16, d.y - 10);
  }
}

function finishAction() {
  const d = state.dog;
  const { x: fx, y: fy } = dogFeet(d);

  if (d.mode === 'beg') {
    askForPets();
    if (d.mode === 'walkies') return;
  }
  if (d.mode === 'pee') pee();
  if (d.mode === 'poop') poop();
  if (d.mode === 'drink') drink();
  if (d.mode === 'eat') eatFood();

  if (d.mode === 'dig' && 'hf'.includes(tileAt(fx, fy))) {
    fillHole(fx, fy);
    say('filled', fx, d.y - 10);
  } else if (d.mode === 'dig') {
    state.tidyToday = false;
    const t = tileAt(fx, fy);
    if (isSprout(t)) {
      ruinSprout(fx, fy);
    } else if ('.lwyz'.includes(t)) {
      damage(fx, fy, 'h');
      award(POINTS.digGrass, 'HOLE', fx, d.y - 10);
    } else if (!isWinter() && (isGarden(t) || 'sxBb'.includes(t))) {
      damage(fx, fy, 'u', false);
      if ('Bb'.includes(t)) award(POINTS.trampleLilac, 'LILACS', fx, d.y - 10);
      else award(POINTS.digGarden, 'GARDEN', fx, d.y - 10);
    } else {
      award(POINTS.digAgain, t === 'K' ? 'SCRATCHED DECK' : 'DIRT', fx, d.y - 10);
    }
    SFX.bad();
  }

  d.mode = 'idle';
}

function trample() {
  const d = state.dog;
  const { x: fx, y: fy } = dogFeet(d);
  const key = Math.floor(fy / TILE) * COLS + Math.floor(fx / TILE);
  const entered = key !== d.feetTile;
  d.feetTile = key;
  if (tileAt(fx, fy) === 'B') return brushLilac(d, fx, fy);
  if (isSprout(tileAt(fx, fy))) return entered && ruinSprout(fx, fy);
  d.lilacTile = -1;
  if (isWinter()) return winterStep(d, fx, fy, entered);
  if (!isGarden(tileAt(fx, fy)) && tileAt(fx, fy) !== 's') return;
  state.tidyToday = false;
  const tomato = MAP[Math.floor(fy / TILE)][Math.floor(fx / TILE)] === 'M';
  damage(fx, fy, 'x');
  if (tomato) award(POINTS.trampleTomato, 'TOMATOES', fx, d.y - 10);
  else award(POINTS.trampleGarden, MAP[Math.floor(fy / TILE)][Math.floor(fx / TILE)] === 'L' ? 'LETTUCE' : 'PLANTS', fx, d.y - 10);
  SFX.bad();
}

function brushLilac(d, fx, fy) {
  const key = Math.floor(fy / TILE) * COLS + Math.floor(fx / TILE);
  if (d.lilacTile === key) return;
  d.lilacTile = key;
  const hits = (state.lilacHits[key] ?? 0) + 1;
  if (hits < LILAC.hits) {
    state.lilacHits[key] = hits;
    return say('careful', fx, d.y - 10);
  }
  delete state.lilacHits[key];
  state.tidyToday = false;
  damage(fx, fy, 'b');
  award(POINTS.trampleLilac, 'LILACS', fx, d.y - 10);
  SFX.bad();
}

function winterStep(d, fx, fy, entered) {
  if (!entered) return;
  const t = tileAt(fx, fy);
  if (isGarden(t) || 'sxu'.includes(t)) {
    if (!(d.muddy > 0)) award(POINTS.mud, 'MUDDY PAWS', fx, d.y - 10);
    d.muddy = WEATHER.muddyPrints;
  } else if (t === 'K' && d.muddy > 0) {
    award(POINTS.muddyDeck, 'MUDDY DECK', fx, d.y - 10);
    SFX.bad();
  }
}

function rewardQuiet(d) {
  const quietFor = state.tick - d.lastBark;
  if (quietFor === 0 || quietFor % QUIET.ticks !== 0) return;
  d.quietStreak = Math.min(d.quietStreak + 1, QUIET.maxStreak);
  award(POINTS.quietDog * d.quietStreak, 'QUIET DOG', d.x + 16, d.y - 10);
}

function updateDog() {
  const d = state.dog;
  if (d.mode === 'walkies') return walkies(d);
  d.barkCooldown = Math.max(0, d.barkCooldown - 1);
  d.barkMeter = Math.max(0, d.barkMeter - BARK_METER.drain);
  rewardQuiet(d);
  updateStink(d);
  d.bladder = Math.min(100, d.bladder + BLADDER.fillPerTick);
  if (d.bladder >= 100 && !busy(d)) {
    d.mode = 'pee';
    d.timer = PEE_TICKS;
    d.accident = true;
    say('GOTTA GO', d.x + 16, d.y - 10, '#ffe14d');
  }
  d.bowels = Math.min(100, d.bowels + POOP.fillPerTick);
  if (!busy(d) && state.tick % HOLDING_EVERY === 0) {
    if (d.bladder >= BLADDER.warnAt) award(POINTS.holdingIt, 'HOLDING IT', d.x + 16, d.y - 10);
    if (d.bowels >= POOP.warnAt) award(POINTS.holdingIt, 'HOLDING IT', d.x + 16, d.y - 18);
    if (season() === 'SUMMER' && state.tick - d.lastDrink > WEATHER.thirstTicks) award(POINTS.thirsty, 'THIRSTY', d.x + 16, d.y - 26);
  }
  if (d.bowels >= 100 && !busy(d)) {
    d.mode = 'poop';
    d.timer = POOP.ticks;
    say('UH OH', d.x + 16, d.y - 10, '#c8945a');
  }
  const dx = (held.has('arrowright') ? 1 : 0) - (held.has('arrowleft') ? 1 : 0);
  const dy = (held.has('arrowdown') ? 1 : 0) - (held.has('arrowup') ? 1 : 0);
  d.heading = { x: dx, y: dy };

  if (d.mode === 'nap') {
    if (!dx && !dy) {
      d.napTicks++;
      if (d.napTicks % 60 === 0) award(POINTS.nap, 'Zzz', d.x + 24, d.y);
      return;
    }
    d.mode = 'idle';
  }

  if (busy(d)) {
    d.timer--;
    if (d.mode === 'dig' && state.tick % 3 === 0) dirt(d.x + 16, d.y + 22, '#6b4423');
    if (d.mode === 'pee' && state.tick % 2 === 0) dirt(d.x + (d.dir > 0 ? 6 : 26), d.y + 18, '#ffe14d');
    if (d.timer <= 0) finishAction();
    return;
  }

  const feet = dogFeet(d);
  if (state.bowl.full && dist(feet.x, feet.y, BOWL.x, BOWL.y) < 18) {
    d.mode = 'drink';
    d.timer = DRINK_TICKS;
    return;
  }
  if (state.food && dist(feet.x, feet.y, FOOD_BOWL.x, FOOD_BOWL.y) < 18) {
    d.mode = 'eat';
    d.timer = EAT_TICKS;
    return;
  }
  if (state.burger) checkBurger(d);

  d.sprinting = held.has('shift') && (dx !== 0 || dy !== 0);
  if (!dx && !dy) {
    d.mode = 'idle';
    return;
  }

  const speed = (d.sprinting ? SPEED.chase : SPEED.walk) * dogPace();
  const len = Math.hypot(dx, dy);
  const mx = (dx / len) * speed;
  const my = (dy / len) * speed;
  if (!dogBlocked(d.x + mx, d.y)) d.x += mx;
  if (!dogBlocked(d.x, d.y + my)) d.y += my;
  if (dx) d.dir = dx;
  d.mode = 'walk';
  d.walk++;
  if (isLegend() && state.tick % 2 === 0) {
    dirt(d.x + (d.dir > 0 ? 2 : 30), d.y + 10 + Math.random() * 8, RAINBOW[(state.tick >> 1) % RAINBOW.length]);
  } else if (d.sprinting && state.tick % 4 === 0) {
    dirt(d.x + (d.dir > 0 ? 4 : 28), d.y + 22, '#c8d8a0');
  }
  trample();
  wearGrass(d);
}

function randomYardPoint() {
  return { x: YARD_X + 24 + Math.random() * (W - YARD_X - 48), y: 30 + Math.random() * 130 };
}

const CRITTERS = {
  squirrel: {
    label: 'SQUIRREL', eats: 'PM', hours: [6, 20], munch: SQUIRREL_MUNCH_TICKS, max: 2,
    caught: () => POINTS.squirrel, ate: () => POINTS.squirrelAte,
    roam: SPEED.squirrelRoam, flee: SPEED.squirrelFlee, scared: SPEED.squirrelScared, home: SPEED.squirrelHome,
    homes: () => TREES,
  },
  rabbit: {
    label: 'RABBIT', eats: 'L', hours: [6, 21], munch: 120, max: 1,
    caught: () => POINTS.rabbit, ate: () => POINTS.rabbitAte,
    roam: SPEED.rabbitRoam, flee: SPEED.rabbitFlee, scared: SPEED.rabbitScared, home: SPEED.rabbitHome,
    homes: () => [2, 4, 6, 8, 10].map(r => ({ x: YARD_X + 4, y: r * TILE + 8 })),
  },
};
const critterOut = kind => {
  const [open, close] = CRITTERS[kind].hours;
  return hour() >= open && hour() < close;
};

function pickSquirrelTarget(s) {
  const { eats } = CRITTERS[s.kind];
  const garden = [];
  state.tiles.forEach((row, r) => row.forEach((ch, c) => {
    if (eats.includes(ch)) garden.push({ x: c * TILE + 8, y: r * TILE + 8 });
  }));
  const goForFood = garden.length && Math.random() < 0.5;
  const p = goForFood ? garden[Math.floor(Math.random() * garden.length)] : randomYardPoint();
  s.tx = p.x;
  s.ty = p.y;
}

function spawnCritter(kind) {
  const homes = CRITTERS[kind].homes();
  const home = homes[Math.floor(Math.random() * homes.length)];
  const s = { kind, x: home.x, y: home.y, home, dir: 1, life: 0, scared: 0, eating: 0 };
  pickSquirrelTarget(s);
  state.squirrels.push(s);
}
const spawnSquirrel = () => spawnCritter('squirrel');

function finishMunching(s) {
  if (isWinter()) return;
  if (!CRITTERS[s.kind].eats.includes(tileAt(s.x, s.y))) return;
  damage(s.x, s.y, 'x');
  award(CRITTERS[s.kind].ate(), 'MUNCHED', s.x, s.y - 18);
}

function updateSquirrels() {
  const d = state.dog;
  const awake = d.mode !== 'nap';
  const dcx = d.x + 16;
  const dcy = d.y + 14;

  for (const s of state.squirrels) {
    const kind = CRITTERS[s.kind];
    s.life++;
    s.scared = Math.max(0, s.scared - 1);
    const near = dist(dcx, dcy, s.x, s.y);

    if ((awake && near < 56) || s.scared) {
      if (s.eating > 0) {
        s.eating = 0;
        award(POINTS.savedPlant, 'SAVED PLANT', s.x, s.y - 18);
      }
      const away = near || 1;
      const jitter = Math.sin(s.life / 9) * 20;
      const speed = s.scared ? kind.scared : kind.flee;
      moveToward(s, s.x + ((s.x - dcx) / away) * 30 + jitter, s.y + ((s.y - dcy) / away) * 30 - jitter, speed);
    } else if (s.eating > 0) {
      if (--s.eating === 0) finishMunching(s);
    } else if (s.life > 600 || !critterOut(s.kind)) {
      moveToward(s, s.home.x, s.home.y, kind.home);
      if (dist(s.x, s.y, s.home.x, s.home.y) < 2) {
        s.gone = true;
        say('got away', s.x + (s.home.x < W / 2 ? 30 : -30), s.y + 6);
      }
    } else {
      if (dist(s.x, s.y, s.tx, s.ty) < 3) {
        if (!isWinter() && kind.eats.includes(tileAt(s.x, s.y))) {
          s.eating = kind.munch;
          say('munch', s.x, s.y - 18);
        }
        pickSquirrelTarget(s);
      } else {
        moveToward(s, s.tx, s.ty, kind.roam);
      }
    }

    s.x = clamp(s.x, YARD_X + 4, W - 8);
    s.y = clamp(s.y, 20, ROWS * TILE - 24);

    if (!s.gone && awake && overlap(dogBox(d), { x: s.x - 7, y: s.y - 5, w: 14, h: 11 })) {
      s.gone = true;
      award(kind.caught(), kind.label, s.x, s.y - 18);
      banner(`GOT THE ${kind.label}!`, 90);
      confetti(s.x, s.y);
      SFX.great();
    }
  }
  state.squirrels = state.squirrels.filter(s => !s.gone);
}

function spawnSkunk() {
  const edges = [YARD_X + 4, W - 8];
  const home = { x: edges[Math.floor(Math.random() * 2)], y: (3 + Math.floor(Math.random() * 6)) * TILE + 8 };
  state.skunk = { ...home, home, dir: 1, life: 0, target: randomYardPoint(), leaving: false };
}

function spookSkunk(k) {
  if (k.leaving) return;
  tally('skunk', 'scared');
  k.leaving = true;
  const d = state.dog;
  d.stink = STINK.ticks;
  say('PEE-YEW!', d.x + 16, d.y - 14, '#9be37a');
  banner('SKUNKED!');
  SFX.bad();
  sprayCloud(k);
}

function sprayCloud(k) {
  for (let i = 0; i < 24; i++) state.particles.push({ x: k.x, y: k.y - 4, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, t: 40, color: '#9be37a', floats: true });
}

function skunkTarget(k) {
  const b = state.burglar;
  return b && !b.hidden && !b.fleeing && dist(k.x, k.y, b.x + 12, b.y + 16) < STINK.sprayRadius;
}

function skunkBurglar(k, b) {
  tally('skunk', 'scared');
  k.leaving = true;
  k.dir = b.x + 12 > k.x ? 1 : -1;
  b.frozen = 0;
  b.stinky = true;
  scareOff(b, b.from);
  award(POINTS.skunkedBurglar, 'SKUNKED', b.x + 12, b.y - 10);
  const redeemed = state.score < 0;
  if (redeemed) state.score = 0;
  banner(redeemed ? 'REDEEMED! SCORE BACK TO 0' : 'THE SKUNK GOT THE BURGLAR!', 180);
  SFX.great();
  sprayCloud(k);
  sprayCloud({ x: b.x + 12, y: b.y + 16 });
}

function stinkPuff(x, y) {
  if (state.tick % 6 === 0) {
    state.particles.push({ x: x + Math.random() * 20, y, vx: (Math.random() - 0.5) * 0.4, vy: -0.4, t: 30, color: '#9be37a', floats: true });
  }
}

function updateSkunk() {
  const k = state.skunk;
  if (!k) return;
  const d = state.dog;
  k.life++;
  if (!k.leaving && (k.life > STINK.stays || !isNight())) k.leaving = true;
  if (k.leaving) {
    moveToward(k, k.home.x, k.home.y, SPEED.skunkLeaving);
    if (dist(k.x, k.y, k.home.x, k.home.y) < 2) state.skunk = null;
    return;
  }
  if (dist(k.x, k.y, k.target.x, k.target.y) < 3) k.target = randomYardPoint();
  moveToward(k, k.target.x, k.target.y, SPEED.skunk);
  if (d.mode === 'walk' && dist(d.x + 16, d.y + 16, k.x, k.y) < STINK.touchRadius) spookSkunk(k);
}

function updateStink(d) {
  if (d.stink <= 0) return;
  d.stink--;
  if (d.stink % STINK.every === 0) award(POINTS.stinky, 'STINKY', d.x + 16, d.y - 10);
  stinkPuff(d.x + 6, d.y + 4);
}

const CAT_ESCAPES = [{ x: GATE_X, y: 10 }, { x: YARD_X + 4, y: 4 * TILE + 8 }, { x: W - 6, y: 3 * TILE + 8 }];
const CAT_DOOR = { x: DOOR_SPOT.x + PERSON_FEET.x, y: DOOR_SPOT.y + 22 };

function spawnCat() {
  const escape = CAT_ESCAPES[Math.floor(Math.random() * CAT_ESCAPES.length)];
  state.cat = { ...CAT_DOOR, dir: 1, life: 0, scared: 0, escape };
  say('meow', CAT_DOOR.x, CAT_DOOR.y - 20, '#d0d0d8');
}

function spookCat(cat) {
  if (!cat.tallied) tally('cat', 'scared');
  cat.tallied = true;
  if (cat.scared === 0) say('HISS', cat.x, cat.y - 16, '#d0d0d8');
  cat.scared = CAT.scaredTicks;
}

function updateCat() {
  const cat = state.cat;
  if (!cat) return;
  const d = state.dog;
  cat.life++;
  if (d.mode === 'walk' && dist(d.x + 16, d.y + 16, cat.x, cat.y) < CAT.touchRadius) spookCat(cat);
  if (cat.scared > 0) {
    cat.scared--;
    moveToward(cat, CAT_DOOR.x, CAT_DOOR.y, SPEED.catFlee);
    if (dist(cat.x, cat.y, CAT_DOOR.x, CAT_DOOR.y) < 3) {
      award(POINTS.catHome, 'BACK INSIDE', cat.x, cat.y - 16);
      SFX.good();
      state.cat = null;
    }
    return;
  }
  moveToward(cat, cat.escape.x, cat.escape.y, SPEED.catSneak);
  if (dist(cat.x, cat.y, cat.escape.x, cat.escape.y) < 3) {
    award(POINTS.catGotAway, 'CAT GOT AWAY', cat.x, cat.y + 10);
    banner('THE CAT GOT AWAY!');
    SFX.bad();
    state.cat = null;
  }
}

function spawnBurglar(sneaky = false) {
  const fromSide = !sneaky && !sideBusy() && Math.random() < 0.5;
  const path = fromSide ? [SIDE_SPOT, DOOR_SPOT] : [GATE_SPOT, mid(), DOOR_SPOT];
  state.burglar = {
    ...path[0], from: path[0], dir: fromSide ? -1 : 1, frozen: 0, path, step: 1, wait: 0, barked: 0,
    hidden: sneaky ? SNEAK_TICKS : HEARING_TICKS, silent: sneaky, cue: randomGateCue(),
  };
  if (!sneaky) SFX[state.burglar.cue]();
  state.nextBurglar = between(SPAWN.burglar);
}

const recentlyAt = (p, spot) => p && p.from === spot && (p.hidden > 0 || state.tick - p.shownAt < GATE_GAP_TICKS);
const sideBusy = () => [...state.people, state.burglar].some(p => recentlyAt(p, SIDE_SPOT));
const gateBusy = () => [...state.people, state.burglar].some(p => recentlyAt(p, GATE_SPOT));

function arrive(p) {
  p.shownAt = state.tick;
  if (p.kind === 'delivery' && !state.burglar && Math.random() < SNEAK_CHANCE) spawnBurglar(true);
}

const ENTRIES = [DOOR_SPOT, WINDOW_SPOT];
const onLastLeg = b => b.step === b.path.length - 1;
const isGuarded = (entry, d) =>
  d.mode !== 'nap' && dist(d.x + 16, d.y + 20, entry.x + PERSON_FEET.x, entry.y + PERSON_FEET.y) < GUARD.radius;

function chooseEntry(b, d) {
  const options = ENTRIES.map(entry => ({ entry, route: routeTo(b, entry), guarded: isGuarded(entry, d) })).filter(o => o.route);
  if (!options.length) return;
  const cost = o => (o.guarded ? 2000 : 0) + o.route.holes * 1000 + o.route.length;
  const { entry } = options.reduce((a, o) => (cost(o) < cost(a) ? o : a));
  if (entry === b.path.at(-1)) return;
  b.path[b.path.length - 1] = entry;
  b.route = null;
}

function guardCheck(b, d) {
  const dogX = d.x + 16;
  const dogY = d.y + 20;
  const waypoint = b.path[b.step];
  if (b.step < b.path.length - 1 && dist(dogX, dogY, waypoint.x + PERSON_FEET.x, waypoint.y + PERSON_FEET.y) < AVOID_RADIUS) {
    b.step++;
    b.route = null;
  }
  const guarded = isGuarded(b.path.at(-1), d);
  const near = dist(b.x + PERSON_FEET.x, b.y + PERSON_FEET.y, d.x + 16, d.y + 20) < AVOID_RADIUS + 8;
  b.stalled = guarded && near ? (b.stalled ?? 0) + 1 : 0;
  if (b.stalled < GUARD.patience) return;
  award(POINTS.guarded, 'GUARDED', b.x + 12, b.y - 10);
  banner('THE BURGLAR GAVE UP!');
  SFX.good();
  scareOff(b, b.from);
}

function updateBurglar() {
  const b = state.burglar;
  if (!b) return;
  const d = state.dog;

  if (b.hidden > 0) {
    if (--b.hidden === 0) {
      b.shownAt = state.tick;
      if (!b.silent) {
        banner('INTRUDER!');
        SFX.alarm();
      }
    } else if (!b.silent && b.hidden % 40 === 0) {
      SFX[b.cue]();
    }
    return;
  }

  if (!b.fleeing && onLastLeg(b) && (state.tick % GUARD.rethinkTicks === 0 || !b.choseEntry)) {
    b.choseEntry = true;
    chooseEntry(b, d);
  }
  if (b.stinky) stinkPuff(b.x + 2, b.y + 4);
  if (b.slip > 0) b.slip--;
  b.avoidDog = d.mode !== 'nap' && !(b.slip > 0);
  if (!b.fleeing && b.avoidDog) guardCheck(b, d);

  if (inPuddle(b)) {
    if (!(b.slowed > 0)) say('ew', b.x + 12, b.y - 6);
    b.slowed = PUDDLE.slowTicks;
  } else if (b.slowed > 0) b.slowed--;
  const pace = (b.fleeing ? FLEE_SPEEDUP : 1) * (b.slowed > 0 ? PUDDLE.slowBy : 1) * snowPace();

  if (b.frozen > 0) {
    b.frozen--;
  } else if (followPath(b, SPEED.burglar * pace)) {
    if (!b.fleeing) {
      const gifts = state.packages.some(g => g.gift);
      const boxes = state.packages.length > 0;
      state.packages = [];
      if (gifts) {
        award(POINTS.robbedGifts, 'STOLE THE GIFTS', b.x + 12, b.y - 10);
        banner('THE BURGLAR STOLE THE GIFTS!');
      } else if (boxes) {
        award(POINTS.robbedPackage, 'STOLE THE PACKAGE', b.x + 12, b.y - 10);
        banner('THE BURGLAR STOLE THE PACKAGE!');
      } else {
        award(POINTS.robbed, 'ROBBED', b.x + 12, b.y - 10);
        banner('THE BURGLAR GOT IN!');
      }
      SFX.bad();
    }
    state.burglar = null;
    return;
  }

  if (!b.anchor || b.frozen || b.wait || b.stalled || dist(b.x, b.y, b.anchor.x, b.anchor.y) > 8) {
    b.anchor = { x: b.x, y: b.y, t: state.tick };
  } else if (state.tick - b.anchor.t > GUARD.stuckTicks) {
    b.slip = GUARD.slipTicks;
    b.anchor = null;
    if (!onLastLeg(b)) {
      b.step++;
      b.route = null;
    }
  }

  if (tripped(b)) {
    b.frozen = 45;
    if (b.trips >= TRIPS_TO_GIVE_UP) {
      award(POINTS.burglarBlocked, 'TRIPPED TWICE', b.x + 12, b.y - 10);
      banner('THE BURGLAR GAVE UP!');
      SFX.great();
      scareOff(b, b.from);
    }
  }

  if (steppedInPoop(b)) {
    award(POINTS.poopMine, 'STEPPED IN IT', b.x + 12, b.y - 10);
    stinkyBonus(b.x + 12, b.y - 18);
    banner('THE BURGLAR STEPPED IN POOP!');
    SFX.great();
    b.frozen = 0;
    scareOff(b, b.from);
  }

  if (d.mode === 'walk' && overlap(dogBox(d), personBox(b))) {
    award(POINTS.burglar, 'GOTCHA', b.x + 12, b.y - 10);
    banner('BURGLAR CAUGHT!');
    SFX.great();
    state.burglar = null;
  }
}

function spawnFriend() {
  const h = hour();
  const kinds = Object.keys(FRIENDS).filter(k => {
    const gateClear = FRIENDS[k].exit !== GATE_SPOT || (!gateBusy() && !state.burglar);
    const sideClear = FRIENDS[k].exit !== SIDE_SPOT || (!sideBusy() && (!state.burglar || k === 'hero'));
    const inSeason = k !== 'santa' || santaTonight();
    return inHours(h, FRIENDS[k].hours) && gateClear && sideClear && inSeason && !state.people.some(p => p.kind === k);
  });
  if (kinds.includes('rachel') && Math.random() > RACHEL.chance) kinds.splice(kinds.indexOf('rachel'), 1);
  const open = kinds.filter(k => !isNightly(k) || owesVisit(k));
  const due = inHours(h, NIGHTLY.hurry) ? open.filter(isNightly) : [];
  const choices = due.length ? due : open;
  if (isWinter() && choices.includes('delivery')) for (let i = 1; i < WEATHER.winterDeliveries; i++) choices.push('delivery');
  if (!choices.length) return;
  const kind = choices[Math.floor(Math.random() * choices.length)];
  if (isNightly(kind)) state.visited[kind] = { night: nightOf(), n: visitsTonight(kind) + 1 };
  const path = FRIENDS[kind].path();
  const cue = path[0] === NEIGHBOR_DOOR || path[0] === DOOR_SPOT ? 'creak' : randomGateCue();
  state.people.push({
    kind, ...path[0], from: path[0], dir: path[0] === SIDE_SPOT ? -1 : 1, path, step: 1, wait: 0, startled: 0, barked: 0,
    hidden: HEARING_TICKS, cue, hasBox: kind === 'delivery' || kind === 'santa', avoidDog: true,
  });
  SFX[cue]();
}

function dropPackage(p) {
  if (!p.hasBox) return;
  p.hasBox = false;
  state.packages.push({ x: p.x + 6, y: p.y + 26, ...(p.kind === 'santa' ? { t: SANTA.giftTicks, gift: true } : { t: PACKAGE_TICKS }) });
}

function hunt(p, b) {
  if (!p.hunting || !p.route?.length || state.tick % 30 === 0) {
    const route = routeTo(p, b);
    p.route = route?.length ? route : [{ x: b.x, y: b.y }];
  }
  p.hunting = true;
  const next = p.route[0];
  walk(p, next.x, next.y, SPEED.heroHunting);
  if (p.x === next.x && p.y === next.y) p.route.shift();
  if (!overlap(personBox(p), personBox(b))) return;
  award(POINTS.heroCatch, `${HERO.label}!`, b.x + 12, b.y - 10);
  banner(`${HERO.the}${HERO.label} GOT THE BURGLAR!`);
  SFX.great();
  state.burglar = null;
  p.route = p.hunting = null;
}

function updatePeople() {
  for (const p of state.people) {
    if (p.hidden > 0) {
      if (--p.hidden === 0) arrive(p);
      else if (p.hidden % 45 === 0) SFX[p.cue]();
      continue;
    }
    if (p.startled > 0) p.startled--;
    if (p.slip > 0) p.slip--;
    p.avoidDog = state.dog.mode !== 'nap' && !(p.slip > 0) && !p.leash;
    if (!p.anchor || p.wait || dist(p.x, p.y, p.anchor.x, p.anchor.y) > 8) {
      p.anchor = { x: p.x, y: p.y, t: state.tick };
    } else if (state.tick - p.anchor.t > GUARD.stuckTicks) {
      p.slip = GUARD.slipTicks;
      p.anchor = null;
    }
    const boost = p.fleeing ? FLEE_SPEEDUP : p.startled > 0 ? 2 : 1;
    const speed = FRIENDS[p.kind].speed * boost * snowPace();
    if (p.kind === 'hero' && !p.fleeing && state.burglar && !state.burglar.hidden) hunt(p, state.burglar);
    else {
      if (p.hunting) p.route = p.hunting = null;
      if (followPath(p, speed)) p.gone = true;
    }
    if (p.leash) {
      if (p.gone) {
        state.walkAway = RACHEL.walkTicks;
        state.dog.y = -100;
      }
      continue;
    }

    if (tripped(p)) {
      award(POINTS.friendTripped, 'TRIPPED', p.x + 12, p.y - 10);
      SFX.bad();
      if (p.trips >= TRIPS_TO_GIVE_UP) scareOff(p, p.from);
    }

    if (steppedInPoop(p)) {
      const family = p.kind === 'rachel' || p.kind === 'kid';
      award(family ? POINTS.poopOnFamily : POINTS.poopOnFriend, 'STEPPED IN IT', p.x + 12, p.y - 10);
      say('EWW', p.x + 12, p.y - 20);
      SFX.bad();
      scareOff(p, p.from);
    }

    const d = state.dog;
    if (!p.touched && jumpedOn(d, p)) {
      p.touched = true;
      scareOff(p, p.from);
      award(POINTS.jumpOnFriend, 'JUMPED UP', p.x + 12, p.y - 10);
      SFX.bad();
    }
  }
  state.people = state.people.filter(p => !p.gone);
}

function updateMealsAndCookouts(before) {
  const passed = h => before < h * 60 && state.minutes >= h * 60;
  for (const h of MEALS) {
    if (!passed(h)) continue;
    state.food = true;
    banner(h < 12 ? 'BREAKFAST!' : 'DINNER TIME!');
    SFX.good();
  }
  for (const [start, end] of COOKOUTS) {
    if (passed(start)) state.burger = true;
    if (passed(end)) state.burger = false;
  }
}

function toggleSeasons() {
  seasonsOn = !seasonsOn;
  try {
    localStorage.setItem('sadie.seasons', seasonsOn ? 'on' : 'off');
  } catch {}
  state.raining = false;
  state.tracks = [];
  state.bgDirty = true;
  state.mapVersion++;
  banner(seasonsOn ? `SEASONS ON: ${season()}` : 'SEASONS OFF', 120);
  document.dispatchEvent?.(new Event('seasons'));
}

function nextSeason() {
  if (!seasonsOn) return;
  const harvest = season() === 'FALL' ? harvestPoints() : 0;
  state.season = (state.season + 1) % SEASONS.length;
  if (isWinter()) {
    state.tiles = state.tiles.map((row, r) => row.map((ch, c) => (isSprout(ch) ? MAP[r][c] : ch)));
    state.sprouts = [];
    state.mapVersion++;
  }
  state.raining = false;
  state.tracks = [];
  state.dog.lastDrink = state.tick;
  state.bgDirty = true;
  banner(harvest ? `HARVEST +${harvest}! ${SEASON_BANNERS[season()]}` : SEASON_BANNERS[season()], 180);
  SFX.good();
}

function harvestPoints() {
  const healthy = state.tiles.flat().filter(ch => isGarden(ch) || ch === 'g').length;
  if (healthy) award(healthy * POINTS.harvest, 'HARVEST', state.dog.x + 16, state.dog.y - 18);
  return healthy * POINTS.harvest;
}

function updateRain() {
  if (season() !== 'SPRING') return (state.raining = false);
  if (Math.random() < (state.raining ? WEATHER.rainStop : WEATHER.rainStart)) {
    state.raining = !state.raining;
    if (state.raining) banner('RAIN!', 90);
  }
}

function stamp(e, x, y, kind) {
  if (e.lastPrint && dist(x, y, e.lastPrint.x, e.lastPrint.y) < WEATHER.trackStep) return;
  e.lastPrint = { x, y };
  e.leftFoot = !e.leftFoot;
  state.tracks.push({ x: x + (e.leftFoot ? -2 : 2), y, t: WEATHER.trackTicks, kind });
  if (kind === 'mud') e.muddy--;
}

function updateTracks() {
  if (!isWinter()) return;
  const d = state.dog;
  if (state.walkAway <= 0) stamp(d, d.x + 16, d.y + 21, d.muddy > 0 ? 'mud' : 'dog');
  for (const p of state.people) if (!p.hidden) stamp(p, p.x + PERSON_FEET.x, p.y + PERSON_FEET.y, 'person');
  const b = state.burglar;
  if (b && !b.hidden) stamp(b, b.x + PERSON_FEET.x, b.y + PERSON_FEET.y, 'burglar');
  for (const s of state.squirrels) stamp(s, s.x, s.y + 4, 'critter');
  for (const t of state.tracks) t.t--;
  state.tracks = state.tracks.filter(t => t.t > 0).slice(-WEATHER.maxTracks);
}

function updateClock() {
  const before = state.minutes;
  state.minutes += CLOCK.minutesPerTick;
  updateMealsAndCookouts(before);
  if (Math.floor(before / 60) !== Math.floor(state.minutes / 60)) updateRain();
  if (before < CLOCK.dawn * 60 && state.minutes >= CLOCK.dawn * 60) nextSeason();
  if (state.minutes >= 24 * 60) {
    state.minutes -= 24 * 60;
    state.day++;
    if (state.tidyToday) {
      award(POINTS.tidyDay, 'TIDY YARD', state.dog.x + 16, state.dog.y - 10);
      banner('TIDY YARD ALL DAY!', 180);
      SFX.great();
    }
    state.tidyToday = true;
  }
}

const isNight = () => (isWinter() ? hour() < 8 || hour() >= 17 : hour() < 6 || hour() >= 20);

const count = kind => state.squirrels.filter(s => s.kind === kind).length;

function updateSpawns() {
  if (state.dog.mode === 'walkies') return;
  const night = isNight();
  if (--state.nextSquirrel <= 0) {
    if (critterOut('squirrel') && count('squirrel') < CRITTERS.squirrel.max) spawnCritter('squirrel');
    state.nextSquirrel = Math.round(between(SPAWN.squirrel) / (season() === 'FALL' ? WEATHER.fallSquirrels : 1));
  }
  if (--state.nextRabbit <= 0) {
    if (critterOut('rabbit') && count('rabbit') < CRITTERS.rabbit.max) spawnCritter('rabbit');
    state.nextRabbit = between(SPAWN.rabbit);
  }
  if (!state.cat && --state.nextCat <= 0) {
    spawnCat();
    state.nextCat = between(SPAWN.cat);
  }
  if (!state.skunk && --state.nextSkunk <= 0) {
    if (night && (!isWinter() || Math.random() < WEATHER.winterSkunks)) spawnSkunk();
    state.nextSkunk = between(SPAWN.skunk);
  }
  state.nextBurglar -= night ? SPAWN.nightBurglars - 1 : 0;
  if (!state.burglar && --state.nextBurglar <= 0) {
    if (gateBusy()) state.nextBurglar = 60;
    else spawnBurglar();
  }
  if (--state.nextFriend <= 0) {
    if (state.people.length < 2 || nightlyDue()) spawnFriend();
    state.nextFriend = Math.round(between(SPAWN.friend) / (hour() < 6 ? CLOCK.lateNightVisitsFaster : 1));
    if (nightlyDue()) state.nextFriend = Math.min(state.nextFriend, NIGHTLY.retryTicks);
  }
}

function dirt(x, y, color) {
  state.particles.push({ x, y, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random(), t: 20, color });
}

function updateDream(d) {
  if (d.mode !== 'nap') {
    for (const b of state.bones) poof(b.x, b.y);
    state.bones = [];
    return;
  }
  if (state.bones.length >= DREAM.bones || d.napTicks % DREAM.every !== 1) return;
  const spot = mid();
  const at = { x: spot.x + PERSON_FEET.x, y: spot.y + PERSON_FEET.y };
  if (state.bones.some(b => dist(b.x, b.y, at.x, at.y) < DREAM.spacing)) return;
  state.bones.push(at);
  poof(at.x, at.y);
}

function poof(x, y) {
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    state.particles.push({ x, y, vx: Math.cos(angle) * 0.6, vy: Math.sin(angle) * 0.6, t: 18, color: '#ffffff', floats: true });
  }
}

function updateEffects() {
  updateDream(state.dog);
  for (const f of state.floats) { f.t--; f.y -= 0.35; }
  state.floats = state.floats.filter(f => f.t > 0);
  if (state.burger && state.tick % 10 === 0) {
    state.particles.push({ x: BURGER.x - 4 + Math.random() * 8, y: BURGER.y - 10, vx: 0, vy: -0.6, t: 30, color: '#d8d8d8', floats: true });
  }
  for (const p of state.particles) {
    p.t--;
    p.x += p.vx;
    p.y += p.vy;
    if (!p.floats) p.vy += 0.15;
  }
  state.particles = state.particles.filter(p => p.t > 0);
  for (const h of state.hearts) { h.t--; h.y -= 0.5; }
  state.hearts = state.hearts.filter(h => h.t > 0);
  for (const p of state.packages) p.t--;
  if (!state.bowl.full && --state.bowl.refill <= 0) state.bowl.full = true;
  state.packages = state.packages.filter(p => p.t > 0);
  state.poops = state.poops.filter(m => --m.t > 0);
  state.puddles = state.puddles.filter(m => --m.t > 0);
  if (state.banner && --state.banner.t <= 0) state.banner = null;
  if (state.dog.barkAnim > 0) state.dog.barkAnim--;
}

let bestScore = (() => {
  try {
    return Number(localStorage.getItem('sadie.best')) || 0;
  } catch {
    return 0;
  }
})();

function saveBest() {
  if (state.score <= bestScore) return;
  bestScore = state.score;
  try {
    localStorage.setItem('sadie.best', bestScore);
  } catch {}
}

function update() {
  state.tick++;
  saveBest();
  updateClock();
  updateDog();
  updateSquirrels();
  updateSkunk();
  updateCat();
  updateBurglar();
  updatePeople();
  updateRegrow();
  updateSprouts();
  updateTracks();
  updateSpawns();
  updateEffects();
  if (state.peek > 0) state.peek--;
  if (hasHalo() && !state.haloEarned) {
    state.haloEarned = true;
    banner('ANGEL DOGGIE! 2X SPEED, 2X POINTS', 240);
    SFX.angel();
  }
  if (isLegend() && !state.legendEarned) {
    state.legendEarned = true;
    banner('YOU WIN! LEGENDARY GOOD DOG!', 300);
    fireworks();
    SFX.angel();
    setTimeout(SFX.great, 1000);
  }
}

function confetti(x, y) {
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2;
    const speed = 1 + Math.random() * 1.5;
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.5,
      t: 45, color: RAINBOW[i % RAINBOW.length],
    });
  }
}

function fireworks() {
  for (let burst = 0; burst < 6; burst++) {
    const x = YARD_X + 20 + Math.random() * (W - YARD_X - 40);
    const y = 20 + Math.random() * 60;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const speed = 1.5 + Math.random();
      state.particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1,
        t: 50 + burst * 8, color: RAINBOW[burst % RAINBOW.length],
      });
    }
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

const GRASS_LOOK = {
  SPRING: ['#5aa83c', '#4a9430', '#7cc850'],
  SUMMER: ['#6aa834', '#5a9a2c', '#c8d050'],
  FALL: ['#7a9a3a', '#6a8a30', '#e0902a'],
  WINTER: ['#e8eef3', '#cfdae3', '#ffffff'],
  CLASSIC: ['#5aa83c', '#4a9430', '#7cc850'],
};

function grass(g, x, y, c, r) {
  const [base, dark, light] = GRASS_LOOK[season()];
  px(g, x, y, 16, 16, base);
  for (let i = 0; i < 8; i++) {
    const h = hash(c, r, i);
    px(g, x + (h % 16), y + ((h >> 5) % 15), 1, 2, i % 3 ? dark : light);
  }
}

function soil(g, x, y, c, r, base = '#7a4e2a') {
  px(g, x, y, 16, 16, base);
  for (let i = 0; i < 6; i++) {
    const h = hash(c, r, i, 7);
    px(g, x + (h % 15), y + ((h >> 4) % 16), 2, 1, '#5e3a1e');
  }
}

function siding(g, x, y, base, line) {
  px(g, x, y, 16, 16, base);
  for (let i = 3; i < 16; i += 4) px(g, x, y + i, 16, 1, line);
}

function house(g, x, y, c, r) {
  px(g, x, y, 16, 16, '#9c7250');
  for (let row = 0; row < 4; row++) {
    for (let bx = row % 2 ? -4 : 0; bx < 16; bx += 8) {
      const left = Math.max(0, bx);
      const right = Math.min(16, bx + 7);
      px(g, x + left, y + row * 4, right - left, 3, hash(c, r, row, bx) % 3 ? '#a8432c' : '#923823');
    }
  }
  px(g, x, y, 16, 2, '#5a2a1a');
}

const NEIGHBOR_SIDING = ['#f4e4a8', '#dccb88'];
const BIG_TREE = { x: 40, y: 128, trunkY: 140 };

const isLeftHalf = (c, r) => MAP[r][c - 1] !== MAP[r][c];
const isTopHalf = (c, r) => MAP[r - 1][c] !== MAP[r][c];

const TILE_ART = {
  '.': grass,
  q: grass,
  F(g, x, y) {
    px(g, x, y, 16, 16, '#9b6a3a');
    for (let i = 0; i < 16; i += 4) px(g, x + i, y, 1, 16, '#6b4423');
    px(g, x, y + 4, 16, 2, '#7a5030');
    px(g, x, y + 11, 16, 2, '#7a5030');
  },
  V(g, x, y, c, r) {
    grass(g, x, y, c, r);
    px(g, x + 4, y, 8, 16, '#9b6a3a');
    for (let i = 0; i < 16; i += 4) px(g, x + 4, y + i, 8, 1, '#6b4423');
    px(g, x + 5, y, 2, 16, '#7a5030');
    px(g, x + 9, y, 2, 16, '#7a5030');
  },
  G(g, x, y, c, r) {
    const left = isLeftHalf(c, r);
    px(g, x, y, 16, 16, '#c08850');
    for (let i = 0; i < 16; i++) px(g, x + i, y + (left ? i : 15 - i), 1, 1, '#6b4423');
    px(g, x, y, 16, 1, '#6b4423');
    px(g, x + (left ? 0 : 15), y, 1, 16, '#6b4423');
  },
  T(g, x, y, c, r) {
    grass(g, x, y, c, r);
    px(g, x + 6, y + 4, 4, 12, '#6b4423');
  },
  B(g, x, y, c, r) {
    grass(g, x, y, c, r);
    blob(g, x + 8, y + 9, 7, '#2f6e34');
    blob(g, x + 6, y + 7, 4, '#3f8a3a');
    for (const [lx, ly] of [[4, 4], [10, 3], [13, 8], [5, 11], [10, 12]]) {
      const tall = hash(c, r, lx) % 2;
      px(g, x + lx - 1, y + ly - tall, 3, 3 + tall, '#9a6fc8');
      px(g, x + lx, y + ly - 1 - tall, 1, 1, '#c9a8ec');
      px(g, x + lx - 1, y + ly + 2, 1, 1, '#7a4fa8');
    }
  },
  b(g, x, y, c, r) {
    grass(g, x, y, c, r);
    blob(g, x + 8, y + 12, 5, '#2f6e34');
    blob(g, x + 5, y + 12, 3, '#4a7a3a');
    for (const [lx, ly] of [[3, 14], [8, 9], [12, 13], [6, 4]]) px(g, x + lx, y + ly, 2, 1, '#9a6fc8');
    px(g, x + 10, y + 6, 1, 1, '#c9a8ec');
  },
  f(g, x, y, c, r) {
    grass(g, x, y, c, r);
    blob(g, x + 8, y + 9, 4, '#6b4423');
    blob(g, x + 8, y + 9, 3, '#2a180a');
    px(g, x + 6, y + 8, 3, 2, '#7a4a1e');
    px(g, x + 9, y + 10, 2, 1, '#7a4a1e');
  },
  e(g, x, y, c, r) {
    grass(g, x, y, c, r);
    blob(g, x + 8, y + 11, 4, '#6b4423');
    px(g, x + 7, y + 5, 2, 6, '#3f9a40');
    px(g, x + 4, y + 5, 3, 2, '#5cb85c');
    px(g, x + 9, y + 3, 3, 2, '#5cb85c');
  },
  g(g, x, y, c, r) {
    grass(g, x, y, c, r);
    px(g, x + 7, y + 6, 2, 10, '#3f9a40');
    px(g, x + 3, y + 10, 4, 2, '#5cb85c');
    px(g, x + 9, y + 8, 4, 2, '#5cb85c');
    blob(g, x + 8, y + 4, 4, '#ffd23f');
    blob(g, x + 8, y + 4, 2, '#7a4a1e');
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
  L(g, x, y, c, r) {
    soil(g, x, y, c, r);
    for (const [lx, ly] of [[5, 5], [11, 11]]) {
      blob(g, x + lx, y + ly, 4, '#5cb85c');
      blob(g, x + lx, y + ly, 2, '#9be37a');
      px(g, x + lx - 1, y + ly - 1, 2, 2, '#d4f7a8');
    }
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
  s(g, x, y, c, r) {
    soil(g, x, y, c, r);
    for (const [sx, sy] of [[3, 4], [10, 3], [6, 10], [12, 11]]) {
      px(g, x + sx, y + sy, 1, 3, '#4cb050');
      px(g, x + sx - 1, y + sy, 1, 1, '#7cc850');
      px(g, x + sx + 1, y + sy, 1, 1, '#7cc850');
    }
  },
  u(g, x, y, c, r) {
    soil(g, x, y, c, r, '#5e3a1e');
    blob(g, x + 8, y + 9, 4, '#3d2410');
    blob(g, x + 8, y + 9, 3, '#2a180a');
  },
  h(g, x, y, c, r) {
    grass(g, x, y, c, r);
    blob(g, x + 8, y + 9, 4, '#6b4423');
    blob(g, x + 8, y + 9, 3, '#2a180a');
  },
  l(g, x, y, c, r) {
    px(g, x, y, 16, 16, '#8aa846');
    for (let i = 0; i < 6; i++) {
      const h = hash(c, r, i, 11);
      px(g, x + (h % 15), y + ((h >> 4) % 15), 2, 1, i % 2 ? '#a89a52' : '#6e9a3a');
    }
  },
  w(g, x, y, c, r) {
    px(g, x, y, 16, 16, '#7a5a32');
    for (let i = 0; i < 5; i++) {
      const h = hash(c, r, i, 13);
      px(g, x + (h % 14), y + ((h >> 4) % 14), 3, 2, '#5e4224');
    }
    for (let i = 0; i < 3; i++) {
      const h = hash(c, r, i, 17);
      px(g, x + (h % 15), y + ((h >> 4) % 14), 1, 2, '#6e9a3a');
    }
  },
  K(g, x, y, c, r) {
    px(g, x, y, 16, 16, '#b8814a');
    for (let i = 3; i < 16; i += 4) px(g, x, y + i, 16, 1, '#8a5a2b');
    for (let row = 0; row < 4; row++) {
      const seam = (hash(c, row) % 10) + 3;
      px(g, x + seam, y + row * 4, 1, 3, '#8a5a2b');
    }
    if (MAP[r - 1][c] !== 'K') {
      px(g, x, y, 16, 2, '#6b4423');
      if (c % 3 === 0) px(g, x + 6, y, 3, 4, '#5a3a1e');
    }
    if (!'KR'.includes(MAP[r][c - 1])) px(g, x, y, 2, 16, '#6b4423');
  },
  y(g, x, y, c, r) {
    grass(g, x, y, c, r);
    blob(g, x + 8, y + 9, 4, '#a8b048');
    blob(g, x + 7, y + 8, 2, '#c0b858');
  },
  z(g, x, y, c, r) {
    grass(g, x, y, c, r);
    blob(g, x + 8, y + 9, 6, '#c8b060');
    for (let i = 0; i < 6; i++) {
      const h = hash(c, r, i, 19);
      px(g, x + 3 + (h % 10), y + 4 + ((h >> 4) % 10), 1, 2, '#a08840');
    }
  },
  R(g, x, y, c, r) {
    TILE_ART.K(g, x, y, c, r);
    px(g, x + 3, y + 9, 2, 7, '#2a2a30');
    px(g, x + 11, y + 9, 2, 7, '#2a2a30');
    px(g, x + 1, y + 2, 14, 8, '#2a2a30');
    px(g, x + 2, y + 3, 12, 1, '#6a6a74');
    px(g, x + 2, y + 5, 12, 1, '#6a6a74');
    px(g, x + 14, y + 4, 2, 2, '#8a8a94');
  },
  H: house,
  D(g, x, y, c, r) {
    house(g, x, y, c, r);
    const left = isLeftHalf(c, r);
    px(g, x + (left ? 3 : 0), y + 1, 13, 15, '#4a2410');
    px(g, x + (left ? 4 : 0), y + 2, 12, 14, '#7a3b1d');
    px(g, x + (left ? 12 : 2), y + 8, 2, 2, '#ffe14d');
  },
  W(g, x, y, c, r) {
    house(g, x, y, c, r);
    const left = isLeftHalf(c, r);
    px(g, x + (left ? 3 : 0), y + 3, 13, 11, '#e8e0d0');
    px(g, x + (left ? 4 : 0), y + 4, 11, 9, '#bfe3ff');
    px(g, x + (left ? 15 : 0), y + 4, 1, 9, '#e8e0d0');
    px(g, x + (left ? 2 : 0), y + 13, 14, 2, '#5a2a1a');
  },
  N(g, x, y, c, r) {
    siding(g, x, y, ...NEIGHBOR_SIDING);
    if (r === 2 || r === 8) {
      px(g, x + 2, y + 2, 12, 11, '#3a4a5a');
      px(g, x + 3, y + 3, 10, 9, '#bfe3ff');
      px(g, x + 7, y + 3, 2, 9, '#3a4a5a');
    }
  },
  O(g, x, y, c, r) {
    siding(g, x, y, ...NEIGHBOR_SIDING);
    const top = isTopHalf(c, r);
    px(g, x + 2, y + (top ? 2 : 0), 12, top ? 14 : 16, '#5a1a14');
    px(g, x + 3, y + (top ? 3 : 0), 10, top ? 13 : 16, '#b03a2e');
    if (!top) px(g, x + 10, y + 2, 2, 2, '#ffe14d');
  },
};

function drawBackground() {
  state.tiles.forEach((row, r) => row.forEach((ch, c) => TILE_ART[ch](bctx, c * TILE, r * TILE, c, r)));
  if (isWinter()) {
    state.tiles.forEach((row, r) => row.forEach((ch, c) => {
      if ('PLMsx'.includes(ch)) soil(bctx, c * TILE, r * TILE, c, r);
      if (ch === 'B') {
        grass(bctx, c * TILE, r * TILE, c, r);
        bareBranches(bctx, c * TILE + 8, r * TILE + 14, 5);
      }
      if ('HWD'.includes(ch)) return;
      for (let i = 0; i < 7; i++) {
        const h = hash(c, r, i, 23);
        px(bctx, c * TILE + (h % 15), r * TILE + ((h >> 4) % 15), 2, 1, '#ffffff');
      }
    }));
  }
  const [, mid, light, top] = CANOPY_LOOK[season()];
  state.tiles.forEach((row, r) => row.forEach((ch, c) => {
    if (ch !== 'T') return;
    const x = c * TILE + 8;
    const y = r * TILE + 2;
    if (c === EVERGREEN.c && r === EVERGREEN.r) return pine(bctx, x, PINE_TOP);
    if (isWinter()) return bareBranches(bctx, x, y + 2, 7);
    blob(bctx, x, y, 9, mid);
    blob(bctx, x - 2, y - 2, 5, light);
    blob(bctx, x - 3, y - 4, 2, top);
  }));
  const { x, y, trunkY } = BIG_TREE;
  px(bctx, x - 4, trunkY - 20, 8, ROWS * TILE - TILE - trunkY + 20, '#5a3a1e');
  px(bctx, x - 2, trunkY - 20, 2, ROWS * TILE - TILE - trunkY + 20, '#7a5030');
  px(bctx, x - 8, ROWS * TILE - TILE - 3, 16, 3, '#5a3a1e');
  state.bgDirty = false;
}

const CANOPY_LOOK = {
  SPRING: ['#24592a', '#2e6b2e', '#3f8a3a', '#5aa83c'],
  SUMMER: ['#1e4f24', '#24592a', '#2e6b2e', '#4a9430'],
  FALL: ['#8a3418', '#b8541e', '#d8802a', '#f0c040'],
  WINTER: ['#5a3a1e', '#5a3a1e', '#7a5030', '#ffffff'],
  CLASSIC: ['#24592a', '#2e6b2e', '#3f8a3a', '#5aa83c'],
};

const EVERGREEN = { c: COLS - 1, r: 1 };
const PINE_TIERS = [[0, 6, 3], [4, 7, 5], [9, 8, 7], [15, 9, 8]];
const PINE_TOP = EVERGREEN.r * TILE - 16;

function pine(g, cx, top) {
  for (const [dy, h, half] of PINE_TIERS) {
    for (let i = 0; i < h; i++) {
      const w = Math.max(1, Math.round((half * (i + 1)) / h));
      px(g, cx - w, top + dy + i, w * 2, 1, i === h - 1 ? '#163d1c' : '#1f5a28');
      if (isWinter() && i === 0) px(g, cx - w, top + dy, w * 2, 1, '#ffffff');
    }
    if (isWinter()) px(g, cx - half, top + dy + h - 2, 2, 1, '#ffffff');
  }
}

const LIGHT_SPOTS = [
  [0, 2], [-2, 4], [1, 6], [-3, 9], [2, 9], [-2, 11], [1, 12], [4, 14], [-4, 14], [-6, 16],
  [5, 16], [0, 17], [-3, 18], [3, 19], [-5, 21], [1, 21], [5, 21], [-7, 23], [3, 23], [7, 23],
];
const LIGHT_COLORS = ['#ff4a4a', '#4dc3ff', '#ffe14d', '#8fd14f', '#ff8fc8'];

function drawLights() {
  if (!isWinter()) return;
  const cx = EVERGREEN.c * TILE + 8;
  const top = PINE_TOP;
  LIGHT_SPOTS.forEach(([dx, dy], i) => {
    const color = LIGHT_COLORS[(i + (state.tick >> 5)) % LIGHT_COLORS.length];
    px(ctx, cx + dx, top + dy, 1, 1, color);
  });
}

function bareBranches(g, x, y, size) {
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, -0.4], [1, -0.5], [0, -1]]) {
    for (let i = 1; i <= size; i++) px(g, Math.round(x + dx * i), Math.round(y + dy * i), 2, 2, i < size / 2 ? '#5a3a1e' : '#7a5030');
    px(g, Math.round(x + dx * size), Math.round(y + dy * size) - 1, 3, 1, '#ffffff');
  }
}

const CANOPIES = Object.fromEntries([...SEASONS, 'CLASSIC'].map(name => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const m = 32;
  const [deep, mid, light, top] = CANOPY_LOOK[name];
  if (name === 'WINTER') {
    bareBranches(g, m, m + 20, 16);
    bareBranches(g, m - 8, m + 8, 9);
    bareBranches(g, m + 9, m + 6, 9);
  } else {
    blob(g, m, m + 4, 22, deep);
    blob(g, m - 10, m - 2, 13, mid);
    blob(g, m + 9, m - 6, 12, mid);
    blob(g, m - 6, m - 8, 8, light);
    blob(g, m - 9, m - 11, 3, top);
  }
  return [name, c];
}));

function drawBigTreeCanopy() {
  ctx.drawImage(CANOPIES[season()], BIG_TREE.x - 32, BIG_TREE.y - 36);
}

function sprite(img, x, y) {
  ctx.drawImage(img, Math.round(x), Math.round(y), img.width * SCALE, img.height * SCALE);
}

function shadow(x, y, w) {
  px(ctx, Math.round(x), Math.round(y), w, 3, 'rgba(0,0,0,0.25)');
}

function drawDog() {
  const d = state.dog;
  if (state.walkAway > 0) return;
  const side = d.dir > 0 ? 'R' : 'L';
  const stride = d.sprinting ? 2 : 3;
  let img = SPR.dogA[side];
  if (d.mode === 'nap') img = SPR.dogNap[side];
  else if (d.mode === 'beg' || d.mode === 'poop') img = SPR.dogSit[side];
  else if (d.mode === 'pee') img = SPR.dogPee[side];
  else if ((d.mode === 'walk' || d.mode === 'walkies') && (d.walk >> stride) % 2) img = SPR.dogB[side];

  const bob = d.mode === 'dig' ? 2 * ((state.tick >> 2) % 2) : d.mode === 'drink' || d.mode === 'eat' ? 2 : 0;
  const x = Math.round(d.x);
  const y = Math.round(d.y) + bob;
  shadow(x + 4, d.y + 21, 24);
  if (isLegend() && d.mode !== 'nap') {
    const wing = (state.tick >> 3) % 2 ? SPR.wingUp : SPR.wingDown;
    sprite(wing[side], x + (d.dir > 0 ? 4 : 12), y - 4);
  }
  sprite(img, x, y);

  if (d.barkAnim > 0) {
    const mx = x + (d.dir > 0 ? 32 : -1);
    for (let i = 0; i < 3; i++) {
      const len = 4 + i * 4;
      px(ctx, mx + d.dir * (3 + i * 5), y + 12 - len / 2, 2, len, '#ffffff');
    }
  }

  if (d.mode !== 'nap' && somethingHeard()) {
    text('?', x + (d.dir > 0 ? 22 : 2), y - 10, '#ffffff');
  }

  if (d.mode === 'nap' && (state.tick >> 5) % 2) {
    text('z', x + (d.dir > 0 ? 28 : -6), y + 4 - ((state.tick >> 3) % 4), '#ffffff');
  }

  if (state.score >= HALO_SCORE) {
    const hx = x + (d.dir > 0 ? 16 : -2);
    const hy = y + (d.mode === 'nap' ? 8 : -6) + Math.round(Math.sin(state.tick / 15));
    sprite(SPR.halo.R, hx, hy);
  }
}

function drawSquirrel(s) {
  const hop = s.eating > 0 ? -((s.eating >> 2) % 2) : s.life % 16 < 8 ? 0 : -2;
  shadow(s.x - 6, s.y + 6, 12);
  sprite(SPR[s.kind][s.dir > 0 ? 'R' : 'L'], s.x - 8, s.y - 8 + hop);
}

function drawCat(cat) {
  const step = cat.life % 16 < 8 ? 0 : -1;
  shadow(cat.x - 8, cat.y + 5, 16);
  sprite(SPR.cat[cat.dir > 0 ? 'R' : 'L'], cat.x - 10, cat.y - 8 + step);
}

function drawSkunk(k) {
  const waddle = k.life % 20 < 10 ? 0 : -1;
  shadow(k.x - 10, k.y + 6, 20);
  sprite(SPR.skunk[k.dir > 0 ? 'R' : 'L'], k.x - 12, k.y - 8 + waddle);
}

function drawPerson(p, name, mark) {
  const still = p.wait > 0 || p.frozen > 0;
  const hop = p.kind === 'kid' ? 3 * ((state.tick >> 4) % 2) : 0;
  const bob = still ? hop : 2 * ((state.tick >> 3) % 2);
  shadow(p.x + 4, p.y + 30, 16);
  sprite(SPR[name][p.dir > 0 ? 'R' : 'L'], p.x, p.y - bob);
  if (mark) text(mark, p.x + 6, p.y - 12, '#ffe14d');
}

function drawFriend(p) {
  const name = p.kind === 'delivery' ? (p.hasBox ? 'deliveryBox' : 'delivery') : p.kind;
  drawPerson(p, name, p.startled > 0 ? '?!' : '');
}

function drawPeek() {
  const dir = state.dog.x + 16 > DOOR_SPOT.x + 12 ? 1 : -1;
  sprite(SPR.rachel[dir > 0 ? 'R' : 'L'], DOOR_SPOT.x, DOOR_SPOT.y);
  text('!!', DOOR_SPOT.x + 6, DOOR_SPOT.y - 12, '#ff5a5a');
}

function drawCue(p) {
  const { x, y } = cueSpot(p);
  const pulse = (state.tick >> 3) % 3;
  for (let i = 0; i <= pulse; i++) {
    const len = 3 + i * 3;
    px(ctx, x - 8 - i * 4, y - len / 2, 1, len, '#ffffff');
    px(ctx, x + 8 + i * 4, y - len / 2, 1, len, '#ffffff');
  }
  centeredText(`*${p.cue}*`, x, y + 8, '#ffffff');
}

function darkness() {
  const h = hour();
  const [dawn, light, dusk, dark] = isWinter() ? [6, 8.5, 15.5, 18] : [5, 7, 18, 21];
  if (h < dawn || h >= dark) return 0.5;
  if (h < light) return (0.5 * (light - h)) / (light - dawn);
  if (h < dusk) return 0;
  return (0.5 * (h - dusk)) / (dark - dusk);
}

const TRACK_LOOK = { mud: [2, 2, '#6b4423'], dog: [2, 2, '#9aa8b4'], person: [2, 3, '#8a98a8'], burglar: [2, 3, '#7a8898'], critter: [1, 1, '#a8b4c0'] };

function drawTracks() {
  for (const t of state.tracks) {
    const [w, h, color] = TRACK_LOOK[t.kind];
    ctx.globalAlpha = Math.min(1, t.t / 600) * 0.8;
    px(ctx, Math.round(t.x), Math.round(t.y), w, h, color);
  }
  ctx.globalAlpha = 1;
}

function drawWeather() {
  const t = state.tick;
  const yardH = ROWS * TILE;
  if (state.raining) {
    for (let i = 0; i < 60; i++) px(ctx, Math.round((i * 53 + t * 1.5) % W), Math.round((i * 97 + t * 6) % yardH), 1, 4, 'rgba(170,200,255,0.6)');
  } else if (isWinter()) {
    for (let i = 0; i < 40; i++) {
      const x = (i * 71 + Math.sin((t + i * 40) / 40) * 6 + W) % W;
      px(ctx, Math.round(x), Math.round((i * 113 + t * 0.6) % yardH), 2, 2, 'rgba(255,255,255,0.9)');
    }
  } else if (season() === 'FALL') {
    for (let i = 0; i < 10; i++) {
      const x = (i * 97 + Math.sin((t + i * 60) / 30) * 10 + t * 0.3 + W) % W;
      px(ctx, Math.round(x), Math.round((i * 61 + t * 0.5) % yardH), 2, 2, i % 2 ? '#e0902a' : '#c0441e');
    }
  }
}

function drawNight() {
  const dark = darkness();
  if (dark <= 0) return;
  px(ctx, 0, 0, W, ROWS * TILE, `rgba(10,16,48,${dark})`);
  ctx.globalAlpha = Math.min(1, dark * 2);
  for (const wy of [2 * TILE + 3, 8 * TILE + 3]) {
    px(ctx, 3, wy, 10, 9, '#ffd86b');
    px(ctx, 7, wy, 2, 9, '#3a4a5a');
  }
  ctx.globalAlpha = 1;
}

function clockText() {
  const m = Math.floor(state.minutes / 10) * 10;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')}${h < 12 ? 'AM' : 'PM'}`;
}

function drawBowl() {
  const { x, y } = BOWL;
  px(ctx, x - 8, y - 2, 16, 6, '#6a7480');
  px(ctx, x - 7, y - 3, 14, 2, '#c8d0d8');
  px(ctx, x - 6, y - 1, 12, 2, state.bowl.full ? '#4dc3ff' : '#4a525c');
  if (state.bowl.full) px(ctx, x - 4, y - 1, 3, 1, '#bfe9ff');
}

function drawFoodBowl() {
  const { x, y } = FOOD_BOWL;
  px(ctx, x - 8, y - 2, 16, 6, '#8a2a20');
  px(ctx, x - 7, y - 3, 14, 2, '#d0503e');
  px(ctx, x - 6, y - 1, 12, 2, '#4a1a14');
  if (!state.food) return;
  for (const [kx, ky] of [[-5, -2], [-2, -3], [1, -2], [4, -3], [-3, -1], [2, -1]]) {
    px(ctx, x + kx, y + ky, 2, 2, '#8a5a2b');
  }
}

function drawBurger() {
  if (!state.burger) return;
  sprite(SPR.burger.R, BURGER.x - 6, BURGER.y - 10);
}

function drawPuddle(m) {
  ctx.globalAlpha = 0.55 * Math.min(1, m.t / 600);
  blob(ctx, m.x, m.y, 5, '#f0e060');
  px(ctx, m.x - 2, m.y - 2, 2, 1, '#fff8b0');
  ctx.globalAlpha = 1;
}

function drawBone(b) {
  const bob = Math.round(Math.sin(state.tick / 20 + b.x));
  px(ctx, b.x - 6, b.y + 5, 12, 2, 'rgba(0,0,0,0.2)');
  sprite(SPR.bone.R, b.x - 8, b.y - 4 + bob);
}

function drawPoop(m) {
  sprite(SPR.poop.R, m.x - 6, m.y - 8);
  const t = state.tick + m.x;
  px(ctx, m.x + Math.round(Math.sin(t / 9) * 6), m.y - 12 + Math.round(Math.cos(t / 7) * 3), 1, 1, '#121218');
}

function drawPackage(p) {
  const [edge, body, ribbon] = p.gift ? ['#7a1414', '#d42a2a', '#ffe14d'] : ['#8a5a2b', '#c8945a', '#e8d8b0'];
  px(ctx, p.x, p.y, 12, 9, edge);
  px(ctx, p.x + 1, p.y + 1, 10, 7, body);
  px(ctx, p.x + 5, p.y + 1, 2, 7, ribbon);
  if (p.gift) px(ctx, p.x + 1, p.y + 4, 10, 1, ribbon);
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

function centeredText(str, x, y, color) {
  ctx.font = '8px "Press Start 2P", monospace';
  const w = ctx.measureText(str).width;
  text(str, clamp(x - w / 2, 1, W - w - 2), y, color);
}

function drawFloat(f) {
  ctx.globalAlpha = Math.min(1, f.t / 20);
  centeredText(f.text, f.x, f.y, f.color);
  ctx.globalAlpha = 1;
}

function drawMeter(label, x, width, value, color, warnAt) {
  const danger = value >= warnAt;
  const flash = danger && (state.tick >> 3) % 2;
  const labelWidth = label.length * 8 + 6;
  text(label, x, 15, danger ? '#ff5a5a' : '#ffffff');
  px(ctx, x + labelWidth, 16, width, 6, '#2a2a2a');
  px(ctx, x + labelWidth, 16, Math.round((width * value) / 100), 6, danger ? (flash ? '#ffffff' : '#ff5a5a') : color);
}

function drawHud() {
  px(ctx, 0, 0, W, HUD, '#0c120a');
  const scoreText = `SCORE ${state.score}`;
  text(scoreText, 4, 3, state.score < 0 ? '#ff5a5a' : '#ffffff');
  if (state.score >= HALO_SCORE) ctx.drawImage(SPR.halo.R, 8 + ctx.measureText(scoreText).width, 5);
  text(`DAY ${state.day} ${clockText()}`, W - 4, 3, '#ffe14d', 'right');

  const d = state.dog;
  drawMeter('BARK', 4, 100, d.barkMeter, '#8fd14f', BARK_METER.warn);
  drawUpMeter('PEE', 152, d.bladder, BLADDER.reliefAt, BLADDER.warnAt, ['#8a7a2a', '#ffe14d']);
  drawUpMeter('POO', 190, d.bowels, POOP.readyAt, POOP.warnAt, ['#6b4a2b', '#c8945a']);
  if (seasonsOn) {
    const label = state.raining ? 'RAIN' : season();
    const hint = document.documentElement.classList.contains?.('touch') ? '' : ' (Y)';
    text(label + hint, W - 4, 15, SEASON_COLORS[season()], 'right');
  }
}

function drawUpMeter(label, x, value, readyAt, warnAt, [notReady, ready]) {
  const danger = value >= warnAt;
  const flash = danger && (state.tick >> 3) % 2;
  const fill = Math.round((20 * value) / 100);
  px(ctx, x, 3, 6, 20, '#2a2a2a');
  px(ctx, x, 23 - fill, 6, fill, danger ? (flash ? '#ffffff' : '#ff5a5a') : value >= readyAt ? ready : notReady);
  text(label, x + 9, 15, danger ? '#ff5a5a' : '#ffffff');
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
  drawTracks();
  state.packages.forEach(drawPackage);
  state.puddles.forEach(drawPuddle);
  state.poops.forEach(drawPoop);
  state.bones.forEach(drawBone);
  drawBowl();
  drawFoodBowl();
  drawBurger();

  const b = state.burglar;
  const seen = state.people.filter(p => !p.hidden);
  const actors = [
    { y: state.dog.y + 24, draw: drawDog },
    ...state.squirrels.map(s => ({ y: s.y + 8, draw: () => drawSquirrel(s) })),
    ...(state.skunk ? [{ y: state.skunk.y + 8, draw: () => drawSkunk(state.skunk) }] : []),
    ...(state.cat ? [{ y: state.cat.y + 8, draw: () => drawCat(state.cat) }] : []),
    ...seen.map(p => ({ y: p.y + 32, draw: () => drawFriend(p) })),
    ...(state.peek > 0 && !seen.some(p => p.kind === 'rachel') ? [{ y: DOOR_SPOT.y + 32, draw: drawPeek }] : []),
    ...(b && !b.hidden ? [{ y: b.y + 32, draw: () => drawPerson(b, 'burglar', b.frozen > 0 ? '!!' : '') }] : []),
  ];
  actors.sort((a1, a2) => a1.y - a2.y).forEach(a => a.draw());

  for (const p of state.particles) px(ctx, Math.round(p.x), Math.round(p.y), 2, 2, p.color);
  drawBigTreeCanopy();
  drawWeather();
  drawNight();
  drawLights();
  state.hearts.forEach(h => sprite(SPR.heart.R, h.x, h.y));
  unseen().forEach(drawCue);
  state.floats.forEach(drawFloat);
  ctx.restore();

  drawHud();
  if (state.banner && (state.banner.t > 30 || (state.banner.t >> 2) % 2)) drawBanner(state.banner.text);
}

reset();
let last = performance.now();
let acc = 0;
function frame(now) {
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= STEP_MS) {
    update();
    acc -= STEP_MS;
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
