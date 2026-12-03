import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Stat, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_SE } from './S17';
import { COL_ALLY } from './S21';

/** Scene 24 (6:24.05–6:54.38): "Aur phir Charles ek galti karta hai. Wo Peter ko khatm karne ke bajaye, kuch saal ke liye
 * Poland chala jaata, Peter ke dost raja se ladne. Peter is waqt ka ek-ek din istemal karta hai. 1703 mein uski sena Neva
 * nadi ke muhane tak pahunchti hai. Baltic ke kinare. Wahan daldal ke beech Peter ek kila daalta hai. Yahi kila aage chalkar
 * banta hai, St. Petersburg. Russia ki nayi rajdhani. Pehli baar Baltic par Russia ki apni khidki. 1708..."
 * Charles's portrait, "ग़लती" → a dashed Swedish arrow aims at Moscow and is crossed out; the real arrow swings south-west
 * into Poland (Riga → Warsaw → Kraków) to fight Augustus II → a day calendar tears off page after page while Peter's red
 * arrow climbs to the Neva → 1703: the Neva lights up, the army runs down it to the mouth, the patch turns red → the Veo
 * pile-driver dives in out of the marsh → a star fort lands on Hare Island → the plate pops up: workers in the marsh,
 * Peter pointing, "सेंट पीटर्सबर्ग" → back on the map a window opens onto the Baltic → the year rolls to 1708. */
export const S24_T0 = 384.05, S24_T1 = 414.38;
export const S24_DUR = S24_T1 - S24_T0;
const NEVER = 1e9;
const T = {
  aur: 384.05, charles: 384.53, ek: 385.22, galti: 385.45, karta: 385.82, wo: 386.71, peter: 386.84, khatm: 387.33, karne: 387.64,
  bajaye: 388.02, kuch: 388.35, saal: 388.6, liye: 389.18, poland: 389.32, chala: 389.74, jaata: 389.94, peter2: 390.25, dost: 391.02,
  raja: 391.33, ladne: 391.89, peter3: 392.53, waqt: 393.29, ekek: 393.8, din: 394.49, istemal: 394.78, hai3: 395.53,
  y1703: 396.2, uski: 397.16, sena: 397.49, neva: 397.85, nadi: 398.29, muhane: 398.67, tak: 399.05, pahunch: 399.18,
  baltic: 399.93, kinare: 400.53, wahan: 401.29, daldal: 401.73, beech: 402.42, peter4: 402.71, ek4: 403.35, kila: 403.58,
  daalta: 403.85, yahi: 404.73, kila2: 405.02, aage: 405.31, chal: 405.76, banta: 406.07, saint: 406.64, pburg: 407.16,
  russia: 408.04, nayi: 408.68, rajdhani: 409.02, pehli: 409.84, baar: 410.44, baltic2: 410.71, par: 411.42, russia2: 411.73,
  apni: 412.38, khidki: 412.82, y1708: 413.78,
};
const CLIP0 = 401.15, CLIP1 = 403.45;
const POP0 = 404.55, POP1 = 409.7;
const NARVA: [number, number] = [28.2, 59.38], MOS: [number, number] = [37.62, 55.75], WAR: [number, number] = [21.01, 52.23];
const FORT: [number, number] = [30.316, 59.95];

// prettier-ignore
const KEYS: CK[] = [
  K(384.05, 37.4, 55.9, 2200, 36),    // where scene 23 ended: Moscow
  K(386.3, 30.0, 56.2, 2900, 31),     // pull out: Narva, Moscow and Poland on one board
  K(388.9, 28.5, 55.4, 3000, 31),
  K(391.9, 25.0, 54.0, 2700, 33),     // Charles in Poland
  K(394.0, 31.0, 58.0, 2600, 33),     // back north: Peter's arrow climbs to the Neva
  K(396.2, 30.7, 59.85, 900, 37),
  K(397.6, 30.64, 59.87, 135, 42),    // the Neva, end to end
  K(399.2, 30.45, 59.91, 130, 43),
  K(400.9, 29.6, 59.9, 900, 39),      // the Baltic coast
  K(401.3, 30.3, 59.94, 320, 43),     // dive into the marsh (clip)
  K(403.5, 30.33, 59.95, 170, 44),
  K(404.6, 30.32, 59.95, 150, 45),    // the fort: pop-up
  K(409.7, 30.2, 59.93, 260, 42),
  K(410.6, 29.7, 59.9, 900, 38),      // a window onto the Baltic
  K(413.2, 28.0, 59.5, 2100, 34),
  K(414.38, 28.4, 59.1, 2600, 33),
];

