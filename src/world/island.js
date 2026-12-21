// Paradise Island (plan step I1): the second area, 2400 × 1600 map units, reached by boat from the forest camp.
// Layout follows the concept picture: beach and village in the south-west, lagoon and waterfall in the middle,
// Sky Cliff to the north-west, ruins to the north-east, the crystal cave on the east side and Rainbow Bay in the south-east.
// It has its own seeded random generator, so the forest map and its painted ground never change.
import { clamp } from '../app/util.js';
import { segD } from './map.js';

export const IW = 2400, IH = 1600;

let seed = 2207;
export const irnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const ipk = a => a[Math.floor(irnd() * a.length)];

// The seven places. x, y is a spot on open ground in each place (labels, the map screen and the reachability test use it).
export const PLACES = [
  { id: 'beach', x: 430, y: 1250, r: 200 },
  { id: 'village', x: 830, y: 1050, r: 200 },
  { id: 'lagoon', x: 1060, y: 760, r: 190 },
  { id: 'cliff', x: 480, y: 515, r: 230 },          // the ladder side of the sky gap
  { id: 'ruins', x: 1880, y: 380, r: 210 },
  { id: 'cave', x: 2010, y: 860, r: 170 },
  { id: 'bay', x: 1880, y: 1230, r: 200 }
];
export const placeOf = (x, y) => PLACES.find(p => Math.hypot(x - p.x, y - p.y) < p.r) || null;

// Land: overlapping ellipses. The sea is everything else.
export const LAND = [
  { x: 1250, y: 800, rx: 1020, ry: 640 }, { x: 560, y: 1180, rx: 480, ry: 330 }, { x: 560, y: 420, rx: 420, ry: 330 },
  { x: 1900, y: 380, rx: 420, ry: 300 }, { x: 2060, y: 800, rx: 300, ry: 330 }, { x: 1880, y: 1240, rx: 420, ry: 280 }
];
const eIn = (e, x, y) => ((x - e.x) / e.rx) ** 2 + ((y - e.y) / e.ry) ** 2;
export const landE = (x, y) => Math.min(...LAND.map(e => eIn(e, x, y)));   // < 1 on land
export const onLand = (x, y, m = .94) => landE(x, y) < m;

// Water inside the island.
export const LAGOON = { x: 1180, y: 600, rx: 170, ry: 100 };
export const FALLS = { x: 1180, y: 470 };           // the waterfall pours into the lagoon from the north
export const RIVER = [[1180, 690], [1240, 880], [1210, 1080], [1260, 1300], [1330, 1530]];
export const RIVER_HW = 38;                          // half width
export const BAYWATER = { x: 2080, y: 1400, rx: 190, ry: 120 };   // the little bay that gives Rainbow Bay its name
export const inLagoon = (x, y) => eIn(LAGOON, x, y) < 1;
export const inBayWater = (x, y) => eIn(BAYWATER, x, y) < 1;
export const riverD = (x, y) => Math.min(...RIVER.slice(1).map((b, i) => segD(x, y, RIVER[i], b)));

// Sky Cliff: a raised plateau; its rocky edge can only be crossed at the vine ladder.
export const CLIFF = { x: 520, y: 400, rx: 250, ry: 170 };
export const LADDER = { x: 560, y: 563, w: 34 };
export const cliffE = (x, y) => eIn(CLIFF, x, y);
export const onLadder = (x, y) => Math.abs(x - LADDER.x) < LADDER.w && y > CLIFF.y + 80 && y < CLIFF.y + CLIFF.ry + 70;
// The ladder grows once Crystal Fragment 1 is found (plan step I2); world/island-play.js sets this for the hero in play.
// ruins: the stone door in the arch is shut until the floor-tile puzzle is solved (step I3).
export const gate = { ladder: false, ruins: false };
const onCliffEdge = (x, y) => { const e = cliffE(x, y); return e > .8 && e < 1.2 && !(gate.ladder && onLadder(x, y)); };
// Sky Cliff's gap (step I3): a band of open sky across the plateau, crossed by jumping from stone to stone.
// u runs across the band; it is between 330 and 470 inside the gap. A hop covers about 98 units, the gap is about 125 wide.
export const SKY = { u0: 330, u1: 470 };
export const skyU = (x, y) => y + .5 * (x - CLIFF.x);
export const STONES = [{ x: 470, y: 480 }, { x: 500, y: 430 }, { x: 530, y: 380 }, { x: 560, y: 330 }];
export const STONE_R = 24;
export const inSky = (x, y) => cliffE(x, y) < .8 && skyU(x, y) > SKY.u0 && skyU(x, y) < SKY.u1;
export const onStone = (x, y) => STONES.some(s => Math.hypot(x - s.x, y - s.y) < STONE_R);

