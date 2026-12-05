import GEOJ from './geo.json';

/** The Russian Empire long-form: map data (tools/russia/build_maps.py) and the tabletop camera.
 * The map is a flat "board" (a canvas of CW x CH design px centred on screen) tilted back with CSS 3D; `proj` gives the
 * on-screen position and scale of any board point, so things standing on the board (riders, labels) can follow it. */
export type Ring = number[][];
export const GEO = GEOJ as unknown as {
  plates: Record<string, { bounds: [number, number, number, number]; w: number; h: number }>;
  order: string[];
  india: Ring[];
  russia1801: Ring[];
  eic1801: Record<string, Ring[]>;
  british_india1914: Ring[];
  fr_empire1812: Ring[];
  fr_allies1812: Ring[];
  russia1812: Ring[];
  russia1905: Ring[];
  russia1914: Ring[];
  era: Record<string, Ring[]>;
  plc1610: Ring[];
  sweden1610: Ring[];
  japan1905: Ring[];
  route_fleet: Ring;
  route_survivors: Ring;
  places: Record<string, [number, number]>;
  route_march: Ring;
  route_plan: Ring;
  rivers: Record<string, Ring[]>;
  sib_rivers: Record<string, Ring[]>;
  sib1640: Ring[];
  ru1640: Ring[];
  sweden1700: Ring[];
  crimea1700: Ring[];
  ottoman1700: Ring[];
  dk1700: Ring[];
  plc1700: Ring[];
  baltic1710: Ring[];
  alaska: Ring[];
  canada_w: Ring[];
  chukotka_e: Ring[];
  british1900: Ring[];
  kwantung: Ring[];
  sakhalin: Ring[];
  sakhalin_s: Ring[];
  germany1914: Ring[];
  austria1914: Ring[];
  ottoman1914: Ring[];
  uk1914: Ring[];
  france1914: Ring[];
  straitszone: Ring[];
  retreat1915: Ring[];
  korea: Ring[];
  manchuria: Ring[];
  // Short 5 (tools/russia/build_short5_maps.py)
  afghanistan: Ring[];
  tajikistan: Ring[];
  china_w: Ring[];
  pakistan: Ring[];
  kyrgyzstan: Ring[];
  uzbekistan: Ring[];
  turkmenistan: Ring[];
  wakhan: Ring[];
  panj_line: Ring[];
  ind_afg: Ring[];
};

// design frame (rendered at --scale=2 for 4K). `let` so the vertical Shorts entry (src/russia/shorts/) can call
// setFrame(1080, 1920) before anything renders; the long video never calls it and keeps 1920 x 1080.
export let W = 1920, H = 1080;
export const setFrame = (w: number, h: number) => { W = w; H = h; };
export const CW = 8400, CH = 3400;        // the board canvas (wide, so its side edges never show)
export const PERSP = 1700;                // CSS perspective (px)

const R = 6378137;
export const mx = (lon: number) => (R * lon * Math.PI) / 180;
export const my = (lat: number) => R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

/** camera: board centre (merc m), metres per board px, tilt (deg, 0 = top-down) */
export type Cam = { x: number; y: number; mpp: number; tilt: number };

/** merc -> board px */
export const B = (c: Cam, x: number, y: number) => [CW / 2 + (x - c.x) / c.mpp, CH / 2 - (y - c.y) / c.mpp] as const;
export const BL = (c: Cam, lon: number, lat: number) => B(c, mx(lon), my(lat));

/** board px -> screen px + perspective scale (matches CSS: perspective PERSP, origin = screen centre, rotateX(tilt)) */
export const S = (c: Cam, bx: number, by: number) => {
  const a = (c.tilt * Math.PI) / 180;
  const dx = bx - CW / 2, dy = by - CH / 2;
  const z = dy * Math.sin(a);
  const s = PERSP / (PERSP - z);
  return { x: W / 2 + dx * s, y: H / 2 + dy * Math.cos(a) * s, s };
};
export const proj = (c: Cam, x: number, y: number) => { const [bx, by] = B(c, x, y); return S(c, bx, by); };
export const projLL = (c: Cam, lon: number, lat: number) => proj(c, mx(lon), my(lat));
export const projPlace = (c: Cam, k: string) => { const p = GEO.places[k]; return proj(c, p[0], p[1]); };

/** board-space SVG path for merc rings */
export const pathOf = (c: Cam, rings: Ring[], close = true) =>
  rings.map((r) => r.map(([x, y], i) => { const [bx, by] = B(c, x, y); return `${i ? 'L' : 'M'}${bx.toFixed(1)},${by.toFixed(1)}`; }).join('') + (close ? 'Z' : '')).join('');

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const ease = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const easeOutQ = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** A camera that keeps an anchor (e.g. the riders) on a chosen screen path: keys [t, mpp, tilt, screenX, screenY].
 * For each frame it interpolates the keys and solves the board centre that puts the anchor at that screen point. */
export type FKey = [number, number, number, number, number];
export const camFollow = (keys: FKey[], t: number, lon: number, lat: number): Cam => {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const a = keys[i - 1], b = keys[i];
  const p = ease(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  const mpp = Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), p)), tilt = lerp(a[2], b[2], p);
  const sx = lerp(a[3], b[3], p), sy = lerp(a[4], b[4], p);
  const ang = (tilt * Math.PI) / 180, d = sy - H / 2;
  const dy = (d * PERSP) / (PERSP * Math.cos(ang) + d * Math.sin(ang));
  const s = PERSP / (PERSP - dy * Math.sin(ang));
  const dx = (sx - W / 2) / s;
  return { x: mx(lon) - dx * mpp, y: my(lat) + dy * mpp, mpp, tilt };
};

/** keys: [t, lon, lat, mpp, tilt]; log-interpolated zoom, eased per segment */
export type Key = [number, number, number, number, number, ('o' | 'io')?];
export const camAt = (keys: Key[], t: number): Cam => {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const a = keys[i - 1], b = keys[i];
  const raw = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  const p = (b[5] === 'o' ? easeOutQ : ease)(raw);
  const lm = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), p));
  return { x: lerp(mx(a[1]), mx(b[1]), p), y: lerp(my(a[2]), my(b[2]), p), mpp: lm, tilt: lerp(a[4], b[4], p) };
};
