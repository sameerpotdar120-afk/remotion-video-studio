import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ASP, CK, CREDIT_MAP, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, Pin, RouteTok, Shade, Tok, camKeys, curve, drift, projLL } from '../Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from '../Kit';
import { Cam, H, Ring, W } from '../geo';
import { Knight } from '../S57';
import CAPS from '../../../public/russia/shorts/caps_5.json';
import { ARC, ArcShot, Badge, Badge2, CTA, Cap, Caps, Flash, Medal, Plate, PopCard, SCredit, Stamp, VClip } from './SKit';

/** Short 5 (the Great Game and the Wakhan): why India's official map borders Afghanistan. VO 1.10x
 * (public/russia/shorts/vo/vo5_110.wav), 137.06 s. Times are seconds on that VO.
 * Maps: the Pamir plate and the Wakhan/Panj/India–Afghanistan layers come from tools/russia/build_short5_maps.py. */
export const S5_DUR = 138.4;
const AFG = '#2E9E5B', WAK = '#46D17A', RIVER = '#7FDBFF', GREY = '#9aa1ab';

const DELHI: [number, number] = [77.2, 28.6], MILAM: [number, number] = [80.15, 30.43], LHASA: [number, number] = [91.1, 29.65];
const PANJDEH: [number, number] = [62.2, 35.85];
const CITIES: [number, number, string, string, string, number][] = [
  [69.24, 41.3, 'ताशकंद', 'TASHKENT', '1865', 34.44],
  [66.96, 39.65, 'समरकंद', 'SAMARKAND', '1868', 35.26],
  [64.42, 39.77, 'बुख़ारा', 'BUKHARA', '1868', 36.16],
  [60.36, 41.38, 'ख़ीवा', 'KHIVA', '1873', 37.02],
];
// the Wakhan's middle, west to east (Natural Earth, India point-of-view edition)
const MID: [number, number][] = [[71.6, 36.58], [71.9, 36.63], [72.2, 36.82], [72.5, 36.9], [72.8, 37.03], [73.1, 37.1], [73.4, 37.17], [73.7, 37.16], [74.0, 37.06], [74.3, 37.17], [74.6, 37.3]];
const FINGER = curve(MID, 6);
// the narrowest point (about 16.6 km on Natural Earth 10 m; the VO says "about 15 km")
const NARROW: [[number, number], [number, number]] = [[72.043, 36.823], [72.153, 36.702]];
const PLAN = GEO.route_plan;
const SOUTH = curve([[64.6, 47.5], [65.4, 44.5], [66.3, 41.6]], 10);
const AIM = curve([[62.6, 38.6], [66.5, 35.0], [71.0, 31.4], [75.6, 29.3]], 24);
const NAIN = curve([MILAM, [80.6, 30.85], [81.4, 30.75], [83.3, 30.0], [85.3, 29.4], [87.4, 29.25], [89.5, 29.35], LHASA], 10);
const circle = (lon: number, lat: number, r: number, n = 36): Ring[] => [curve(Array.from({ length: n + 1 }, (_, i): [number, number] => [lon + r * 1.25 * Math.cos((i / n) * Math.PI * 2), lat + r * Math.sin((i / n) * Math.PI * 2)]), 1)];
const PANJ_AREA = circle(PANJDEH[0], PANJDEH[1] + 0.25, 0.45);

/** keep the board on the satellite plate (the world plate stops at 52°S); the far edge at 82°N is faded instead */
const onPlate = (c0: Cam): Cam => {
  let c = c0;
  if (c.mpp < 4500) return c;
  for (let i = 0; i < 5; i++) {
    const p = projLL(c, c.x / 111319.49, -52);
    if (p.y >= H + 6) break;
    c = { ...c, y: c.y + (H + 10 - p.y) * c.mpp * 0.7 };
  }
  return c;
};

// prettier-ignore
const KEYS: CK[] = [
  K(0.0, 76.0, 27.5, 4300, 24),      // India, pushing north-west
  K(3.0, 73.5, 33.5, 2600, 26),
  K(5.1, 72.8, 35.8, 1500, 28),
  K(6.9, 73.1, 36.95, 380, 34),      // ये देखो: the Wakhan
  K(11.9, 73.2, 37.0, 330, 34),
  K(13.3, 73.4, 37.25, 560, 32),     // its neighbours
  K(16.2, 74.0, 37.05, 620, 32),
  K(19.4, 74.0, 36.45, 650, 32),
  K(22.0, 73.8, 36.7, 700, 32),
  K(23.6, 73.0, 37.6, 2300, 28),     // two empires
  K(27.4, 73.0, 36.2, 950, 32),
  K(29.8, 73.0, 36.15, 820, 32),
  K(31.0, 65.5, 43.5, 4200, 26),     // the 1800s: Russia moves south
  K(34.2, 65.0, 40.6, 1800, 28),     // Tashkent, Samarkand, Bukhara, Khiva
  K(37.8, 64.6, 40.4, 1750, 28),
  K(41.2, 66.0, 39.0, 2600, 27),
  K(42.4, 71.0, 31.0, 5200, 25),     // British India
  K(46.4, 71.0, 31.5, 5100, 25),
  K(49.1, 69.0, 34.0, 5600, 25),
  K(51.2, 62.0, 44.0, 7200, 24),     // 1801
  K(53.7, 62.5, 43.0, 6600, 24),
  K(57.4, 63.5, 41.0, 6200, 24),
  K(58.6, 68.5, 35.6, 2600, 28),     // The Great Game
  K(62.3, 68.5, 35.2, 2450, 28),
  K(67.0, 72.5, 33.0, 2800, 28),
  K(68.7, 80.2, 30.6, 1700, 30),     // Kumaon
  K(71.7, 80.6, 30.6, 1600, 30),
  K(73.3, 85.6, 29.8, 2700, 27),     // into Tibet
  K(77.0, 85.8, 29.8, 2800, 27),
  K(78.5, 63.5, 36.8, 2300, 28),     // 1885: Panjdeh
  K(80.4, 62.4, 35.95, 950, 32),
  K(84.6, 62.4, 35.95, 980, 32),
  K(86.4, 65.5, 35.5, 2900, 27),
  K(88.8, 66.0, 35.6, 3000, 27),
  K(90.4, 73.0, 37.7, 1000, 34),     // 1895: the Pamirs
  K(92.0, 72.9, 37.35, 520, 50),
  K(94.6, 73.0, 37.2, 470, 50),
  K(95.6, 72.8, 37.35, 680, 40),     // the river, north and south
  K(98.6, 72.9, 37.2, 720, 38),
  K(101.6, 72.8, 37.0, 600, 38),
  K(103.3, 72.1, 36.76, 190, 40),    // about 15 km
  K(105.3, 72.1, 36.76, 180, 40),
  K(106.8, 73.0, 37.0, 640, 34),     // a buffer
  K(110.4, 72.6, 36.4, 2000, 30),
  K(112.6, 72.0, 35.0, 3800, 26),    // 1917, 1947
  K(118.0, 72.0, 35.0, 3900, 26),
  K(120.2, 74.0, 35.5, 1500, 30),    // today
  K(124.5, 74.1, 36.85, 700, 32),
  K(126.2, 72.0, 40.0, 3800, 26),    // Russia came this close
  K(138.4, 72.0, 40.5, 3600, 26),
];