// Paths (sandy roads) between the places.
export const IPATHS = [
  [[320, 1360], [430, 1250], [620, 1150], [830, 1050]],
  [[830, 1050], [960, 900], [1060, 760]],
  [[830, 1050], [1060, 1150], [1450, 1190], [1880, 1230]],
  [[1060, 760], [1460, 760], [1700, 570], [1880, 380]],
  [[1700, 570], [1900, 700], [2010, 860]],
  [[1880, 1230], [2020, 1040], [2010, 860]],
  [[830, 1050], [700, 760], [LADDER.x, 620], [LADDER.x, 515]]   // up the ladder to the edge of the sky gap
];
export const onIPath = (x, y, w = 44) => IPATHS.some(pl => pl.some((pt, i) => i && segD(x, y, pl[i - 1], pt) < w));

// Bridges: where a path crosses the river. Each is a plank deck along the path.
function cross(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0];
  if (!den) return null;
  const u = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, v = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? { x: a[0] + r[0] * u, y: a[1] + r[1] * u, ang: Math.atan2(r[1], r[0]) } : null;
}
export const BRIDGES = [];
for (const pl of IPATHS) for (let i = 1; i < pl.length; i++) for (let j = 1; j < RIVER.length; j++) {
  const h = cross(pl[i - 1], pl[i], RIVER[j - 1], RIVER[j]); if (h) BRIDGES.push({ ...h, len: 70, hw: 30 });
}
export const onBridge = (x, y) => BRIDGES.some(b => {
  const dx = x - b.x, dy = y - b.y, c = Math.cos(b.ang), s = Math.sin(b.ang);
  return Math.abs(dx * c + dy * s) < b.len && Math.abs(-dx * s + dy * c) < b.hw;
});

// The boat: a pier off Coconut Beach. Walking to its end offers the trip back to the forest.
export const IPIER = { x0: 340, y0: 1340, x1: 215, y1: 1465, hw: 26 };
export const IDOCK = { x: 235, y: 1445 };            // touch here to sail
export const IBOAT = { x: 170, y: 1505 };
export const IARRIVE = { x: 380, y: 1300 };          // where heroes step off the boat
export const onPier = (x, y) => segD(x, y, [IPIER.x0, IPIER.y0], [IPIER.x1, IPIER.y1]) < IPIER.hw;

// The cave is a rock mound with its mouth facing west (the mission opens it in step I2).
export const CAVE = { x: 2160, y: 800, r: 120, mouth: { x: 2020, y: 830 } };

// Can a hero stand here (ignoring round obstacles, which are in isolids)?
export function walkable(x, y) {
  if (x < 20 || y < 30 || x > IW - 20 || y > IH - 20) return false;
  if (onPier(x, y) || onBridge(x, y)) return true;
  if (!onLand(x, y)) return false;
  if (inLagoon(x, y) || inBayWater(x, y) || riverD(x, y) < RIVER_HW) return false;
  if (onCliffEdge(x, y)) return false;
  if (inSky(x, y) && !onStone(x, y)) return false;
  return true;
}
// While jumping, the hero can fly over the sky gap (but not over the sea, water or cliff edge).
export const walkableAir = (x, y) => walkable(x, y) || (inSky(x, y) && onLand(x, y));

