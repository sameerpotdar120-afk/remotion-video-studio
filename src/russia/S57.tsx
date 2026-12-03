import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { Face } from './S25';
import { PAUL } from './S39';

/** Scene 57 (19:13.49–19:33.87): "Aur har kadam ke saath, Russia ki sarhad ek desh ke kareeb aati ja rahi thi: Bharat, jahan
 * us waqt Britain ka raaj tha. London mein dar badh gaya tha: kahin Russia ka agla nishaana Bharat to nahi? Wahi sapna jo
 * Paul ne 1801 mein dekha tha. Asia par Russia aur Britain ki is kheenchtaan ko kehte hain: The Great Game."
 * Each step south pops a dated pin (Khiva 1873, Geok Tepe 1881, Merv 1884) → the camera drops to show Afghanistan and,
 * beyond it, India (British India in its 1914 colour, India's official boundary in white) → "British Raj" → London's fear
 * gauge climbs → a red arrow and a target ring on India, "?" → Paul's 1801 route comes back as a sepia ghost with his
 * medallion → a rope across Afghanistan, Russia's knight pulling north, Britain's pulling south → "THE GREAT GAME". */
export const S57_T0 = 1153.49, S57_T1 = 1173.87;
export const S57_DUR = S57_T1 - S57_T0;
const T = {
  har: 1153.95, kadam: 1154.22, saath: 1154.73, russia: 1155.24, sarhad: 1155.73, desh: 1156.53, kareeb: 1156.95, bharat: 1158.05,
  jahan: 1159.2, britain: 1160.02, raj: 1160.56, london: 1160.96, dar: 1161.95, badh: 1162.24, kahin: 1163.08, agla: 1163.9,
  nishana: 1164.26, bharat2: 1164.72, nahi: 1165.38, wahi: 1165.8, sapna: 1166.07, paul: 1166.67, y1801: 1167.22, dekha: 1168.35,
  asia: 1168.78, russia3: 1169.87, britain2: 1170.6, kheench: 1171.35, kehte: 1172.04, the: 1172.76, great: 1172.84, game: 1173.28,
};
const NEVER = 99999;
const STEPS: [number, number, string, string, string][] = [[60.36, 41.38, 'ख़ीवा', 'KHIVA', '1873'], [57.97, 38.15, 'गेओक टेपे', 'GEOK TEPE', '1881'], [61.83, 37.6, 'मर्व', 'MERV', '1884']];
const DELHI: [number, number] = [77.2, 28.6], MERV: [number, number] = [61.83, 37.6];
const AFG = curve([[61.0, 35.6], [62.5, 35.3], [64.5, 36.3], [65.6, 37.5], [67.8, 37.2], [69.5, 37.6], [71.4, 36.9], [74.5, 37.1], [71.6, 36.4], [71.0, 35.0], [69.5, 34.0], [70.0, 33.2], [69.3, 31.9], [66.4, 29.9], [62.5, 29.4], [60.9, 29.8], [61.6, 31.4], [60.8, 33.5], [61.0, 35.6]], 4);
const AIM = curve([[62.6, 36.6], [66.5, 33.5], [71.0, 30.5], [75.6, 29.0]], 24);
const PLAN = curve([[48.6, 51.9], [55.1, 51.77], [60.36, 41.38], [64.42, 39.77], [72.23, 33.89], [74.5, 31.0]], 8);

// prettier-ignore
const KEYS: CK[] = [
  K(1153.49, 66.5, 38.8, 3200, 30),   // where scene 56 ended
  K(1155.2, 63.0, 39.4, 3400, 30),    // the steps south
  K(1157.2, 69.5, 31.5, 4500, 29),    // Afghanistan, and India beyond it
  K(1160.8, 70.5, 31.0, 4400, 29),
  K(1163.0, 69.0, 33.6, 4700, 29),    // the target
  K(1165.5, 68.6, 34.0, 4600, 29),
  K(1166.7, 63.0, 40.5, 7300, 28),    // Paul's 1801 route
  K(1168.6, 63.5, 40.2, 7100, 28),
  K(1169.8, 68.8, 35.0, 2900, 30),    // the tug of war over Afghanistan
  K(1173.87, 68.8, 34.9, 2750, 30),
];

export const Knight: React.FC<{ x: number; y: number; col: string; o: number; s?: number; flip?: boolean }> = ({ x, y, col, o, s = 1, flip }) => (o <= 0 ? null : (
  <svg width={110} height={130} viewBox="0 0 110 130" style={{ position: 'absolute', left: x - 55 * s, top: y - 120 * s, width: 110 * s, height: 130 * s, opacity: o, transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.7))' }}>
    <path d="M22 120 L88 120 L84 104 L26 104 Z" fill={col} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    <path d="M32 104 Q30 78 44 62 Q34 60 24 66 Q16 60 20 50 Q34 30 46 22 L44 10 L56 18 Q78 22 84 48 Q90 74 80 104 Z" fill={col} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    <circle cx={50} cy={36} r={4} fill="#fff" />
  </svg>
));

