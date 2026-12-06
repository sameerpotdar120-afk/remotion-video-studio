import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { CK, CREDIT_MAP, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, Shade, Shot, Smoke, alongR, camKeys, curve, drift, proj, projLL } from '../Doc';
import { COL, EN, HI, NUM, back, clamp01, easeOut, inOut, useFonts, win } from '../Kit';
import { H, W, Ring, mx, my } from '../geo';
import { Rider } from '../S40';
import { Crown } from '../S32';
import CAPS from '../../../public/russia/shorts/caps_1.json';
import { ARC, ArcShot, Badge, Cap, Caps, Flash, Medal, Plate, PopCard, SCredit, Stamp, VAtmos, VClip } from './SKit';

/** Short 1 (1801): Russia sends 22,000 Cossacks toward India; Paul I is killed in his new castle; Alexander calls them
 * back. VO 1.10x (public/russia/shorts/vo/vo1_110.wav), 130.7 s. Times are seconds on that VO. */
export const S1_DUR = 132.2;
const NEVER = 1e9;

const SPB: [number, number] = [30.32, 59.94], LON: [number, number] = [-0.13, 51.51], PAR: [number, number] = [2.35, 48.86];
const DON: [number, number] = [40.1, 47.42], CAL: [number, number] = [88.36, 22.57], INDIA: [number, number] = [74.5, 31.0];
const KHIVA = [60.36, 41.38] as const, BUKH = [64.42, 39.77] as const, INDUS = [72.23, 33.89] as const;

const PLAN = curve([[48.6, 51.9], [55.1, 51.77], [KHIVA[0], KHIVA[1]], [BUKH[0], BUKH[1]], [INDUS[0], INDUS[1]], INDIA], 8);
const ORDER = curve([SPB, [36.0, 54.0], DON], 10);
const MARCH = curve([DON, [43.6, 49.7], [46.0, 51.5], [48.6, 51.9], [55.1, 51.77], [58.5, 46.0]], 10);
const RECALL = curve([SPB, [38.0, 55.5], [44.5, 53.6], [50.0, 50.6], [56.0, 48.5]], 10);
const FRIEND = curve([SPB, [17.0, 57.6], PAR], 16);
const ON_LON_A = curve([SPB, [14.0, 58.5], [4.0, 55.0], LON], 12);
const ON_LON_B = curve([PAR, [1.6, 50.0], LON], 8);
const TO_IND_A = curve([SPB, [45.0, 52.0], [62.0, 40.0], INDIA], 12);
const TO_IND_B = curve([PAR, [25.0, 42.0], [50.0, 36.0], INDIA], 12);
const TO_IND_L = curve([LON, [-12.0, 40.0], [-20.0, 10.0], [10.0, -36.0], [45.0, -20.0], [68.0, 8.0], [80.0, 13.0], CAL], 10);
const SUSPECT = curve([LON, [12.0, 58.0], SPB], 12);
const SOUTH = curve([[52.0, 50.0], [62.0, 40.0], [68.0, 36.0], INDIA], 10);

// prettier-ignore
const KEYS: CK[] = [
  K(0.0, 62.0, 40.0, 7400, 30),
  K(3.9, 62.0, 40.0, 7200, 30),      // the map: Russia above India, the route
  K(4.9, 63.0, 38.0, 7600, 30),
  K(5.5, 31.0, 58.5, 2600, 34),      // St Petersburg: the palace
  K(7.3, 30.4, 59.9, 1500, 38),
  K(9.3, 30.3, 59.6, 1900, 34),      // 1801
  K(13.0, 30.3, 59.6, 2000, 34),
  K(14.8, 15.0, 55.5, 4400, 30),     // St Petersburg and London
  K(16.6, 13.0, 53.5, 4600, 30),
  K(19.0, 45.0, 34.0, 9500, 27),     // London to India
  K(21.4, 82.0, 23.5, 3300, 32),     // the Company's lands
  K(24.3, 82.5, 23.0, 3400, 32),
  K(25.6, 14.0, 54.5, 4400, 30),     // Paris
  K(28.2, 13.0, 54.0, 4500, 30),     // both on London
  K(30.6, 46.0, 40.0, 10200, 27),    // both on India
  K(32.6, 40.6, 48.8, 2500, 33),     // the Don
  K(34.5, 41.0, 48.5, 2700, 33),
  K(36.3, 46.0, 46.0, 4200, 31),
  K(38.6, 60.0, 43.0, 6600, 30),     // the plan route
  K(40.2, 60.4, 41.8, 3600, 33),     // Khiva
  K(46.9, 60.4, 41.6, 3400, 33),
  K(48.3, 53.0, 50.0, 1900, 42),     // fly: the steppe
  K(50.6, 61.0, 41.0, 1900, 46),     // the desert
  K(52.8, 70.5, 35.5, 1500, 56),     // the Hindu Kush
  K(55.0, 76.0, 30.5, 3800, 36),     // India
  K(61.2, 47.0, 50.5, 2700, 40),     // the column
  K(64.0, 51.0, 49.0, 3200, 38),
  K(65.6, 30.4, 59.9, 1500, 36),     // St Petersburg at night
  K(70.4, 30.35, 59.92, 1300, 38),
  K(78.6, 30.35, 59.9, 1500, 36),
  K(80.6, 15.0, 55.5, 4400, 30),     // suspicion: London
  K(84.6, 15.0, 55.5, 4600, 30),
  K(85.4, 30.3, 59.6, 1900, 34),     // Alexander
  K(90.6, 30.3, 59.6, 2000, 34),
  K(92.6, 42.0, 54.0, 5200, 31),     // the recall
  K(95.8, 50.0, 51.5, 3600, 34),
  K(98.6, 52.0, 50.0, 3800, 34),     // the column turns back
  K(100.3, 60.0, 42.5, 7400, 30),    // never happened
  K(104.0, 62.0, 40.0, 5200, 32),
  K(107.8, 66.0, 36.0, 4800, 32),
  K(110.6, 52.0, 38.0, 13500, 26),   // 100 years: London to India
  K(114.6, 66.0, 40.0, 11500, 27),
  K(117.8, 68.0, 38.0, 12500, 26),
  K(132.2, 69.0, 37.5, 11800, 26),
];

