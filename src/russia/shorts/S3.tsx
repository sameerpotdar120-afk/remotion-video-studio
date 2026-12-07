import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ASP, CK, CREDIT_MAP, FillSpec, FlipClock, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, Shade, Shot, Tok, camKeys, curve, drift, projLL } from '../Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from '../Kit';
import { Cam, H, Ring, W, mx, my } from '../geo';
import { Steamer } from '../S67';
import CAPS from '../../../public/russia/shorts/caps_3.json';
import { ARC, ArcShot, Badge, Badge2, CTA, Cap, Caps, Flash, Medal, Plate, PopCard, SCredit, Stamp, VClip } from './SKit';

/** Short 3 (Tsushima): 38 ships sail half the world and 3 arrive. VO 1.10x (public/russia/shorts/vo/vo3_110.wav),
 * 130.45 s. Times are seconds on that VO. */
export const S3_DUR = 131.6;
const NEVER = 1e9;
const JP = '#F4F5F6', UKC = '#3D6FD8', NIGHT = '#9fc4ff';

const LIBAU: [number, number] = [21.01, 56.51], PA: [number, number] = [121.25, 38.81], VLAD: [number, number] = [131.89, 43.12];
const TSU: [number, number] = [129.33, 34.42], DOGGER: [number, number] = [2.3, 54.75], NOSSI: [number, number] = [48.27, -13.32];
const LONDON: [number, number] = [-0.13, 51.5], TOKYO: [number, number] = [139.69, 35.69], SPB: [number, number] = [30.32, 59.94];
const UK_PORTS: [string, string, number, number][] = [
  ['जिब्राल्टर', 'GIBRALTAR', -5.35, 36.14], ['केप टाउन', 'CAPE TOWN', 18.42, -33.92], ['अदन', 'ADEN', 45.03, 12.78],
  ['कोलंबो', 'COLOMBO', 79.86, 6.93], ['सिंगापुर', 'SINGAPORE', 103.8, 1.35],
];

// the voyage (board metres), from the long video
const FLEET = GEO.route_fleet as Ring, SURV = GEO.route_survivors as Ring;
const cumOf = (r: Ring) => { const d = [0]; for (let i = 1; i < r.length; i++) d.push(d[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); return d; };
const FCUM = cumOf(FLEET), SCUM = cumOf(SURV);
const along = (r: Ring, d: number[], f: number): [number, number] => {
  const L = d[d.length - 1] * clamp01(f);
  let i = 1;
  while (i < d.length - 1 && d[i] < L) i++;
  const q = (L - d[i - 1]) / Math.max(1, d[i] - d[i - 1]);
  return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * q, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * q];
};
const fracOf = (lon: number, lat: number) => {
  const x = mx(lon), y = my(lat);
  let best = 0, bd = Infinity;
  FLEET.forEach(([a, b], i) => { const dd = Math.hypot(a - x, b - y); if (dd < bd) { bd = dd; best = i; } });
  return FCUM[best] / FCUM[FCUM.length - 1];
};
const toLL = ([x, y]: [number, number]): [number, number] => [x / 111319.49, (Math.atan(Math.exp(y / 6378137)) * 2 - Math.PI / 2) * 180 / Math.PI];
const STOPS: { ll: [number, number]; hi: string; en: string; side: 'r' | 'l' }[] = [
  { ll: [-5.8, 35.78], hi: 'टैंजियर', en: 'TANGIER', side: 'l' },
  { ll: [18.4, -33.9], hi: 'केप', en: 'CAPE OF GOOD HOPE', side: 'r' },
  { ll: NOSSI, hi: 'मेडागास्कर', en: 'NOSSI-BÉ, MADAGASCAR', side: 'r' },
  { ll: [109.2, 11.9], hi: 'कैम रान्ह', en: 'CAM RANH BAY', side: 'l' },
];
const STOPF = STOPS.map((s) => fracOf(...s.ll));
// the route draws on the words: Europe, round Africa, the Indian Ocean, Japan
const RT = [23.96, 25.72, 28.4, 29.3, 30.5, 31.26], RF = [0, STOPF[0], STOPF[1], STOPF[2], STOPF[3], 1];
const routeF = (t: number) => {
  if (t <= RT[0]) return 0;
  for (let i = 1; i < RT.length; i++) if (t < RT[i]) return RF[i - 1] + (RF[i] - RF[i - 1]) * inOut((t - RT[i - 1]) / (RT[i] - RT[i - 1]));
  return 1;
};
const FM = STOPF[2];
const NEWWAY = curve([NOSSI, [70.0, -2.0], [95.0, 3.0], [109.2, 11.9], [124.0, 27.0], TSU, VLAD], 30);
const FRIENDS = curve([LONDON, [40.0, 62.0], [100.0, 58.0], TOKYO], 30);
const SAILS: [number, number][] = [[3.4, 55.6], [2.9, 55.25], [2.4, 54.9], [1.9, 54.55]];

/** keep the board on the satellite plate: the world plate stops at 52°S, so the camera moves north until that edge is
 * below the frame (the far edge at 82°N is faded into the dark instead, as the board's far end) */
const onPlate = (c0: Cam): Cam => {
  let c = c0;
  if (c.mpp < 4500) return c;   // close up, the plate's edge is never near
  for (let i = 0; i < 5; i++) {
    const p = projLL(c, c.x / 111319.49, -52);
    if (p.y >= H + 6) break;
    c = { ...c, y: c.y + (H + 10 - p.y) * c.mpp * 0.7 };
  }
  return c;
};

