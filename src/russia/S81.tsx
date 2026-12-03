import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Tok, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 81 (27:30.96–27:51.20): "Do sau saal tak jeetta kyun raha? Kyunki uske bade padosi ek-ek karke kamzor padte gaye:
 * Sweden Poltava mein toota, Turkey Chesma mein jala, China apne yuddhon se thaka, aur Poland andar se bikhar gaya. Russian
 * sena aur navy ne Europe seekha, aur 1812 mein Russia Napoleon ke saamne bhi tika raha."
 * Question 2 on its card → the big neighbours around Russia, struck one by one: Sweden at Poltava (1709), the Ottomans at
 * Chesma (1770), China worn down, Poland shattered (partitions) → a dashed line of learning from Europe to St Petersburg,
 * a ship of the line → 1812: Napoleon's Europe against Russia, and Russia holds. */
export const S81_T0 = 1650.96, S81_T1 = 1671.2;
export const S81_DUR = S81_T1 - S81_T0;
const T = {
  do: 1650.96, saal: 1651.08, jeetta: 1651.66, kyun: 1652.14, kyunki: 1652.49, padosi: 1653.89, ek: 1654.29, kamzor: 1655.24,
  sweden: 1656.2, poltava: 1657.11, toota: 1657.91, turkey: 1658.18, chesma: 1658.91, jala: 1659.67, china: 1659.91,
  yuddh: 1661.05, thaka: 1661.6, poland: 1662.49, andar: 1662.95, bikhar: 1663.65, russian: 1664.31, sena: 1665.04,
  navy: 1665.73, europe: 1666.24, seekha: 1666.64, y1812: 1667.6, russia: 1668.93, napoleon: 1669.33, saamne: 1670.11,
  tika: 1670.6,
};
const NEVER = 99999;
const POLTAVA: [number, number] = [34.55, 49.59], CHESMA: [number, number] = [26.30, 38.33], BEIJING: [number, number] = [116.4, 39.9];
const WARSAW: [number, number] = [21.0, 52.23], MOSCOW: [number, number] = [37.62, 55.75];
const LEARN = curve([[4.9, 52.37], [14.0, 56.5], [22.0, 59.3], [30.3, 59.94]], 18);   // Amsterdam to St Petersburg

// prettier-ignore
const KEYS: CK[] = [
  K(1650.96, 92.0, 54.5, 9900, 22),    // where scene 80 ended
  K(1653.0, 62.0, 50.0, 9200, 22),     // Russia and its big neighbours
  K(1655.9, 50.0, 50.0, 8400, 23),
  K(1656.6, 32.0, 52.0, 4300, 26),     // Sweden, Poltava
  K(1658.1, 31.0, 47.0, 4500, 26),     // the Ottomans, Chesma
  K(1659.7, 70.0, 46.0, 9000, 22),     // China
  K(1661.9, 75.0, 47.0, 9200, 22),
  K(1662.6, 26.0, 53.0, 4300, 26),     // Poland
  K(1664.2, 20.0, 55.0, 4600, 26),     // Europe to St Petersburg
  K(1667.2, 22.0, 54.5, 5200, 25),     // 1812
  K(1671.2, 30.0, 54.5, 5000, 26),
];