const GHOST = curve([NARVA, [31.5, 58.6], [34.5, 57.0], MOS], 8);
const CHARLES = curve([NARVA, [26.0, 58.6], [24.6, 57.4], [24.1, 56.95], [23.0, 55.3], [21.9, 53.6], WAR, [20.5, 51.0], [19.94, 50.06]], 8);
const PETER = curve([MOS, [35.0, 57.0], [33.0, 58.0], [31.27, 58.52], [31.2, 59.3], [31.03, 59.95]], 8);
const NEVA = curve([[31.03, 59.95], [30.97, 59.9], [30.87, 59.85], [30.76, 59.785], [30.6, 59.82], [30.51, 59.86], [30.48, 59.9], [30.46, 59.94], [30.39, 59.955], [30.33, 59.95], [30.22, 59.94]], 6);
const GULF = curve([[30.2, 59.93], [29.3, 59.95], [28.3, 60.0], [27.0, 59.95], [25.5, 59.75], [24.0, 59.55], [22.8, 59.4], [21.0, 59.2]], 6);

/** a day calendar: pages tear off faster and faster, 1 Jan 1702 → 1 May 1703 */
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const dayOf = (n: number) => { const d = new Date(Date.UTC(1702, 0, 1) + n * 864e5); return { d: d.getUTCDate(), m: MON[d.getUTCMonth()], y: d.getUTCFullYear() }; };
const DAYS = 485; // 1 Jan 1702 → 1 May 1703
const Page: React.FC<{ n: number; style?: React.CSSProperties; last?: boolean }> = ({ n, style, last }) => {
  const { d, m, y } = dayOf(n);
  return (
    <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: '#f4efe4', overflow: 'hidden', boxShadow: '0 10px 28px rgba(0,0,0,0.55)', ...style }}>
      <div style={{ height: 78, background: last ? COL.russia : '#2a2d33', color: '#fff', textAlign: 'center', fontFamily: EN, fontWeight: 900, fontSize: 34, letterSpacing: 6, lineHeight: '80px' }}>{m} {y}</div>
      <div style={{ textAlign: 'center', fontFamily: EN, fontWeight: 900, fontSize: 170, lineHeight: '210px', color: last ? COL.russia : '#1b1d21' }}>{d}</div>
    </div>
  );
};
const Calendar: React.FC<{ t: number; a: number; b: number; o: number }> = ({ t, a, b, o }) => {
  if (o <= 0) return null;
  const u = clamp01((t - a) / (b - a));
  const pages = 46; // visible tears
  const p = pages * Math.pow(u, 1.6);
  const i = Math.min(pages, Math.floor(p)), fr = p - i;
  const day = (k: number) => Math.round(DAYS * Math.pow(k / pages, 1.3));
  const done = i >= pages;
  return (
    <div style={{ position: 'absolute', left: 1330, top: 250, width: 330, height: 300, opacity: o, transform: `scale(${back(clamp01((t - a + 0.3) / 0.35))})`, perspective: 900 }}>
      <div style={{ position: 'absolute', left: 40, right: 40, top: -16, height: 26, display: 'flex', justifyContent: 'space-between' }}>
        {[0, 1, 2, 3].map((k) => <div key={k} style={{ width: 12, height: 30, borderRadius: 6, background: '#999', boxShadow: '0 2px 3px #000' }} />)}
      </div>
      <Page n={day(Math.min(pages, i + 1))} last={i + 1 >= pages} />
      {!done && <Page n={day(i)} style={{ transformOrigin: '50% 0%', transform: `rotateX(${fr * 115}deg) translateY(${-fr * 30}px)`, opacity: 1 - fr * 0.9 }} />}
    </div>
  );
};

/** the star fort on Hare Island: six bastions, drawn in code */
const Fort: React.FC<{ x: number; y: number; k: number; o: number }> = ({ x, y, k, o }) => {
  if (o <= 0) return null;
  const pts: string[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2, r = i % 2 === 0 ? 74 : 46;
    pts.push(`${(Math.cos(a) * r * 1.35).toFixed(1)},${(Math.sin(a) * r * 0.8).toFixed(1)}`);
  }
  return (
    <svg width={260} height={180} viewBox="-130 -90 260 180" style={{ position: 'absolute', left: x - 130, top: y - 90, opacity: o, transform: `scale(${0.3 + 0.7 * back(k)})`, overflow: 'visible' }}>
      <polygon points={pts.join(' ')} fill="rgba(215,38,61,0.55)" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      <polygon points={pts.join(' ')} fill="none" stroke={COL.russia} strokeWidth={2} transform="scale(0.72)" />
      <path d="M0 -26 L0 -62 M0 -62 L22 -55 L0 -48" stroke="#fff" strokeWidth={3} fill="#fff" />
      <circle r={110 * clamp01(k * 1.4)} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - clamp01(k * 1.4)} />
    </svg>
  );
};

