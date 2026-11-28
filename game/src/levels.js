// The three acts of Pardon Run: farmyard, hay barn, kitchen. One level is a
// list of placed things in world coordinates; the engine, the farmer and the
// hazards stay the same, only the dressing and the pressure change.

export const GROUND_Y = 400;
export const WORLD_WIDTH = 3400;
export const DOOR_X = 3280;

function foodAt(x, y, kind) {
  return { x, y, kind, taken: false };
}

function fenceAt(x) {
  return { x, width: 26, height: 72 };
}

function hayAt(x) {
  return { x, width: 110, height: 86 };
}

function ovenAt(x) {
  return { x, width: 96, height: 150, phase: 0, timer: 0, state: 'idle' };
}

function knifeAt(x1, x2) {
  return { x1, x2, x: x1, dir: 1, speed: 150 };
}

function creakyAt(x, width) {
  return { x, width };
}

export const ACTS = [
  {
    id: 0,
    name: 'BABAK 1 — HALAMAN PERTANIAN',
    shortName: 'Halaman Pertanian',
    tagline: 'Pagi Thanksgiving. Petani berpatroli — jangan sampai terlihat!',
    skyTop: '#ffd98a',
    skyBottom: '#fff3cf',
    sunColor: '#ffbf40',
    hillColor: '#c98a3d',
    groundTop: '#8a5a2b',
    groundBottom: '#5f3c1a',
    grassColor: '#7fae4c',
    accent: '#d96c2c',
    dark: false,
    farmerSpeed: 300,
    farmerSight: 330,
    patrolRange: 320,
    fences: [fenceAt(620), fenceAt(1180), fenceAt(1750), fenceAt(2320), fenceAt(2890)],
    haystacks: [hayAt(880), hayAt(1560), hayAt(2140), hayAt(2700)],
    food: [
      foodAt(480, 352, 'corn'),
      foodAt(760, 300, 'corn'),
      foodAt(1040, 340, 'pumpkin'),
      foodAt(1420, 352, 'corn'),
      foodAt(1900, 300, 'acorn'),
      foodAt(2210, 352, 'corn'),
      foodAt(2560, 340, 'pumpkin'),
      foodAt(3020, 352, 'corn'),
    ],
    ovens: [],
    knives: [],
    creaky: [],
    farmerStart: 420,
    patrolCenter: 700,
  },
  {
    id: 1,
    name: 'BABAK 2 — GUDANG JERAMI',
    shortName: 'Gudang Jerami',
    tagline: 'Gelap dan berderit. Bersembunyilah di jerami — tapi jangan berlari di lantai retak!',
    skyTop: '#4a3220',
    skyBottom: '#7a5230',
    sunColor: '#ffdf8a',
    hillColor: '#3a2716',
    groundTop: '#6b4423',
    groundBottom: '#40260f',
    grassColor: '#c9a227',
    accent: '#e8b93c',
    dark: true,
    farmerSpeed: 335,
    farmerSight: 290,
    patrolRange: 360,
    fences: [fenceAt(700), fenceAt(1420), fenceAt(2100), fenceAt(2780)],
    haystacks: [hayAt(520), hayAt(1000), hayAt(1680), hayAt(1960), hayAt(2460), hayAt(2980)],
    food: [
      foodAt(460, 352, 'corn'),
      foodAt(840, 300, 'acorn'),
      foodAt(1240, 340, 'pumpkin'),
      foodAt(1560, 352, 'corn'),
      foodAt(1900, 300, 'corn'),
      foodAt(2300, 352, 'acorn'),
      foodAt(2640, 340, 'pumpkin'),
      foodAt(3100, 352, 'corn'),
    ],
    ovens: [],
    knives: [],
    creaky: [creakyAt(1150, 180), creakyAt(2050, 200), creakyAt(2850, 160)],
    farmerStart: 380,
    patrolCenter: 760,
  },
  {
    id: 2,
    name: 'BABAK 3 — DAPUR',
    shortName: 'Dapur',
    tagline: 'Oven menyala, pisau meluncur, petani murka. Pintu belakang sudah dekat!',
    skyTop: '#8a3b1e',
    skyBottom: '#e8a34c',
    sunColor: '#ff7a2c',
    hillColor: '#5f2412',
    groundTop: '#b98a5a',
    groundBottom: '#7a4a26',
    grassColor: '#d96c2c',
    accent: '#ff3b1e',
    dark: false,
    farmerSpeed: 365,
    farmerSight: 380,
    patrolRange: 300,
    fences: [fenceAt(900), fenceAt(1900)],
    haystacks: [hayAt(1300), hayAt(2450)],
    food: [
      foodAt(520, 352, 'corn'),
      foodAt(1080, 300, 'pumpkin'),
      foodAt(1520, 352, 'corn'),
      foodAt(2080, 300, 'acorn'),
      foodAt(2600, 340, 'pumpkin'),
      foodAt(3040, 352, 'corn'),
    ],
    ovens: [ovenAt(760), ovenAt(1750), ovenAt(2620)],
    knives: [knifeAt(1150, 1500), knifeAt(2250, 2560), knifeAt(2900, 3180)],
    creaky: [],
    farmerStart: 340,
    patrolCenter: 700,
  },
];

export function freshAct(index) {
  const base = ACTS[index];
  return {
    ...base,
    fences: base.fences.map((f) => ({ ...f })),
    haystacks: base.haystacks.map((h) => ({ ...h })),
    food: base.food.map((f) => ({ ...f })),
    ovens: base.ovens.map((o) => ({ ...o, timer: 0.4 + (o.x % 7) * 0.13, state: 'idle' })),
    knives: base.knives.map((k) => ({ ...k })),
    creaky: base.creaky.map((c) => ({ ...c })),
  };
}

export function metersLeft(turkeyX) {
  return Math.max(0, Math.ceil((DOOR_X - turkeyX) / 50));
}