const Mark: React.FC<{ x: number; y: number; o: number; k: number; hi: string; en: string; yr: string; col: string }> = ({ x, y, o, k, hi, en, yr, col }) => {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <svg width={120} height={120} style={{ position: 'absolute', left: -60, top: -60, overflow: 'visible' }}>
        <path d="M-30 -30 L30 30 M30 -30 L-30 30" transform="translate(60 60)" stroke={col} strokeWidth={12} strokeLinecap="round" strokeDasharray={90} strokeDashoffset={90 * (1 - k)} style={{ filter: 'drop-shadow(0 0 5px rgba(0,0,0,0.9))' }} />
      </svg>
      <div style={{ position: 'absolute', left: 54, top: -46, transform: `scale(${0.7 + 0.3 * back(clamp01(k * 1.3))})`, transformOrigin: '0 50%', padding: '6px 18px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `2px solid ${col}`, whiteSpace: 'nowrap' }}>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>{hi} <span style={{ fontFamily: NUM, fontSize: 36, color: COL.gold, marginLeft: 6 }}>{yr}</span></div>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: col }}>{en}</div>
      </div>
    </div>
  );
};

export const S81: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S81_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.12);
  const at = (ll: [number, number]) => projLL(c, ...ll);
  const nb = win(t, T.kyunki - 0.1, T.russian, 0.4, 0.5);   // the neighbours on the board
  const dim = (from: number) => 1 - 0.7 * clamp01((t - from) / 0.6);

  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.32 * win(t, S81_T0, T.kyunki + 0.3, 0.1, 0.5), line: 1 },
    { rings: GEO.era['1725'], col: COL.russia, o: 0.42 * win(t, T.kyunki - 0.1, T.y1812 - 0.2, 0.5, 0.4), line: 1 },
    { rings: GEO.sweden1700, col: '#6aa9ff', o: 0.5 * nb * dim(T.toota), line: 1, hatch: t > T.toota },
    { rings: GEO.ottoman1700, col: '#58c48a', o: 0.5 * nb * dim(T.jala), line: 1, hatch: t > T.jala },
    { rings: GEO.plc1700, col: '#b48cff', o: 0.5 * nb * dim(T.bikhar), line: 1, hatch: t > T.bikhar },
    { rings: GEO.fr_empire1812, col: '#8fa8ff', o: 0.5 * win(t, T.y1812 - 0.1, NEVER, 0.5, 0.1), line: 1 },
    { rings: GEO.fr_allies1812, col: '#8fa8ff', o: 0.28 * win(t, T.y1812 + 0.1, NEVER, 0.5, 0.1), line: 0.6 },
    { rings: GEO.russia1812, col: COL.russia, o: 0.5 * win(t, T.y1812 - 0.1, NEVER, 0.5, 0.1), line: 1 },
  ];
  const lines: LineSpec[] = [
    { ring: LEARN, f: inOut(clamp01((t - T.europe + 0.3) / 0.9)), col: COL.gold, w: 6, dash: '12 8', head: true, glow: true, o: win(t, T.europe - 0.4, T.y1812 + 0.3, 0.2, 0.4) },
  ];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* question 2 */}
      {(() => { const o = win(t, S81_T0, T.kyunki + 0.6, 0.2, 0.4), k = clamp01((t - S81_T0) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 520, width: 900, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * back(k)})`, opacity: o, padding: '16px 30px 16px', borderRadius: 16, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: COL.gold }}>QUESTION 2 · WHY DID IT KEEP WINNING FOR 200 YEARS?</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 64, color: '#fff', lineHeight: 1.15, marginTop: 4 }}><span style={{ fontFamily: NUM, color: COL.gold }}>2.</span> 200 साल तक जीतता क्यों रहा?</div>
        </div>) : null; })()}
      <Words t={t} words={[['200', T.do], ['साल', T.saal], ['तक', 1651.46], ['जीतता', T.jeetta], ['क्यों', T.kyun], ['रहा?', 1652.28]]} y={70} size={120} hl={[0, 1, 3]} hlCol={COL.gold} out={T.kyunki - 0.06} en="WHY DID IT KEEP WINNING FOR 200 YEARS?" enAt={T.jeetta} />

      {/* the neighbours, named */}
      <MapLabel c={c} lon={16.0} lat={63.5} hi="स्वीडन" en="SWEDEN" size={42} col="#cfe2ff" o={nb * win(t, T.padosi - 0.2, T.turkey, 0.3, 0.4)} />
      <MapLabel c={c} lon={33.0} lat={39.5} hi="ऑटोमन तुर्की" en="OTTOMAN EMPIRE" size={42} col="#d4f5e2" o={nb * win(t, T.padosi, T.chesma - 0.1, 0.3, 0.3)} />
      <MapLabel c={c} lon={22.5} lat={52.6} hi="पोलैंड" en="POLAND-LITHUANIA" size={40} col="#eadcff" o={nb * win(t, T.padosi + 0.2, T.sweden - 0.2, 0.3, 0.3) + nb * win(t, T.poland - 0.2, T.andar, 0.3, 0.3)} />
      <MapLabel c={c} lon={108.0} lat={36.0} hi="चीन" en="QING CHINA" size={46} col="#fff0d6" o={win(t, T.padosi + 0.4, T.poland, 0.3, 0.4)} />
      <Words t={t} words={[['क्योंकि', T.kyunki], ['उसके', 1653.24], ['बड़े', 1653.53], ['पड़ोसी', T.padosi]]} y={70} size={120} hl={[2, 3]} hlCol={COL.gold} out={T.ek - 0.06} en="BECAUSE ITS BIG NEIGHBOURS..." enAt={T.padosi} />
      <Words t={t} words={[['एक-एक', T.ek], ['करके', 1654.89], ['कमज़ोर', T.kamzor], ['पड़ते', 1655.75], ['गए', 1656.09]]} y={70} size={120} hl={[0, 2]} hlCol={COL.russia} out={T.sweden - 0.06} en="...WEAKENED, ONE BY ONE" enAt={T.kamzor} />

      {/* Sweden at Poltava; the Ottomans at Chesma; China; Poland */}
      {(() => { const p = at(POLTAVA); return <Mark x={p.x} y={p.y} o={win(t, T.poltava - 0.15, T.turkey + 0.6, 0.2, 0.4)} k={clamp01((t - T.toota + 0.1) / 0.3)} hi="पोल्टावा" en="SWEDEN BROKEN · 1709" yr="1709" col="#6aa9ff" />; })()}
      {(() => { const p = at(CHESMA); const o = win(t, T.chesma - 0.15, T.china + 0.4, 0.2, 0.4); return (<>
        {o > 0 && Array.from({ length: 10 }).map((_, i) => { const ph = ((t * 1.4 + i * 0.13) % 1), k = clamp01((t - T.jala + 0.2) / 0.3);
          return <div key={i} style={{ position: 'absolute', left: p.x - 50 + i * 10 + Math.sin(i * 3.1) * 6, top: p.y + 10 - ph * 70, width: 14 + 8 * (1 - ph), height: 22 + 12 * (1 - ph), borderRadius: '50% 50% 40% 40%', background: 'radial-gradient(circle at 50% 70%, #ffe08a, #ff7a1a 60%, rgba(255,60,0,0))', opacity: o * k * (1 - ph) }} />; })}
        <Mark x={p.x} y={p.y} o={o} k={clamp01((t - T.jala + 0.1) / 0.3)} hi="चेस्मा" en="OTTOMAN FLEET BURNED · 1770" yr="1770" col="#58c48a" />
      </>); })()}
      {(() => { const p = at(BEIJING), o = win(t, T.china - 0.1, T.poland, 0.25, 0.4), k = clamp01((t - T.thaka + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x - 40, top: p.y + 70, transform: 'translate(-50%, 0)', opacity: o, padding: '6px 18px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `2px solid ${k > 0.5 ? COL.russia : 'rgba(255,255,255,0.4)'}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff' }}>अपने युद्धों से <span style={{ color: COL.russia, opacity: k }}>थका</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.65)' }}>WORN DOWN BY ITS OWN WARS · 1800s</div>
        </div>) : null; })()}
      {(() => { const p = at(WARSAW), o = win(t, T.andar - 0.1, T.russian, 0.25, 0.4), k = clamp01((t - T.bikhar + 0.1) / 0.4); if (o <= 0) return null; return (
        <div style={{ position: 'absolute', left: p.x, top: p.y, opacity: o }}>
          <svg width={300} height={300} style={{ position: 'absolute', left: -150, top: -150, overflow: 'visible' }}>
            {[[0, -90, 70, 20], [-80, 10, 30, 90], [40, 40, 110, 80], [-20, -40, -110, -60]].map(([a, b, cx, cy], i) => (
              <path key={i} d={`M150 150 L${150 + a} ${150 + b} L${150 + cx * 0.6} ${150 + cy * 0.6}`} stroke="#fff" strokeWidth={4} fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - clamp01(k * 1.4 - i * 0.1))} style={{ filter: 'drop-shadow(0 0 4px #000)' }} />))}
          </svg>
          <div style={{ position: 'absolute', left: 60, top: 40, padding: '6px 18px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: '2px solid #b48cff', whiteSpace: 'nowrap', transform: `scale(${0.8 + 0.2 * back(k)})`, transformOrigin: '0 0' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff' }}>अंदर से <span style={{ color: COL.russia, opacity: k }}>बिखरा</span></div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: '#b48cff' }}>PARTITIONED · 1772–1795</div>
          </div>
        </div>); })()}
      <Words t={t} words={[['स्वीडन', T.sweden], ['पोल्टावा', T.poltava], ['में', 1657.75], ['टूटा,', T.toota]]} y={70} size={120} hl={[0, 1, 3]} hlCol="#7fb6ff" out={T.turkey - 0.06} en="SWEDEN BROKE AT POLTAVA" enAt={T.poltava} />
      <Words t={t} words={[['तुर्की', T.turkey], ['चेस्मा', T.chesma], ['में', 1659.55], ['जला,', T.jala]]} y={70} size={120} hl={[0, 1, 3]} hlCol="#62d394" out={T.china - 0.06} en="TURKEY BURNED AT CHESMA" enAt={T.chesma} />
      <Words t={t} words={[['चाइना', T.china], ['अपने', 1660.67], ['युद्धों', T.yuddh], ['से', 1661.44], ['थका,', T.thaka]]} y={70} size={120} hl={[0, 4]} hlCol={COL.gold} out={1662.02 - 0.06} en="CHINA WAS WORN OUT BY ITS OWN WARS" enAt={T.yuddh} />
      <Words t={t} words={[['और', 1662.02], ['पोलैंड', T.poland], ['अंदर', T.andar], ['से', 1663.51], ['बिखर', T.bikhar], ['गया', 1664.02]]} y={70} size={120} hl={[1, 4]} hlCol="#c3a3ff" out={T.russian - 0.06} en="AND POLAND FELL APART FROM WITHIN" enAt={T.bikhar} />

      {/* the army and navy learn from Europe */}
      <Pin c={c} lon={30.3} lat={59.94} o={win(t, T.russian - 0.1, T.y1812 - 0.2, 0.3, 0.3)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={28} side="r" col={COL.gold} />
      <MapLabel c={c} lon={6.0} lat={50.5} hi="यूरोप" en="EUROPE" size={44} col="#fff" o={win(t, T.europe - 0.2, T.y1812 - 0.2, 0.3, 0.3)} />
      {(() => { const p = at([22.0, 58.6]); return <Tok src={IMG('88')} asp={ASP('88')} x={p.x} y={p.y} h={150} o={win(t, T.navy - 0.2, T.y1812 - 0.1, 0.3, 0.3)} pop={clamp01((t - T.navy + 0.2) / 0.45)} />; })()}
      {(() => { const o = win(t, T.sena - 0.1, T.y1812 - 0.2, 0.25, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1320, top: 640, opacity: o, padding: '10px 24px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff' }}>सेना <span style={{ opacity: clamp01((t - T.navy + 0.1) / 0.3) }}>+ नेवी</span></div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: COL.gold, opacity: clamp01((t - T.seekha + 0.1) / 0.3) }}>यूरोप से सीखा</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.65)', opacity: clamp01((t - T.seekha) / 0.3) }}>EUROPEAN DRILL, SHIPS AND OFFICERS</div>
        </div>) : null; })()}
      <Words t={t} words={[['रशियन', T.russian], ['सेना', T.sena], ['और', 1665.49], ['नेवी', T.navy], ['ने', 1666.04], ['यूरोप', T.europe], ['सीखा,', T.seekha]]} y={70} size={110} hl={[1, 3, 5]} hlCol={COL.gold} out={1667.13 - 0.06} en="THE RUSSIAN ARMY AND NAVY LEARNED FROM EUROPE" enAt={T.europe} />

      {/* 1812 */}
      <MapLabel c={c} lon={8.0} lat={48.5} hi="नेपोलियन का यूरोप" en="NAPOLEON'S EUROPE, 1812" size={40} col="#dfe6ff" o={win(t, T.napoleon - 0.2, NEVER, 0.3, 0.1)} />
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, T.russia - 0.1, NEVER, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={28} side="l" col={COL.gold} />
      {(() => { const p = at(MOSCOW), o = win(t, T.tika - 0.15, NEVER, 0.2, 0.1), k = clamp01((t - T.tika + 0.15) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x + 40, top: p.y - 150, transform: `translate(-50%, 0) rotate(-6deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o * clamp01(k * 2), padding: '4px 24px 2px', border: `5px solid ${COL.gold}`, borderRadius: 10, background: 'rgba(8,10,14,0.85)', textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 58, lineHeight: 1.1, color: COL.gold }}>टिका रहा</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: COL.gold }}>RUSSIA HELD</div>
        </div>) : null; })()}
      <Words t={t} words={[['और', 1667.13], ['1812', T.y1812], ['में', 1668.44], ['रशिया', T.russia], ['नेपोलियन', T.napoleon], ['के', 1669.95], ['सामने', T.saamne], ['भी', 1670.44], ['टिका', T.tika], ['रहा', 1670.96]]} y={70} size={96} hl={[1, 4, 8]} hlCol={COL.gold} en="AND IN 1812 RUSSIA HELD, EVEN AGAINST NAPOLEON" enAt={T.napoleon} />

      <YearTag v={yearAt([[S81_T0, 1709], [T.jala - 0.3, 1770], [T.bikhar - 0.3, 1795], [T.y1812 - 0.1, 1812]], t, 0.35)} o={win(t, T.poltava - 0.2, NEVER, 0.3, 0.1) * (1 - win(t, T.china - 0.1, T.poland - 0.2, 0.2, 0.2))} />
      <PrevEnd src="russia/fx/s80_end.jpg" t={t} t0={S81_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · borders of 1700, 1725, 1812 and 1914 simplified · ship: AI illustration`} />
    </AbsoluteFill>
  );
};