/** a window opening on the Baltic: two shutters swing out and light falls west over the gulf */
const Window: React.FC<{ x: number; y: number; t: number; t0: number; open: number; o: number }> = ({ x, y, t, t0, open, o }) => {
  if (o <= 0) return null;
  const k = back(clamp01((t - t0) / 0.4));
  const s = inOut(clamp01(open));
  return (
    <div style={{ position: 'absolute', left: x - 90, top: y - 250, width: 180, height: 220, opacity: o, transform: `scale(${0.5 + 0.5 * k})`, transformOrigin: '50% 100%', perspective: 700 }}>
      {/* light spilling west over the sea */}
      <div style={{ position: 'absolute', right: 90, top: 30, width: 1100 * s, height: 160, background: 'linear-gradient(270deg, rgba(255,210,63,0.55), rgba(255,210,63,0))', clipPath: 'polygon(0 0, 100% 40%, 100% 60%, 0 100%)', mixBlendMode: 'screen' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 8, background: `rgba(255,214,120,${0.25 + 0.6 * s})`, border: '8px solid #5b3a1e', boxShadow: `0 0 ${60 * s}px rgba(255,210,63,0.8), 0 12px 26px rgba(0,0,0,0.7)` }} />
      <div style={{ position: 'absolute', left: 82, top: 0, width: 16, height: 220, background: '#5b3a1e', opacity: 1 - s }} />
      {[0, 1].map((side) => (
        <div key={side} style={{ position: 'absolute', top: 0, width: 90, height: 220, left: side ? 90 : 0, transformOrigin: side ? '100% 50%' : '0% 50%', transform: `rotateY(${(side ? 1 : -1) * 112 * s}deg)`,
          background: 'linear-gradient(180deg, #8a5a2e, #6b4322)', border: '5px solid #4a2d14', boxSizing: 'border-box' }}>
          <div style={{ position: 'absolute', left: 14, right: 14, top: 20, height: 80, border: '4px solid #4a2d14' }} />
          <div style={{ position: 'absolute', left: 14, right: 14, top: 116, height: 80, border: '4px solid #4a2d14' }} />
        </div>
      ))}
    </div>
  );
};