const AIV: [number, number][] = [[53.6, 57.45]];
const AII: [number, number][] = [[32.0, 34.6], [92.9, 94.8]];
const inR = (t: number, r: [number, number][]) => r.some(([a, b]) => t >= a && t < b);
const ARCS: [number, number, string][] = [[37.86, 41.4, 'samarkand'], [52.5, 53.7, 'paul'], [69.5, 71.7, 'nain_singh'], [75.6, 77.2, 'nain_map'], [118.0, 120.3, 'wakhan']];

/** a name tag on the map: a dark pill with a coloured bar, popping in */
const Tag: React.FC<{ c: Cam; lon: number; lat: number; hi: string; en?: string; col: string; o: number; k: number; size?: number }> = ({ c, lon, lat, hi, en, col, o, k, size = 48 }) => {
  if (o <= 0.01) return null;
  const p = projLL(c, lon, lat);
  return (
    <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * back(k)})`, opacity: o, padding: '6px 22px 6px', borderRadius: 12, background: 'rgba(10,12,16,0.88)', borderLeft: `10px solid ${col}`, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,0,0,0.6)' }}>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, lineHeight: 1.1, color: '#fff' }}>{hi}</div>
      {en && <div style={{ fontFamily: EN, fontWeight: 800, fontSize: size * 0.3, letterSpacing: 3, color: col }}>{en}</div>}
    </div>
  );
};
const UnionJack: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w / 2} viewBox="0 0 60 30"><clipPath id="uj"><path d="M0 0 H60 V30 H0 Z" /></clipPath><g clipPath="url(#uj)">
    <path d="M0 0 H60 V30 H0 Z" fill="#012169" /><path d="M0 0 L60 30 M60 0 L0 30" stroke="#fff" strokeWidth={6} /><path d="M0 0 L60 30 M60 0 L0 30" stroke="#C8102E" strokeWidth={2.4} />
    <path d="M30 0 V30 M0 15 H60" stroke="#fff" strokeWidth={10} /><path d="M30 0 V30 M0 15 H60" stroke="#C8102E" strokeWidth={6} /></g></svg>
);
const Eye: React.FC = () => (
  <svg width={120} height={120} viewBox="0 0 40 40"><path d="M3 20 Q20 6 37 20 Q20 34 3 20 Z" fill="none" stroke="#fff" strokeWidth={2.6} /><circle cx={20} cy={20} r={6.5} fill={COL.gold} /><circle cx={20} cy={20} r={2.8} fill="#0b0d10" /></svg>
);
const Compass: React.FC<{ a: number }> = ({ a }) => (
  <svg width={120} height={120} viewBox="0 0 40 40"><circle cx={20} cy={20} r={15} fill="none" stroke="#fff" strokeWidth={2.4} />{[0, 90, 180, 270].map((d) => <line key={d} x1={20} y1={6} x2={20} y2={9} stroke="#fff" strokeWidth={2} transform={`rotate(${d} 20 20)`} />)}
    <g transform={`rotate(${a} 20 20)`}><path d="M20 8 L23 20 L20 32 L17 20 Z" fill="#fff" /><path d="M20 8 L23 20 L17 20 Z" fill={COL.russia} /></g></svg>
);
const Disguise: React.FC = () => (
  <svg width={120} height={120} viewBox="0 0 40 40"><path d="M8 15 Q20 2 32 15 Z" fill="#E8C15A" stroke="#6b4a10" strokeWidth={1.4} /><circle cx={20} cy={21} r={8} fill="#d7b48a" /><path d="M10 39 Q20 26 30 39 Z" fill="#b5651d" /><path d="M14 19 H26 V23 H14 Z" fill="#0b0d10" opacity={0.85} /></svg>
);
const Caliper: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; k: number; o: number }> = ({ a, b, k, o }) => {
  if (o <= 0.01) return null;
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, m = 34;
  const e = (p: { x: number; y: number }) => `M${p.x + nx * m} ${p.y + ny * m} L${p.x - nx * m} ${p.y - ny * m}`;
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: o, overflow: 'visible' }}>
      <path d={`M${a.x} ${a.y} L${a.x + dx * k} ${a.y + dy * k}`} stroke="#fff" strokeWidth={6} style={{ filter: 'drop-shadow(0 0 4px #000)' }} />
      <path d={e(a)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      {k > 0.98 && <path d={e(b)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />}
      <text x={mid.x + nx * 230} y={mid.y + ny * 230 + 24} textAnchor="middle" fontFamily={NUM} fontSize={92} fill="#fff" opacity={clamp01(k * 2 - 1)} style={{ paintOrder: 'stroke', stroke: '#0b0d10', strokeWidth: 12 }}>≈ 15 km</text>
    </svg>
  );
};
/** the 100-bead rosary: one bead every 100 paces */
const Mala: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const o = win(t, t0, t1, 0.3, 0.35);
  if (o <= 0.01) return null;
  const k = clamp01((t - t0 - 0.3) / (t1 - t0 - 0.6)), lit = Math.floor(k * 100), steps = Math.floor(k * 100) * 100;
  return (
    <div style={{ position: 'absolute', left: W / 2 - 300, top: 420, width: 600, height: 640, opacity: o, transform: `scale(${0.8 + 0.2 * back(clamp01((t - t0) / 0.4))})` }}>
      <div style={{ position: 'absolute', left: 30, top: 0, width: 540, height: 540, borderRadius: 270, background: 'radial-gradient(circle, rgba(12,14,18,0.92) 60%, rgba(12,14,18,0) 72%)' }} />
      <svg width={600} height={560} viewBox="-300 -280 600 560" style={{ position: 'absolute', left: 0, top: 0 }}>
        {Array.from({ length: 100 }, (_, i) => { const a = (i / 100) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={Math.cos(a) * 215} cy={Math.sin(a) * 215} r={i === 0 ? 13 : 8.5} fill={i < lit ? COL.gold : '#5b4a34'} stroke="#0b0d10" strokeWidth={2} />; })}
        <text x={0} y={-10} textAnchor="middle" fontFamily={NUM} fontSize={110} fill="#fff">{steps.toLocaleString('en-IN')}</text>
        <text x={0} y={52} textAnchor="middle" fontFamily={HI} fontWeight={800} fontSize={52} fill={COL.gold}>क़दम</text>
      </svg>
      <div style={{ position: 'absolute', left: -60, right: -60, top: 560, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 50, color: '#fff', WebkitTextStroke: '8px #0b0d10', paintOrder: 'stroke fill' }}>हर 100 क़दम = 1 मनका</div>
      <div style={{ position: 'absolute', left: -60, right: -60, top: 625, textAlign: 'center', fontFamily: EN, fontWeight: 800, fontSize: 20, letterSpacing: 4, color: 'rgba(255,255,255,0.8)' }}>ONE BEAD EVERY 100 PACES · 100 BEADS, NOT 108</div>
    </div>
  );
};
/** an arrowhead pushing toward the strip and stopping short of it */
const Push: React.FC<{ p: { x: number; y: number }; dir: 1 | -1; col: string; o: number }> = ({ p, dir, col, o }) =>
  o > 0.01 ? (
    <svg width={120} height={110} viewBox="0 0 60 55" style={{ position: 'absolute', left: p.x - 60, top: p.y - (dir > 0 ? 110 : 0), opacity: o, transform: dir > 0 ? undefined : 'scaleY(-1)', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.6))' }}>
      <path d="M30 54 L4 18 H18 V2 H42 V18 H56 Z" fill={col} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    </svg>
  ) : null;

export const S5: React.FC<{ hideCaps?: boolean }> = ({ hideCaps }) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / 30;
  const c = onPlate(drift(camKeys(KEYS, t), t, 0.5));

  // ------------------------------------------------ the map
  const hookRu = win(t, 2.9, 5.3, 0.25, 0.5);
  const ruConv = win(t, 23.5, 30.3, 0.3, 0.6);
  const ruHold = win(t, 95.6, 112.73, 0.5, 0.1);
  const ruEnd = win(t, 124.5, 126.3, 0.3, 0.5);
  const dim = clamp01((t - 112.73) / 0.8);
  const ruO = Math.max(hookRu, ruConv, ruHold, win(t, 112.73, 118.0, 0.1, 0.4) * (1 - 0.75 * dim), ruEnd);
  const ruWipe = t < 6 ? clamp01((t - 3.02) / 0.9) : t < 31 ? clamp01((t - 23.6) / 1.4) : t < 120 ? clamp01((t - 95.7) / 0.9) : clamp01((t - 124.6) / 0.7);
  const biO = Math.max(win(t, 24.4, 30.3, 0.3, 0.6), win(t, 42.0, 49.2, 0.3, 0.5), win(t, 96.9, 115.07, 0.4, 1.2));
  const biWipe = t < 31 ? clamp01((t - 24.6) / 1.4) : t < 50 ? clamp01((t - 42.16) / 1.0) : clamp01((t - 97.06) / 0.9);
  const indO = Math.max(win(t, -1, 5.3, 0.1, 0.5), win(t, 19.3, 22.4, 0.4, 0.5), win(t, 120.1, 126.3, 0.5, 0.6));
  const afgO = Math.max(win(t, 0.7, 22.4, 0.3, 0.5), win(t, 57.3, 67.3, 0.4, 0.5), win(t, 78.4, 88.9, 0.4, 0.5), win(t, 99.9, 112.7, 0.4, 0.6), win(t, 120.1, 126.3, 0.5, 0.6));
  const wakO = Math.max(win(t, 6.7, 30.3, 0.3, 0.6), win(t, 100.3, 112.7, 0.3, 0.6), win(t, 120.1, 126.3, 0.5, 0.6));
  const wakWipe = t < 40 ? clamp01((t - 6.9) / 1.0) : t < 110 ? clamp01((t - 100.44) / 1.0) : 1;
  const flashW = Math.max(clamp01(1 - Math.abs(t - 4.0) / 0.4), clamp01(1 - Math.abs(t - 105.6) / 0.5));
  const eraO = win(t, 30.6, 41.4, 0.4, 0.5);
  const fills: FillSpec[] = [
    { rings: GEO.era['1856'], col: COL.russia, o: 0.42 * eraO, line: eraO },
    { rings: GEO.era['1881'], col: COL.russia, o: 0.42 * eraO, line: eraO, wipe: { lon: 66.0, lat: 50.0, g: clamp01((t - 32.2) / 2.0), R: 3.0e6 } },
    { rings: GEO.russia1914, col: dim > 0 && t < 120 ? GREY : COL.russia, o: 0.45 * ruO, line: ruO, wipe: { lon: 70.0, lat: 55.0, g: ruWipe, R: 5.0e6 } },
    { rings: GEO.british_india1914, col: dim > 0 && t > 115 && t < 120 ? GREY : COL.eic, o: 0.42 * biO, line: biO, wipe: { lon: DELHI[0], lat: DELHI[1], g: biWipe, R: 3.4e6 } },
    { rings: GEO.india, col: COL.india, o: 0.5 * indO, line: indO, lw: 4 },
    { rings: GEO.afghanistan, col: AFG, o: 0.4 * afgO, line: afgO },
    { rings: GEO.wakhan, col: WAK, o: (0.5 + 0.35 * flashW) * wakO, line: 0, wipe: { lon: 71.6, lat: 36.58, g: wakWipe, R: 4.2e5 } },
    { rings: GEO.tajikistan, col: '#7d8fa3', o: 0.32 * win(t, 13.3, 22.4, 0.3, 0.5), line: win(t, 13.3, 22.4, 0.3, 0.5) },
    { rings: GEO.china_w, col: '#c9a14a', o: 0.3 * win(t, 14.5, 22.4, 0.3, 0.5), line: win(t, 14.5, 22.4, 0.3, 0.5) },
    { rings: PANJ_AREA, col: COL.russia, o: 0.55 * win(t, 83.3, 88.9, 0.2, 0.5), line: win(t, 83.3, 88.9, 0.2, 0.5), wipe: { lon: PANJDEH[0], lat: PANJDEH[1] + 0.8, g: clamp01((t - 83.38) / 0.7), R: 1.2e5 } },
  ];
  const contact = Math.max(win(t, 1.9, 5.3, 0.3, 0.5), win(t, 120.6, 126.3, 0.4, 0.6));
  const lines: LineSpec[] = [
    ...GEO.ind_afg.map((r): LineSpec => ({ ring: r, f: inOut(clamp01((t < 60 ? t - 1.98 : t - 121.2) / 0.6)), col: '#fff', w: 12, glow: true, o: contact })),
    ...GEO.panj_line.map((r): LineSpec => ({ ring: r, f: inOut(clamp01((t - 94.62) / 1.2)), col: RIVER, w: 9, glow: true, o: win(t, 94.5, 112.7, 0.2, 0.6) })),
    { ring: FINGER, f: inOut(clamp01((t - 7.86) / 1.5)), col: '#fff', w: 8, head: true, glow: true, o: win(t, 7.8, 11.2, 0.2, 0.4) },
    { ring: SOUTH, f: inOut(clamp01((t - 32.2) / 1.6)), col: COL.russia, w: 12, head: true, glow: true, o: win(t, 32.1, 34.6, 0.2, 0.4) },
    { ring: AIM, f: inOut(clamp01((t - 46.36) / 1.1)), col: COL.russia, w: 14, head: true, glow: true, o: win(t, 46.3, 49.2, 0.2, 0.4) },
    { ring: PLAN, f: inOut(clamp01((t - 51.2) / 2.2)), col: COL.gold, w: 10, dash: '18 12', head: true, glow: true, o: win(t, 51.1, 53.8, 0.2, 0.3) },
    { ring: NAIN, f: inOut(clamp01((t - 71.72) / 1.5)), col: COL.gold, w: 8, dash: '4 12', glow: true, o: win(t, 71.6, 77.1, 0.2, 0.4) },
  ];
  const kum = projLL(c, ...MILAM), pj = projLL(c, ...PANJDEH), del = projLL(c, ...DELHI);
  const wk = projLL(c, 73.0, 37.1);

  // what covers the map
  const covered = (t > 54.1 && t < 57.0) || (t > 70.1 && t < 71.2) || (t > 118.6 && t < 119.8);

  const arcNow = ARCS.find(([a, b]) => t >= a && t < b);
  const ai = inR(t, AIV) ? 'AI VIDEO' : inR(t, AII) ? 'AI ILLUSTRATION' : '';
  const credit = ai ? '' : arcNow ? ARC[arcNow[2]].credit : `${CREDIT_MAP} · India's boundary as per the Government of India · borders and routes simplified`;
  const archive = arcNow && !ai ? (arcNow[2].startsWith('wakhan') ? 'PHOTO' : 'ARCHIVE') : '';

  // the two empires: knights north and south of the strip (22–30 s), then a rope across Afghanistan (57–62 s)
  const kn = clamp01((t - 28.12) / 0.6), bump = Math.sin(clamp01((t - 28.7) / 0.35) * Math.PI) * 10;
  const kr = projLL(c, 73.0, 38.6 - 1.0 * inOut(kn)), kb = projLL(c, 73.0, 35.3 + 1.2 * inOut(kn));
  const ru = projLL(c, 67.8, 38.4), br = projLL(c, 69.5, 32.4);
  const tug = Math.sin((t - 59.84) * 5.5) * 14 * clamp01((t - 59.5) / 0.4);
  // 1906–1910: the arrows pushing at the strip
  const pushK = (d: number) => 1 - Math.abs(Math.sin((t - 106.8 + d) * 2.4)) * 0.45;
  const pn = projLL(c, 73.0, 37.32 + 0.9 * (1 - pushK(0))), ps = projLL(c, 73.0, 36.86 - 0.9 * (1 - pushK(0.6)));

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      {!covered && <MapBoard c={c} fills={fills} lines={lines} />}
      {!covered && <Shade c={c} v={0.6} />}
      {!covered && (() => { const top = projLL(c, c.x / 111319.49, 82).y; return top > -240 ? <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: Math.max(0, top) + 260, background: `linear-gradient(180deg, #0a0c0f 0%, #0a0c0f ${(Math.max(0, top) / (Math.max(0, top) + 260)) * 100}%, rgba(10,12,15,0) 100%)` }} /> : null; })()}

      {/* ------------------------------------------------ the hook: India's border with Afghanistan, made to keep Russia out */}
      <MapLabel c={c} lon={78.5} lat={27.0} hi="भारत" en="INDIA · OFFICIAL MAP" size={86} o={win(t, -1, 1.35, 0.1, 0.3)} />
      <MapLabel c={c} lon={65.6} lat={33.6} hi="Afghanistan" en="अफ़ग़ानिस्तान" size={60} o={win(t, 0.84, 4.0, 0.2, 0.25)} />
      {t > 1.9 && t < 5.4 && (() => { const p = projLL(c, 74.1, 36.92), k = clamp01((t - 1.98) / 0.6); return (
        <>
          {[0, 1].map((i) => { const q = clamp01(((t - 1.98 - i * 0.45) % 0.9) / 0.9); return <div key={i} style={{ position: 'absolute', left: p.x - 60, top: p.y - 60, width: 120, height: 120, borderRadius: 60, border: '5px solid #fff', opacity: (1 - q) * win(t, 1.98, 5.0, 0.1, 0.3), transform: `scale(${0.4 + 1.6 * q})` }} />; })}
          <div style={{ position: 'absolute', left: p.x + 40, top: p.y + 40, transform: `scale(${back(k)})`, transformOrigin: '0 0', opacity: win(t, 1.98, 5.0, 0.15, 0.3), padding: '6px 22px 2px', borderRadius: 12, background: '#fff', fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#0b0d10', whiteSpace: 'nowrap' }}>यही सरहद</div>
        </>); })()}
      <MapLabel c={c} lon={72.0} lat={43.5} hi="Russia" en="RUSSIAN EMPIRE" size={84} col="#ff8a96" o={win(t, 3.05, 4.3, 0.2, 0.25)} />
      <Flash t={t} at={3.02} dur={0.3} col={COL.russia} max={0.25} />
      <Stamp t={t} at={4.36} out={5.1} text="1895" en="DRAWN BY TWO EMPIRES" y={300} size={150} col={COL.gold} box={false} rot={0} />

      {/* ------------------------------------------------ the Wakhan and its neighbours */}
      <MapLabel c={c} lon={73.35} lat={36.72} hi="Wakhan" en="वाख़ान · THE WAKHAN CORRIDOR" size={84} col={WAK} o={win(t, 11.26, 13.3, 0.2, 0.4)} />
      <Tag c={c} lon={72.9} lat={38.05} hi="Tajikistan" en="NORTH" col="#a9bdd3" o={win(t, 13.37, 22.3, 0.2, 0.4)} k={clamp01((t - 13.37) / 0.35)} />
      <Tag c={c} lon={75.75} lat={37.45} hi="China" en="EAST" col="#e0b85a" o={win(t, 14.61, 22.3, 0.2, 0.4)} k={clamp01((t - 14.61) / 0.35)} />
      <Tag c={c} lon={74.6} lat={36.05} hi="भारत" en="GILGIT-BALTISTAN · INDIA'S OFFICIAL MAP" col={COL.india} size={60} o={win(t, 19.38, 22.3, 0.2, 0.4)} k={clamp01((t - 19.38) / 0.35)} />
      <Tag c={c} lon={72.6} lat={36.62} hi="Afghanistan" en="THE WAKHAN" col={WAK} size={40} o={win(t, 13.6, 22.3, 0.3, 0.4)} k={clamp01((t - 13.6) / 0.35)} />

      {/* two empires that must never touch */}
      <Stamp t={t} at={23.9} out={25.4} text="जानबूझकर" en="ON PURPOSE" y={300} size={130} col={COL.gold} />
      <Knight x={kr.x} y={kr.y - bump} col={COL.russia} o={win(t, 25.88, 30.0, 0.25, 0.4)} s={1.3} />
      <Knight x={kb.x} y={kb.y + 80 + bump} col={COL.eic} o={win(t, 26.4, 30.0, 0.25, 0.4)} s={1.3} flip />
      <MapLabel c={c} lon={70.2} lat={39.6} hi="Russia" size={64} col="#ff8a96" o={win(t, 25.9, 29.9, 0.3, 0.4)} />
      <MapLabel c={c} lon={70.4} lat={35.3} hi="Britain" en="BRITISH INDIA" size={64} col="#ff9cc8" o={win(t, 26.4, 29.9, 0.3, 0.4)} />
      {t > 28.6 && t < 30.2 && (() => { const a = projLL(c, 73.0, 37.33), b = projLL(c, 73.0, 36.88), o = win(t, 28.7, 29.9, 0.15, 0.3); return (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: o }}>
          <path d={`M${a.x + 120} ${a.y} H${a.x + 160} V${b.y} H${b.x + 120}`} fill="none" stroke="#fff" strokeWidth={5} />
          <text x={a.x + 180} y={(a.y + b.y) / 2 + 18} fontFamily={HI} fontWeight={800} fontSize={52} fill="#fff" style={{ paintOrder: 'stroke', stroke: '#0b0d10', strokeWidth: 9 }}>छू न सकें</text>
        </svg>); })()}

      {/* ------------------------------------------------ the 1800s: Russia moves south */}
      <Stamp t={t} at={29.84} out={31.6} text="1800s" en="THE NINETEENTH CENTURY" y={300} size={170} col={COL.gold} box={false} rot={0} />
      <MapLabel c={c} lon={65.0} lat={51.5} hi="Russian Empire" size={64} col="#ff8a96" o={win(t, 30.82, 33.9, 0.3, 0.4)} />
      <RouteTok c={c} ring={SOUTH} f={inOut(clamp01((t - 32.2) / 1.6))} src={IMG('66')} asp={ASP('66')} h={150} o={win(t, 32.2, 34.4, 0.25, 0.3)} />
      {CITIES.map(([lo, la, hi, en, yr, at], i) => { const o = win(t, at - 0.05, 41.2, 0.2, 0.4), k = clamp01((t - at) / 0.35), p = projLL(c, lo, la); return o > 0 ? (
        <React.Fragment key={i}>
          <Pin c={c} lon={lo} lat={la} o={o} hi={hi} en={en} size={46} side={i === 3 ? 'l' : 'r'} col={k > 0.5 ? COL.russia : COL.gold} />
          <div style={{ position: 'absolute', left: p.x - 60, top: p.y - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${COL.russia}`, opacity: o * (1 - k), transform: `scale(${0.3 + k})` }} />
          <div style={{ position: 'absolute', left: p.x + (i === 3 ? -30 : 30), top: p.y + 18, transform: `translateX(${i === 3 ? -100 : 0}%) scale(${back(k)})`, opacity: o, padding: '2px 12px', borderRadius: 8, background: COL.russia, fontFamily: NUM, fontSize: 34, color: '#fff' }}>{yr}</div>
        </React.Fragment>) : null; })}
      <PopCard t={t} t0={37.86} t1={40.95} name="samarkand" x={W / 2} y={1120} w={760} hi="Samarkand" en="RUSSIAN TURKESTAN · PHOTO c. 1910" zoom={[0.5, 0.6, 1.0, 1.12]} bar={COL.russia} />
      <Stamp t={t} at={39.66} out={41.1} text="कब्ज़ा या असर" en="CONQUERED OR PROTECTORATES" y={300} size={110} col={COL.russia} />

      {/* ------------------------------------------------ British India, and London's fear */}
      <MapLabel c={c} lon={78.5} lat={22.5} hi="भारत" en="BRITISH INDIA" size={80} o={win(t, 42.16, 46.2, 0.25, 0.4)} />
      <Plate x={W / 2} y={1000} hi="Britain का राज" en="INDIA UNDER BRITISH RULE" o={win(t, 43.58, 46.2, 0.3, 0.3)} bar={COL.eic} />
      {(() => { const o = win(t, 44.62, 49.1, 0.3, 0.35), g = inOut(clamp01((t - 46.0) / 1.4)); return o > 0 ? (
        <div style={{ position: 'absolute', left: W / 2 - 220, top: 300, width: 440, opacity: o, transform: `translateY(${(1 - back(clamp01((t - 44.62) / 0.4))) * -150}px)`, padding: '14px 18px 12px', borderRadius: 16, background: 'rgba(8,10,14,0.9)', border: `4px solid ${COL.eic}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 54, color: '#fff', lineHeight: 1.1 }}>London का डर</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 16, letterSpacing: 4, color: COL.eic, marginBottom: 6 }}>LONDON'S FEAR</div>
          <svg width={360} height={200} viewBox="0 0 260 150">
            <path d="M30 130 A100 100 0 0 1 230 130" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={22} />
            <path d="M30 130 A100 100 0 0 1 230 130" fill="none" stroke={COL.russia} strokeWidth={22} pathLength={1} strokeDasharray={`${g} 1`} />
            <line x1={130} y1={130} x2={130 + 86 * Math.cos(Math.PI * (1 - g))} y2={130 - 86 * Math.sin(Math.PI * (1 - g))} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            <circle cx={130} cy={130} r={10} fill="#fff" />
          </svg>
        </div>) : null; })()}
      {(() => { const o = win(t, 47.64, 49.15, 0.2, 0.3), k = clamp01((t - 47.64) / 0.5), r = 130 - 50 * inOut(k); return o > 0 ? (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: o }}>
          <g transform={`translate(${del.x} ${del.y}) rotate(${40 * (1 - k)})`}>
            <circle r={r} fill="none" stroke={COL.russia} strokeWidth={7} />
            <circle r={r * 0.55} fill="none" stroke={COL.russia} strokeWidth={5} />
            {[0, 90, 180, 270].map((a) => <line key={a} x1={r * 0.7} x2={r * 1.25} transform={`rotate(${a})`} stroke={COL.russia} strokeWidth={7} strokeLinecap="round" />)}
          </g>
          <text x={del.x + r + 24} y={del.y + 36} fontFamily={NUM} fontSize={130} fill="#fff" opacity={clamp01((t - 48.1) / 0.2)} style={{ paintOrder: 'stroke', stroke: '#0b0d10', strokeWidth: 12 }}>?</text>
        </svg>) : null; })()}

      {/* ------------------------------------------------ 1801: the fear was real (Short 1) */}
      <Stamp t={t} at={50.0} out={51.0} text="बेवजह नहीं" en="NOT WITHOUT REASON" y={300} size={120} col="#fff" />
      <Stamp t={t} at={51.12} out={53.6} text="1801" en="PAUL'S ORDER: MARCH ON INDIA" y={300} size={190} col={COL.gold} box={false} rot={0} />
      <Medal x={W / 2} y={820} r={170} name="paul" ring={COL.gold} o={win(t, 52.5, 53.75, 0.25, 0.2)} k={clamp01((t - 52.5) / 0.4)} />
      <Plate x={W / 2} y={1010} hi="Emperor Paul" en="PAUL I OF RUSSIA" o={win(t, 52.6, 53.7, 0.25, 0.2)} bar={COL.gold} />
      <VClip t={t} t0={53.6} t1={57.45} src="russia/veo/cossacks_close.webm" from={0.4} enter="dive" exit="dive" ax={W / 2} ay={700} grade="contrast(1.06) saturate(0.85)" />
      <Stamp t={t} at={54.66} out={57.3} text="22,000" en="COSSACKS SENT TOWARD INDIA" y={420} size={190} col="#fff" />

      {/* ------------------------------------------------ The Great Game */}
      <MapLabel c={c} lon={66.0} lat={33.4} hi="Afghanistan" size={50} o={win(t, 57.6, 62.3, 0.3, 0.4)} />
      {(() => { const o = win(t, 57.6, 62.4, 0.3, 0.4); if (o <= 0) return null;
        const mxp = (ru.x + br.x) / 2 + tug * 0.6, myp = (ru.y + br.y) / 2 - tug;
        return (
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: o }}>
            <path d={`M ${ru.x} ${ru.y - 50} Q ${mxp} ${myp} ${br.x} ${br.y - 50}`} fill="none" stroke="#3a2a1c" strokeWidth={16} strokeLinecap="round" />
            <path d={`M ${ru.x} ${ru.y - 50} Q ${mxp} ${myp} ${br.x} ${br.y - 50}`} fill="none" stroke="#d8b98a" strokeWidth={10} strokeDasharray="12 8" strokeLinecap="round" />
          </svg>
        ); })()}
      <Knight x={ru.x + tug * 0.3} y={ru.y} col={COL.russia} o={win(t, 57.6, 62.4, 0.3, 0.4)} s={1.3} />
      <Knight x={br.x - tug * 0.3} y={br.y} col={COL.eic} o={win(t, 58.1, 62.4, 0.3, 0.4)} s={1.3} flip />
      {(() => { const o = win(t, 60.64, 62.3, 0.2, 0.3), k = clamp01((t - 60.64) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: W / 2, top: 360, transform: `translate(-50%, 0) scale(${0.6 + 0.4 * back(k)})`, opacity: o, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: '"RUSerif"', fontSize: 130, color: COL.gold, lineHeight: 1, textShadow: '0 8px 30px rgba(0,0,0,0.9)' }}>The Great Game</div>
          <div style={{ height: 6, margin: '10px auto 0', width: `${100 * inOut(clamp01((t - 60.9) / 0.5))}%`, background: COL.gold }} />
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 48, color: '#fff', marginTop: 8, textShadow: '0 4px 14px rgba(0,0,0,0.9)' }}>Asia की होड़</div>
        </div>) : null; })()}
      <Badge2 x={W / 2 - 330} y={720} r={115} o={win(t, 62.3, 67.2, 0.2, 0.3)} k={clamp01((t - 62.3) / 0.35)} label="जासूस"><Eye /></Badge2>
      <Badge2 x={W / 2} y={720} r={115} o={win(t, 63.24, 67.2, 0.2, 0.3)} k={clamp01((t - 63.24) / 0.35)} label="नक्शे"><Compass a={Math.sin(t * 2) * 30} /></Badge2>
      <Badge2 x={W / 2 + 330} y={720} r={115} o={win(t, 64.18, 67.2, 0.2, 0.3)} k={clamp01((t - 64.18) / 0.35)} label="भेस"><Disguise /></Badge2>
      <Plate x={W / 2} y={1000} hi="भेस बदले officers" en="OFFICERS IN DISGUISE" o={win(t, 65.76, 67.2, 0.25, 0.3)} bar={COL.gold} />

      {/* ------------------------------------------------ Nain Singh Rawat */}
      <MapLabel c={c} lon={78.6} lat={26.6} hi="भारत" size={70} col={COL.india} o={win(t, 67.28, 69.5, 0.3, 0.3)} />
      <Pin c={c} lon={MILAM[0]} lat={MILAM[1]} o={win(t, 68.8, 77.0, 0.3, 0.4)} hi="Kumaon" en="MILAM · कुमाऊँ" size={50} side="l" col={COL.gold} />
      <ArcShot t={t} t0={69.6} t1={71.7} name="nain_singh" enter="popup" exit="fold" ax={kum.x} ay={kum.y} from={[0.48, 0.38, 1.25]} to={[0.48, 0.3, 1.55]} />
      <Plate x={W / 2} y={960} hi="नैन सिंह रावत" en="NAIN SINGH RAWAT · KUMAON · SURVEY OF INDIA" o={win(t, 69.8, 71.5, 0.3, 0.3)} bar={COL.india} />
      <Pin c={c} lon={LHASA[0]} lat={LHASA[1]} o={win(t, 72.9, 77.0, 0.3, 0.4)} hi="Lhasa" en="TIBET" size={50} side="l" col={COL.gold} />
      <MapLabel c={c} lon={86.0} lat={32.4} hi="Tibet" en="तिब्बत" size={66} o={win(t, 72.0, 73.4, 0.3, 0.3)} />
      <Stamp t={t} at={71.72} out={73.2} text="साधु के भेस में" en="DISGUISED AS A PILGRIM" y={300} size={110} col={COL.gold} />
      <Mala t={t} t0={73.3} t1={75.7} />
      <PopCard t={t} t0={75.6} t1={76.75} name="nain_map" x={W / 2} y={1100} w={900} hi="उनका नक्शा" en="NAIN SINGH'S ROUTE · H. TROTTER, 1877" zoom={[0.55, 0.4, 1.0, 1.15]} bar={COL.india} />

      {/* ------------------------------------------------ 1885: Panjdeh */}
      <Stamp t={t} at={77.06} out={78.6} text="1885" en="PANJDEH" y={300} size={190} col={COL.gold} box={false} rot={0} />
      <MapLabel c={c} lon={64.2} lat={34.2} hi="Afghanistan" size={60} o={win(t, 78.54, 80.2, 0.3, 0.3)} />
      <Pin c={c} lon={PANJDEH[0]} lat={PANJDEH[1]} o={win(t, 80.02, 85.0, 0.3, 0.3)} hi="Panjdeh" en="पंजदेह" size={56} side="r" col={COL.gold} />
      {!covered && t > 81.0 && t < 82.7 && Array.from({ length: 8 }, (_, i) => { const a = i * 2.4, r = 60 + (i % 3) * 40; return (
        <div key={i} style={{ position: 'absolute', left: pj.x + Math.cos(a) * r - 40, top: pj.y + Math.sin(a) * r * 0.6 - 40, width: 80, height: 80, borderRadius: 40, opacity: 1 - clamp01((t - 81.16 - i * 0.13) / 0.5), transform: `scale(${clamp01((t - 81.16 - i * 0.13) / 0.5) * 1.4})`, display: t - 81.16 - i * 0.13 > 0 ? 'block' : 'none', mixBlendMode: 'screen', background: 'radial-gradient(circle, rgba(255,255,240,1) 0%, rgba(255,190,80,0.95) 22%, rgba(230,90,30,0.6) 48%, transparent 100%)' }} />); })}
      <Tag c={c} lon={PANJDEH[0] + 1.4} lat={PANJDEH[1] + 1.9} hi="Russia ने लिया" en="MARCH 1885" col={COL.russia} size={46} o={win(t, 83.4, 85.0, 0.2, 0.3)} k={clamp01((t - 83.4) / 0.35)} />
      <Badge2 x={W / 2} y={760} r={150} o={win(t, 84.7, 88.8, 0.2, 0.3)} k={clamp01((t - 84.7) / 0.35)} ring={COL.eic} label="Britain">
        <div style={{ position: 'relative' }}><UnionJack w={190} />
          <div style={{ position: 'absolute', right: -50, top: -70, width: 84, height: 84, borderRadius: 42, background: COL.russia, border: '4px solid #fff', fontFamily: NUM, fontSize: 66, lineHeight: '84px', textAlign: 'center', color: '#fff', opacity: 1 - clamp01((t - 87.1) / 0.4), transform: `scale(${back(clamp01((t - 85.2) / 0.3))})` }}>!</div>
        </div>
      </Badge2>
      <Stamp t={t} at={85.58} out={87.0} text="जंग की तैयारी" en="THE PANJDEH WAR SCARE" y={300} size={110} col={COL.russia} />
      <Stamp t={t} at={87.1} out={88.8} text="जंग टली" en="WAR AVOIDED" y={300} size={130} col="#fff" />

      {/* ------------------------------------------------ 1895: the Pamirs */}
      <Stamp t={t} at={89.7} out={91.2} text="1895" en="THE PAMIR AGREEMENT" y={300} size={190} col={COL.gold} box={false} rot={0} />
      <MapLabel c={c} lon={73.6} lat={38.1} hi="Pamir" en="पामीर के पहाड़" size={84} o={win(t, 91.06, 93.2, 0.3, 0.3)} />
      <Tok src={IMG('75')} asp={ASP('75')} x={W / 2} y={1080} h={330} o={win(t, 93.0, 94.7, 0.2, 0.3)} pop={clamp01((t - 93.18) / 0.4)} />
      <Plate x={W / 2} y={300} hi="Russia–Britain समझौता" en="ANGLO-RUSSIAN AGREEMENT · 1895" o={win(t, 93.18, 94.6, 0.25, 0.3)} bar={COL.gold} size={58} />

      {/* the river, north and south, and the strip between */}
      <MapLabel c={c} lon={72.35} lat={37.62} hi="Panj नदी" en="THE PANJ RIVER" size={50} col={RIVER} o={win(t, 94.9, 100.3, 0.3, 0.4)} />
      <Tag c={c} lon={72.8} lat={38.8} hi="Russia" en="NORTH OF THE RIVER" col={COL.russia} size={56} o={win(t, 96.4, 103.0, 0.2, 0.3)} k={clamp01((t - 96.4) / 0.35)} />
      <Tag c={c} lon={73.3} lat={36.0} hi="Britain" en="SOUTH" col={COL.eic} size={56} o={win(t, 97.06, 105.2, 0.2, 0.4)} k={clamp01((t - 97.06) / 0.35)} />
      <Tag c={c} lon={73.6} lat={37.12} hi="Afghanistan" en="THE STRIP BETWEEN" col={WAK} size={46} o={win(t, 100.44, 102.6, 0.2, 0.4)} k={clamp01((t - 100.44) / 0.35)} />
      <Caliper a={projLL(c, ...NARROW[0])} b={projLL(c, ...NARROW[1])} k={inOut(clamp01((t - 103.34) / 0.6))} o={win(t, 103.2, 105.3, 0.15, 0.3)} />

      {/* a buffer: the empires can push, never touch */}
      <Stamp t={t} at={105.32} out={106.7} text="बफ़र" en="A BUFFER" y={300} size={180} col={WAK} />
      <Push p={pn} dir={1} col={COL.russia} o={win(t, 106.69, 110.4, 0.25, 0.4)} />
      <Push p={ps} dir={-1} col={COL.eic} o={win(t, 107.87, 110.4, 0.25, 0.4)} />
      <Stamp t={t} at={109.43} out={110.4} text="कहीं न छुएँ" en="NEVER TOUCHING" y={300} size={120} col="#fff" />

      {/* 1917, 1947 */}
      <Stamp t={t} at={112.73} out={115.0} text="1917" en="THE RUSSIAN EMPIRE FALLS" y={300} size={190} col={COL.russia} box={false} rot={0} />
      <Stamp t={t} at={115.07} out={117.9} text="1947" en="BRITISH RULE ENDS" y={300} size={190} col={COL.eic} box={false} rot={0} />

      {/* today */}
      <ArcShot t={t} t0={118.0} t1={120.2} name="wakhan" enter="dive" exit="dive" ax={wk.x} ay={wk.y} from={[0.55, 0.5, 1.05]} to={[0.6, 0.5, 1.25]} />
      <Plate x={W / 2} y={1000} hi="Wakhan, आज" en="THE WAKHAN TODAY · PHOTO 2019" o={win(t, 118.3, 120.0, 0.3, 0.3)} bar={WAK} />
      <Tag c={c} lon={74.2} lat={36.3} hi="भारत–Afghanistan सरहद" en="ON INDIA'S OFFICIAL MAP" col={COL.india} size={48} o={win(t, 122.47, 125.8, 0.2, 0.4)} k={clamp01((t - 122.47) / 0.35)} />
      <MapLabel c={c} lon={76.0} lat={34.6} hi="भारत" size={70} o={win(t, 120.6, 122.3, 0.3, 0.3)} />

      <CTA t={t} t0={125.9} thumb="russia_ab_a.jpg" chips={[['भारत के पास', 126.07], ['8 दिन', 128.15]]} linkAt={134.29} endAt={136.6} />

      {!hideCaps && <Caps t={t} caps={CAPS as Cap[]} />}
      <Badge text={ai || archive} o={ai || archive ? 1 : 0} />
      <SCredit text={credit} />
    </AbsoluteFill>
  );
};