// ---- decorations, placed once from the island's own random sequence ----
export const VILLAGE = { x: 830, y: 1050 };
export const HUTS = [{ x: 700, y: 960, s: 1 }, { x: 960, y: 960, s: .9 }, { x: 720, y: 1160, s: .85 }, { x: 990, y: 1150, s: 1 }];
export const STALLS = [{ x: 770, y: 1010, c: '#e85a6a' }, { x: 900, y: 1010, c: '#5ab0e8' }, { x: 840, y: 1130, c: '#f2c040' }];
export const PILLARS = [
  { x: 1800, y: 300, h: 110 }, { x: 1860, y: 280, h: 125 }, { x: 1960, y: 300, h: 100 }, { x: 2010, y: 360, h: 80 },
  { x: 1780, y: 420, h: 70, broken: true }, { x: 1990, y: 450, h: 60, broken: true }
];
export const ARCH = { x: 1900, y: 270, w: 120 };      // the gateway at the back of the ruins
export const CRYSTALS = [{ x: 2070, y: 760, s: 1 }, { x: 2090, y: 870, s: .8 }, { x: 2240, y: 700, s: .7 }, { x: 2250, y: 900, s: .9 }, { x: 1990, y: 1330, s: .6 }];
export const UMBRELLAS = [{ x: 330, y: 1180, c: '#e85a6a' }, { x: 470, y: 1150, c: '#e070c0' }];
export const BLOSSOM = { x: 430, y: 330 };            // the big pink tree on Sky Cliff
export const palms = [], rocks = [], flowers = [];
const nearPlace = (x, y, k) => PLACES.some(p => Math.hypot(x - p.x, y - p.y) < p.r * k);
const nearThings = (x, y) => Math.hypot(x - VILLAGE.x, y - VILLAGE.y) < 260 || Math.hypot(x - CAVE.x, y - CAVE.y) < CAVE.r + 60 ||
  Math.hypot(x - ARCH.x, y - ARCH.y) < 140 || PILLARS.some(p => Math.hypot(x - p.x, y - p.y) < 60) || Math.hypot(x - BLOSSOM.x, y - BLOSSOM.y) < 90 ||
  Math.hypot(x - FALLS.x, y - FALLS.y) < 120 || Math.hypot(x - IARRIVE.x, y - IARRIVE.y) < 90;
const free = (x, y, pad) => walkable(x, y) && !onPier(x, y) && !onBridge(x, y) && !onIPath(x, y, pad) && riverD(x, y) > RIVER_HW + 30 &&
  !inLagoon(x, y) && eIn(LAGOON, x, y) > 1.6 && Math.abs(cliffE(x, y) - 1) > .3 && !nearThings(x, y) && !onLadder(x, y);
for (let i = 0; i < 420 && palms.length < 95; i++) {
  const x = 60 + irnd() * (IW - 120), y = 60 + irnd() * (IH - 120), s = .8 + irnd() * .4, lean = (irnd() - .5) * .5;
  if (!free(x, y, 70) || nearPlace(x, y, .55) || landE(x, y) > .9) continue;
  if (palms.some(p => Math.hypot(p.x - x, p.y - y) < 70)) continue;
  palms.push({ x, y, s, lean });
}
for (let i = 0; i < 300 && rocks.length < 34; i++) {
  const x = 60 + irnd() * (IW - 120), y = 60 + irnd() * (IH - 120), r = 14 + irnd() * 16;
  if (!free(x, y, 60) || nearPlace(x, y, .5) || palms.some(p => Math.hypot(p.x - x, p.y - y) < 50)) continue;
  rocks.push({ x, y, r });
}
for (let i = 0; i < 260; i++) {
  const x = 60 + irnd() * (IW - 120), y = 60 + irnd() * (IH - 120);
  if (walkable(x, y) && !onIPath(x, y, 40) && !onPier(x, y)) flowers.push({ x, y, c: ipk(['#ff7ab0', '#ffd24a', '#ffffff', '#c890ff', '#ff9a5a']) });
}
// The cliff's rocky rim, drawn as boulders all round except at the ladder.
export const rim = [];
for (let a = 0; a < Math.PI * 2; a += .2) {
  const x = CLIFF.x + Math.cos(a) * CLIFF.rx, y = CLIFF.y + Math.sin(a) * CLIFF.ry;
  if (Math.abs(x - LADDER.x) < LADDER.w + 18 && y > CLIFF.y) continue;
  rim.push({ x, y, r: 22 + irnd() * 8 });
}