export const S57: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S57_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const indO = clamp01((t - T.bharat + 0.2) / 0.5);
  const afgO = win(t, T.desh - 0.2, NEVER, 0.4, 0.1);

  const fills: FillSpec[] = [
    { rings: GEO.era['1881'], col: COL.russia, o: 0.12 + 0.4 * zf, line: 0.8 },
    { rings: GEO.british_india1914, col: COL.bi1914, o: 0.55 * indO, line: 0, wipe: { lon: DELHI[0], lat: DELHI[1], g: clamp01((t - T.bharat + 0.2) / 0.9), R: 4e6 } },
    { rings: GEO.india, col: COL.india, o: 0.0, line: 1.1 * indO },
    { rings: [AFG], col: '#6f8fa8', o: 0.45 * afgO, line: 1.0 * afgO },
  ];
  const lines: LineSpec[] = [
    { ring: AIM, f: inOut(clamp01((t - T.agla + 0.2) / 0.9)), col: COL.russia, w: 16, head: true, glow: true, o: win(t, T.agla - 0.2, T.wahi + 0.2, 0.1, 0.4) },
    { ring: PLAN, f: inOut(clamp01((t - T.sapna + 0.1) / 1.3)), col: '#d9b98a', w: 8, dash: '16 12', head: true, o: win(t, T.sapna - 0.1, T.asia + 0.4, 0.2, 0.5) },
  ];
  const del = projLL(c, ...DELHI), mer = projLL(c, ...MERV);
  const ru = projLL(c, 66.8, 39.6), br = projLL(c, 71.2, 31.0);   // ends of the rope
  const tug = Math.sin((t - T.kheench) * 5.5) * 14 * clamp01((t - T.kheench + 0.3) / 0.4);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* every step south */}
      {STEPS.map(([lo, la, hi, en, yr], i) => { const at = T.har + 0.33 * i, o = win(t, at - 0.05, T.bharat, 0.2, 0.4), k = clamp01((t - at + 0.05) / 0.3), p = projLL(c, lo, la); return o > 0 ? (
        <React.Fragment key={i}>
          <Pin c={c} lon={lo} lat={la} o={o} hi={hi} en={en} size={26} side={i === 1 ? 'l' : 'r'} col={COL.gold} />
          <div style={{ position: 'absolute', left: p.x - 50, top: p.y - 50, width: 100, height: 100, borderRadius: 50, border: `4px solid ${COL.gold}`, opacity: o * (1 - k), transform: `scale(${0.3 + k})` }} />
          <div style={{ position: 'absolute', left: p.x + (i === 1 ? -24 : 24), top: p.y + 22, transform: `translateX(${i === 1 ? -100 : 0}%) scale(${back(k)})`, opacity: o, padding: '0 10px', borderRadius: 6, background: COL.russia, fontFamily: NUM, fontSize: 28, color: '#fff' }}>{yr}</div>
        </React.Fragment>) : null; })}
      <Words t={t} words={[['और', 1153.49], ['हर', T.har], ['कदम', T.kadam], ['के', 1154.53], ['साथ', T.saath]]} y={70} size={120} hl={[2]} out={T.russia - 0.1} en="AND WITH EVERY STEP" enAt={T.kadam} />
      <Words t={t} words={[['रशिया', T.russia], ['की', 1155.58], ['सरहद', T.sarhad], ['एक', 1156.09], ['देश', T.desh], ['के', 1156.78], ['करीब', T.kareeb], ['आती', 1157.33], ['जा', 1157.55], ['रही', 1157.69], ['थी', 1157.87]]} y={70} size={92} hl={[2, 6]} out={T.bharat - 0.1} en="RUSSIA'S BORDER CREPT CLOSER TO ONE COUNTRY" enAt={T.kareeb} />

      {/* Afghanistan in between; India beyond */}
      <MapLabel c={c} lon={65.2} lat={33.3} hi="अफ़ग़ानिस्तान" en="AFGHANISTAN" size={34} col="#fff" o={win(t, T.desh, T.sapna, 0.3, 0.3) + win(t, T.asia, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={78.5} lat={23.5} hi="भारत" en="INDIA" size={60} col="#fff" o={win(t, T.bharat, T.sapna, 0.25, 0.3) + win(t, T.asia, T.the, 0.3, 0.2)} />
      {(() => { const o = win(t, T.britain - 0.1, T.kahin, 0.25, 0.3), p = projLL(c, 79.5, 20.0); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * back(clamp01((t - T.britain + 0.1) / 0.35))})`, opacity: o, padding: '6px 20px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.86)', border: `3px solid ${COL.eic}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <svg width={54} height={34} viewBox="0 0 54 34" style={{ display: 'block', margin: '0 auto 2px' }}><path d="M4 30 L8 8 L18 18 L27 4 L36 18 L46 8 L50 30 Z" fill={COL.gold} stroke="#6b4a10" strokeWidth={2} /></svg>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff', lineHeight: 1.1 }}>ब्रिटेन का राज</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.eic }}>BRITISH RULE</div>
        </div>) : null; })()}
      <Words t={t} words={[['भारत', T.bharat]]} y={70} size={150} hl={[0]} hlCol={COL.india} out={T.jahan - 0.1} en="INDIA" enAt={T.bharat + 0.1} />
      <Words t={t} words={[['जहाँ', T.jahan], ['उस', 1159.55], ['वक़्त', 1159.71], ['ब्रिटेन', T.britain], ['का', 1160.38], ['राज', T.raj], ['था', 1160.75]]} y={70} size={110} hl={[3, 5]} hlCol={COL.eic} out={T.london - 0.1} en="WHERE BRITAIN RULED AT THE TIME" enAt={T.britain} />

      {/* London's fear */}
      {(() => { const o = win(t, T.london - 0.1, T.wahi, 0.3, 0.35), g = inOut(clamp01((t - T.dar + 0.1) / 1.2)); return o > 0 ? (
        <div style={{ position: 'absolute', left: 90, top: 250, width: 330, opacity: o, transform: `translateX(${(1 - back(clamp01((t - T.london + 0.1) / 0.4))) * -200}px)`, padding: '14px 18px 12px', borderRadius: 14, background: 'rgba(8,10,14,0.88)', border: `3px solid ${COL.eic}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>लंदन</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.eic, marginBottom: 6 }}>LONDON</div>
          <svg width={260} height={150} viewBox="0 0 260 150">
            <path d="M30 130 A100 100 0 0 1 230 130" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={22} />
            <path d="M30 130 A100 100 0 0 1 230 130" fill="none" stroke={COL.russia} strokeWidth={22} pathLength={1} strokeDasharray={`${g} 1`} />
            <line x1={130} y1={130} x2={130 + 86 * Math.cos(Math.PI * (1 - g))} y2={130 - 86 * Math.sin(Math.PI * (1 - g))} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            <circle cx={130} cy={130} r={10} fill="#fff" />
          </svg>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: COL.russia, marginTop: -6 }}>डर</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#fff' }}>FEAR</div>
        </div>) : null; })()}
      <Words t={t} words={[['लंदन', T.london], ['में', 1161.73], ['डर', T.dar], ['बढ़', T.badh], ['गया', 1162.4], ['था', 1162.67]]} y={70} size={120} hl={[0, 2]} hlCol={COL.russia} out={T.kahin - 0.1} en="FEAR GREW IN LONDON" enAt={T.dar} />

      {/* is India the next target? */}
      <Pin c={c} lon={MERV[0]} lat={MERV[1]} o={win(t, T.agla - 0.3, T.wahi, 0.3, 0.3)} hi="मर्व" en="MERV · 1884" size={24} side="l" col={COL.gold} />
      {(() => { const o = win(t, T.nishana - 0.1, T.wahi + 0.1, 0.25, 0.3), k = clamp01((t - T.nishana + 0.1) / 0.5), r = 150 - 60 * inOut(k); return o > 0 ? (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}>
          <g transform={`translate(${del.x} ${del.y}) rotate(${40 * (1 - k)})`}>
            <circle r={r} fill="none" stroke={COL.russia} strokeWidth={6} />
            <circle r={r * 0.55} fill="none" stroke={COL.russia} strokeWidth={4} />
            {[0, 90, 180, 270].map((a) => <line key={a} x1={r * 0.7} x2={r * 1.25} transform={`rotate(${a})`} stroke={COL.russia} strokeWidth={6} strokeLinecap="round" />)}
          </g>
          <text x={del.x + r + 30} y={del.y + 30} fontFamily={NUM} fontSize={110} fill="#fff" opacity={clamp01((t - T.nahi + 0.1) / 0.2)} style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 10 }}>?</text>
        </svg>) : null; })()}
      <Words t={t} words={[['कहीं', T.kahin], ['रशिया', 1163.4], ['का', 1163.74], ['अगला', T.agla], ['निशाना', T.nishana], ['भारत', T.bharat2], ['तो', 1165.28], ['नहीं?', T.nahi]]} y={70} size={100} hl={[4, 5]} hlCol={COL.russia} out={T.wahi - 0.08} en="WAS INDIA RUSSIA'S NEXT TARGET?" enAt={T.nishana} />

      {/* Paul's dream of 1801 */}
      {(() => { const o = win(t, T.paul - 0.2, T.asia + 0.2, 0.3, 0.4), p = projLL(c, 48.6, 51.9); return o > 0 ? (
        <>
          <div style={{ position: 'absolute', inset: 0, filter: 'sepia(0.7)' }}>
            <Face x={p.x - 170} y={p.y + 10} r={88} src={IMG('46')} w={PAUL.w} l={PAUL.l} tp={PAUL.tp} ring="#d9b98a" o={o} k={clamp01((t - T.paul + 0.2) / 0.5)} />
          </div>
          <div style={{ position: 'absolute', left: p.x - 170, top: p.y + 110, transform: `translateX(-50%) scale(${back(clamp01((t - T.y1801 + 0.1) / 0.3))})`, opacity: o, padding: '2px 14px', borderRadius: 8, background: '#d9b98a', fontFamily: NUM, fontSize: 40, color: '#1d1a14' }}>पॉल · 1801</div>
        </>) : null; })()}
      <Words t={t} words={[['वही', T.wahi], ['सपना', T.sapna], ['जो', 1166.49], ['पॉल', T.paul], ['ने', 1167.0], ['1801', T.y1801], ['में', 1168.07], ['देखा', T.dekha], ['था', 1168.58]]} y={70} size={100} hl={[1, 3, 5]} hlCol="#d9b98a" out={T.asia - 0.1} en="THE SAME DREAM PAUL HAD IN 1801" enAt={T.paul} />

      {/* the tug of war: The Great Game */}
      {(() => { const o = win(t, T.russia3 - 0.2, NEVER, 0.3, 0.1); if (o <= 0) return null;
        const mx = (ru.x + br.x) / 2 + tug * 0.6, my = (ru.y + br.y) / 2 - tug;
        return (
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}>
            <path d={`M ${ru.x} ${ru.y - 40} Q ${mx} ${my} ${br.x} ${br.y - 40}`} fill="none" stroke="#3a2a1c" strokeWidth={14} strokeLinecap="round" />
            <path d={`M ${ru.x} ${ru.y - 40} Q ${mx} ${my} ${br.x} ${br.y - 40}`} fill="none" stroke="#d8b98a" strokeWidth={9} strokeDasharray="10 7" strokeLinecap="round" />
          </svg>
        ); })()}
      <Knight x={ru.x + tug * 0.3} y={ru.y} col={COL.russia} o={win(t, T.russia3 - 0.2, NEVER, 0.3, 0.1)} s={1.1} />
      <Knight x={br.x - tug * 0.3} y={br.y} col={COL.eic} o={win(t, T.britain2 - 0.2, NEVER, 0.3, 0.1)} s={1.1} flip />
      {(() => { const o = win(t, T.the - 0.05, NEVER, 0.25, 0.1), k = clamp01((t - T.the + 0.05) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 880, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * back(k)})`, opacity: o, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: '"RUSerif"', fontSize: 120, color: COL.gold, lineHeight: 1, textShadow: '0 8px 30px rgba(0,0,0,0.85)' }}>The Great Game</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 4px 14px rgba(0,0,0,0.9)' }}>द ग्रेट गेम · एशिया की खींचतान</div>
        </div>) : null; })()}
      <Words t={t} words={[['एशिया', T.asia], ['पर', 1169.64], ['रशिया', T.russia3], ['और', 1170.38], ['ब्रिटेन', T.britain2], ['की', 1171.0]]} y={70} size={110} hl={[2, 4]} out={1171.1} en="RUSSIA AND BRITAIN, OVER ASIA" enAt={T.britain2} />
      <Words t={t} words={[['इस', 1171.16], ['खींचतान', T.kheench], ['को', 1171.92], ['कहते', T.kehte], ['हैं', 1172.34]]} y={70} size={120} hl={[1]} en="THIS TUG OF WAR IS CALLED" enAt={T.kheench} />

      <YearTag v={t < T.har + 0.33 ? 1876 : t < T.har + 0.66 ? 1881 : 1884} o={win(t, 0, T.sapna, 0.01, 0.3) + win(t, T.asia + 0.3, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s56_end.jpg" t={t} t0={S57_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified; India's boundary as per the Government of India · Paul I: AI illustration`} />
    </AbsoluteFill>
  );
};