// prettier-ignore
const KEYS: CK[] = [
  K(0.0, 95.0, 45.0, 11000, 24),
  K(4.7, 95.0, 45.0, 11000, 24),     // Russia and Japan
  K(8.0, 112.0, 42.0, 8500, 26),
  K(9.6, 121.4, 38.9, 2200, 34),     // 1904: Port Arthur
  K(12.4, 121.4, 38.9, 1100, 40),
  K(16.6, 121.3, 38.85, 900, 42),
  K(19.2, 22.0, 56.8, 1500, 34),     // the Baltic: Libau
  K(21.3, 22.0, 56.6, 1700, 34),
  K(22.6, 72.0, 50.0, 12500, 22),    // the other end of the world
  K(23.9, 15.0, 45.0, 7800, 26),     // (the camera follows the fleet from here)
  K(31.3, 120.0, 25.0, 7800, 26),
  K(33.3, 77.0, 14.0, 11800, 22),    // seven months at sea
  K(34.7, 2.8, 55.0, 1400, 36),      // the North Sea, at night
  K(42.2, 2.4, 54.8, 1000, 40),
  K(45.8, 1.0, 53.5, 2300, 32),      // Britain
  K(50.3, 0.0, 53.0, 2500, 32),
  K(51.6, 68.0, 28.0, 18500, 16),    // Britain and Japan, friends; British ports shut
  K(54.4, 68.0, 25.0, 18000, 16),
  K(55.6, 9.5, -7.5, 2600, 34),     // coaling at sea, off Africa
  K(59.6, 9.5, -8.0, 2400, 36),
  K(60.9, 48.3, -13.8, 2300, 34),    // Madagascar: the news
  K(68.0, 48.3, -13.6, 2400, 34),
  K(70.2, 95.0, 12.0, 11500, 22),    // onward: Vladivostok
  K(72.4, 115.0, 25.0, 9000, 24),
  K(74.8, 129.2, 35.6, 1500, 34),    // Tsushima, between Korea and Japan
  K(77.5, 129.4, 35.3, 1100, 38),
  K(83.3, 131.0, 43.8, 2000, 30),    // 38 → 3 reach Vladivostok
  K(89.4, 131.2, 44.0, 2100, 30),
  K(91.0, 108.0, 32.0, 12500, 22),   // the world hears
  K(96.0, 100.0, 30.0, 13000, 22),
  K(98.6, 82.0, 24.0, 5600, 28),     // India
  K(105.2, 82.0, 24.0, 5900, 28),
  K(106.4, 36.0, 57.0, 3800, 30),    // Russia: strikes, revolution, the Duma
  K(113.9, 36.0, 57.0, 4100, 30),
  K(115.0, 80.0, 47.0, 9000, 24),   // 300 years of the Romanovs
  K(131.6, 82.0, 47.0, 8800, 24),
];

const ARCS: [number, number, string][] = [
  [16.6, 19.3, 'nicholas2'], [42.2, 46.0, 'dogger_bank'], [64.85, 68.2, 'port_arthur'], [77.5, 80.5, 'togo'], [109.2, 110.75, 'nicholas2'],
];
const AIV: [number, number][] = [[0, 4.7], [80.4, 83.35]];
const AII: [number, number][] = [[9.8, 12.5], [106.4, 109.3], [110.6, 113.95], [113.9, 120.95]];
const inR = (t: number, r: [number, number][]) => r.some(([a, b]) => t >= a && t < b);

/** a flash at sea */
const Burst: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0 || k >= 1) return null;
  const r = (14 + 60 * Math.pow(k, 0.5)) * s;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: 1 - k, mixBlendMode: 'screen', background: 'radial-gradient(circle, rgba(255,255,240,1) 0%, rgba(255,190,80,0.95) 22%, rgba(230,90,30,0.6) 48%, transparent 100%)' }} />;
};

