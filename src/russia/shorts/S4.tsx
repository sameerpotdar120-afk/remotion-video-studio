import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ASP, CK, CREDIT_MAP, FillSpec, FlipClock, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, RouteTok, Shade, Shot, Tok, camKeys, curve, drift, projLL } from '../Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from '../Kit';
import { Cam, H, W } from '../geo';
import { Factory } from '../S68';
import CAPS from '../../../public/russia/shorts/caps_4.json';
import { ARC, ArcShot, Badge, Badge2, CTA, Cap, Caps, Flash, Medal, Plate, PopCard, SCredit, Stamp, VClip } from './SKit';

/** Short 4 (1917, eight days): a 300-year dynasty ends in 8 days, and it starts with a bread queue. VO 1.10x
 * (public/russia/shorts/vo/vo4_110.wav), 120.17 s. Times are seconds on that VO. */
export const S4_DUR = 121.4;
const GREY = '#8a9099';

const PETRO: [number, number] = [30.33, 59.935], MOG: [number, number] = [30.33, 53.9], MOSCOW: [number, number] = [37.62, 55.75];
const PSKOV: [number, number] = [28.33, 57.82], MV: [number, number] = [32.24, 58.85], TAURIDE: [number, number] = [30.3765, 59.9483];
const ZNAM: [number, number] = [30.3615, 59.9316], FRONT: [number, number] = [25.0, 53.2];
// the marchers' streets: the Vyborg side over the Liteyny bridge, Nevsky Prospekt to Znamenskaya Square (scene 76)
const STREETS: [number, number][][] = [
  [[30.345, 59.985], [30.352, 59.968], [30.349, 59.952], [30.348, 59.94]],
  [[30.3157, 59.9389], [30.33, 59.935], [30.345, 59.933], [30.3615, 59.9316]],
  [[30.40, 59.955], [30.375, 59.948], [30.3615, 59.9316]],
  [[30.27, 59.95], [30.30, 59.945], [30.3157, 59.9389]],
  [[30.30, 59.905], [30.31, 59.92], [30.325, 59.932]],
];
const FACTORIES: [number, number][] = [[30.262, 59.879], [30.4645, 59.8645], [30.36, 59.972], [30.33, 59.975], [30.40, 59.96], [30.25, 59.93], [30.29, 59.90], [30.42, 59.89]];
// the Tsar's order: Mogilev to Petrograd
const WIRE = curve([MOG, [29.6, 56.0], [30.0, 58.2], PETRO], 20);
const FARLINE = curve([MOG, [30.1, 57.0], PETRO], 12);
// grain that never reaches the cities
const FIELDS: [number, number][] = [[32.0, 49.5], [35.5, 48.4], [38.6, 50.6], [44.6, 52.3], [48.6, 53.4], [40.3, 47.2]];
const GRAIN = [curve([[35.5, 48.4], [36.6, 52.0], MOSCOW], 12), curve([[44.6, 52.3], [38.5, 57.0], PETRO], 14), curve([[32.0, 49.5], [31.0, 54.5], PETRO], 14)];
const GRAINF = 0.52;
// the Tsar's train (scene 77): Mogilev to Malaya Vishera; the line ahead held by the rebels; turned back to Pskov
const OUT = curve([MOG, [30.40, 54.51], [32.05, 54.78], [34.30, 55.21], [34.33, 56.26], [35.45, 57.13], [34.05, 57.88], MV], 14);
const AHEAD = curve([MV, [31.25, 59.35], [30.88, 59.54], PETRO], 12);
const BACK = curve([MV, [34.05, 57.88], [33.0, 57.98], [31.36, 57.99], [29.97, 57.83], PSKOV], 14);
const REBEL: [number, number][] = [[32.24, 58.85], [31.25, 59.35], [30.88, 59.54]];
const XAT: [number, number] = [31.8, 59.08];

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
  K(0.0, 88.0, 60.0, 8800, 22),      // 300 years, 8 days
  K(4.4, 72.0, 58.0, 6500, 24),
  K(6.5, 30.0, 54.0, 3600, 26),      // 1917: the war
  K(9.4, 25.5, 53.4, 2400, 28),      // to the front (the trenches)
  K(13.0, 29.0, 55.5, 2300, 28),
  K(16.3, 30.4, 55.6, 2100, 26),     // the capital, far from HQ
  K(19.5, 30.5, 55.5, 2150, 26),
  K(20.4, 38.0, 53.0, 4300, 24),     // grain, money
  K(24.4, 36.0, 54.0, 4200, 24),
  K(26.2, 30.34, 59.935, 60, 36),    // Petrograd (the bread queue)
  K(29.0, 30.34, 59.935, 30, 38),
  K(33.8, 30.34, 59.935, 26, 40),
  K(36.8, 30.34, 59.925, 75, 34),    // the factories
  K(40.6, 30.34, 59.925, 80, 34),
  K(42.0, 30.6, 55.6, 2200, 26),     // the order from HQ
  K(45.0, 30.6, 55.7, 2200, 26),
  K(46.1, 30.355, 59.935, 24, 40),   // shots in the streets
  K(48.9, 30.355, 59.934, 22, 40),
  K(51.0, 30.36, 59.932, 18, 42),    // the soldiers turn
  K(55.4, 30.37, 59.945, 22, 40),    // the Duma
  K(59.5, 30.37, 59.946, 24, 40),
  K(61.2, 31.8, 55.3, 2000, 26),     // the Tsar's train
  K(64.0, 32.0, 57.4, 1500, 27),
  K(66.8, 31.4, 58.1, 1350, 27),
  K(69.6, 28.6, 57.9, 520, 32),      // Pskov
  K(71.3, 28.4, 57.82, 420, 34),
  K(80.6, 28.4, 57.82, 420, 34),
  K(81.6, 29.4, 58.9, 900, 28),      // the crown: Pskov → Michael in Petrograd
  K(86.2, 29.4, 58.9, 960, 28),
  K(87.6, 88.0, 60.0, 8800, 22),     // 1613–1917
  K(95.5, 88.0, 60.0, 9000, 22),
  K(101.9, 55.0, 55.0, 7600, 22),    // Napoleon
  K(104.4, 90.0, 55.0, 10000, 22),   // a sixth of the world
  K(111.4, 88.0, 55.0, 9500, 22),
  K(121.4, 88.0, 55.0, 9300, 22),
];

