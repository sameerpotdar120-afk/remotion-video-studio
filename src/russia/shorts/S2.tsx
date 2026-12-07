import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { CK, CREDIT_MAP, FillSpec, FlipClock, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, Shade, Shot, Smoke, Words, alongR, camKeys, curve, drift, proj, projLL } from '../Doc';
import { COL, HI, NUM, back, clamp01, inOut, rnd, useFonts, win } from '../Kit';
import { W } from '../geo';
import { ROUTE, Token, spriteH } from '../S02';
import CAPS from '../../../public/russia/shorts/caps_2.json';
import { ARC, ArcShot, Badge, Badge2, CTA, Cap, Caps, Flash, Medal, Plate, SCredit, Stamp, VAtmos, VClip } from './SKit';

/** Short 2 (1812): Moscow burns the night Napoleon enters it, and in that fire lies his biggest defeat. VO 1.10x
 * (public/russia/shorts/vo/vo2_110.wav), 132.1 s. Times are seconds on that VO. */
export const S2_DUR = 133.4;
const NEVER = 1e9;
const VIOLET = '#7A4FE0', LILAC = '#B9A2F2', FIRE = '#FF7A1A';

const MOS: [number, number] = [37.62, 55.75], PAR: [number, number] = [2.35, 48.86], SPB: [number, number] = [30.32, 59.94];
const KOVNO: [number, number] = [23.9, 54.9], BORO: [number, number] = [35.82, 55.52], HILL: [number, number] = [37.5, 55.735];
const TARUT: [number, number] = [37.15, 54.9];
const NATIONS: [string, number, number][] = [
  ['फ़्रांस', 2.35, 48.86], ['इटली', 9.19, 45.46], ['प्रशिया', 13.4, 52.52], ['ऑस्ट्रिया', 16.37, 48.21], ['पोलैंड', 21.0, 52.23],
  ['बवेरिया', 11.58, 48.14], ['सैक्सनी', 13.74, 51.05], ['हॉलैंड', 4.9, 52.37],
];
const ROAD = curve(ROUTE, 40);                                     // Kovno → Moscow
const BACK = curve([...ROUTE].reverse(), 40);                       // Moscow → Kovno
const AHEAD = curve([[25.5, 54.7], [28.5, 54.5], [32.5, 54.85], [36.0, 55.55], [37.6, 55.75]], 30);
const SOUTH = curve([MOS, [38.6, 55.3], [37.9, 54.95], TARUT], 16);
const LETTER = curve([MOS, [33.0, 58.4], SPB], 16);
const TO_PARIS = curve([MOS, [24.0, 54.0], [13.4, 52.5], [6.0, 50.5], PAR], 20);
const fire = (x: number, y: number, s: number, o: number, k: number, key: number) => (
  <svg key={key} width={60 * s} height={80 * s} viewBox="0 0 60 80" style={{ position: 'absolute', left: x - 30 * s, top: y - 72 * s, opacity: o, filter: `drop-shadow(0 0 ${8 * s}px ${FIRE})` }}>
    <path d={`M30 ${6 + 4 * Math.sin(k * 9)} C44 26 52 40 46 58 C42 70 18 72 14 58 C8 42 20 34 22 22 C26 30 28 34 30 ${6 + 4 * Math.sin(k * 9)} Z`} fill="#ffb347" />
    <path d="M30 34 C38 44 40 54 34 64 C28 70 22 64 22 56 C22 48 28 44 30 34 Z" fill="#fff1c4" />
  </svg>
);