/** the 38 ships of the squadron: 35 sink, 3 sail on (gold) */
const Fleet38: React.FC<{ t: number; t0: number; sink: number; t1: number; y: number; sub?: string }> = ({ t, t0, sink, t1, y, sub }) => {
  const o = win(t, t0, t1, 0.25, 0.4);
  if (o <= 0) return null;
  const live = [4, 17, 33];
  const sk = clamp01((t - sink) / 1.0);
  return (
    <div style={{ position: 'absolute', left: W / 2, top: y, transform: `translate(-50%, 0) scale(${0.85 + 0.15 * back(clamp01((t - t0) / 0.35))})`, transformOrigin: '50% 0%', opacity: o, padding: '18px 24px 14px', borderRadius: 20, background: 'rgba(8,10,14,0.86)', border: '2px solid rgba(255,255,255,0.18)', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
      <div style={{ position: 'relative', width: 10 * 88, height: 4 * 62 }}>
        {Array.from({ length: 38 }).map((_, i) => {
          const at = t0 + i * 0.012, alive = live.includes(i), k = alive ? 0 : clamp01((sk - (i % 7) * 0.06) / 0.6);
          return <Steamer key={i} x={(i % 10) * 88 + 44} y={Math.floor(i / 10) * 62 + 48 + 18 * k} col={alive && sk > 0 ? COL.gold : COL.russia} o={clamp01((t - at) / 0.15) * (1 - 0.82 * k)} s={0.95} tilt={alive ? 0 : 20 * k} />;
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#fff' }}><span style={{ fontFamily: NUM, fontSize: 62 }}>38</span> जहाज़</div>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, color: COL.gold, opacity: sk }}>पहुँचे सिर्फ़ <span style={{ fontFamily: NUM, fontSize: 70 }}>3</span></div>
      </div>
      {sub && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 17, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>{sub}</div>}
    </div>
  );
};

const UnionJack: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w / 2} viewBox="0 0 60 30">
    <clipPath id="uj"><rect width={60} height={30} /></clipPath>
    <g clipPath="url(#uj)">
      <rect width={60} height={30} fill="#012169" />
      <path d="M0 0 L60 30 M60 0 L0 30" stroke="#fff" strokeWidth={6} />
      <path d="M0 0 L60 30 M60 0 L0 30" stroke="#C8102E" strokeWidth={2} />
      <path d="M30 0 V30 M0 15 H60" stroke="#fff" strokeWidth={10} />
      <path d="M30 0 V30 M0 15 H60" stroke="#C8102E" strokeWidth={6} />
    </g>
  </svg>
);
const Hinomaru: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={(w * 2) / 3} viewBox="0 0 30 20"><rect width={30} height={20} fill="#fff" /><circle cx={15} cy={10} r={6} fill="#BC002D" /></svg>
);
const StAndrew: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={(w * 2) / 3} viewBox="0 0 30 20"><rect width={30} height={20} fill="#fff" /><path d="M0 0 L30 20 M30 0 L0 20" stroke="#1a4fa0" strokeWidth={3.4} /></svg>
);
const Lock: React.FC<{ s: number }> = ({ s }) => (
  <svg width={34 * s} height={42 * s} viewBox="0 0 34 42"><path d="M8 18 V11 A9 9 0 0 1 26 11 V18" fill="none" stroke="#fff" strokeWidth={5} /><rect x={2} y={17} width={30} height={23} rx={4} fill={COL.russia} stroke="#fff" strokeWidth={2.5} /><circle cx={17} cy={27} r={3.5} fill="#fff" /></svg>
);

export const S3: React.FC<{ hideCaps?: boolean }> = ({ hideCaps }) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / 30;
  let c = drift(camKeys(KEYS, t), t, 0.5);

  // the voyage: the camera rides with the fleet
  const rf = routeF(t);
  const hb = along(FLEET, FCUM, rf);
  const follow = win(t, 23.7, 31.6, 0.5, 0.9);
  if (follow > 0) c = { ...c, x: c.x + (hb[0] - c.x) * follow, y: c.y + (hb[1] - 9.0e5 - c.y) * follow };
  c = onPlate(c);

  // ------------------------------------------------ the map
  const ruO = Math.max(win(t, 4.6, 9.8, 0.6, 0.6), win(t, 105.3, 114.0, 0.5, 0.6));
  const flick = t > 105.3 && t < 109.2 ? 0.7 + 0.3 * Math.sin(t * 23) * Math.sin(t * 7.3) : 1;
  const jpO = Math.max(win(t, 7.3, 9.8, 0.4, 0.6), win(t, 50.3, 54.6, 0.4, 0.5), win(t, 74.6, 80.5, 0.4, 0.4), win(t, 85.8, 98.6, 0.4, 0.6));
  const ukO = Math.max(win(t, 45.8, 54.6, 0.5, 0.5));
  const inO = win(t, 97.4, 105.3, 0.5, 0.6);
  const night = win(t, 34.2, 45.7, 0.6, 0.8);
  const fills: FillSpec[] = [
    { rings: GEO.russia1905, col: COL.russia, o: 0.42 * ruO * flick, line: ruO, wipe: { lon: 37.6, lat: 55.7, g: clamp01((t - 4.6) / 1.2), R: 9e6 } },
    { rings: GEO.japan1905, col: JP, o: 0.5 * jpO, line: jpO },
    { rings: GEO.uk1914, col: UKC, o: 0.5 * ukO, line: ukO },
    { rings: GEO.korea, col: '#9aa3ad', o: 0.22 * win(t, 74.6, 80.5, 0.4, 0.4), line: 0.6 * win(t, 74.6, 80.5, 0.4, 0.4) },
    { rings: GEO.india, col: COL.india, o: 0.55 * inO, line: inO, wipe: { lon: 88.0, lat: 26.0, g: clamp01((t - 97.4) / 1.0), R: 3.5e6 } },
  ];
  const lines: LineSpec[] = [
    { ring: FLEET, f: rf, col: COL.russia, w: 10, head: true, glow: true, o: win(t, 23.9, 34.3, 0.2, 0.5) },
    { ring: FLEET, f: FM, col: COL.russia, w: 8, glow: true, o: 0.7 * win(t, 59.8, 70.2, 0.4, 0.5) },
    { ring: NEWWAY, f: inOut(clamp01((t - 70.3) / 2.0)), col: COL.gold, w: 10, dash: '18 12', head: true, glow: true, o: win(t, 70.2, 74.6, 0.2, 0.5) },
    { ring: FRIENDS, f: inOut(clamp01((t - 50.5) / 1.2)), col: COL.gold, w: 8, dash: '14 10', glow: true, o: win(t, 50.4, 54.6, 0.2, 0.4) },
    { ring: SURV, f: inOut(clamp01((t - 84.7) / 1.4)), col: COL.gold, w: 8, dash: '12 9', head: true, glow: true, o: win(t, 84.6, 89.6, 0.2, 0.5) },
    { ring: curve([LIBAU, [70.0, 60.0], PA], 30), f: inOut(clamp01((t - 21.5) / 1.2)), col: '#fff', w: 6, dash: '10 10', glow: true, o: win(t, 21.5, 23.6, 0.2, 0.4) },
  ];
  const pa = projLL(c, ...PA), tsu = projLL(c, ...TSU), nossi = projLL(c, ...NOSSI);
  const tokyo = projLL(c, ...TOKYO), london = projLL(c, ...LONDON), spb = projLL(c, ...SPB);
  const head = projLL(c, ...toLL(hb));

  // what covers the map
  const covered = (t < 4.55) || (t > 10.4 && t < 12.1) || (t > 17.1 && t < 18.9) || (t > 78.0 && t < 80.2) || (t > 80.7 && t < 83.1) || (t > 107.0 && t < 109.0) || (t > 111.2 && t < 113.6);

  const arcNow = ARCS.find(([a, b]) => t >= a && t < b);
  const ai = inR(t, AIV) ? 'AI VIDEO' : inR(t, AII) ? 'AI ILLUSTRATION' : '';
  const credit = inR(t, AIV) || inR(t, AII) ? '' : arcNow ? ARC[arcNow[2]].credit : `${CREDIT_MAP} · India's boundary as per the Government of India · borders and routes simplified`;
  const archive = arcNow && !ai ? 'ARCHIVE' : '';

  // Japan's news spreads out in rings
  const ripple = (k: number) => clamp01((t - 94.6 - k * 0.7) / 3.2);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      {!covered && <MapBoard c={c} fills={fills} lines={lines} night={night} />}
      {!covered && <Shade c={c} v={0.6} />}
      {!covered && (() => { const top = projLL(c, c.x / 111319.49, 82).y; return top > -240 ? <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: Math.max(0, top) + 260, background: `linear-gradient(180deg, #0a0c0f 0%, #0a0c0f ${Math.max(0, top) / (Math.max(0, top) + 260) * 100}%, rgba(10,12,15,0) 100%)` }} /> : null; })()}

      {/* Russia and Japan */}
      <MapLabel c={c} lon={95.0} lat={60.0} hi="Russia" en="THE RUSSIAN EMPIRE" size={64} o={win(t, 5.0, 8.15, 0.3, 0.25)} />
      <MapLabel c={c} lon={139.0} lat={37.5} hi="Japan" en="JAPAN" size={56} o={Math.max(win(t, 50.5, 54.5, 0.3, 0.4), win(t, 89.8, 98.4, 0.3, 0.4))} col="#fff" />
      <Badge2 x={W / 2 - 200} y={1020} r={110} o={win(t, 4.8, 9.5, 0.25, 0.4)} k={clamp01((t - 4.8) / 0.35)} ring={COL.russia} label="Russian navy"><StAndrew w={150} /></Badge2>
      <Badge2 x={W / 2 + 200} y={1020} r={110} o={win(t, 7.45, 9.5, 0.25, 0.4)} k={clamp01((t - 7.45) / 0.35)} ring="#fff" label="Japan"><Hinomaru w={150} /></Badge2>
      <Stamp t={t} at={8.26} out={9.8} text="1904" y={380} size={230} col={COL.gold} box={false} rot={0} />

      {/* Port Arthur: the Pacific fleet bottled up */}
      <Pin c={c} lon={PA[0]} lat={PA[1]} o={win(t, 9.6, 16.8, 0.3, 0.4)} hi="Port Arthur" en="RUSSIA'S PACIFIC FLEET" size={48} side="c" col={COL.russia} />
      {!covered && t > 12.3 && t < 16.9 && Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.05 + 0.9 * (i / 8)), r = 300 * Math.min(1.4, 1100 / c.mpp);
        const k = clamp01((t - 12.5 - i * 0.08) / 0.4);
        return <Steamer key={i} x={pa.x + Math.cos(a) * r} y={pa.y + Math.sin(a) * r * 0.62 + 60} col={JP} o={k * win(t, 12.4, 16.7, 0.2, 0.3)} s={1.2 * back(k)} flip={Math.cos(a) > 0} />;
      })}
      {!covered && t > 12.3 && t < 16.9 && [0, 1, 2].map((i) => <Steamer key={`r${i}`} x={pa.x - 50 + i * 50} y={pa.y + 30 + (i % 2) * 14} col={COL.russia} o={win(t, 14.5, 16.7, 0.3, 0.3)} s={0.9} />)}
      <Stamp t={t} at={15.6} out={16.7} text="घेराबंदी" en="BLOCKADED" y={380} size={120} col={COL.russia} />

      {/* the Baltic: a second fleet */}
      <Pin c={c} lon={LIBAU[0]} lat={LIBAU[1]} o={win(t, 19.1, 22.4, 0.3, 0.4)} hi="Baltic Sea" en="LIBAU · OCTOBER 1904" size={46} side="r" col={COL.gold} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const at = 19.2 + i * 0.09, p = projLL(c, 18.2 + (i % 5) * 0.75, 58.0 - Math.floor(i / 5) * 0.5);
        return <Steamer key={i} x={p.x} y={p.y} col={COL.russia} o={win(t, at, 21.6, 0.25, 0.4)} s={1.3 * back(clamp01((t - at) / 0.35))} />; })}
      <Stamp t={t} at={21.5} out={23.2} text="दुनिया के दूसरे छोर से" en="FROM THE OTHER END OF THE WORLD" y={380} size={86} col="#fff" />
      <Pin c={c} lon={PA[0]} lat={PA[1]} o={win(t, 21.8, 23.4, 0.3, 0.4)} hi="Port Arthur" size={40} side="l" col={COL.russia} />
      <Pin c={c} lon={LIBAU[0]} lat={LIBAU[1]} o={win(t, 21.8, 23.4, 0.3, 0.4)} hi="Baltic" size={40} side="r" col={COL.gold} />

      {/* half the world: the route */}
      <Stamp t={t} at={23.2} out={23.95} text="रास्ता?" en="THE ROUTE?" y={380} size={130} col={COL.gold} />
      {STOPS.map((s, i) => <Pin key={s.en} c={c} lon={s.ll[0]} lat={s.ll[1]} o={win(t, RT[i + 1] - 0.4, 33.4, 0.25, 0.3)} hi={s.hi} en={s.en} size={38} side={s.side} col={COL.gold} />)}
      <Steamer x={head.x} y={head.y} col={COL.russia} o={win(t, 23.96, 33.3, 0.2, 0.3)} s={1.6} flip={rf > 0.05 && rf < 0.45} />
      <FlipClock v={1 + 223 * rf} x={W / 2 - 250} y={330} h={200} o={win(t, 24.0, 33.4, 0.3, 0.3)} label="दिन" en="DAYS AT SEA" gold />
      <Stamp t={t} at={31.3} out={33.4} text="7 महीने+" en="MORE THAN SEVEN MONTHS" y={640} size={120} col={COL.gold} />

      {/* the North Sea, at night: phantom torpedo boats */}
      <Stamp t={t} at={34.66} out={35.7} text="अजीब" en="A STRANGE START" y={380} size={150} col={NIGHT} />
      <Pin c={c} lon={DOGGER[0]} lat={DOGGER[1]} o={win(t, 35.8, 42.0, 0.3, 0.4)} col={NIGHT} />
      <MapLabel c={c} lon={3.0} lat={53.55} hi="North Sea" en="DOGGER BANK · 21–22 OCTOBER 1904" size={44} o={win(t, 35.9, 42.0, 0.3, 0.4)} col="#fff" />
      {!covered && t > 35.6 && t < 45.8 && SAILS.map(([lo, la], i) => {
        const p = projLL(c, lo + 0.9, la + 0.15), o = win(t, 35.8 + i * 0.1, 45.6, 0.3, 0.5);
        const beam = win(t, 36.6 + i * 0.15, 42.4, 0.3, 0.3), ang = -160 + 30 * Math.sin(t * 1.3 + i);
        return (
          <React.Fragment key={i}>
            {beam > 0 && <div style={{ position: 'absolute', left: p.x, top: p.y - 30, width: 520, height: 70, transformOrigin: '0% 50%', transform: `rotate(${ang}deg)`, opacity: 0.55 * beam * o, background: 'linear-gradient(90deg, rgba(255,250,220,0.95), rgba(255,250,220,0))', clipPath: 'polygon(0 45%, 100% 0, 100% 100%, 0 55%)', mixBlendMode: 'screen' }} />}
            <Steamer x={p.x} y={p.y} col={COL.russia} o={o} s={1.3} flip />
          </React.Fragment>
        );
      })}
      {!covered && t > 38.8 && t < 42.6 && [0, 1, 2, 3].map((i) => {
        const p = projLL(c, 0.9 + i * 0.35, 54.35 + (i % 2) * 0.25), o = win(t, 38.96 + i * 0.12, 42.4, 0.25, 0.3);
        return (
          <div key={i} style={{ position: 'absolute', left: p.x - 34, top: p.y - 40, width: 68, height: 50, opacity: o, border: `3px dashed ${NIGHT}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: 38, color: NIGHT }}>?</div>
        );
      })}
      <Stamp t={t} at={38.96} out={41.2} text="Japanese torpedo boats?" en="OR SO THEY THOUGHT" y={380} size={78} col={NIGHT} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const p = projLL(c, 0.9 + (i % 4) * 0.35, 54.35 + (i % 2) * 0.25); return <Burst key={i} x={p.x} y={p.y - 20} k={(t - 41.24 - i * 0.12) / 0.6} s={1.1} />; })}
      <Flash t={t} at={41.24} dur={0.4} col="#ffd9a0" max={0.45} />
      <PopCard t={t} t0={42.25} t1={45.85} name="dogger_bank" x={W / 2} y={1080} w={900} hi="वो थीं मछुआरों की नावें" en="BRITISH TRAWLERS, HULL · FISHERMEN KILLED" zoom={[0.4, 0.5, 1.0, 1.14]} bar={UKC} />

      {/* Britain, furious */}
      <Badge2 x={london.x + 40} y={Math.min(760, london.y - 260)} r={120} o={win(t, 45.9, 50.4, 0.25, 0.4)} k={clamp01((t - 45.9) / 0.35)} ring={COL.russia} label="Britain">
        <div style={{ position: 'relative' }}><UnionJack w={170} /><div style={{ position: 'absolute', right: -26, top: -40, fontFamily: NUM, fontSize: 110, color: COL.russia, WebkitTextStroke: '5px #0b0d10', paintOrder: 'stroke fill' }}>!</div></div>
      </Badge2>
      <Stamp t={t} at={48.74} out={50.4} text="जंग के कगार पर" en="TO THE BRINK OF WAR" y={300} size={96} col={COL.russia} />

      {/* Britain and Japan, friends: British ports closed */}
      <MapLabel c={c} lon={-2.0} lat={56.5} hi="Britain" size={46} o={win(t, 50.85, 54.5, 0.3, 0.4)} col="#cfe0ff" />
      <Stamp t={t} at={50.44} out={51.85} text="दोस्त" en="ANGLO-JAPANESE ALLIANCE, 1902" y={380} size={140} col={COL.gold} />
      {UK_PORTS.map(([hi, en, lo, la], i) => {
        const p = projLL(c, lo, la), k = clamp01((t - 52.4 - i * 0.22) / 0.3), o = win(t, 52.3 + i * 0.22, 54.6, 0.2, 0.4);
        return o > 0 ? (
          <div key={en} style={{ position: 'absolute', left: p.x - 30, top: p.y - 60, opacity: o, transform: `scale(${back(k)})`, transformOrigin: '50% 100%', textAlign: 'center' }}>
            <Lock s={1.5} />
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff', WebkitTextStroke: '6px #0b0d10', paintOrder: 'stroke fill', whiteSpace: 'nowrap', transform: 'translateX(-30%)' }}>{hi}</div>
          </div>
        ) : null;
      })}
      <Stamp t={t} at={53.4} out={54.55} text="बंदरगाह बंद" en="BRITISH PORTS CLOSED" y={380} size={110} col={COL.russia} />

      {/* coal from German colliers, at sea, by hand */}
      {!covered && t > 55.0 && t < 60.0 && (() => {
        const p = projLL(c, 7.5, -7.8), o = win(t, 55.2, 59.8, 0.3, 0.4), k = inOut(clamp01((t - 55.6) / 1.2));
        return (
          <>
            <Steamer x={p.x} y={p.y} col={COL.russia} o={o} s={3.0} />
            <Steamer x={p.x + 260 - 90 * k} y={p.y + 70} col="#1d1f22" o={o * clamp01((t - 55.6) / 0.4)} s={2.6} flip />
            <div style={{ position: 'absolute', left: p.x + 120, top: p.y + 120, opacity: o * clamp01((t - 55.8) / 0.4), fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', WebkitTextStroke: '6px #0b0d10', paintOrder: 'stroke fill', whiteSpace: 'nowrap' }}>German कोयला जहाज़</div>
            {Array.from({ length: 8 }, (_, i) => { const q = ((t * 1.4 + i / 8) % 1); return <div key={i} style={{ position: 'absolute', left: p.x + 140 - 120 * q, top: p.y + 20 - 50 * Math.sin(q * Math.PI), width: 16, height: 12, borderRadius: 4, background: '#2a2a2a', border: '1.5px solid #777', opacity: o * clamp01((t - 56.8) / 0.3) }} />; })}
          </>
        );
      })()}
      <Badge2 x={W / 2 - 230} y={560} r={110} o={win(t, 54.6, 59.7, 0.25, 0.4)} k={clamp01((t - 54.6) / 0.35)} ring="#888" label="कोयला">
        <svg width={120} height={130} viewBox="0 0 40 44"><path d="M10 6 L30 6 L27 12 C38 16 40 40 20 41 C0 40 2 16 13 12 Z" fill="#6b5a44" stroke="#2a2018" strokeWidth={1.5} /><circle cx={16} cy={30} r={4} fill="#1a1a1a" /><circle cx={24} cy={32} r={3.5} fill="#1a1a1a" /><circle cx={20} cy={25} r={3} fill="#1a1a1a" /></svg>
      </Badge2>
      <Badge2 x={W / 2 + 230} y={560} r={110} o={win(t, 58.16, 59.7, 0.25, 0.4)} k={clamp01((t - 58.16) / 0.35)} ring="#FF7A1A" label="गर्मी">
        <svg width={130} height={130} viewBox="0 0 40 40"><circle cx={20} cy={20} r={8} fill="#FFB347" />{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <path key={i} d={`M${20 + Math.cos(a) * 11} ${20 + Math.sin(a) * 11} L${20 + Math.cos(a) * 17} ${20 + Math.sin(a) * 17}`} stroke="#FFB347" strokeWidth={2.5} strokeLinecap="round" />; })}</svg>
      </Badge2>

      {/* Madagascar: the news */}
      <Steamer x={nossi.x + 40} y={nossi.y - 110} col={COL.russia} o={win(t, 60.0, 70.2, 0.3, 0.4)} s={2.2} />
      <Pin c={c} lon={NOSSI[0]} lat={NOSSI[1]} o={win(t, 60.0, 68.2, 0.3, 0.4)} hi="मेडागास्कर" en="NOSSI-BÉ · JANUARY 1905" size={46} side="l" col={COL.gold} />
      {t > 62.3 && t < 65.2 && (() => {
        const k = clamp01((t - 62.4) / 0.4), o = win(t, 62.4, 65.0, 0.2, 0.3);
        return (
          <div style={{ position: 'absolute', left: W / 2, top: 360, width: 820, transform: `translate(-50%, 0) rotate(${-2 + 2 * (1 - k)}deg) scale(${0.7 + 0.3 * back(k)})`, opacity: o, background: '#F1E9D2', borderRadius: 6, padding: '26px 36px 30px', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', border: '2px solid #b9a77c' }}>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 26, letterSpacing: 8, color: '#7a2a1a' }}>TELEGRAM</div>
            <div style={{ height: 2, background: '#7a2a1a', margin: '10px 0 16px', opacity: 0.5 }} />
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 84, color: '#1a1a1a', lineHeight: 1.1 }}>Port Arthur गिरा</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: '#555', marginTop: 10 }}>PORT ARTHUR SURRENDERED · 2 JANUARY 1905</div>
          </div>
        );
      })()}
      <PopCard t={t} t0={64.9} t1={67.95} name="port_arthur" x={W / 2} y={1080} w={920} hi="बेड़ा ख़त्म" en="RUSSIA'S PACIFIC FLEET, LOST AT PORT ARTHUR" zoom={[0.6, 0.5, 1.0, 1.14]} bar={COL.russia} />

      {/* onward anyway: Vladivostok */}
      <Stamp t={t} at={69.48} out={70.9} text="आगे बढ़ो" en="SAIL ON" y={380} size={140} col={COL.gold} />
      <Pin c={c} lon={VLAD[0]} lat={VLAD[1]} o={Math.max(win(t, 71.6, 74.5, 0.3, 0.4), win(t, 83.3, 89.6, 0.3, 0.4))} hi="Vladivostok" en="THE NEW DESTINATION" size={46} side="r" col={COL.gold} />
      <Stamp t={t} at={72.42} out={73.6} text="मई 1905" en="MAY 1905" y={380} size={150} col="#fff" />

      {/* Tsushima: Togo waits */}
      <MapLabel c={c} lon={127.6} lat={37.0} hi="Korea" size={50} o={win(t, 74.7, 78.0, 0.3, 0.4)} col="#d8dde3" />
      <MapLabel c={c} lon={131.3} lat={34.0} hi="Japan" size={50} o={win(t, 75.4, 78.0, 0.3, 0.4)} col="#fff" />
      <Pin c={c} lon={TSU[0]} lat={TSU[1]} o={win(t, 76.5, 78.0, 0.25, 0.3)} hi="Tsushima" en="27–28 MAY 1905" size={52} side="l" col={COL.gold} />
      {!covered && t > 76.9 && t < 78.2 && Array.from({ length: 6 }, (_, i) => {
        const p = projLL(c, 129.9 + i * 0.16, 34.95 - i * 0.07);
        return <Steamer key={i} x={p.x} y={p.y} col={JP} o={win(t, 76.95 + i * 0.06, 78.1, 0.2, 0.2)} s={1.3} flip />;
      })}

      {/* 38 → 3; and what Japan lost */}
      <Fleet38 t={t} t0={83.3} sink={84.75} t1={89.5} y={250} sub="ALMAZ · BRAVY · GROZNY REACHED VLADIVOSTOK" />
      {t > 85.6 && t < 89.7 && (
        <div style={{ position: 'absolute', left: W / 2, top: 690, transform: 'translate(-50%, 0)', opacity: win(t, 85.82, 89.5, 0.3, 0.4), padding: '14px 28px', borderRadius: 18, background: 'rgba(8,10,14,0.86)', border: `2px solid ${JP}`, display: 'flex', alignItems: 'center', gap: 22 }}>
          <Hinomaru w={70} />
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff' }}>Japan ने खोईं: <span style={{ fontFamily: NUM, fontSize: 60, color: COL.gold }}>3</span> torpedo boats</div>
        </div>
      )}
      {[0, 1, 2].map((i) => { const q = projLL(c, ...toLL(along(SURV, SCUM, Math.max(0, inOut(clamp01((t - 84.7) / 1.4)) - i * 0.06)))); return <Steamer key={`s${i}`} x={q.x + (i - 1) * 30} y={q.y + i * 12} col={COL.gold} o={win(t, 84.75, 89.6, 0.3, 0.4)} s={1.1} />; })}

      {/* the world hears: rings out of Japan */}
      <Stamp t={t} at={90.96} out={92.7} text="पहली बार" en="A FIRST IN THE MODERN AGE" y={380} size={140} col={COL.gold} />
      {!covered && t > 89.6 && t < 98.8 && <Badge2 x={tokyo.x} y={tokyo.y - 190} r={90} o={win(t, 89.8, 98.6, 0.3, 0.4)} k={clamp01((t - 89.8) / 0.35)} ring="#fff"><Hinomaru w={120} /></Badge2>}
      <Stamp t={t} at={92.8} out={95.3} text="एशिया बनाम Europe" en="AN ASIAN NATION BEATS A EUROPEAN POWER" y={380} size={96} col="#fff" />
      {!covered && t > 94.5 && t < 99.4 && [0, 1, 2, 3].map((k) => {
        const g = ripple(k), r = 60 + 1500 * g;
        return <div key={k} style={{ position: 'absolute', left: tokyo.x - r, top: tokyo.y - r * 0.62, width: 2 * r, height: 2 * r * 0.62, borderRadius: '50%', border: `${6 - 3 * g}px solid ${k === 3 ? COL.india : '#fff'}`, opacity: (1 - g) * 0.9 * win(t, 94.6, 99.2, 0.2, 0.4), boxShadow: '0 0 18px rgba(255,255,255,0.4)' }} />;
      })}

      {/* India: a 15-year-old Nehru */}
      <MapLabel c={c} lon={79.0} lat={22.0} hi="भारत" en="INDIA" size={60} o={win(t, 97.6, 103.5, 0.3, 0.3)} />
      {t > 98.2 && t < 105.4 && (
        <div style={{ position: 'absolute', left: W / 2, top: 360, transform: `translate(-50%, 0) scale(${0.8 + 0.2 * back(clamp01((t - 98.4) / 0.4))})`, opacity: win(t, 98.4, 105.2, 0.3, 0.4), background: '#fff', borderTop: `10px solid ${COL.india}`, padding: '18px 40px 16px', textAlign: 'center', boxShadow: '0 24px 50px rgba(0,0,0,0.6)' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 80, color: '#111', lineHeight: 1.1 }}>जवाहरलाल नेहरू</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, color: COL.india }}><span style={{ fontFamily: NUM, fontSize: 56 }}>15</span> साल</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: '#666' }}>JAWAHARLAL NEHRU, AGE 15 (1905) · LATER INDIA'S FIRST PRIME MINISTER</div>
        </div>
      )}
      <Stamp t={t} at={103.6} out={105.2} text="जोश" en="IT FIRED HIM UP" y={830} size={150} col={COL.india} />

      {/* Russia: strikes, revolution, the Duma */}
      <Stamp t={t} at={105.24} out={106.4} text="और Russia में?" en="AND IN RUSSIA?" y={380} size={110} col={COL.russia} />
      <Stamp t={t} at={109.22} out={110.6} text="Tsar झुका" en="THE TSAR GIVES WAY" y={300} size={110} col={COL.gold} />
      <Medal x={spb.x} y={Math.max(720, spb.y - 260)} r={140} name="nicholas2" ring={COL.russia} o={win(t, 109.25, 110.7, 0.3, 0.3)} k={clamp01((t - 109.25) / 0.4)} bw={1} />

      {/* 300 years: the crown cracks */}
      {t > 113.8 && t < 121.2 && (() => {
        const o = win(t, 113.9, 120.95, 0.3, 0.4), crack = clamp01((t - 116.6) / 1.2);
        return (
          <>
            <Tok src={IMG('96')} asp={ASP('96')} x={W / 2} y={900} h={420} o={o} pop={(t - 113.9) / 0.45} glow={0.5 * (1 - crack)} />
            <svg width={600} height={460} viewBox="0 0 200 150" style={{ position: 'absolute', left: W / 2 - 300, top: 470, opacity: o }}>
              {['M100 0 L92 40 L112 70 L88 104 L104 150', 'M92 40 L60 52 L40 30', 'M112 70 L150 80 L176 64', 'M88 104 L50 118 L18 140'].map((d, i) => (
                <path key={i} d={d} fill="none" stroke="#fff" strokeWidth={i ? 2.5 : 4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(crack * 1.6 - i * 0.15)} style={{ filter: 'drop-shadow(0 0 4px #000)' }} />
              ))}
            </svg>
          </>
        );
      })()}
      <Stamp t={t} at={113.86} out={116.5} text="300 साल" en="THE ROMANOVS, SINCE 1613" y={300} size={150} col={COL.gold} />
      <Stamp t={t} at={116.56} out={119.0} text="शुरुआत यहीं से" en="THE BEGINNING OF THE END" y={300} size={110} col={COL.russia} />
      <Stamp t={t} at={119.96} out={120.95} text="+12 साल" en="1917" y={300} size={170} col="#fff" box={false} rot={0} />

      {/* ------------------------------------------------ full-frame shots */}
      <Shot t={t} t0={9.84} t1={12.42} enter="popup" exit="fold" ax={pa.x} ay={pa.y} tilt={c.tilt} push={0.07} truck={0.6} fx="none"
        layers={[{ src: PLATE('70'), x: -1180, y: 0, w: 3413, depth: 40 }]} />
      <Plate x={W / 2} y={1000} hi="Port Arthur" en="RUSSIA'S PACIFIC BASE, 1904" o={win(t, 10.4, 12.2, 0.3, 0.3)} bar={COL.russia} />
      <ArcShot t={t} t0={16.65} t1={19.2} name="nicholas2" cut from={[0.5, 0.25, 1.05]} to={[0.48, 0.2, 1.3]} ax={pa.x} ay={pa.y} tone="contrast(1.12) brightness(0.98)" />
      <Plate x={W / 2} y={1000} hi="Tsar Nicholas II" en="ज़ार निकोलस द्वितीय" o={win(t, 17.0, 19.0, 0.3, 0.3)} bar={COL.russia} />
      <ArcShot t={t} t0={77.55} t1={80.4} name="togo" cut from={[0.55, 0.3, 1.05]} to={[0.55, 0.22, 1.28]} ax={tsu.x} ay={tsu.y} tone="contrast(1.15) brightness(0.98) sepia(0.15)" />
      <Plate x={W / 2} y={1000} hi="Admiral Togo" en="JAPAN'S FLEET COMMANDER" o={win(t, 78.0, 80.2, 0.3, 0.3)} bar="#fff" />
      <Shot t={t} t0={106.46} t1={109.2} enter="popup" exit="fold" ax={spb.x} ay={spb.y} tilt={c.tilt} push={0.06} truck={0.8} fx="none"
        layers={[{ src: PLATE('73'), x: -1180, y: 0, w: 3413, depth: 40 }]} />
      <Stamp t={t} at={107.44} out={108.36} text="हड़तालें" en="STRIKES" y={380} size={130} col="#fff" />
      <Stamp t={t} at={108.38} out={109.2} text="क्रांति" en="REVOLUTION, 1905" y={380} size={150} col={COL.russia} />
      <Shot t={t} t0={110.66} t1={113.86} enter="popup" exit="fold" ax={spb.x} ay={spb.y} tilt={c.tilt} push={0.06} truck={0.6} fx="none"
        layers={[{ src: PLATE('74'), x: -1180, y: 0, w: 3413, depth: 40 }]} />
      <Plate x={W / 2} y={1000} hi="Duma" en="AN ELECTED PARLIAMENT, PROMISED OCTOBER 1905" o={win(t, 112.0, 113.7, 0.3, 0.3)} bar={COL.gold} />

      {/* ------------------------------------------------ Veo clips */}
      <VClip t={t} t0={0} t1={4.7} src="russia/veo/V01.mp4" from={0.3} enter="cut" exit="dive" grade="contrast(1.05) saturate(0.9)" />
      <VClip t={t} t0={80.42} t1={83.3} src="russia/veo/V24.mp4" from={1.0} enter="dive" exit="dive" ax={tsu.x} ay={tsu.y} grade="contrast(1.05) saturate(0.85)" />
      <Stamp t={t} at={80.42} out={81.6} text="2 दिन" en="TWO DAYS OF BATTLE" y={400} size={180} col="#fff" />
      <Stamp t={t} at={81.64} out={83.2} text="तबाह" en="THE RUSSIAN FLEET DESTROYED" y={400} size={170} col={COL.russia} />
      <Flash t={t} at={81.6} dur={0.4} col="#ffd9a0" max={0.4} />
      <Fleet38 t={t} t0={0.05} sink={3.3} t1={4.6} y={250} sub="HALF THE WORLD AT SEA · OCTOBER 1904 – MAY 1905" />

      <CTA t={t} t0={121.0} thumb="russia_ab_b.jpg" linkAt={127.64} endAt={129.3} />

      {!hideCaps && <Caps t={t} caps={CAPS as Cap[]} />}
      <Badge text={ai || archive} o={ai || archive ? 1 : 0} />
      <SCredit text={credit} />
    </AbsoluteFill>
  );
};