export const S24: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S24_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, t > 395.5 && t < 410 ? 0.2 : 0.5);

  // close in on the Neva the fills thin out so the marsh and the river show through
  const zf = clamp01((c.mpp - 300) / 900);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.12 + 0.38 * zf, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.12 + 0.38 * zf, line: 0.85 },
    { rings: GEO.plc1700, col: COL_ALLY, o: 0.45, hatch: true, line: 0.85 },
  ];
  const lines: LineSpec[] = [
    { ring: GHOST, f: clamp01((t - T.peter) / 0.7), col: COL_SE, w: 9, dash: '26 18', head: true, o: win(t, T.peter - 0.1, T.bajaye + 0.5, 0.1, 0.4) },
    { ring: CHARLES, f: inOut(clamp01((t - T.kuch) / 1.6)), col: COL_SE, w: 13, head: true, glow: true, o: win(t, T.kuch - 0.1, T.peter3 + 0.6, 0.1, 0.5) },
    { ring: PETER, f: inOut(clamp01((t - T.waqt) / 2.0)), col: COL.russia, w: 12, head: true, glow: true, o: win(t, T.waqt - 0.1, T.y1703 + 0.8, 0.1, 0.5) },
    { ring: NEVA, f: inOut(clamp01((t - T.neva + 0.1) / 0.9)), col: '#7fd3ff', w: 10, glow: true, o: win(t, T.neva - 0.2, CLIP0, 0.1, 0.3) },
    { ring: NEVA, f: inOut(clamp01((t - T.sena) / 1.7)), col: COL.russia, w: 6, head: true, o: win(t, T.sena - 0.1, T.kinare, 0.1, 0.4) },
    { ring: GULF, f: inOut(clamp01((t - T.baltic + 0.1) / 0.8)), col: COL.gold, w: 9, glow: true, head: true, o: win(t, T.baltic - 0.2, CLIP0, 0.1, 0.25) },
  ];

  const ghostMid = projLL(c, 33.2, 57.7);
  const xK = clamp01((t - T.bajaye + 0.05) / 0.25);
  const war = projLL(c, ...WAR), fort = projLL(c, ...FORT), mouth = projLL(c, 30.25, 59.94);
  const chK = clamp01((t - T.charles + 0.15) / 0.45);
  const chO = win(t, T.charles - 0.15, T.wo + 0.1, 0.2, 0.35);
  const swO = win(t, T.ladne - 0.15, T.peter3 + 0.4, 0.15, 0.3);
  const calO = win(t, T.peter3 + 0.2, T.y1703 + 0.1, 0.25, 0.35);
  const fortK = clamp01((t - T.kila + 0.1) / 0.45);
  const year = yearAt([[S24_T0, 1701], [T.y1703 - 0.1, 1703], [T.y1708, 1708]], t, 0.6);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* Charles makes a mistake */}
      {chO > 0 && (
        <div style={{ position: 'absolute', left: 150, top: 200, width: 250, height: 250, opacity: chO, transform: `translateY(${(1 - inOut(chK)) * 50}px) scale(${0.6 + 0.4 * back(chK)})` }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 125, background: '#1a1e25', border: `6px solid ${COL_SE}`, boxShadow: '0 0 30px rgba(242,193,78,0.5), 0 14px 30px rgba(0,0,0,0.7)' }} />
          <div style={{ position: 'absolute', left: 9, top: 9, width: 232, height: 232, borderRadius: 116, overflow: 'hidden' }}>
            <Img src={staticFile(IMG('25'))} style={{ position: 'absolute', width: 1845, left: -806, top: 20, filter: 'contrast(1.05) saturate(0.85)' }} />
          </div>
          <div style={{ position: 'absolute', left: -80, right: -80, top: 256, textAlign: 'center' }}>
            <div style={{ display: 'inline-block', padding: '5px 20px 3px', borderRadius: 8, background: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 42, lineHeight: 1.05, color: '#111' }}>चार्ल्स XII</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: '#444' }}>KING OF SWEDEN</div>
            </div>
            <div style={{ marginTop: 6, fontFamily: EN, fontSize: 13, color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 6px #000' }}>AI illustration</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['चार्ल्स', T.charles], ['एक', T.ek], ['ग़लती', T.galti], ['करता', T.karta], ['है', T.karta + 0.29]]} y={70} size={104} hl={[2]} hlCol={COL.russia} out={T.wo - 0.05} en="THEN CHARLES MAKES A MISTAKE" enAt={T.galti + 0.1} />

      {/* aimed at Peter, crossed out */}
      <Pin c={c} lon={NARVA[0]} lat={NARVA[1]} o={win(t, S24_T0 + 1.2, T.peter3, 0.4, 0.4)} hi="नार्वा" en="NARVA" size={26} side="r" />
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, S24_T0, T.peter3 + 0.6, 0.01, 0.4)} hi="मॉस्को" en="MOSCOW" size={28} side="r" />
      {xK > 0 && (
        <svg width={140} height={140} style={{ position: 'absolute', left: ghostMid.x - 70, top: ghostMid.y - 70, opacity: win(t, T.bajaye - 0.05, T.bajaye + 0.6, 0.05, 0.35) }}>
          <path d={`M24 24 L${24 + 92 * clamp01(xK * 2)} ${24 + 92 * clamp01(xK * 2)}`} stroke={COL.russia} strokeWidth={16} strokeLinecap="round" />
          {xK > 0.5 && <path d={`M116 24 L${116 - 92 * clamp01(xK * 2 - 1)} ${24 + 92 * clamp01(xK * 2 - 1)}`} stroke={COL.russia} strokeWidth={16} strokeLinecap="round" />}
        </svg>
      )}
      <Words t={t} words={[['पीटर', T.peter], ['को', T.khatm - 0.13], ['ख़त्म', T.khatm], ['करने', T.karne], ['के', T.karne + 0.27], ['बजाय', T.bajaye]]} y={70} size={100} hl={[2]} hlCol={COL_SE} out={T.kuch - 0.05} en="INSTEAD OF FINISHING PETER OFF" enAt={T.bajaye} />

      {/* into Poland, against Peter's ally */}
      <Pin c={c} lon={WAR[0]} lat={WAR[1]} o={win(t, T.poland, T.peter3 + 0.4, 0.3, 0.3)} hi="ऑगस्टस II" en="KING OF POLAND · PETER'S ALLY" size={28} side="l" col={COL_ALLY} />
      {swO > 0 && (
        <svg width={130} height={130} style={{ position: 'absolute', left: war.x - 65, top: war.y - 170, opacity: swO, transform: `scale(${back(clamp01((t - T.ladne + 0.15) / 0.3))})` }}>
          <circle cx={65} cy={65} r={52} fill="rgba(12,14,18,0.8)" stroke="#fff" strokeWidth={4} />
          <path d="M36 36 L94 94 M94 36 L36 94" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <path d="M31 50 L50 31 M80 31 L99 50" stroke={COL.gold} strokeWidth={6} strokeLinecap="round" />
        </svg>
      )}
      <Stat value="1701–06" hi="पोलैंड में" en="CHARLES FIGHTS IN POLAND" o={win(t, T.saal, T.peter3, 0.3, 0.3)} pop={(t - T.saal) / 0.35} x={60} y={300} anchor="r" size={64} />
      <Words t={t} words={[['कुछ', T.kuch], ['साल', T.saal], ['के', T.saal + 0.35], ['लिए', T.liye], ['पोलैंड', T.poland], ['चला', T.chala], ['जाता', T.jaata]]} y={70} size={100} hl={[4]} hlCol={COL_ALLY} out={T.peter2 - 0.05} en="OFF TO POLAND FOR A FEW YEARS" enAt={T.poland + 0.1} />
      <Words t={t} words={[['पीटर', T.peter2], ['के', T.dost - 0.15], ['दोस्त', T.dost], ['राजा', T.raja], ['से', T.ladne - 0.14], ['लड़ने', T.ladne]]} y={70} size={100} hl={[2, 3]} hlCol={COL_ALLY} out={T.peter3 - 0.05} en="TO FIGHT PETER'S FRIEND, THE KING OF POLAND" enAt={T.raja} />

      {/* every day used */}
      <Calendar t={t} a={T.peter3 + 0.3} b={T.hai3 + 0.1} o={calO} />
      <Words t={t} words={[['पीटर', T.peter3], ['इस', T.peter3 + 0.52], ['वक़्त', T.waqt], ['का', T.waqt + 0.29], ['एक-एक', T.ekek], ['दिन', T.din], ['इस्तेमाल', T.istemal], ['करता', T.istemal + 0.44], ['है', T.hai3]]} y={70} size={92} hl={[4, 5]} hlCol={COL.russia} out={T.y1703 - 0.05} en="PETER USES EVERY SINGLE DAY OF IT" enAt={T.din} />

      {/* 1703: down the Neva to the sea */}
      <Words t={t} words={[['1703', T.y1703], ['में', T.y1703 + 0.62], ['उसकी', T.uski], ['सेना', T.sena]]} y={70} size={104} hl={[0]} hlCol={COL.gold} out={T.neva - 0.05} en="1703: HIS ARMY" enAt={T.sena} />
      <Words t={t} words={[['नेवा', T.neva], ['नदी', T.nadi], ['के', T.muhane - 0.14], ['मुहाने', T.muhane], ['तक', T.tak]]} y={70} size={104} hl={[0, 3]} hlCol="#7fd3ff" out={T.baltic - 0.05} en="REACHES THE MOUTH OF THE NEVA" enAt={T.muhane + 0.1} />
      {/* reached: rings pulse out of the mouth */}
      {t > T.pahunch - 0.1 && t < T.kinare + 0.6 && [0, 1, 2].map((k) => {
        const u = clamp01((t - T.pahunch + 0.1 - k * 0.22) / 0.9);
        return u > 0 && u < 1 ? <div key={k} style={{ position: 'absolute', left: mouth.x - 30 - 110 * u, top: mouth.y - 30 - 110 * u, width: 60 + 220 * u, height: 60 + 220 * u, borderRadius: '50%', border: `${6 - 4 * u}px solid ${COL.russia}`, opacity: 1 - u }} /> : null;
      })}
      <Pin c={c} lon={30.22} lat={59.94} o={win(t, T.muhane - 0.1, T.kinare + 0.5, 0.3, 0.3)} hi="नेवा का मुहाना" en="MOUTH OF THE NEVA" size={26} side="l" />
      <Words t={t} words={[['बाल्टिक', T.baltic], ['के', T.baltic + 0.43], ['किनारे', T.kinare]]} y={70} size={110} hl={[0]} hlCol={COL.gold} out={CLIP0 + 0.1} en="ON THE BALTIC SHORE" enAt={T.kinare} />

      {/* into the marsh: piles going in */}
      <Clip T0={S24_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V09.mp4" from={1.4} enter="dive" exit="dive" ax={mouth.x} ay={mouth.y} tilt={c.tilt} grade="contrast(1.05) saturate(0.88)" />
      <Words t={t} words={[['वहाँ', T.wahan], ['दलदल', T.daldal], ['के', T.beech - 0.13], ['बीच', T.beech]]} y={70} size={100} hl={[1]} out={T.peter4 - 0.05} en="THERE, IN THE MIDDLE OF A MARSH" enAt={T.daldal + 0.1} />
      <Words t={t} words={[['पीटर', T.peter4], ['एक', T.ek4], ['किला', T.kila], ['डालता', T.daalta], ['है', T.daalta + 0.35]]} y={70} size={100} hl={[2]} hlCol={COL.russia} out={POP0 + 0.1} en="PETER LAYS DOWN A FORT · MAY 1703" enAt={T.kila + 0.1} />
      <Fort x={fort.x} y={fort.y} k={fortK} o={win(t, T.kila - 0.1, POP0 + 0.2, 0.1, 0.2) + win(t, POP1, NEVER, 0.3, 0.1)} />
      <Pin c={c} lon={FORT[0]} lat={FORT[1]} o={win(t, T.kila + 0.2, POP0, 0.3, 0.2)} hi="पीटर-पॉल किला" en="PETER AND PAUL FORTRESS" size={26} side="r" />

      {/* St Petersburg */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={fort.x} ay={fort.y} tilt={c.tilt} push={0.06} truck={0.9} fx="rain" fxAmt={0.5}
        grade="contrast(1.05) saturate(0.85) brightness(0.97)"
        layers={[
          { src: PLATE('26'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('27'), x: -110, y: 300, w: 1300, depth: 120 },
        ]}
        title={{ hi: 'सेंट पीटर्सबर्ग', en: 'ST PETERSBURG · FOUNDED 1703', x: 1010, y: 90, at: T.saint, size: 104 }} />
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          <Words t={t} words={[['यही', T.yahi], ['किला', T.kila2], ['आगे', T.aage], ['चलकर', T.chal], ['बनता', T.banta], ['है', T.banta + 0.31]]} y={880} size={76} hl={[1]} out={T.saint - 0.05} en="THIS FORT WOULD BECOME" enAt={T.banta} />
          <Words t={t} words={[['रूस', T.russia], ['की', T.russia + 0.46], ['नई', T.nayi], ['राजधानी', T.rajdhani]]} y={880} size={80} hl={[2, 3]} hlCol={COL.gold} out={POP1 - 0.05} en="RUSSIA'S NEW CAPITAL (FROM 1712)" enAt={T.rajdhani + 0.1} />
        </>
      )}
      <AiTag o={win(t, CLIP0 + 0.2, CLIP1, 0.3, 0.3) + win(t, POP0 + 0.2, POP1, 0.3, 0.3)} text={t < CLIP1 + 0.3 ? 'VIDEO' : 'IMAGE'} />

      {/* a window on the Baltic */}
      <Window x={fort.x} y={fort.y} t={t} t0={T.pehli} open={(t - T.khidki + 0.25) / 0.6} o={win(t, T.pehli - 0.05, NEVER, 0.3, 0.1) * (1 - clamp01((t - T.y1708) / 0.5) * 0.6)} />
      <Words t={t} words={[['पहली', T.pehli], ['बार', T.baar], ['बाल्टिक', T.baltic2], ['पर', T.par], ['रूस', T.russia2], ['की', T.russia2 + 0.45], ['अपनी', T.apni], ['खिड़की', T.khidki]]} y={70} size={92} hl={[2, 7]} hlCol={COL.gold} out={T.y1708 - 0.05} en="FOR THE FIRST TIME, RUSSIA'S OWN WINDOW ON THE BALTIC" enAt={T.khidki} />

      <YearTag v={year} o={win(t, S24_T0, T.peter3 + 0.3, 0.01, 0.3) + win(t, T.y1703 - 0.2, CLIP0, 0.3, 0.2) + win(t, POP1 + 0.2, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s23_end.jpg" t={t} t0={S24_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · fort and window drawn for illustration`} />
    </AbsoluteFill>
  );
};