// prettier-ignore
const KEYS: CK[] = [
  K(0.0, 37.6, 55.75, 1500, 36),
  K(4.4, 37.6, 55.75, 1500, 36),     // Moscow, a tag on fire
  K(7.8, 37.6, 55.7, 1900, 34),
  K(9.6, 18.0, 51.5, 4700, 30),      // 1812: Napoleon's Europe
  K(12.9, 18.0, 51.5, 4800, 30),
  K(14.6, 24.2, 54.8, 1100, 40),     // the Neman
  K(17.0, 24.0, 54.6, 1300, 40),
  K(18.6, 16.0, 51.0, 4600, 30),     // a dozen countries
  K(20.7, 22.0, 52.5, 4400, 30),
  K(23.0, 30.0, 54.8, 2600, 36),     // the road: they fall back, burning
  K(27.0, 33.5, 55.0, 2600, 36),
  K(33.0, 34.5, 55.2, 2500, 36),
  K(35.0, 35.82, 55.5, 900, 42),     // Borodino
  K(42.6, 36.0, 55.5, 1000, 42),
  K(47.6, 37.3, 55.6, 1100, 40),     // Kutuzov: leave Moscow
  K(50.0, 37.6, 55.3, 1500, 38),
  K(55.9, 37.6, 55.4, 1600, 38),
  K(57.6, 37.45, 55.74, 420, 44),    // the hill: waiting for the keys
  K(63.9, 37.47, 55.74, 460, 44),
  K(65.3, 37.6, 55.75, 520, 40),     // the empty city
  K(69.3, 37.6, 55.75, 600, 40),
  K(79.0, 37.6, 55.75, 700, 38),     // who set it?
  K(86.2, 37.6, 55.75, 760, 38),
  K(89.5, 34.0, 57.6, 2600, 34),     // a letter to St Petersburg
  K(92.8, 34.0, 57.6, 2700, 34),
  K(96.5, 33.0, 55.2, 2600, 36),     // October: back west
  K(101.8, 30.0, 54.9, 2700, 36),
  K(111.6, 25.0, 54.8, 2600, 36),    // a thin line at the Neman
  K(114.7, 25.0, 54.7, 2800, 34),
  K(117.4, 18.0, 52.0, 4800, 30),    // to Paris, 1814
  K(121.5, 18.0, 52.0, 4900, 30),
  K(124.0, 60.0, 50.0, 12000, 26),   // 100 years later: the 1914 empire
  K(133.4, 61.0, 50.0, 11600, 26),
];

/** the credit on screen, per beat */
const ARCS: [number, number, string][] = [
  [10.2, 12.9, 'napoleon_study'], [13.1, 14.7, 'neman_crop'], [35.4, 38.3, 'borodino'], [42.6, 47.6, 'kutuzov'],
  [73.2, 78.7, 'moscow_fire'], [108.2, 111.6, 'retreat'], [57.3, 63.9, 'napoleon_fc'], [1.4, 4.4, 'napoleon_fc'],
];
const AIV: [number, number][] = [[0, 4.4], [15.0, 17.0], [38.3, 40.1], [69.5, 73.2], [101.9, 104.1], [104.1, 108.2]];
const AII: [number, number][] = [[86.3, 89.6], [116.2, 119.8]];
const inR = (t: number, r: [number, number][]) => r.some(([a, b]) => t >= a && t < b);