/** the Cossack column's head along MARCH (0 Don .. 1 into the steppe east of the Caspian) */
const headAt = (t: number) => {
  if (t < 61.2) return 0.05;
  if (t < 95.9) return 0.05 + 0.75 * clamp01((t - 61.2) / (95.9 - 61.2));
  return 0.8 - 0.25 * inOut(clamp01((t - 96.3) / 3.0));
};
const RIDERS = 12;

/** an old paper map that ends at Khiva: the steppe, the Caspian side and the Aral drawn in ink, then nothing */
const Parchment: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const up = inOut((t - t0) / 0.55), down = inOut((t - t1) / 0.45);
  if (t < t0 || down >= 1) return null;
  const stand = up * (1 - down), rot = (1 - stand) * 82;
  const w = 900, h = 1060;
  const ink = (k: number) => clamp01((t - t0 - 0.4 - k * 0.25) / 0.9);
  const qk = clamp01((t - 44.8) / 0.4);
  const u = clamp01((t - t0) / (t1 - t0));
  return (
    <div style={{ position: 'absolute', left: W / 2 - w / 2, top: 420, width: w, height: h, perspective: 1700, perspectiveOrigin: '50% 100%', transform: 'scale(0.76)', transformOrigin: '50% 0%' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotateX(${rot}deg) rotateY(${Math.sin(t * 0.8) * 3}deg) scale(${1 + 0.04 * u})`, opacity: clamp01(up * 3) }}>
        <svg width={w} height={h} viewBox="0 0 900 1060" style={{ position: 'absolute', inset: 0, filter: 'drop-shadow(0 30px 50px rgba(0,0,0,0.7))' }}>
          <defs>
            <radialGradient id="pch" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#efe0bd" /><stop offset="0.7" stopColor="#d9c08e" /><stop offset="1" stopColor="#a98a55" /></radialGradient>
            <linearGradient id="fadeR" x1="0" x2="1"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="0.62" stopColor="#000" stopOpacity={1} /></linearGradient>
          </defs>
          <path d="M18 30 L880 14 L870 300 L884 620 L866 1040 L30 1046 L12 700 L24 380 Z" fill="url(#pch)" stroke="#7b5d2e" strokeWidth={3} />
          <text x={450} y={92} textAnchor="middle" fontFamily="'RUSerif', serif" fontSize={46} fill="#4a3518" opacity={ink(0)}>Карта · 1801</text>
          <g fill="none" stroke="#4a3518" strokeLinecap="round" strokeLinejoin="round">
            {/* the Volga and the Ural, the Caspian's east shore, the Aral, the Amu Darya to Khiva */}
            <path d="M120 140 C160 260 140 360 190 460 C220 520 200 600 230 660" strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ink(1)} />
            <path d="M300 170 C320 280 290 360 330 440 C350 490 340 540 360 590" strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ink(1.5)} />
            <path d="M230 660 C260 720 300 760 290 850 C285 920 320 960 360 990" strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ink(2)} />
            <ellipse cx={520} cy={640} rx={60} ry={80} strokeWidth={4} opacity={ink(2.5)} />
            <path d="M560 720 C540 780 520 820 500 860" strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ink(3)} />
            <path d="M140 240 C260 300 360 420 440 560 C470 620 490 760 500 860" stroke="#8b1a1a" strokeWidth={7} strokeDasharray="22 14" pathLength={undefined} opacity={ink(3.5)} />
          </g>
          <circle cx={500} cy={866} r={14} fill="#8b1a1a" opacity={ink(4)} />
          <text x={530} y={878} fontFamily="'RUSerif', serif" fontSize={44} fill="#4a3518" opacity={ink(4)}>Хива · Khiva</text>
          {/* the map simply stops: torn, blank paper beyond Khiva */}
          <rect x={560} y={14} width={340} height={1040} fill="url(#fadeR)" opacity={0} />
          <path d="M610 14 L596 120 L630 230 L600 340 L640 460 L606 560 L650 660 L612 760 L660 870 L620 960 L650 1046" fill="none" stroke="#7b5d2e" strokeWidth={3} strokeDasharray="6 8" opacity={ink(4.5)} />
          <text x={760} y={560} textAnchor="middle" fontFamily="'RUAnton', Impact" fontSize={300} fill="#8b1a1a" opacity={qk} transform={`translate(760 480) scale(${0.6 + 0.4 * back(qk)}) translate(-760 -480)`}>?</text>
        </svg>
      </div>
    </div>
  );
};

export const S1: React.FC<{ hideCaps?: boolean }> = ({ hideCaps }) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / 30;
  const c = drift(camKeys(KEYS, t), t, 0.5);
  const night = clamp01((t - 64.6) / 1.0) * (1 - clamp01((t - 79.0) / 1.0));

  // ------------------------------------------------ the map
  const indO = Math.max(win(t, 3.9, 9.0, 0.3, 0.4), win(t, 19.0, 25.0, 0.4, 0.4), win(t, 30.2, 32.0, 0.3, 0.5), win(t, 36.6, 41.0, 0.4, 0.4), win(t, 53.8, 56.0, 0.4, 0.3), win(t, 98.6, NEVER, 0.4, 0.1));
  const eicO = win(t, 20.8, 25.0, 0.4, 0.4);
  const ru = Math.max(win(t, 3.9, 9.0, 0.4, 0.4), win(t, 12.8, 16.0, 0.4, 0.5), win(t, 27.4, 40.5, 0.4, 0.5), win(t, 55.0, 64.5, 0.4, 0.5), win(t, 85.0, 101.0, 0.4, 0.6));
  const ru1914 = win(t, 112.6, NEVER, 0.8, 0.1);
  const ukO = Math.max(win(t, 14.6, 19.6, 0.3, 0.5), win(t, 27.8, 30.0, 0.3, 0.4), win(t, 80.0, 84.9, 0.3, 0.4), win(t, 110.4, NEVER, 0.4, 0.1));
  const fills: FillSpec[] = [
    { rings: GEO.russia1801, col: COL.russia, o: 0.42 * ru, line: 0.8 * ru },
    { rings: GEO.russia1914, col: COL.russia, o: 0.5 * ru1914, line: 0.9 * ru1914, wipe: { lon: 37.6, lat: 55.7, g: clamp01((t - 112.6) / 1.6), R: 9e6 } },
    { rings: GEO.uk1914, col: COL.eic, o: 0.7 * ukO, line: ukO },
    { rings: GEO.india, col: COL.india, o: 0.5 * indO, line: indO },
    ...Object.values(GEO.eic1801).map((rings) => ({ rings, col: COL.eic, o: 0.85 * eicO, wipe: { lon: CAL[0], lat: CAL[1], g: clamp01((t - 20.8) / 1.0), R: 3.5e6 }, line: eicO }) as FillSpec),
  ];
  const donGlow = win(t, 32.7, 36.4, 0.4, 0.4);
  const turn = clamp01((t - 28.2) / 0.8), eye = clamp01((t - 29.8) / 1.0);
  const planF = Math.max(inOut(clamp01((t - 3.9) / 1.0)) * (t < 9.5 ? 1 : 0), inOut(clamp01((t - 36.6) / 3.2)));
  const planO = Math.max(win(t, 3.9, 8.6, 0.2, 0.4), win(t, 36.6, 40.4, 0.2, 0.4), win(t, 47.2, 55.4, 0.3, 0.4), win(t, 61.0, 101.0, 0.4, 0.4), win(t, 103.6, 108.6, 0.3, 0.6));
  const lines: LineSpec[] = [
    ...GEO.rivers.Don.map((r) => ({ ring: r, f: 1, col: '#7fd3ff', w: 8, glow: true, o: donGlow }) as LineSpec),
    { ring: PLAN, f: t > 47 && t < 55.4 ? inOut(clamp01((t - 47.4) / 7.4)) : planF, col: COL.gold, w: 11, dash: '20 14', head: true, glow: true, o: planO },
    { ring: FRIEND, f: inOut(clamp01((t - 26.6) / 1.0)), col: COL.gold, w: 9, dash: '16 10', glow: true, o: win(t, 26.4, 28.4, 0.2, 0.4) },
    { ring: ON_LON_A, f: inOut(turn), col: COL.russia, w: 9, head: true, glow: true, o: win(t, 28.1, 29.7, 0.2, 0.4) },
    { ring: ON_LON_B, f: inOut(turn), col: COL.russia, w: 9, head: true, glow: true, o: win(t, 28.1, 29.7, 0.2, 0.4) },
    { ring: TO_IND_A, f: inOut(eye), col: COL.gold, w: 9, head: true, glow: true, o: win(t, 29.7, 32.0, 0.2, 0.5) },
    { ring: TO_IND_B, f: inOut(eye), col: COL.gold, w: 9, head: true, glow: true, o: win(t, 29.7, 32.0, 0.2, 0.5) },
    { ring: TO_IND_L, f: inOut(clamp01((t - 17.0) / 2.0)), col: COL.eic, w: 9, dash: '14 10', head: true, glow: true, o: win(t, 16.9, 21.4, 0.2, 0.5) },
    { ring: ORDER, f: inOut(clamp01((t - 32.0) / 0.9)), col: COL.gold, w: 8, head: true, glow: true, o: win(t, 31.9, 35.0, 0.2, 0.5) },
    { ring: SUSPECT, f: inOut(clamp01((t - 81.3) / 1.2)), col: COL.eic, w: 8, dash: '12 12', head: true, glow: true, o: win(t, 81.2, 84.9, 0.2, 0.4) },
    { ring: RECALL, f: inOut(clamp01((t - 93.1) / 2.8)), col: '#fff', w: 8, dash: '10 10', head: true, glow: true, o: win(t, 93.0, 99.0, 0.2, 0.6) },
    { ring: SOUTH, f: inOut(clamp01((t - 113.6) / 1.4)), col: COL.russia, w: 16, head: true, glow: true, o: win(t, 113.5, 117.9, 0.2, 0.5) },
    { ring: TO_IND_L, f: inOut(clamp01((t - 110.6) / 1.6)), col: COL.eic, w: 9, dash: '14 10', head: false, glow: true, o: win(t, 110.5, 117.9, 0.2, 0.5) },
  ];

  const spb = projLL(c, ...SPB), lon = projLL(c, ...LON), par = projLL(c, ...PAR), don = projLL(c, ...DON), cal = projLL(c, ...CAL), ind = projLL(c, ...INDIA);
  const khv = projLL(c, KHIVA[0], KHIVA[1]);

  // the column of riders on the march (and turning home)
  const head = headAt(t), home = t > 96.3;
  const riderO = Math.max(win(t, 61.0, 101.0, 0.4, 0.6));
  const riders = riderO > 0 && Array.from({ length: RIDERS }, (_, i) => {
    const fpos = Math.max(0, head - i * 0.012);
    const [x, y] = alongR(MARCH, fpos);
    const p = proj(c, x, y), p2 = proj(c, ...alongR(MARCH, Math.min(1, fpos + 0.01)));
    const s = Math.max(1.2, Math.min(2.6, 5200 / c.mpp));
    const flip = home ? p2.x > p.x : p2.x < p.x;
    return <Rider key={i} x={p.x + ((i % 3) - 1) * 18 * s} y={p.y + ((i % 2) * 12 - 6) * s} s={s} o={riderO} flip={flip} ph={t * 14 + i} />;
  });
  const courier = (() => {
    if (t < 93.1 || t > 99.2) return null;
    const [x, y] = alongR(RECALL, inOut(clamp01((t - 93.1) / 2.8)));
    const p = proj(c, x, y);
    return <Rider x={p.x} y={p.y} s={3.0} o={win(t, 93.1, 98.6, 0.2, 0.5)} flip={false} ph={t * 22} />;
  })();
  const xK = clamp01((t - 98.9) / 0.3);
  const xp = projLL(c, INDUS[0], INDUS[1]);

  // ------------------------------------------------ what covers the map
  const clip0 = t < 4.3, colClip = t >= 55.2 && t < 58.9;
  const fullArc = (t >= 9.6 && t < 13.2) || (t >= 25.6 && t < 27.9) || (t >= 58.6 && t < 61.4) || (t >= 70.6 && t < 77.9) || (t >= 85.3 && t < 88.6) || (t >= 104.2 && t < 107.6);
  const mapOn = !(t > 0.4 && t < 3.6) && !(t > 55.6 && t < 58.6);

  // credits on screen, per beat
  const credit =
    t < 3.9 || (t >= 40.2 && t < 47.3) ? '' :
    t >= 7.2 && t < 9.0 ? ARC.paul_murder.credit :
    t >= 9.6 && t < 13.2 ? ARC.paul.credit :
    t >= 22.3 && t < 24.6 ? ARC.eic_house.credit :
    t >= 25.6 && t < 27.9 ? ARC.napoleon_fc.credit :
    t >= 33.0 && t < 36.6 ? ARC.don_cossack.credit :
    t >= 5.6 && t < 7.2 ? ARC.mikhailovsky.credit :
    t >= 58.6 && t < 61.4 ? ARC.cossacks_winter.credit :
    t >= 73.4 && t < 77.9 ? ARC.paul_murder.credit :
    t >= 85.3 && t < 88.6 ? ARC.alexander1.credit :
    t >= 104.2 && t < 107.6 ? ARC.cossacks_camels.credit :
    `${CREDIT_MAP} · India's boundary as per the Government of India; historical borders simplified`;
  const ai = (t < 4.3 || colClip) ? 'AI VIDEO' : t >= 70.6 && t < 73.6 ? 'AI ILLUSTRATION' : '';
  const archive = credit && !credit.startsWith('Map') && !ai ? 'ARCHIVE' : '';

  const medPaul = win(t, 64.9, 79.4, 0.4, 0.5);
  const medPaulK = clamp01((t - 64.9) / 0.5);
  const crack = clamp01((t - 78.35) / 0.5);
  const offO = win(t, 68.0, 70.2, 0.3, 0.4);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      {mapOn && (
        <MapBoard c={c} fills={fills} lines={lines} night={night} />
      )}
      {mapOn && <Shade c={c} v={0.6} />}
      {mapOn && t > 47.6 && t < 51.0 && <VAtmos kind="snow" t={t} t0={47.6} amt={1.3 * win(t, 47.6, 50.2, 0.4, 0.6)} />}
      {mapOn && t > 50.0 && t < 53.6 && <VAtmos kind="dust" t={t} t0={50.0} amt={1.2 * win(t, 50.2, 52.8, 0.4, 0.6)} />}

      {/* map labels and pins */}
      <MapLabel c={c} lon={79.0} lat={22.0} hi="भारत" en="INDIA" size={64} o={Math.max(win(t, 3.9, 5.3, 0.3, 0.4), win(t, 19.1, 20.8, 0.3, 0.4), win(t, 30.4, 32.0, 0.3, 0.4), win(t, 54.6, 55.6, 0.3, 0.3))} />
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={Math.max(win(t, 5.3, 9.3, 0.3, 0.4), win(t, 13.0, 16.0, 0.3, 0.4), win(t, 26.4, 29.8, 0.3, 0.4), win(t, 64.8, 70.4, 0.3, 0.4), win(t, 80.6, 84.9, 0.3, 0.4), win(t, 88.5, 93.6, 0.3, 0.4))} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={40} side="c" />
      <Pin c={c} lon={LON[0]} lat={LON[1]} o={Math.max(win(t, 14.8, 18.6, 0.3, 0.4), win(t, 27.9, 29.8, 0.3, 0.4), win(t, 80.0, 84.9, 0.3, 0.4), win(t, 110.6, NEVER, 0.3, 0.1))} hi="ब्रिटेन" en="LONDON" size={44} side="l" col={COL.eic} />
      <Pin c={c} lon={PAR[0]} lat={PAR[1]} o={win(t, 25.3, 29.8, 0.3, 0.4)} hi="फ़्रांस" en="PARIS" size={40} side="l" />
      <Pin c={c} lon={DON[0]} lat={DON[1]} o={win(t, 32.7, 36.6, 0.3, 0.4)} hi="Don नदी" en="DON COSSACKS" size={44} side="r" col="#7fd3ff" />
      <Pin c={c} lon={KHIVA[0]} lat={KHIVA[1]} o={Math.max(win(t, 37.2, 47.0, 0.3, 0.4), win(t, 49.6, 51.2, 0.3, 0.3))} hi="Khiva" en="ख़ीवा" size={42} side="l" col={COL.gold} />
      <Pin c={c} lon={BUKH[0]} lat={BUKH[1]} o={win(t, 37.8, 40.4, 0.3, 0.4)} hi="Bukhara" en="बुख़ारा" size={42} side="r" col={COL.gold} />
      <Pin c={c} lon={INDUS[0]} lat={INDUS[1]} o={win(t, 39.2, 40.6, 0.3, 0.4)} hi="Indus" en="सिंधु नदी" size={42} side="r" col={COL.gold} />
      <MapLabel c={c} lon={90.6} lat={20.0} hi="कंपनी का राज" en="EAST INDIA COMPANY, 1801" size={46} col="#ffc0de" o={win(t, 21.4, 24.4, 0.3, 0.4)} />
      <MapLabel c={c} lon={54.0} lat={50.0} hi="steppe" en="सर्दियों की स्टेपी" size={66} o={win(t, 48.0, 50.2, 0.3, 0.4)} />
      <MapLabel c={c} lon={61.5} lat={40.0} hi="रेगिस्तान" en="KYZYLKUM DESERT" size={66} o={win(t, 50.6, 51.9, 0.3, 0.4)} />
      <MapLabel c={c} lon={70.0} lat={36.0} hi="Hindu Kush" en="हिंदू कुश" size={66} o={win(t, 51.9, 53.9, 0.3, 0.4)} />

      {/* the column, the courier, the X */}
      {mapOn && riders}
      {mapOn && courier}
      {xK > 0 && t < 104 && (
        <svg width={260} height={260} viewBox="0 0 100 100" style={{ position: 'absolute', left: xp.x - 130, top: xp.y - 130, transform: `scale(${1 + 1.4 * (1 - easeOut(xK))})`, opacity: xK * (1 - clamp01((t - 103.4) / 0.4)), filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.8))' }}>
          <path d="M18 18 L82 82 M82 18 L18 82" stroke={COL.russia} strokeWidth={14} strokeLinecap="round" />
        </svg>
      )}

      {/* Paul at St Petersburg (night), the officers around him, the crack */}
      {offO > 0 && Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 - Math.PI / 2, R = 250 + 10 * Math.sin(t * 2 + i);
        const k = clamp01((t - 68.1 - i * 0.08) / 0.3);
        return (
          <svg key={i} width={90} height={150} viewBox="0 0 60 100" style={{ position: 'absolute', left: W / 2 + Math.cos(a) * R - 45, top: 760 + Math.sin(a) * R * 0.9 - 75, opacity: offO * k, transform: `scale(${0.6 + 0.4 * back(k)})` }}>
            <path d="M30 6 a10 10 0 1 1 0.1 0 Z M14 40 Q30 26 46 40 L50 96 L10 96 Z M8 20 L52 20 L44 12 L16 12 Z" fill="#050608" stroke={COL.russia} strokeWidth={1.5} />
          </svg>
        );
      })}
      <Medal x={W / 2} y={760} r={200} name="paul" ring={crack > 0 ? COL.russia : COL.gold} o={medPaul * (t > 70.5 && t < 77.9 ? 0 : 1)} k={medPaulK} crack={crack} bw={crack} />
      <Plate x={W / 2} y={985} hi="Paul I" en="EMPEROR PAUL I" o={win(t, 65.3, 70.4, 0.3, 0.3) + win(t, 77.9, 79.4, 0.2, 0.4)} size={54} />

      {/* the suspicion: London */}
      {t > 80.5 && t < 85.2 && (
        <div style={{ position: 'absolute', left: lon.x - 110, top: lon.y - 330, opacity: win(t, 80.6, 84.9, 0.3, 0.4), transform: `scale(${back(clamp01((t - 80.6) / 0.4))})` }}>
          <svg width={220} height={220} viewBox="0 0 100 100">
            <circle cx={50} cy={50} r={44} fill="rgba(12,14,18,0.92)" stroke={COL.eic} strokeWidth={5} />
            <text x={50} y={72} textAnchor="middle" fontFamily="'RUAnton', Impact" fontSize={64} fill={COL.eic}>£?</text>
          </svg>
        </div>
      )}
      <Stamp t={t} at={83.4} out={84.9} text="शक · सबूत नहीं" en="SUSPICION, NO PROOF" y={430} size={96} col={COL.eic} />

      {/* Alexander on the throne */}
      <Medal x={spb.x} y={spb.y - 330} r={170} name="alexander1" ring={COL.gold} o={win(t, 88.4, 91.7, 0.2, 0.3)} k={clamp01((t - 88.4) / 0.4)} />
      <Crown x={spb.x} y={spb.y - 530} s={0.9 * back(clamp01((t - 88.5) / 0.4))} o={win(t, 88.5, 91.7, 0.2, 0.3)} />
      <Stamp t={t} at={91.9} out={93.6} text="वापस बुलाओ!" en="RECALL THE COSSACKS" y={420} size={120} col={COL.gold} />

      {/* stamps on the map */}
      <Stamp t={t} at={34.6} out={36.5} text="भारत की तरफ़ कूच करो!" en="MARCH ON INDIA" y={420} size={92} col={COL.gold} />
      <Stamp t={t} at={98.8} out={101.2} text="हमला कभी नहीं हुआ" en="THE ATTACK NEVER HAPPENED" y={420} size={92} col={COL.russia} />
      <Stamp t={t} at={109.4} out={112.6} text="करीब 100 साल" en="NEARLY 100 YEARS OF FEAR" y={420} size={110} col={COL.eic} />
      <Medal x={W / 2} y={560} r={150} name="paul" ring={COL.gold} o={win(t, 101.4, 104.3, 0.3, 0.3)} k={clamp01((t - 101.4) / 0.4)} q={clamp01((t - 103.4) / 0.3)} />
      {t > 107.3 && t < 108.8 && (
        <div style={{ position: 'absolute', left: ind.x - 90, top: ind.y - 250, width: 180, textAlign: 'center', fontFamily: NUM, fontSize: 220, color: COL.gold, opacity: win(t, 107.4, 108.4, 0.2, 0.3), WebkitTextStroke: '10px #0b0d10', paintOrder: 'stroke fill' }}>?</div>
      )}

      {/* THE GREAT GAME */}
      {t > 115.3 && t < 118.4 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', opacity: 1 - clamp01((t - 117.9) / 0.4) }}>
          {['THE', 'GREAT', 'GAME'].map((w, i) => {
            const k = clamp01((t - [116.2, 116.6, 117.1][i]) / 0.2);
            return <div key={i} style={{ fontFamily: NUM, fontSize: i ? 190 : 110, lineHeight: 0.98, letterSpacing: 6, color: i === 2 ? COL.gold : '#fff', opacity: k, transform: `scale(${1 + 0.8 * (1 - easeOut(k))})`, WebkitTextStroke: '8px #0b0d10', paintOrder: 'stroke fill', textShadow: '0 10px 40px rgba(0,0,0,0.7)' }}>{w}</div>;
          })}
        </div>
      )}

      {/* ------------------------------------------------ pop-up archive cards (stand up out of the map) */}
      <PopCard t={t} t0={5.6} t1={7.1} name="mikhailovsky" x={spb.x} y={spb.y + 40} w={720} hi="नया महल" en="ST MICHAEL'S CASTLE" zoom={[0.5, 0.5, 1.0, 1.08]} />
      <PopCard t={t} t0={22.3} t1={24.3} name="eic_house" x={W / 2} y={1080} w={860} hi="East India Company" en="EAST INDIA HOUSE, LONDON" zoom={[0.45, 0.55, 1.0, 1.12]} bar={COL.eic} />
      <PopCard t={t} t0={33.0} t1={34.35} name="don_cossack" x={don.x + 40} y={don.y + 10} w={560} hi="Don Cossack" en="DON COSSACK, 1813" zoom={[0.55, 0.4, 1.0, 1.14]} />
      <Parchment t={t} t0={40.2} t1={46.9} />
      <Plate x={W / 2} y={232} hi="“मेरे नक्शे बस Khiva तक जाते हैं”" en="“MY MAPS ONLY GO AS FAR AS KHIVA”" o={win(t, 43.0, 46.8, 0.3, 0.3)} size={46} bar={COL.gold} sub="Paul, अपने commander को (कहा जाता है)" />

      {/* ------------------------------------------------ full-frame shots */}
      <ArcShot t={t} t0={9.6} t1={12.9} name="paul" cut from={[0.62, 0.22, 1.25]} to={[0.62, 0.17, 1.5]} ax={spb.x} ay={spb.y} />
      <ArcShot t={t} t0={25.6} t1={27.6} name="napoleon_fc" cut from={[0.5, 0.28, 1.1]} to={[0.52, 0.2, 1.35]} ax={par.x} ay={par.y} />
      <ArcShot t={t} t0={58.6} t1={61.1} name="cossacks_winter" from={[0.5, 0.55, 1.0]} to={[0.55, 0.45, 1.18]} enter="dive" exit="fold" fx="snow" ax={W / 2} ay={H * 0.55} />
      <ArcShot t={t} t0={73.4} t1={77.6} name="paul_murder" from={[0.5, 0.45, 1.05]} to={[0.42, 0.6, 1.3]} enter="dive" exit="dive" tone="contrast(1.25) brightness(0.9) sepia(0.25)" />
      <ArcShot t={t} t0={85.3} t1={88.3} name="alexander1" cut from={[0.55, 0.3, 1.1]} to={[0.56, 0.24, 1.4]} ax={spb.x} ay={spb.y} />
      <ArcShot t={t} t0={104.2} t1={107.3} name="cossacks_camels" from={[0.15, 0.5, 1.0]} to={[0.6, 0.5, 1.08]} enter="popup" exit="fold" fx="dust" ax={projLL(c, 62.0, 40.0).x} ay={projLL(c, 62.0, 40.0).y} tone="contrast(1.15) brightness(0.95) sepia(0.35)" />
      {/* the killing: an engraving flash on "क़त्ल" */}
      <ArcShot t={t} t0={7.2} t1={8.7} name="paul_murder" from={[0.45, 0.5, 1.2]} to={[0.45, 0.55, 1.35]} enter="cut" exit="dive" tone="contrast(1.3) brightness(0.85) sepia(0.3)" yaw={2} />
      <Flash t={t} at={7.2} dur={0.3} col="#fff" max={0.9} />
      <Flash t={t} at={78.35} dur={0.4} col={COL.russia} max={0.45} />
      {/* the castle at night, the conspirators walk in (the creator's GPT images, AI illustration) */}
      <Shot t={t} t0={70.6} t1={73.3} enter="popup" exit="dive" ax={spb.x} ay={spb.y} tilt={c.tilt} push={0.08} truck={0.6} fx="none"
        layers={[
          { src: PLATE('47'), x: -1180, y: 0, w: 3413, depth: 60 },
          { src: IMG('48'), x: -820, y: 700, w: 2700, depth: -220 },
        ]} />

      {/* plates on the full-frame portraits */}
      <Plate x={W / 2} y={1000} hi="Paul I" en="EMPEROR OF RUSSIA, 1796–1801" o={win(t, 10.2, 12.6, 0.3, 0.3)} sub="Catherine the Great का बेटा" />
      <Plate x={W / 2} y={1000} hi="Napoleon" en="FIRST CONSUL OF FRANCE, 1801" o={win(t, 26.0, 27.4, 0.25, 0.25)} bar="#3a5bd9" />
      <Plate x={W / 2} y={1000} hi="Alexander I" en="PAUL'S SON · NEW EMPEROR" o={win(t, 85.8, 88.0, 0.3, 0.3)} bar={COL.gold} />
      <Stamp t={t} at={70.0} out={73.2} text="23 मार्च 1801" en="THE NIGHT OF 23 MARCH 1801" y={360} size={110} col={COL.russia} />

      {/* ------------------------------------------------ Veo clips */}
      <VClip t={t} t0={0} t1={3.9} src="russia/veo/cossacks_live.mp4" enter="cut" exit="dive" cx={0.5} />
      <Smoke t={t} t0={3.2} peak={3.9} t1={4.9} col="#e9eef3" seed={11} />
      <VClip t={t} t0={55.3} t1={58.7} src="russia/veo/cossacks_column.webm" enter="dive" exit="dive" cx={0.5} />
      {t > 55.3 && t < 58.9 && <VAtmos kind="snow" t={t} t0={55.3} amt={0.9} />}
      <Smoke t={t} t0={54.7} peak={55.35} t1={56.1} col="#e9eef3" seed={23} />

      {/* stamps over clips and the opening */}
      <Stamp t={t} at={1.8} out={3.6} text="22,000" en="COSSACKS" y={430} size={230} col={COL.gold} />
      <Stamp t={t} at={7.4} out={8.7} text="क़त्ल" en="MURDER" y={430} size={170} col={COL.russia} />
      <Stamp t={t} at={8.9} out={9.7} text="1801" y={430} size={240} col={COL.gold} box={false} rot={0} />
      <Stamp t={t} at={56.6} out={58.6} text="≈ 22,000" en="RIDERS · करीब बाईस हज़ार" y={430} size={200} col={COL.gold} />
      <Stamp t={t} at={15.0} out={16.5} text="दुश्मन: Britain" en="THE ENEMY" y={430} size={110} col={COL.eic} />
      <Stamp t={t} at={18.0} out={19.0} text="दौलत?" en="WHERE DOES THE MONEY COME FROM?" y={430} size={130} col={COL.gold} />

      {/* ------------------------------------------------ the CTA: the long video's thumbnail rises out of the map */}
      <CTA t={t} />

      {!hideCaps && <Caps t={t} caps={CAPS as Cap[]} />}
      <Badge text={ai || archive} o={ai || archive ? 1 : 0} />
      <SCredit text={credit} />
    </AbsoluteFill>
  );
};