// ---- the mission (plan step I2) ----
// People: a friendly crab on the beach, the Island Elder in the village, and Pip, a village child at Rainbow Bay.
export const NPCS = [
  { id: 'crab', x: 520, y: 1250 },
  { id: 'elder', x: 830, y: 975 },
  { id: 'pip', x: 1780, y: 1180 }
];
// Crystal shrines: fragment 1 behind the waterfall, 2 on the Sky Cliff peak, 3 at the ruins' stone door.
export const SHRINES = [
  { id: 'frag1', x: 1300, y: 520, place: 'lagoon' },
  { id: 'frag2', x: 590, y: 285, place: 'cliff' },     // across the sky gap
  { id: 'frag3', x: 1900, y: 205, place: 'ruins' }      // inside the courtyard behind the stone door
];
export const CAVEDOOR = { x: 2005, y: 830 };               // the crystal door at the cave mouth
export const GUARDIAN = { x: 2072, y: 822 };               // where the Crystal Guardian appears once the door is open
export const WELL = { x: 765, y: 1085 };                   // the healing well
export const ISHOP = { x: 900, y: 1045 };                  // the blue stall is a shop
export const SHELLS = [{ id: 's1', x: 1700, y: 1270 }, { id: 's2', x: 1820, y: 1330 }, { id: 's3', x: 1950, y: 1200 }, { id: 's4', x: 2080, y: 1250 }, { id: 's5', x: 1990, y: 1110 }];
export const DIG = { x: 2200, y: 1150 };                   // Rainbow Bay's buried treasure
// The ruins (step I3): a walled courtyard behind the arch, the word tablet and three floor tiles in front of it.
export const COURT = { x0: 1840, x1: 1960, y0: 150, y1: 270 };
export const TABLET = { x: 1900, y: 345 };
export const TILES = [{ x: 1835, y: 410 }, { x: 1900, y: 420 }, { x: 1965, y: 410 }];
export const TILE_R = 26;
const wall = [];
for (let y = COURT.y0; y < COURT.y1; y += 18) wall.push({ x: COURT.x0, y, r: 13 }, { x: COURT.x1, y, r: 13 });
for (let x = COURT.x0; x <= COURT.x1; x += 18) wall.push({ x, y: COURT.y0, r: 13 });
export const WALL = wall;
export const SLAB = { x: 1900, y: 270, r: 40 };            // the stone door, solid while shut
// Rock Guardians' posts, the lagoon crabs' posts (around fragment 1) and the cave's arena.
export const ROCK_POSTS = [{ x: 1830, y: 470 }, { x: 1970, y: 470 }];
export const CRAB_POSTS = [{ x: 1380, y: 510 }, { x: 1390, y: 590 }, { x: 1320, y: 450 }];
export const ARENA = { x: 1960, y: 860, r: 150 };

// Round obstacles the hero walks around.
export const isolids = [
  ...palms.map(p => ({ x: p.x, y: p.y, r: 14 * p.s })), ...rocks.map(r => ({ x: r.x, y: r.y, r: r.r })),
  ...HUTS.map(h => ({ x: h.x, y: h.y, r: 46 * h.s })), ...STALLS.map(s => ({ x: s.x, y: s.y, r: 26 })),
  ...PILLARS.map(p => ({ x: p.x, y: p.y, r: 20 })), { x: ARCH.x - ARCH.w / 2, y: ARCH.y, r: 22 }, { x: ARCH.x + ARCH.w / 2, y: ARCH.y, r: 22 },
  { x: CAVE.x, y: CAVE.y, r: CAVE.r }, { x: BLOSSOM.x, y: BLOSSOM.y, r: 34 },
  ...CRYSTALS.map(c => ({ x: c.x, y: c.y, r: 18 * c.s })), ...UMBRELLAS.map(u => ({ x: u.x, y: u.y, r: 10 })),
  ...NPCS.map(n => ({ x: n.x, y: n.y - 4, r: 16 })), { x: WELL.x, y: WELL.y, r: 24 }, ...WALL
];
// Obstacles that come and go: the stone door while it is shut.
export const dynSolids = () => (gate.ruins ? [] : [SLAB]);

// Free ground (walkable and outside every obstacle), used by movement, the tap-to-walk target and the tests.
export const iclear = (x, y, pad = 0) => walkable(x, y) && ![...isolids, ...dynSolids()].some(o => Math.hypot(x - o.x, y - o.y) < o.r + pad);

// Moves a hero from (x, y) by (dx, dy) on the island: slides along water and cliff edges instead of stopping dead.
export function islandMove(x, y, dx, dy, air = false) {
  const ok = air ? walkableAir : walkable, tryAt = (nx, ny) => ok(nx, ny) ? { x: nx, y: ny } : null;
  return tryAt(x + dx, y + dy) || (dx && tryAt(x + dx, y)) || (dy && tryAt(x, y + dy)) || null;
}
export const clampI = (x, y) => ({ x: clamp(x, 30, IW - 30), y: clamp(y, 50, IH - 20) });