export const S2: React.FC<{ hideCaps?: boolean }> = ({ hideCaps }) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / 30;
  const c = drift(camKeys(KEYS, t), t, 0.5);

  // ------------------------------------------------ the map
  const frO = Math.max(win(t, 8.3, 27.0, 0.8, 0.8), win(t, 114.7, 121.5, 0.4, 0.6));
  const ruO = Math.max(win(t, 8.8, 56.0, 0.8, 0.8), win(t, 93.0, 121.5, 0.6, 0.6));
  const ru14 = win(t, 121.6, NEVER, 0.8, 0.1), dim = clamp01((t - 124.5) / 0.8);
  const fills: FillSpec[] = [
    { rings: GEO.fr_allies1812, col: LILAC, o: 0.3 * frO, line: 0.5 * frO },
    { rings: GEO.fr_empire1812, col: VIOLET, o: 0.5 * frO, line: 0.8 * frO, wipe: { lon: PAR[0], lat: PAR[1], g: clamp01((t - 8.5) / 1.4), R: 3e6 } },
    { rings: GEO.russia1812, col: COL.russia, o: 0.32 * ruO, line: 0.7 * ruO },
    { rings: GEO.russia1914, col: COL.russia, o: (0.55 - 0.35 * dim) * ru14, line: (1 - 0.5 * dim) * ru14, wipe: { lon: 37.6, lat: 55.7, g: clamp01((t - 121.6) / 1.4), R: 9e6 } },
  ];
  const march = t < 33 ? inOut(clamp01((t - 20.8) / 12.0)) : 1;
  const home = inOut(clamp01((t - 96.3) / 15.0));
  const lines: LineSpec[] = [
    { ring: ROAD, f: march * 0.97, col: VIOLET, w: 14, head: true, glow: true, o: win(t, 20.6, 56.0, 0.3, 0.6) },
    { ring: AHEAD, f: inOut(clamp01((t - 20.8) / 2.4)), col: COL.russia, w: 10, dash: '18 12', head: true, glow: true, o: win(t, 20.8, 33.4, 0.3, 0.6) },
    { ring: SOUTH, f: inOut(clamp01((t - 48.9) / 1.4)), col: COL.russia, w: 12, head: true, glow: true, o: win(t, 48.8, 56.0, 0.2, 0.5) },
    { ring: LETTER, f: inOut(clamp01((t - 89.6) / 1.5)), col: '#fff', w: 7, dash: '10 10', head: true, glow: true, o: win(t, 89.5, 91.8, 0.2, 0.8) },
    { ring: BACK, f: home, col: VIOLET, w: Math.max(3, 16 - 13 * clamp01((t - 104) / 9)), head: true, glow: true, o: win(t, 96.2, 114.7, 0.3, 0.6) },
    { ring: TO_PARIS, f: inOut(clamp01((t - 115.3) / 1.8)), col: COL.russia, w: 14, head: true, glow: true, o: win(t, 115.2, 121.5, 0.2, 0.5) },
  ];
  const mos = projLL(c, ...MOS), boro = projLL(c, ...BORO), hill = projLL(c, ...HILL), spb = projLL(c, ...SPB), kov = projLL(c, ...KOVNO);

  // what covers the map
  const covered = (t > 0.3 && t < 4.1) || (t > 15.3 && t < 16.7) || (t > 38.6 && t < 39.8) || (t > 69.9 && t < 72.9) || (t > 102.2 && t < 107.9);

  const arcNow = ARCS.find(([a, b]) => t >= a && t < b);
  const ai = inR(t, AIV) ? 'AI VIDEO' : inR(t, AII) ? 'AI ILLUSTRATION' : '';
  const onAI = inR(t, AII) || (inR(t, AIV) && !(t >= 69.5 && t < 73.2)); // the creator's AI images and clips need no source line
  const credit = t < 4.4 || onAI ? '' : arcNow ? ARC[arcNow[2]].credit : `${CREDIT_MAP} · historical borders simplified`;
  const archive = arcNow && !ai ? 'ARCHIVE' : '';

  // burning villages along the road (24.9 "जले हुए खेत")
  const burn = win(t, 24.6, 33.2, 0.3, 0.6);
  // people leaving the empty city
  const leave = clamp01((t - 65.2) / 3.8);
  // the city burning on the map, then ash
  const cityFire = win(t, 4.3, 8.4, 0.2, 0.5) + win(t, 78.6, 86.3, 0.2, 0.5) * (1 - clamp01((t - 80.0) / 1.2) * 0.7);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      {!covered && <MapBoard c={c} fills={fills} lines={lines} night={clamp01((t - 69.0) / 0.6) * (1 - clamp01((t - 86.0) / 0.8))} />}
      {!covered && <Shade c={c} v={0.6} />}

      {/* Moscow and the places */}
      {!covered && cityFire > 0 && Array.from({ length: 9 }, (_, i) => {
        const a = rnd(i + 3) * Math.PI * 2, r = (40 + 120 * rnd(i + 8)) * Math.min(2, 900 / c.mpp);
        const s = Math.min(2.4, 1300 / c.mpp) * (0.7 + 0.6 * rnd(i));
        return fire(mos.x + Math.cos(a) * r, mos.y + Math.sin(a) * r * 0.6, s, Math.min(1, cityFire), t + i, i);
      })}
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={Math.max(win(t, 4.3, 8.3, 0.3, 0.4), win(t, 33.0, 56.0, 0.3, 0.4), win(t, 64.0, 69.6, 0.3, 0.3), win(t, 78.6, 91.8, 0.3, 0.4), win(t, 93.0, 100.0, 0.3, 0.4))} hi="Moscow" en="मॉस्को" size={52} side="c" col={t < 8.4 || (t > 78.6 && t < 86.4) ? FIRE : '#fff'} />
      <Pin c={c} lon={PAR[0]} lat={PAR[1]} o={Math.max(win(t, 8.8, 13.0, 0.3, 0.4), win(t, 115.0, 121.6, 0.3, 0.4))} hi="Paris" en="NAPOLEON'S FRANCE" size={44} side="r" col={LILAC} />
      <Pin c={c} lon={KOVNO[0]} lat={KOVNO[1]} o={win(t, 14.6, 18.6, 0.3, 0.4)} hi="Neman नदी" en="THE BORDER, JUNE 1812" size={44} side="c" col="#7fd3ff" />
      <Pin c={c} lon={BORO[0]} lat={BORO[1]} o={win(t, 34.9, 42.7, 0.3, 0.4)} hi="Borodino" en="7 SEPTEMBER 1812" size={48} side="c" col={COL.gold} />
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, 89.4, 92.8, 0.3, 0.4)} hi="Tsar Alexander" en="ST PETERSBURG" size={44} side="c" />
      {NATIONS.map(([hi, lo, la], i) => <MapLabel key={hi} c={c} lon={lo} lat={la} hi={hi} size={38} col={LILAC} o={win(t, 17.0 + i * 0.12, 18.6, 0.2, 0.4)} />)}

      {/* the Grande Armée on the board at the Neman (the keyed Veo column) */}
      {!covered && t > 16.5 && t < 18.8 && [0, 1, 2].map((i) => {
        const [lo, la] = [KOVNO[0] + 0.25 + i * 0.22, KOVNO[1] - 0.05 - i * 0.04];
        return <Token key={i} c={c} lon={lo} lat={la} src="russia/veo/french_column.webm" video ax={0.5} ay={0.86} o={win(t, 16.6, 18.4, 0.3, 0.4)} hpx={spriteH(c.mpp) * 1.4 * (1 - 0.1 * i)} asp={16 / 9} startFrom={i * 40} />;
      })}

      {/* the burnt villages */}
      {!covered && burn > 0 && Array.from({ length: 10 }, (_, i) => {
        const [x, y] = alongR(AHEAD, 0.08 + i * 0.085);
        const sp = proj(c, x, y), s = Math.min(1.6, 3200 / c.mpp);
        const k = clamp01((t - 24.9 - i * 0.12) / 0.3), ash = clamp01((t - 26.4 - i * 0.1) / 0.6);
        return (
          <React.Fragment key={i}>
            {fire(sp.x, sp.y, s * (1 - 0.6 * ash), burn * k * (1 - ash), t + i, i)}
            <div style={{ position: 'absolute', left: sp.x - 14 * s, top: sp.y - 8 * s, width: 28 * s, height: 16 * s, borderRadius: '50%', background: '#1a1714', border: '2px solid #5a4a3a', opacity: burn * ash }} />
          </React.Fragment>
        );
      })}

      {/* the decisive battle he wants: a target that keeps sliding away */}
      {!covered && t > 27.1 && t < 33.4 && (() => {
        const [x, y] = alongR(ROAD, Math.min(1, march + 0.12 + 0.03 * Math.sin(t * 2)));
        const p = proj(c, x, y), k = clamp01((t - 27.6) / 0.4);
        return (
          <svg width={180} height={180} viewBox="0 0 100 100" style={{ position: 'absolute', left: p.x - 90, top: p.y - 90, opacity: win(t, 27.6, 33.0, 0.3, 0.4), transform: `scale(${0.6 + 0.4 * back(k)})` }}>
            <circle cx={50} cy={50} r={44} fill="none" stroke={COL.gold} strokeWidth={5} strokeDasharray="10 6" transform={`rotate(${t * 40} 50 50)`} />
            <circle cx={50} cy={50} r={26} fill="none" stroke={COL.gold} strokeWidth={4} />
            <circle cx={50} cy={50} r={8} fill={COL.gold} />
          </svg>
        );
      })()}
      <Stamp t={t} at={31.3} out={33.2} text="अंतहीन रास्ता" en="AN ENDLESS ROAD" y={400} size={110} col={LILAC} />

      {/* the two armies */}
      {t > 18.4 && t < 21.0 && (
        <div style={{ position: 'absolute', left: 90, right: 90, top: 330, opacity: win(t, 18.5, 20.7, 0.3, 0.3), padding: '26px 30px', borderRadius: 18, background: 'rgba(12,14,18,0.88)', border: '2px solid rgba(255,255,255,0.15)' }}>
          {([['Napoleon', '4.5 लाख+', VIOLET, 1, 18.6], ['Russia', 'लगभग आधी', COL.russia, 0.5, 19.7]] as [string, string, string, number, number][]).map(([n, v, col, fr, at]) => (
            <div key={n} style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#fff' }}><span>{n}</span><span style={{ color: col }}>{v}</span></div>
              <div style={{ height: 40, borderRadius: 10, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <div style={{ width: `${fr * inOut(clamp01((t - at) / 0.6)) * 100}%`, height: '100%', background: col, boxShadow: `0 0 20px ${col}` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* who won at Borodino? */}
      <Badge2 x={boro.x} y={boro.y - 420} r={110} o={win(t, 40.1, 42.7, 0.25, 0.4)} k={clamp01((t - 40.1) / 0.35)} label="जीता कौन?">
        <span style={{ fontFamily: NUM, fontSize: 150, color: COL.gold, lineHeight: 1 }}>?</span>
      </Badge2>

      {/* Kutuzov's choice, word by word */}
      <Stamp t={t} at={47.7} out={48.75} text="Moscow छोड़ दो" en="ABANDON MOSCOW" y={380} size={110} col={COL.gold} />
      <Stamp t={t} at={48.8} out={49.8} text="सेना बचाओ" en="SAVE THE ARMY" y={380} size={120} col={COL.russia} />
      {t > 51.2 && t < 56.1 && <Words t={t} words={[['Moscow', 51.4], ['गया,', 52.2], ['तो', 52.5], ['Russia', 52.9], ['नहीं', 53.2], ['गया', 53.4]]} y={330} size={82} hl={[4]} hlCol={COL.gold} out={55.95} />}
      {t > 53.6 && t < 56.1 && <Words t={t} words={[['पर', 53.7], ['सेना', 54.1], ['गई,', 54.6], ['तो', 54.7], ['Russia', 55.3], ['गया', 55.7]]} y={470} size={82} hl={[1, 5]} hlCol={COL.russia} out={55.95} />}

      {/* 14 September: Napoleon waits on the hill for the keys */}
      <Stamp t={t} at={56.0} out={57.4} text="14 सितंबर" en="14 SEPTEMBER 1812" y={380} size={130} col={COL.gold} />
      <Medal x={hill.x - 40} y={hill.y - 250} r={130} name="napoleon_fc" ring={VIOLET} o={win(t, 57.3, 63.9, 0.4, 0.4)} k={clamp01((t - 57.3) / 0.5)} />
      {t > 61.2 && t < 64.4 && (() => {
        const k = clamp01((t - 61.5) / 0.4), drop = clamp01((t - 63.0) / 0.8);
        return (
          <svg width={220} height={260} viewBox="0 0 100 120" style={{ position: 'absolute', left: mos.x - 110, top: mos.y - 380 + drop * 160, opacity: k * (1 - drop), transform: `rotate(${10 * Math.sin(t * 3)}deg)`, transformOrigin: '50% 0%', filter: `drop-shadow(0 0 14px ${COL.gold})` }}>
            <line x1={50} y1={0} x2={50} y2={30} stroke="#ddd" strokeWidth={2} />
            <circle cx={50} cy={46} r={16} fill="none" stroke={COL.gold} strokeWidth={7} />
            <path d="M50 62 L50 108 M50 90 L64 90 M50 102 L60 102" stroke={COL.gold} strokeWidth={7} strokeLinecap="round" />
          </svg>
        );
      })()}

      {/* the empty city: people draining out */}
      {!covered && leave > 0 && t < 69.6 && Array.from({ length: 70 }, (_, i) => {
        const a = rnd(i) * Math.PI * 2, d = (30 + 520 * Math.pow(leave, 0.8) * (0.4 + 0.6 * rnd(i + 2)));
        return <div key={i} style={{ position: 'absolute', left: mos.x + Math.cos(a) * d - 5, top: mos.y + Math.sin(a) * d * 0.6 - 5, width: 10, height: 10, borderRadius: 5, background: '#fff', opacity: (1 - leave) * 0.9 * win(t, 65.2, 69.4, 0.2, 0.3) }} />;
      })}
      <Stamp t={t} at={66.4} out={69.2} text="ख़ाली शहर" en="AN EMPTY CITY" y={400} size={120} col="#fff" />

      {/* who started the fire? */}
      <Badge2 x={W / 2 - 230} y={560} r={120} o={win(t, 80.1, 86.2, 0.25, 0.4)} k={clamp01((t - 80.1) / 0.35)} ring={COL.russia} label="Russians ख़ुद?">
        <svg width={120} height={150} viewBox="0 0 40 50"><path d="M18 22 L22 22 L24 48 L16 48 Z" fill="#8a6a3a" /><path d="M20 2 C28 10 30 16 26 22 L14 22 C10 16 12 10 20 2 Z" fill="#ff9a3c" /><path d="M20 10 C24 14 24 18 22 22 L18 22 C16 18 16 14 20 10 Z" fill="#fff1c4" /></svg>
      </Badge2>
      <Badge2 x={W / 2 + 230} y={560} r={120} o={win(t, 83.2, 86.2, 0.25, 0.4)} k={clamp01((t - 83.2) / 0.35)} ring={VIOLET} label="लुटेरे सैनिक?">
        <svg width={130} height={130} viewBox="0 0 40 40"><path d="M14 8 L26 8 L23 13 C33 17 35 34 20 35 C5 34 7 17 17 13 Z" fill="#c9a26a" stroke="#5a4020" strokeWidth={1.5} /><text x={20} y={29} textAnchor="middle" fontFamily="'RUAnton', Impact" fontSize={12} fill="#5a4020">₽</text></svg>
      </Badge2>
      <Stamp t={t} at={85.9} out={86.9} text="आज तक बहस" en="STILL DEBATED" y={285} size={100} col={COL.gold} />

      {/* the letter: no reply */}
      {t > 89.6 && t < 92.6 && (() => {
        const [x, y] = alongR(LETTER, inOut(clamp01((t - 89.6) / 1.5)));
        const p = proj(c, x, y);
        return (
          <svg width={90} height={64} viewBox="0 0 45 32" style={{ position: 'absolute', left: p.x - 45, top: p.y - 64, opacity: win(t, 89.6, 91.2, 0.2, 0.4) }}>
            <rect x={1} y={1} width={43} height={30} rx={3} fill="#f3eee2" stroke="#333" strokeWidth={1.5} /><path d="M1 1 L22 18 L44 1" fill="none" stroke="#333" strokeWidth={1.5} /><circle cx={22} cy={20} r={4} fill={COL.russia} />
          </svg>
        );
      })()}
      <Stamp t={t} at={91.2} out={92.9} text="कोई जवाब नहीं" en="NO REPLY" y={400} size={110} col="#fff" />

      {/* a month of waiting */}
      <FlipClock v={t < 93 ? 1 : 1 + 34 * clamp01((t - 93.0) / 1.8)} x={W / 2 - 210} y={360} h={230} o={win(t, 93.0, 95.3, 0.3, 0.3)} label="दिन" en="DAYS IN MOSCOW" gold />
      <Stamp t={t} at={95.4} out={98.0} text="अक्टूबर" en="OCTOBER: RETREAT" y={380} size={130} col={LILAC} />

      {/* the real weapon */}
      <Stamp t={t} at={99.9} out={100.9} text="असली हथियार" en="RUSSIA'S REAL WEAPON" y={380} size={110} col={COL.gold} />
      <Badge2 x={W / 2} y={560} r={130} o={win(t, 100.9, 101.9, 0.2, 0.3)} k={clamp01((t - 100.9) / 0.3)} ring={COL.russia} label="खाना नहीं">
        <svg width={170} height={120} viewBox="0 0 60 40"><ellipse cx={30} cy={16} rx={26} ry={8} fill="#d8d2c4" stroke="#555" strokeWidth={1.5} /><path d="M4 16 C6 34 54 34 56 16" fill="#bfb7a6" stroke="#555" strokeWidth={1.5} /><path d="M10 4 L50 36" stroke={COL.russia} strokeWidth={4} strokeLinecap="round" /></svg>
      </Badge2>

      {/* the shrinking army */}
      {t > 108.4 && t < 111.7 && (
        <div style={{ position: 'absolute', left: 90, right: 90, top: 340, opacity: win(t, 108.5, 111.4, 0.3, 0.3), padding: '22px 30px', borderRadius: 18, background: 'rgba(12,14,18,0.88)', border: '2px solid rgba(255,255,255,0.15)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff' }}><span>आए: 4.5 लाख+</span><span style={{ color: LILAC }}>{t > 109.6 ? 'लौटा: बस एक छोटा हिस्सा' : ''}</span></div>
          <div style={{ height: 40, marginTop: 10, borderRadius: 10, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
            <div style={{ width: `${(1 - 0.9 * inOut(clamp01((t - 109.6) / 1.2))) * 100}%`, height: '100%', background: VIOLET, boxShadow: `0 0 20px ${VIOLET}` }} />
          </div>
        </div>
      )}
      <Stamp t={t} at={114.0} out={114.9} text="हार" en="DEFEATED ANYWAY" y={400} size={170} col={LILAC} />
      <Stamp t={t} at={115.3} out={116.2} text="1814" en="RUSSIAN TROOPS IN PARIS" y={380} size={200} col={COL.russia} box={false} rot={0} />
      <Stamp t={t} at={119.6} out={121.5} text="सबसे बड़ी जीत" en="ONE OF RUSSIA'S GREATEST WINS" y={380} size={110} col={COL.gold} />
      <Stamp t={t} at={122.2} out={124.4} text="100 साल बाद" en="A HUNDRED YEARS LATER" y={380} size={120} col="#fff" />
      <Stamp t={t} at={124.5} out={125.8} text="8 दिन" en="IT FELL IN 8 DAYS" y={380} size={190} col={COL.russia} />
      <Stamp t={t} at={7.2} out={8.2} text="सबसे बड़ी हार" en="HIS BIGGEST DEFEAT" y={400} size={110} col={LILAC} />
      <Stamp t={t} at={8.3} out={9.6} text="1812" y={400} size={230} col={COL.gold} box={false} rot={0} />
      <Stamp t={t} at={38.3} out={40.0} text="दसियों हज़ार" en="TENS OF THOUSANDS DEAD IN ONE DAY" y={380} size={120} col={COL.russia} />

      {/* ------------------------------------------------ full-frame shots */}
      <ArcShot t={t} t0={10.2} t1={12.7} name="napoleon_study" cut from={[0.45, 0.25, 1.15]} to={[0.45, 0.2, 1.4]} ax={projLL(c, ...PAR).x} ay={projLL(c, ...PAR).y} />
      <ArcShot t={t} t0={13.1} t1={14.5} name="neman_crop" from={[0.3, 0.5, 1.0]} to={[0.45, 0.55, 1.1]} enter="dive" exit="dive" tone="contrast(1.2) brightness(0.92) sepia(0.3)" />
      <ArcShot t={t} t0={35.4} t1={38.1} name="borodino" from={[0.2, 0.55, 1.0]} to={[0.6, 0.55, 1.1]} ax={boro.x} ay={boro.y} fx="dust" fxAmt={0.6} />
      <ArcShot t={t} t0={42.6} t1={47.4} name="kutuzov" cut from={[0.5, 0.3, 1.1]} to={[0.48, 0.24, 1.35]} ax={mos.x - 60} ay={mos.y} />
      <ArcShot t={t} t0={73.2} t1={78.5} name="moscow_fire" from={[0.4, 0.5, 1.0]} to={[0.62, 0.45, 1.12]} enter="cut" exit="fold" ax={mos.x} ay={mos.y} fx="embers" fxAmt={1}
        tone={`contrast(1.12) saturate(${1 - 0.95 * clamp01((t - 77.8) / 0.6)}) brightness(${1 - 0.3 * clamp01((t - 77.8) / 0.6)})`} />
      <ArcShot t={t} t0={108.2} t1={111.4} name="retreat" from={[0.3, 0.5, 1.0]} to={[0.6, 0.5, 1.08]} enter="dive" exit="fold" ax={projLL(c, 25.0, 54.8).x} ay={projLL(c, 25.0, 54.8).y} fx="snow" fxAmt={1.1} />
      <Shot t={t} t0={86.3} t1={89.4} enter="popup" exit="fold" ax={mos.x} ay={mos.y} tilt={c.tilt} push={0.07} truck={0.5} fx="none"
        layers={[
          { src: PLATE('53'), x: -1180, y: 0, w: 3413, depth: 40 },
          { src: IMG('54'), x: 110, y: 560, w: 900, depth: 160, filter: 'sepia(0.35) saturate(1.25) brightness(0.78) drop-shadow(14px 0 30px rgba(255,120,30,0.45))' },
        ]} />
      {t > 86.3 && t < 89.8 && <VAtmos kind="embers" t={t} t0={86.3} amt={0.6} />}
      <Shot t={t} t0={116.2} t1={119.6} enter="popup" exit="fold" ax={projLL(c, ...PAR).x} ay={projLL(c, ...PAR).y} tilt={c.tilt} push={0.06} truck={0.8} fx="none"
        layers={[
          { src: PLATE('55'), x: -1180, y: 0, w: 3413, depth: 40 },
          { src: IMG('56'), x: -900, y: 560, w: 2600, depth: -160 },
        ]} />
      <Plate x={W / 2} y={1000} hi="Napoleon" en="EMPEROR OF THE FRENCH" o={win(t, 10.6, 12.5, 0.3, 0.3)} bar={VIOLET} sub="जिससे पूरा Europe काँपता था" />
      <Plate x={W / 2} y={1000} hi="Kutuzov" en="RUSSIAN COMMANDER" o={win(t, 43.1, 47.2, 0.3, 0.3)} bar={COL.russia} />
      <Plate x={W / 2} y={1000} hi="Alexander I in Paris" en="31 MARCH 1814" o={win(t, 116.8, 119.4, 0.3, 0.3)} bar={COL.gold} />

      {/* ------------------------------------------------ Veo clips */}
      <VClip t={t} t0={0} t1={4.4} src="russia/veo/moscow_fire.mp4" from={0.4} enter="cut" exit="dive" grade="contrast(1.05) saturate(0.95)" />
      <Flash t={t} at={3.6} dur={0.5} col={FIRE} max={0.55} />
      <Smoke t={t} t0={3.8} peak={4.35} t1={4.95} col="#2a2420" seed={31} />
      <Medal x={W / 2} y={720} r={170} name="napoleon_fc" ring={VIOLET} o={win(t, 1.4, 4.2, 0.3, 0.3)} k={clamp01((t - 1.4) / 0.45)} />
      <Plate x={W / 2} y={905} hi="Napoleon" en="NAPOLEON" o={win(t, 1.6, 4.2, 0.3, 0.3)} bar={VIOLET} size={50} />
      <VClip t={t} t0={14.8} t1={17.0} src="russia/veo/french_column.webm" from={1.0} enter="dive" exit="dive" grade="contrast(1.05) saturate(0.9)" />
      <Stamp t={t} at={14.8} out={16.9} text="4.5 लाख+" en="SOLDIERS FROM ACROSS EUROPE" y={400} size={170} col={LILAC} />
      <VClip t={t} t0={38.3} t1={40.1} src="russia/veo/V13.mp4" from={1.5} enter="dive" exit="dive" />
      <VClip t={t} t0={69.5} t1={73.2} src="russia/veo/moscow_morph.mp4" from={0} enter="dive" exit="cut" ax={mos.x} ay={mos.y} grade="contrast(1.05) saturate(0.95)" />
      <Stamp t={t} at={70.5} out={72.0} text="आग" en="FIRE" y={400} size={200} col={FIRE} />
      <VClip t={t} t0={101.9} t1={104.1} src="russia/veo/cossacks_close.webm" from={0.5} enter="dive" exit="cut" />
      <Stamp t={t} at={101.9} out={104.0} text="पीछे Cossacks" en="COSSACKS ON THEIR HEELS" y={400} size={110} col={COL.gold} />
      <VClip t={t} t0={104.1} t1={108.2} src="russia/veo/V14.mp4" from={0.5} enter="cut" exit="dive" grade="contrast(1.08) saturate(0.7) brightness(0.95)" />
      {t > 104.1 && t < 108.4 && <VAtmos kind="snow" t={t} t0={104.1} amt={1.3} />}
      {t > 104.1 && t < 108.4 && <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(220,235,255,0.55) 100%)', opacity: clamp01((t - 104.3) / 1.2) }} />}
      <Stamp t={t} at={105.1} out={107.6} text="Russia की सर्दी" en="THE RUSSIAN WINTER" y={400} size={120} col="#dbe9ff" />

      <CTA t={t} t0={125.8} thumb="russia_ab_a.jpg" linkAt={129.4} endAt={131.7} />

      {!hideCaps && <Caps t={t} caps={CAPS as Cap[]} />}
      <Badge text={ai || archive} o={ai || archive ? 1 : 0} />
      <SCredit text={credit} />
    </AbsoluteFill>
  );
};