// the day counter: day 1 to day 8
const DAYS: [number, number][] = [[28.12, 1], [33.88, 2], [36.9, 3], [40.58, 4], [47.1, 5], [59.58, 6], [60.62, 7], [69.52, 8]];
const dayAt = (t: number) => {
  let v = 1;
  for (let i = 1; i < DAYS.length; i++) if (t >= DAYS[i][0]) v = DAYS[i - 1][1] + clamp01((t - DAYS[i][0]) / 0.35) * (DAYS[i][1] - DAYS[i - 1][1]);
  return v;
};

const AIV: [number, number][] = [[9.5, 12.95], [34.3, 36.75], [71.3, 73.75]];
const AII: [number, number][] = [[0, 3.95], [5.9, 6.6], [18.4, 19.65], [22.5, 24.55], [26.25, 28.95], [31.3, 33.95], [41.8, 45.05], [61.5, 69.7], [73.7, 79.75], [81.4, 86.4], [93.3, 95.65]];
const inR = (t: number, r: [number, number][]) => r.some(([a, b]) => t >= a && t < b);
const ARCS: [number, number, string][] = [[13.1, 16.35, 'nicholas2'], [51.2, 55.7, 'soldiers_1917'], [79.75, 81.8, 'abdication'], [101.9, 104.3, 'napoleon_fc']];

const dotsOn = (line: [number, number][], n: number) => {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n) * (line.length - 1), j = Math.min(line.length - 2, Math.floor(u)), f = u - j;
    out.push([line[j][0] + (line[j + 1][0] - line[j][0]) * f, line[j][1] + (line[j + 1][1] - line[j][1]) * f]); }
  return out;
};
const MARCH = STREETS.flatMap((s) => dotsOn(s, 14));