const CTA: React.FC<{ t: number }> = ({ t }) => {
  if (t < 117.9) return null;
  const up = inOut((t - 117.9) / 0.7);
  const w = 940, h = (w * 9) / 16;
  const u = clamp01((t - 118) / 14);
  const chip = (at: number) => clamp01((t - at) / 0.25);
  const arr = clamp01((t - 128.0) / 0.4);
  const fin = clamp01((t - 130.3) / 0.25);
  return (
    <>
      <div style={{ position: 'absolute', left: W / 2 - w / 2, top: 360, width: w, height: h + 30, perspective: 1600, perspectiveOrigin: '50% 100%' }}>
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotateX(${(1 - up) * 85}deg) rotateY(${Math.sin(t * 0.7) * 3}deg) scale(${1 + 0.03 * u + 0.04 * (1 - easeOut(fin)) * fin})`, opacity: clamp01(up * 3) }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: 22, overflow: 'hidden', border: '6px solid #fff', boxShadow: '0 30px 70px rgba(0,0,0,0.75), 0 0 60px rgba(255,210,63,0.25)' }}>
            <Img src={staticFile('russia/shorts/cta/russia_ab_c.jpg')} style={{ width: '100%', height: '100%' }} />
            <div style={{ position: 'absolute', right: 16, bottom: 14, padding: '4px 12px', borderRadius: 8, background: 'rgba(0,0,0,0.85)', fontFamily: EN, fontWeight: 800, fontSize: 30, color: '#fff' }}>29:00</div>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 360 + h + 50, textAlign: 'center', opacity: clamp01((t - 118.4) / 0.3) }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 18, padding: '10px 30px 8px', borderRadius: 16, background: '#E62117' }}>
          <svg width={60} height={42} viewBox="0 0 60 42"><rect width={60} height={42} rx={11} fill="#fff" /><path d="M24 12 L40 21 L24 30 Z" fill="#E62117" /></svg>
          <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 54, color: '#fff' }}>पूरी video YouTube पर</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', gap: 24 }}>
        {([['300 साल', 121.0], ['8 दिन', 123.4]] as [string, number][]).map(([s, at]) => (
          <div key={s} style={{ padding: '8px 26px 4px', borderRadius: 14, background: 'rgba(12,14,18,0.88)', border: `3px solid ${COL.gold}`, fontFamily: HI, fontWeight: 800, fontSize: 56, color: COL.gold, opacity: chip(at), transform: `scale(${back(chip(at))})` }}>{s}</div>
        ))}
      </div>
      {arr > 0 && (
        <svg width={300} height={300} viewBox="0 0 100 100" style={{ position: 'absolute', left: 90, top: 1380, opacity: arr, transform: `translate(${Math.sin(t * 6) * 8}px, ${Math.cos(t * 6) * 8}px)` }}>
          <path d="M80 10 C60 30 40 50 22 80" fill="none" stroke={COL.gold} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arr} />
          <path d="M12 66 L22 84 L40 76" fill="none" stroke={COL.gold} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={arr} />
        </svg>
      )}
      {arr > 0 && <div style={{ position: 'absolute', left: 330, top: 1440, fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff', opacity: arr, WebkitTextStroke: '8px #0b0d10', paintOrder: 'stroke fill' }}>link यहाँ है</div>}
    </>
  );
};

export { mx, my };
export type { Ring };
