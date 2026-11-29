import { Easing } from 'remotion';
import GEOJ from './geo.json';

/** The Thames → Yamuna Short: the scene list (what fills the frame when) and the 2D map camera (Web Mercator). */
export const GEO = GEOJ as unknown as {
  plates: Record<string, { bounds: [number, number, number, number]; w: number; h: number }>;
  order: string[];
  thames: number[][][];
  yamuna: number[][][];
  ganga: number[][][];
  sewer_n: number[][][];
  sewer_s: number[][][];
  countries: Record<string, number[][][]>;
  places: Record<string, [number, number]>;
};
export const DUR = 102.72;

// [start, end, what]; 'map' stretches use the map camera
export type Shot = [number, number, string];
// prettier-ignore
export const SHOTS: Shot[] = [
  [0, 2.2, 'split'],
  [2.2, 8.16, 'revive'],            // th01b -> th01a with the wipe from 5.46
  [8.16, 14.32, 'th03_victorian_outfalls'],
  [14.32, 19.5, 'th04_parliament_stink'],
  [19.5, 24.2, 'map'],              // London, Bazalgette, the two sewers
  [24.2, 28.62, 'th06_sewer_construction'],
  [28.62, 32.9, 'th07_thames_1957'],
  [32.9, 36.86, 'map'],             // Kew -> Gravesend, 69 km
  [36.86, 42.82, 'th01b_thames_dead'],
  [42.82, 45.14, 'th08_treatment_plant'],
  [45.14, 49.9, 'th09_oxygen_boat'],
  [49.9, 55.18, 'th10_super_sewer'],
  [55.18, 59.18, 'th01a_thames_alive'],
  [59.18, 68.34, 'map'],            // India, the Yamuna
  [68.34, 71.76, 'th11_chhath_yamuna'],
  [71.76, 79.64, 'map'],            // Delhi, 22 km
  [79.64, 82.4, 'th12_najafgarh_drain'],
  [82.4, 89.4, 'map'],              // the two drains, ₹6800 crore
  [89.4, 91.4, 'th02_yamuna_foam'],
  [91.4, 95.64, 'th13_treated_meets_dirty'],
  [95.64, 98.16, 'th01a_thames_alive'],
  [98.16, 99.48, 'th02_yamuna_foam'],
  [99.48, 100.3, 'th16_yamuna_clean_imagined'],
  [100.3, 101.7, 'th02_yamuna_foam'],
  [101.7, 102.72, 'split'],         // = frame 0
];
export const shotAt = (t: number) => SHOTS.find(([a, b]) => t >= a && t < b) ?? SHOTS[SHOTS.length - 1];

// ------------------------------------------------------------------ the map camera
export type Cam = { x: number; y: number; mpp: number };
const R = 6378137;
export const mx = (lon: number) => (R * lon * Math.PI) / 180;
export const my = (lat: number) => R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
type MK = [number, number, number, number, ('w' | 'h' | 'n')?]; // 'n' starts a new map stretch
// prettier-ignore
const MKEYS: MK[] = [
  [19.5, -0.10, 51.50, 70, 'n'],
  [21.8, -0.06, 51.50, 46, 'w'],          // "दोनों किनारों पर": in to central London
  [24.2, -0.02, 51.50, 40],
  [32.9, 0.04, 51.47, 110, 'n'],
  [33.6, 0.04, 51.47, 82, 'w'],           // "69 km": Kew to Gravesend
  [36.86, 0.04, 51.47, 76],
  [59.18, 80.4, 27.8, 1400, 'n'],
  [60.2, 79.6, 28.0, 1150, 'w'],          // "अब हमारी यमुना": the whole river
  [68.34, 79.8, 27.9, 1080],
  [71.76, 79.0, 28.2, 900, 'n'],
  [72.5, 77.26, 28.63, 46, 'w'],          // "दिल्ली में": the 22 km
  [79.64, 77.26, 28.63, 40],
  [82.4, 77.26, 28.63, 44, 'n'],
  [84.1, 77.26, 28.63, 38, 'w'],          // "बीमारी एक जगह": tighter
  [89.4, 77.26, 28.63, 34],
];
const whipE = Easing.bezier(0.72, 0, 0.2, 1);
const holdE = Easing.bezier(0.45, 0, 0.55, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const toM = (k: MK) => ({ x: mx(k[1]), y: my(k[2]), lm: Math.log((k[3] * 1000) / Math.cos((k[2] * Math.PI) / 180) / 1080) });
const MP = MKEYS.map(toM);
export const mapCam = (t: number): Cam => {
  let i = 1;
  while (i < MKEYS.length - 1 && t > MKEYS[i][0]) i++;
  // the first key of a new stretch is not reached by flying from the previous stretch
  if (MKEYS[i][4] === 'n' || (t >= MKEYS[i][0] && i === MKEYS.length - 1)) {
    const k = t >= MKEYS[i][0] ? MP[i] : MP[i - 1];
    if (MKEYS[i][4] === 'n') return { x: k.x, y: k.y, mpp: Math.exp(k.lm) };
  }
  const a = MP[i - 1], b = MP[i];
  const p = Math.min(1, Math.max(0, (t - MKEYS[i - 1][0]) / (MKEYS[i][0] - MKEYS[i - 1][0])));
  const s = (MKEYS[i][4] === 'w' ? whipE : holdE)(p);
  const mpp = Math.exp(lerp(a.lm, b.lm, s)) * (1 + 0.006 * Math.sin(t * 0.9));
  return { x: lerp(a.x, b.x, s) + Math.sin(t * 0.7) * 3 * mpp, y: lerp(a.y, b.y, s) + Math.cos(t * 0.5) * 2 * mpp, mpp };
};
export const P = (c: Cam, x: number, y: number) => [540 + (x - c.x) / c.mpp, 960 - (y - c.y) / c.mpp] as const;
export const PL = (c: Cam, k: string) => { const p = GEO.places[k]; return P(c, p[0], p[1]); };