/** a muzzle flash */
const Burst: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0 || k >= 1) return null;
  const r = (12 + 46 * Math.pow(k, 0.5)) * s;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: 1 - k, mixBlendMode: 'screen', background: 'radial-gradient(circle, rgba(255,255,240,1) 0%, rgba(255,190,80,0.95) 22%, rgba(230,90,30,0.6) 48%, transparent 100%)' }} />;
};
const Bread: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 50 31"><ellipse cx={25} cy={17} rx={23} ry={13} fill="#C98A3E" stroke="#5a3512" strokeWidth={1.6} />{[13, 21, 29, 37].map((x) => <path key={x} d={`M${x} 9 L${x + 4} 23`} stroke="#F0C27B" strokeWidth={2.4} strokeLinecap="round" />)}</svg>
);
const Wheat: React.FC<{ s: number }> = ({ s }) => (
  <svg width={40 * s} height={60 * s} viewBox="0 0 40 60"><path d="M20 58 V14" stroke="#E8C15A" strokeWidth={2.5} />{[0, 1, 2, 3].map((i) => <g key={i}><ellipse cx={14} cy={18 + i * 9} rx={5} ry={3} transform={`rotate(-35 14 ${18 + i * 9})`} fill="#E8C15A" /><ellipse cx={26} cy={18 + i * 9} rx={5} ry={3} transform={`rotate(35 26 ${18 + i * 9})`} fill="#E8C15A" /></g>)}<ellipse cx={20} cy={10} rx={3} ry={5} fill="#E8C15A" /></svg>
);
const Soldier: React.FC<{ col: string }> = ({ col }) => (
  <svg width={34} height={52} viewBox="0 0 34 52"><circle cx={15} cy={8} r={6} fill={col} /><path d="M7 4 H23 L21 1 H9 Z" fill={col} /><rect x={8} y={15} width={14} height={20} rx={3} fill={col} /><rect x={9} y={34} width={5} height={17} fill={col} /><rect x={16} y={34} width={5} height={17} fill={col} /><path d="M24 30 L32 6" stroke={col} strokeWidth={3} strokeLinecap="round" /></svg>
);
const Xmark: React.FC<{ k: number; s?: number }> = ({ k, s = 1 }) => (
  <svg width={160 * s} height={160 * s} viewBox="0 0 100 100" style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', overflow: 'visible' }}>
    {['M14 14 L86 86', 'M86 14 L14 86'].map((d, i) => <path key={i} d={d} stroke={COL.russia} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(k * 2 - i)} style={{ filter: 'drop-shadow(0 0 4px #000)' }} />)}
  </svg>
);
const Swords: React.FC = () => (
  <svg width={130} height={130} viewBox="0 0 40 40"><path d="M6 6 L30 30 M34 6 L10 30" stroke="#d7dbe0" strokeWidth={3.2} strokeLinecap="round" /><path d="M26 30 L32 24 M8 24 L14 30" stroke="#C9A227" strokeWidth={3.2} strokeLinecap="round" /></svg>
);
const Army: React.FC = () => (
  <svg width={140} height={110} viewBox="0 0 44 34">{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 13} ${i === 1 ? 0 : 4})`}><circle cx={8} cy={7} r={4.5} fill="#d7dbe0" /><path d="M2 4 H14 L12 1.5 H4 Z" fill="#d7dbe0" /><rect x={2.5} y={12} width={11} height={17} rx={2.5} fill="#d7dbe0" /></g>)}</svg>
);
const Pie: React.FC<{ k: number }> = ({ k }) => {
  const a = (Math.PI * 2 * k) / 6, x = 20 + 17 * Math.sin(a), y = 20 - 17 * Math.cos(a);
  return <svg width={150} height={150} viewBox="0 0 40 40"><circle cx={20} cy={20} r={17} fill="#2a3038" stroke="#fff" strokeWidth={1.2} />{k > 0 && <path d={`M20 20 L20 3 A17 17 0 0 1 ${x} ${y} Z`} fill={COL.russia} stroke="#fff" strokeWidth={1.2} />}</svg>;
};

export const S4: React.FC<{ hideCaps?: boolean }> = ({ hideCaps }) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / 30;
  const c = onPlate(drift(camKeys(KEYS, t), t, 0.5));

  // ------------------------------------------------ the map
  const ended = clamp01((t - 89.62) / 0.8);
  const ruO = Math.max(win(t, -1, 9.4, 0.3, 0.5), win(t, 86.8, 111.6, 0.6, 0.6));
  const fall = clamp01((t - 107.86) / 0.9);
  const cpO = win(t, 8.8, 9.6, 0.4, 0.3);
  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.45 * ruO * (1 - 0.6 * ended * (t < 101.8 ? 1 : 0)) * (1 - 0.75 * fall), line: ruO },
    { rings: GEO.germany1914, col: GREY, o: 0.45 * cpO, line: cpO },
    { rings: GEO.austria1914, col: GREY, o: 0.45 * cpO, line: cpO },
  ];
  const lines: LineSpec[] = [
    { ring: FARLINE, f: inOut(clamp01((t - 16.9) / 0.9)), col: '#fff', w: 6, dash: '10 10', glow: true, o: win(t, 16.9, 19.6, 0.2, 0.4) },
    ...GRAIN.map((g, i): LineSpec => ({ ring: g, f: GRAINF * inOut(clamp01((t - 21.0 - i * 0.15) / 0.8)), col: COL.gold, w: 7, dash: '12 9', glow: true, o: win(t, 20.9, 24.5, 0.2, 0.4) })),
    { ring: WIRE, f: inOut(clamp01((t - 42.3) / 1.1)), col: COL.russia, w: 7, dash: '14 9', head: true, glow: true, o: win(t, 42.2, 45.1, 0.2, 0.4) },
    { ring: OUT, f: inOut(clamp01((t - 61.4) / 2.4)), col: '#fff', w: 7, glow: true, o: win(t, 61.3, 69.7, 0.2, 0.4) },
    { ring: AHEAD, f: inOut(clamp01((t - 64.4) / 1.0)), col: COL.russia, w: 7, dash: '12 9', glow: true, o: win(t, 64.3, 69.7, 0.2, 0.4) },
    { ring: BACK, f: inOut(clamp01((t - 66.7) / 2.0)), col: COL.gold, w: 7, glow: true, o: win(t, 66.6, 71.4, 0.2, 0.4) },
  ];
  const petro = projLL(c, ...PETRO), mog = projLL(c, ...MOG), pskov = projLL(c, ...PSKOV), front = projLL(c, ...FRONT);
  const taur = projLL(c, ...TAURIDE), znam = projLL(c, ...ZNAM);

  // what covers the map
  const covered = (t > 10.1 && t < 12.6) || (t > 13.7 && t < 15.8) || (t > 26.9 && t < 28.6) || (t > 34.9 && t < 36.4) || (t > 71.9 && t < 79.4);

  const arcNow = ARCS.find(([a, b]) => t >= a && t < b);
  const onMedals = t >= 81.4 && t < 86.4;
  const ai = inR(t, AIV) ? 'AI VIDEO' : inR(t, AII) ? 'AI ILLUSTRATION' : '';
  const credit = onMedals ? 'Nicholas II: Boissonnas & Eggler, 1909 · Grand Duke Michael, 1906 (public domain)'
    : ai ? '' : arcNow ? ARC[arcNow[2]].credit : `${CREDIT_MAP} · India's boundary as per the Government of India · borders and routes simplified`;
  const archive = arcNow && !ai ? 'ARCHIVE' : '';

  // the crown: frame 0, cracks on "8", gone on "ख़त्म"; later it travels from Pskov to Michael and is refused
  const crack = clamp01((t - 2.34) / 0.7);
  const cr = (u: number) => {
    const a = projLL(c, PSKOV[0], PSKOV[1]), b = projLL(c, PETRO[0], PETRO[1]);
    return { x: a.x + (b.x - a.x) * u, y: a.y - 300 + (b.y - a.y) * u - 120 * Math.sin(Math.PI * u) };
  };
  const cu = inOut(clamp01((t - 81.6) / 1.3));

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      {!covered && <MapBoard c={c} fills={fills} lines={lines} />}
      {!covered && <Shade c={c} v={0.6} />}
      {!covered && (() => { const top = projLL(c, c.x / 111319.49, 82).y; return top > -240 ? <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: Math.max(0, top) + 260, background: `linear-gradient(180deg, #0a0c0f 0%, #0a0c0f ${(Math.max(0, top) / (Math.max(0, top) + 260)) * 100}%, rgba(10,12,15,0) 100%)` }} /> : null; })()}

      {/* ------------------------------------------------ the hook: 300 years, 8 days, a bread queue */}
      {t < 4.2 && (
        <>
          <Tok src={IMG('96')} asp={ASP('96')} x={W / 2} y={880} h={400} o={win(t, -1, 4.0, 0.1, 0.3)} pop={1} sink={clamp01((t - 3.08) / 0.8)} glow={0.6 * (1 - crack)} />
          <svg width={600} height={460} viewBox="0 0 200 150" style={{ position: 'absolute', left: W / 2 - 300, top: 450, opacity: win(t, -1, 3.08, 0.1, 0.22) }}>
            {['M100 0 L92 40 L112 70 L88 104 L104 150', 'M92 40 L60 52 L40 30', 'M112 70 L150 80 L176 64', 'M88 104 L50 118 L18 140'].map((d, i) => (
              <path key={i} d={d} fill="none" stroke="#fff" strokeWidth={i ? 2.5 : 4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(crack * 1.6 - i * 0.15)} style={{ filter: 'drop-shadow(0 0 4px #000)' }} />
            ))}
          </svg>
        </>
      )}
      <Stamp t={t} at={-0.3} out={2.3} text="300 साल" en="THE ROMANOVS, SINCE 1613" y={300} size={150} col={COL.gold} />
      <FlipClock v={8} x={W / 2 - 160} y={330} h={200} o={win(t, 2.3, 4.3, 0.15, 0.3)} pop={clamp01((t - 2.3) / 0.3)} label="दिन" en="EIGHT DAYS" gold />
      <Flash t={t} at={3.08} dur={0.35} col="#ffd9a0" max={0.35} />
      <Badge2 x={W / 2} y={560} r={105} o={win(t, 4.6, 6.6, 0.2, 0.3)} k={clamp01((t - 4.64) / 0.35)} ring={COL.gold} label="रोटी"><Bread w={150} /></Badge2>
      <Tok src={IMG('80')} asp={ASP('80')} x={W / 2} y={1080} h={300} o={win(t, 5.9, 6.6, 0.15, 0.25)} pop={clamp01((t - 6.0) / 0.4)} />
      <Stamp t={t} at={7.1} out={9.4} text="1917" en="RUSSIA IN THE FIRST WORLD WAR" y={340} size={220} col={COL.gold} box={false} rot={0} />


      {/* the Tsar at HQ, far from the capital */}
      <Pin c={c} lon={PETRO[0]} lat={PETRO[1]} o={win(t, 16.4, 19.6, 0.3, 0.4)} hi="Petrograd" en="THE CAPITAL" size={46} side="r" col={COL.gold} />
      <Pin c={c} lon={MOG[0]} lat={MOG[1]} o={win(t, 17.7, 19.6, 0.3, 0.4)} hi="Mogilev" en="STAVKA · ARMY HQ" size={46} side="r" col={COL.russia} />
      {t > 17.2 && t < 19.7 && (() => { const m = projLL(c, 30.1, 57.0); return <div style={{ position: 'absolute', left: m.x + 36, top: m.y - 30, opacity: win(t, 17.36, 19.6, 0.25, 0.4), fontFamily: NUM, fontSize: 58, color: '#fff', WebkitTextStroke: '8px #0b0d10', paintOrder: 'stroke fill' }}>≈ 670 km</div>; })()}
      <Tok src={IMG('77')} asp={ASP('77')} x={mog.x - 120} y={mog.y + 20} h={300} o={win(t, 18.4, 19.6, 0.2, 0.3)} pop={clamp01((t - 18.5) / 0.4)} />

      {/* grain that never reaches the cities; money that is worth nothing */}
      {!covered && t > 20.2 && t < 24.6 && FIELDS.map((p, i) => { const q = projLL(c, ...p), k = clamp01((t - 20.46 - i * 0.07) / 0.3);
        return <div key={i} style={{ position: 'absolute', left: q.x - 30, top: q.y - 80, opacity: k * win(t, 20.3, 24.5, 0.1, 0.4), transform: `scale(${back(k)})`, transformOrigin: '50% 100%' }}><Wheat s={1.5} /></div>; })}
      {!covered && t > 21.6 && t < 24.6 && GRAIN.map((g, i) => { const end = g[Math.round((g.length - 1) * GRAINF)], q = projLL(c, end[0] / 111319.49, (Math.atan(Math.exp(end[1] / 6378137)) * 2 - Math.PI / 2) * 180 / Math.PI);
        return <div key={i} style={{ position: 'absolute', left: q.x - 40, top: q.y - 40, width: 80, height: 80, opacity: win(t, 21.98 + i * 0.1, 24.5, 0.15, 0.4) }}><Xmark k={clamp01((t - 21.98 - i * 0.1) / 0.3)} s={0.55} /></div>; })}
      <Pin c={c} lon={PETRO[0]} lat={PETRO[1]} o={win(t, 20.9, 24.5, 0.3, 0.4)} hi="Petrograd" size={40} side="r" col={COL.gold} />
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, 20.9, 24.5, 0.3, 0.4)} hi="Moscow" size={40} side="r" col={COL.gold} />
      <Tok src={IMG('98')} asp={ASP('98')} x={W / 2} y={1060} h={300} o={win(t, 22.5, 24.5, 0.2, 0.3)} pop={clamp01((t - 22.6) / 0.4)} />
      {t > 23.6 && t < 24.6 && (
        <svg width={120} height={200} viewBox="0 0 30 50" style={{ position: 'absolute', left: W / 2 + 250, top: 760, opacity: win(t, 23.76, 24.5, 0.15, 0.3) }}>
          <path d="M15 2 V40 M4 30 L15 46 L26 30" fill="none" stroke={COL.russia} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01((t - 23.76) / 0.35)} style={{ filter: 'drop-shadow(0 0 4px #000)' }} />
        </svg>
      )}
      <Stamp t={t} at={23.76} out={24.5} text="रूबल गिरा" en="THE ROUBLE LOST ITS VALUE" y={380} size={120} col={COL.russia} />

      {/* Petrograd: the bread queue */}
      <MapLabel c={c} lon={30.33} lat={59.958} hi="Petrograd" en="THE CAPITAL" size={64} o={win(t, 25.2, 26.6, 0.3, 0.3)} />

      {/* ------------------------------------------------ the eight days */}
      <Stamp t={t} at={29.28} out={30.3} text="8 मार्च" en="8 MARCH 1917" y={600} size={120} col="#fff" />
      {!covered && t > 30.4 && t < 34.0 && MARCH.map(([lo, la], i) => { const p = projLL(c, lo, la), o = clamp01((t - 30.6 - (i % 14) * 0.05) / 0.3) * win(t, 30.4, 33.9, 0.2, 0.3);
        return <div key={i} style={{ position: 'absolute', left: p.x - 7 + Math.sin(t * 3 + i) * 2, top: p.y - 7, width: 14, height: 14, borderRadius: 7, background: '#f1e7d0', border: '2px solid #0b0d10', opacity: o }} />; })}
      <Tok src={IMG('80')} asp={ASP('80')} x={W / 2} y={1080} h={280} o={win(t, 31.3, 33.9, 0.2, 0.3)} pop={clamp01((t - 31.4) / 0.4)} />
      <Stamp t={t} at={31.7} out={33.8} text="रोटी!" en="BREAD!" y={600} size={150} col={COL.gold} />

      {/* day 3: the factories stop */}
      {!covered && t > 37.0 && t < 40.9 && FACTORIES.map((p, i) => { const q = projLL(c, ...p);
        return <Factory key={i} x={q.x} y={q.y} o={clamp01((t - 37.1 - i * 0.08) / 0.3) * win(t, 37.0, 40.8, 0.2, 0.3)} band={clamp01((t - 39.76 - i * 0.07) / 0.3)} t={t} i={i} />; })}
      <Stamp t={t} at={40.18} out={40.95} text="सब बंद" en="THE FACTORIES STOP" y={600} size={130} col={COL.russia} />

      {/* day 4: the order from HQ, shots */}
      <Pin c={c} lon={MOG[0]} lat={MOG[1]} o={win(t, 41.6, 45.0, 0.3, 0.4)} hi="Mogilev" en="ARMY HQ" size={44} side="r" col={COL.russia} />
      <Pin c={c} lon={PETRO[0]} lat={PETRO[1]} o={win(t, 41.6, 45.0, 0.3, 0.4)} hi="Petrograd" size={44} side="r" col={COL.gold} />
      <Tok src={IMG('77')} asp={ASP('77')} x={mog.x - 110} y={mog.y + 20} h={260} o={win(t, 41.8, 45.0, 0.2, 0.3)} pop={clamp01((t - 41.9) / 0.4)} />
      {t > 43.4 && t < 45.3 && (() => {
        const k = clamp01((t - 43.54) / 0.4), o = win(t, 43.54, 45.1, 0.2, 0.3);
        return (
          <div style={{ position: 'absolute', left: W / 2, top: 520, width: 860, transform: `translate(-50%, 0) rotate(${-2 + 2 * (1 - k)}deg) scale(${0.7 + 0.3 * back(k)})`, opacity: o, background: '#F1E9D2', borderRadius: 6, padding: '24px 36px 28px', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', border: '2px solid #b9a77c' }}>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 26, letterSpacing: 8, color: '#7a2a1a' }}>TELEGRAM · THE TSAR</div>
            <div style={{ height: 2, background: '#7a2a1a', margin: '10px 0 14px', opacity: 0.5 }} />
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 76, color: '#1a1a1a', lineHeight: 1.15 }}>भीड़ को ताक़त से हटाओ</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: '#555', marginTop: 10 }}>DISPERSE THE CROWDS BY FORCE</div>
          </div>
        );
      })()}
      {!covered && t > 45.8 && t < 47.3 && Array.from({ length: 9 }, (_, i) => { const [lo, la] = MARCH[(i * 7) % MARCH.length], p = projLL(c, lo, la); return <Burst key={i} x={p.x} y={p.y} k={(t - 45.96 - i * 0.11) / 0.5} />; })}
      <Flash t={t} at={45.96} dur={0.3} col="#ffd9a0" max={0.35} />
      <Stamp t={t} at={45.96} out={47.05} text="गोलियाँ" en="SHOTS IN THE STREETS" y={600} size={140} col={COL.russia} />

      {/* day 5: the soldiers turn */}
      <Stamp t={t} at={48.24} out={49.4} text="12 मार्च" en="12 MARCH 1917" y={600} size={120} col="#fff" />
      {!covered && t > 49.2 && t < 51.4 && Array.from({ length: 8 }, (_, i) => {
        const turn = clamp01((t - 50.48 - i * 0.04) / 0.35), x = znam.x - 210 + i * 60, y = znam.y + 60;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 17, top: y - 52, opacity: clamp01((t - 49.3 - i * 0.04) / 0.3) * win(t, 49.2, 51.3, 0.1, 0.3), transform: `scaleX(${Math.cos(Math.PI * turn)})` }}>
            <Soldier col={turn > 0.5 ? COL.russia : '#c9ced6'} />
          </div>
        );
      })}
      <Stamp t={t} at={50.48} out={51.15} text="सब पलटा" en="EVERYTHING TURNS" y={600} size={130} col={COL.gold} />
      <PopCard t={t} t0={51.2} t1={55.25} name="soldiers_1917" x={W / 2} y={1080} w={900} hi="सैनिक भीड़ के साथ" en="SOLDIERS JOIN THE CROWD · PETROGRAD, 1917" zoom={[0.5, 0.5, 1.0, 1.14]} bar={COL.russia} />

      {/* the Duma takes power */}
      <Pin c={c} lon={TAURIDE[0]} lat={TAURIDE[1]} o={win(t, 55.4, 59.5, 0.3, 0.4)} hi="Duma" en="TAURIDE PALACE" size={50} side="r" col={COL.gold} />
      {!covered && t > 56.6 && t < 59.6 && Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2, k = inOut(clamp01((t - 56.78 - i * 0.03) / 0.7)), r = 260 - 170 * k;
        return <div key={i} style={{ position: 'absolute', left: taur.x + Math.cos(a) * r - 9, top: taur.y + Math.sin(a) * r * 0.6 - 9, width: 18, height: 18, borderRadius: 9, background: COL.gold, border: '2px solid #0b0d10', opacity: win(t, 56.7, 59.5, 0.2, 0.3) }} />;
      })}
      <Stamp t={t} at={58.52} out={59.5} text="सत्ता Duma के हाथ" en="THE DUMA'S COMMITTEE TAKES POWER" y={600} size={100} col={COL.gold} />

      {/* days 6–7: the Tsar's train, turned away */}
      <Pin c={c} lon={MOG[0]} lat={MOG[1]} o={win(t, 61.2, 63.4, 0.3, 0.4)} hi="Mogilev" size={40} side="r" col={COL.russia} />
      <Pin c={c} lon={PETRO[0]} lat={PETRO[1]} o={win(t, 61.2, 69.6, 0.3, 0.4)} hi="Petrograd" size={42} side="r" col={COL.gold} />
      {!covered && t > 64.6 && t < 69.7 && REBEL.map((p, i) => { const q = projLL(c, ...p), k = clamp01((t - 65.0 - i * 0.15) / 0.3);
        return <div key={i} style={{ position: 'absolute', left: q.x - 4, top: q.y - 60 * back(k), opacity: k * win(t, 64.9, 69.6, 0.1, 0.3) }}><svg width={50} height={62} viewBox="0 0 50 62"><path d="M4 60 V4" stroke="#fff" strokeWidth={3} /><path d={`M5 5 C18 ${1 + 2 * Math.sin(t * 6 + i)} 28 ${9 - 2 * Math.sin(t * 6 + i)} 44 5 V27 C28 ${31 - 2 * Math.sin(t * 6 + i)} 18 ${23 + 2 * Math.sin(t * 6 + i)} 5 27 Z`} fill={COL.russia} /></svg></div>; })}
      {!covered && t > 65.9 && t < 69.7 && (() => { const q = projLL(c, ...XAT); return <div style={{ position: 'absolute', left: q.x - 40, top: q.y - 40, width: 80, height: 80, opacity: win(t, 66.14, 69.6, 0.1, 0.3) }}><Xmark k={clamp01((t - 66.14) / 0.3)} s={0.7} /></div>; })()}
      <RouteTok c={c} ring={OUT} f={inOut(clamp01((t - 61.4) / 2.4))} src={IMG('93')} asp={ASP('93')} h={56} o={win(t, 61.5, 66.7, 0.25, 0.1)} />
      <RouteTok c={c} ring={BACK} f={inOut(clamp01((t - 66.7) / 2.0))} src={IMG('93')} asp={ASP('93')} h={56} o={win(t, 66.6, 69.7, 0.1, 0.3)} />
      <Stamp t={t} at={66.14} out={67.1} text="रास्ता बंद" en="THE STATIONS AHEAD HELD BY THE REBELS" y={600} size={120} col={COL.russia} />
      <Pin c={c} lon={PSKOV[0]} lat={PSKOV[1]} o={win(t, 68.1, 71.4, 0.3, 0.3)} hi="Pskov" en="15 MARCH 1917" size={48} side="l" col={COL.gold} />
      <Stamp t={t} at={70.54} out={71.4} text="15 मार्च" en="15 MARCH 1917" y={600} size={120} col="#fff" />

      {/* ------------------------------------------------ day 8: the carriage at Pskov */}
      <Stamp t={t} at={75.72} out={77.0} text="गद्दी छोड़ दो" en="'ABDICATE' · HIS OWN GENERALS" y={420} size={120} col={COL.russia} />
      {t > 77.6 && t < 79.8 && [['अपनी ओर से', 77.8], ['बेटे की ओर से', 78.98]].map(([s, at], i) => {
        const k = clamp01((t - (at as number)) / 0.3);
        return <div key={i} style={{ position: 'absolute', left: W / 2, top: 400 + i * 110, transform: `translate(-50%, 0) scale(${back(k)})`, opacity: k * win(t, 77.7, 79.7, 0.1, 0.3), padding: '8px 28px 4px', borderRadius: 14, background: 'rgba(12,14,18,0.9)', border: `3px solid ${COL.gold}`, fontFamily: HI, fontWeight: 800, fontSize: 56, color: '#fff', whiteSpace: 'nowrap' }}>{s as string} <span style={{ color: COL.gold }}>✓</span></div>;
      })}
      <PopCard t={t} t0={79.75} t1={81.35} name="abdication" x={W / 2} y={1100} w={640} hi="गद्दी छोड़ी" en="THE ABDICATION · 15 MARCH 1917" zoom={[0.5, 0.25, 1.0, 1.1]} bar={COL.russia} />

      {/* the crown: to his brother Michael, who refuses it */}
      <Medal x={pskov.x} y={pskov.y - 150} r={110} name="nicholas2" ring={COL.russia} o={win(t, 81.4, 86.3, 0.3, 0.4)} k={clamp01((t - 81.4) / 0.4)} bw={1} />
      <Medal x={petro.x} y={petro.y - 170} r={125} name="michael" ring={COL.gold} o={win(t, 81.8, 86.3, 0.3, 0.4)} k={clamp01((t - 82.08) / 0.4)} bw={1} />
      {t > 81.4 && t < 86.5 && (() => { const p = cr(cu); return <Tok src={IMG('96')} asp={ASP('96')} x={p.x} y={p.y - 120 * clamp01((t - 82.9) / 0.3)} h={130} o={win(t, 81.5, 86.4, 0.2, 0.3)} pop={clamp01((t - 81.5) / 0.4)} glow={0.6} sink={clamp01((t - 85.6) / 0.7)} />; })()}
      <Plate x={Math.min(W - 280, Math.max(280, petro.x))} y={petro.y + 10} hi="भाई Michael" en="GRAND DUKE MICHAEL, HIS BROTHER" o={win(t, 82.1, 85.3, 0.3, 0.3)} bar={COL.gold} />
      <Stamp t={t} at={85.42} out={86.3} text="मना" en="REFUSED · 16 MARCH 1917" y={420} size={160} col={COL.russia} />

      {/* ------------------------------------------------ 1613–1917, over */}
      <Stamp t={t} at={86.86} out={89.55} text="1613 – 1917" en="THE ROMANOVS" y={380} size={150} col={COL.gold} box={false} rot={0} />
      <Stamp t={t} at={89.62} out={90.35} text="ख़त्म" en="OVER" y={380} size={170} col={COL.russia} />
      <Flash t={t} at={89.62} dur={0.35} col="#fff" max={0.3} />
      <Badge2 x={W / 2 - 200} y={700} r={110} o={win(t, 91.0, 93.3, 0.2, 0.3)} k={clamp01((t - 91.0) / 0.35)} ring="#888" label="बड़ी लड़ाई"><Swords /><Xmark k={clamp01((t - 91.5) / 0.3)} s={0.9} /></Badge2>
      <Badge2 x={W / 2 + 200} y={700} r={110} o={win(t, 92.0, 93.3, 0.2, 0.3)} k={clamp01((t - 92.18) / 0.35)} ring="#888" label="दुश्मन फ़ौज"><Army /><Xmark k={clamp01((t - 92.9) / 0.3)} s={0.9} /></Badge2>
      <Tok src={IMG('93')} asp={ASP('93')} x={W / 2} y={1000} h={190} o={win(t, 93.3, 95.6, 0.2, 0.3)} pop={clamp01((t - 93.5) / 0.4)} />
      {t > 93.9 && t < 95.7 && <div style={{ position: 'absolute', left: W / 2 - 180, top: 610, opacity: win(t, 94.04, 95.6, 0.2, 0.3), padding: '8px 28px 4px', borderRadius: 14, background: COL.russia, border: '3px solid #fff', fontFamily: HI, fontWeight: 800, fontSize: 60, color: '#fff', transform: `scale(${back(clamp01((t - 94.04) / 0.3))})` }}>रुकी हुई train</div>}

      {/* the February Revolution: the old calendar */}
      <Stamp t={t} at={96.8} out={98.5} text="February Revolution" en="THE FEBRUARY REVOLUTION" y={380} size={92} col="#fff" />
      {t > 98.4 && t < 101.9 && (() => {
        const k = clamp01((t - 98.55) / 0.4), o = win(t, 98.55, 101.8, 0.2, 0.3), hl = clamp01((t - 100.62) / 0.3);
        return (
          <div style={{ position: 'absolute', left: W / 2, top: 420, width: 880, transform: `translate(-50%, 0) scale(${0.8 + 0.2 * back(k)})`, opacity: o, background: '#F4F1EA', borderRadius: 16, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.6)' }}>
            <div style={{ background: COL.russia, padding: '12px 30px', fontFamily: EN, fontWeight: 800, fontSize: 28, letterSpacing: 6, color: '#fff' }}>1917 · TWO CALENDARS</div>
            <div style={{ padding: '20px 30px 6px', fontFamily: HI, fontWeight: 800, fontSize: 64, color: '#1a1a1a' }}><span style={{ fontFamily: NUM }}>8–15</span> मार्च <span style={{ fontSize: 34, color: '#666' }}>आज का calendar</span></div>
            <div style={{ padding: '6px 30px 24px', fontFamily: HI, fontWeight: 800, fontSize: 64, color: '#1a1a1a', opacity: clamp01((t - 99.1) / 0.3) }}>
              <span style={{ fontFamily: NUM }}>23</span> <span style={{ background: `rgba(255,210,63,${hl})`, borderRadius: 8, padding: '0 6px' }}>फ़र.</span> – <span style={{ fontFamily: NUM }}>2</span> मार्च <span style={{ fontSize: 34, color: '#666' }}>पुराना calendar</span>
            </div>
          </div>
        );
      })()}

      {/* Napoleon's conqueror, a sixth of the world, 8 days */}
      <Medal x={W / 2} y={700} r={160} name="napoleon_fc" ring="#3D6FD8" o={win(t, 102.0, 104.3, 0.3, 0.3)} k={clamp01((t - 102.0) / 0.4)} />
      {t > 103.6 && t < 104.4 && <div style={{ position: 'absolute', left: W / 2 - 80, top: 620, width: 160, height: 160, opacity: win(t, 103.74, 104.3, 0.1, 0.25) }}><Xmark k={clamp01((t - 103.74) / 0.3)} s={1.6} /></div>}
      <Stamp t={t} at={103.74} out={104.3} text="Napoleon हारा" en="1812" y={380} size={110} col={COL.gold} />
      <Badge2 x={W / 2} y={720} r={130} o={win(t, 104.9, 106.7, 0.2, 0.3)} k={clamp01((t - 104.9) / 0.35)} ring={COL.russia} label="दुनिया का 1/6"><Pie k={clamp01((t - 105.16) / 0.5)} /></Badge2>
      <FlipClock v={8} x={W / 2 - 160} y={560} h={240} o={win(t, 106.9, 108.1, 0.15, 0.3)} pop={clamp01((t - 107.0) / 0.3)} label="दिन" en="EIGHT DAYS" gold />
      <Badge2 x={W / 2} y={760} r={150} o={win(t, 108.4, 111.3, 0.2, 0.3)} k={clamp01((t - 108.5) / 0.35)} ring={COL.gold}><div style={{ fontFamily: NUM, fontSize: 210, color: COL.gold, lineHeight: 1 }}>?</div></Badge2>
      <Stamp t={t} at={110.54} out={111.35} text="आज भी बहस" en="HISTORIANS STILL ARGUE" y={380} size={120} col="#fff" />

      {/* ------------------------------------------------ full-frame shots */}
      <ArcShot t={t} t0={13.1} t1={16.3} name="nicholas2" cut from={[0.5, 0.25, 1.05]} to={[0.48, 0.2, 1.3]} ax={mog.x} ay={mog.y} tone="contrast(1.12) brightness(0.98)" />
      <Plate x={W / 2} y={1000} hi="Tsar Nicholas II" en="SUPREME COMMANDER FROM 1915" o={win(t, 13.6, 16.1, 0.3, 0.3)} bar={COL.russia} />
      <Shot t={t} t0={26.25} t1={28.95} enter="popup" exit="fold" ax={petro.x} ay={petro.y} tilt={c.tilt} push={0.07} truck={0.5} fx="snow"
        layers={[{ src: PLATE('79'), x: -1180, y: 0, w: 3413, depth: 30 }, { src: IMG('80'), x: -120, y: 980, w: 1320, depth: 90 }]} />
      <Plate x={W / 2} y={760} hi="रोटी की लाइन" en="PETROGRAD · WINTER 1917" o={win(t, 26.6, 28.8, 0.3, 0.3)} bar={COL.gold} />
      <Stamp t={t} at={27.24} out={28.1} text="घंटों" en="FOR HOURS" y={420} size={130} col="#fff" />
      <Shot t={t} t0={73.7} t1={79.7} enter="dive" exit="fold" ax={pskov.x} ay={pskov.y} tilt={c.tilt} push={0.08} truck={0.6} fx="none"
        layers={[{ src: PLATE('84'), x: -1180, y: 0, w: 3413, depth: 20 }, { src: IMG('86'), x: -60, y: 760, w: 1200, depth: 70, filter: 'brightness(0.95)' }]} />
      <Plate x={W / 2} y={1000} hi="Tsar की train" en="THE IMPERIAL TRAIN AT PSKOV" o={win(t, 73.9, 75.6, 0.3, 0.3)} bar={COL.gold} />

      {/* ------------------------------------------------ Veo clips */}
      <VClip t={t} t0={9.6} t1={12.9} src="russia/veo/V21.mp4" from={0.4} enter="dive" exit="dive" ax={front.x} ay={front.y} grade="contrast(1.06) saturate(0.85)" />
      <VClip t={t} t0={34.3} t1={36.7} src="russia/veo/V22.mp4" from={0.6} enter="dive" exit="dive" ax={petro.x} ay={petro.y} grade="contrast(1.06) saturate(0.85)" />
      <Stamp t={t} at={35.82} out={36.7} text="≈ 2,00,000" en="ON THE STREETS" y={600} size={130} col="#fff" />
      <VClip t={t} t0={71.3} t1={73.7} src="russia/veo/V23.mp4" from={0.5} enter="dive" exit="dive" ax={pskov.x} ay={pskov.y} grade="contrast(1.06) saturate(0.85)" />
      <Stamp t={t} at={11.32} out={12.9} text="लाखों" en="KILLED AT THE FRONT" y={420} size={170} col={COL.russia} />

      {/* the day counter stays on top of the pictures */}
      <FlipClock v={dayAt(t)} x={60} y={330} h={170} o={win(t, 28.0, 71.2, 0.25, 0.4)} pop={clamp01((t - 28.0) / 0.3)} label="दिन" en="DAY" gold />

      <CTA t={t} t0={111.45} thumb="russia_ab_c.jpg" chips={[['वजह 1', 111.92], ['वजह 2', 112.34], ['वजह 3', 112.54]]} linkAt={117.36} endAt={119.0} />

      {!hideCaps && <Caps t={t} caps={CAPS as Cap[]} />}
      <Badge text={ai || archive} o={ai || archive ? 1 : 0} />
      <SCredit text={credit} />
    </AbsoluteFill>
  );
};
