import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapCard, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 72 (24:24.04–24:49.87): "Par morche par haal bilkul ulta tha. Russian sena ke paas gole kam pad rahe the, rifles
 * kam pad rahi thi. 1915 mein Russian sena ko peeche hatna pada: Poland, Baltic ke kuch hisse aur Belarus, sab chhodkar. Aur
 * tab Nicholas II ek faisla leta hai: vo khud sena ka commander ban jaata hai. Ab morche par jo bhi haar hoti, uska naam
 * seedha Tsar ke naam ke saath judta."
 * Out of Constantinople, up to the Eastern Front → dive into the trenches (Veo), shells and rifles drain on a supply panel →
 * back on the map, the 1915 front slides east (the Great Retreat), Poland, the Baltic and western Belarus go grey → Nicholas
 * rises at Mogilev (Stavka, army HQ) as supreme commander → defeats mark the front, and red threads run from each one
 * to the Tsar. The year rolls to 1916. */
export const S72_T0 = 1464.04, S72_T1 = 1489.87;
export const S72_DUR = S72_T1 - S72_T0;
const T = {
  par: 1464.04, morche: 1464.31, ulta: 1466.05, russian: 1466.6, gole: 1468.04, rifles: 1469.69, y1915: 1470.82,
  peeche: 1473.16, pada: 1473.85, poland: 1474.07, baltic: 1475.07, belarus: 1476.53, sab: 1477.35, chhod: 1477.56,
  tab: 1478.58, nicholas: 1479.33, faisla: 1480.47, vo: 1481.36, khud: 1481.85, commander: 1482.87, ab: 1483.91,
  morche2: 1484.44, haar: 1485.42, uska: 1486.02, naam: 1486.55, zaar: 1487.36, judta: 1488.45, y1916: 1488.78,
};
const NEVER = 99999;
const CLIP0 = 1464.85, CLIP1 = 1469.6;
const DIVE: [number, number] = [21.6, 51.6];
const MOG: [number, number] = [30.33, 53.9];
// the Eastern Front in spring 1915 and after the Great Retreat (Sept-Oct 1915), north to south, point for point
const START: [number, number][] = [[21.2, 56.4], [21.5, 55.5], [22.6, 54.9], [21.5, 53.5], [20.2, 52.3], [20.4, 51.2], [20.8, 50.2], [21.5, 49.5], [23.5, 48.9], [26.2, 48.2]];
const END: [number, number][] = [[24.0, 57.4], [24.1, 56.95], [25.86, 56.5], [26.53, 55.87], [26.8, 54.85], [26.0, 53.13], [26.1, 52.11], [25.73, 50.42], [25.6, 49.55], [26.2, 48.2]];
const frontAt = (k: number) => curve(START.map(([a, b], i) => [a + (END[i][0] - a) * k, b + (END[i][1] - b) * k] as [number, number]), 10);
const ARROWS = [[[21.8, 55.3], [24.6, 55.9]], [[20.9, 52.4], [24.6, 52.6]], [[21.6, 49.9], [24.4, 50.0]]] as [number, number][][];
const LOST = [
  { at: T.poland, lon: 20.6, lat: 52.0, hi: 'पोलैंड', en: 'POLAND' },
  { at: T.baltic, lon: 23.9, lat: 55.0, hi: 'बाल्टिक का हिस्सा', en: 'PART OF THE BALTIC' },
  { at: T.belarus, lon: 24.3, lat: 53.0, hi: 'बेलारूस', en: 'BELARUS (WEST)' },
];
const DEFEATS: [number, number][] = [[25.4, 56.4], [26.4, 55.6], [26.6, 54.5], [26.0, 53.0], [26.0, 51.9], [25.7, 50.6], [25.7, 49.4]];

// prettier-ignore
const KEYS: CK[] = [
  K(1464.04, 29.0, 41.1, 300, 39),     // where scene 71 ended
  K(1465.2, 22.6, 51.8, 1500, 30),     // the front
  K(1469.6, 22.8, 52.0, 1450, 30),
  K(1471.0, 23.4, 52.6, 1500, 28),     // the retreat
  K(1477.8, 23.8, 52.8, 1450, 28),
  K(1479.6, 27.6, 53.4, 1500, 29),     // Mogilev
  K(1483.6, 27.4, 53.3, 1450, 29),
  K(1489.87, 27.0, 53.4, 1550, 29),
];

export const S72: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S72_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const dive = projLL(c, ...DIVE), mog = projLL(c, ...MOG);
  const kRet = inOut(clamp01((t - T.y1915 - 0.6) / 3.2));
  const front = frontAt(kRet);
  const fOn = win(t, CLIP1 - 0.3, NEVER, 0.4, 0.1);
  const hand = { x: mog.x + 240, y: mog.y - 30 };

  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.3, line: 1.2 },
    { rings: GEO.germany1914, col: '#8C939D', o: 0.3, line: 1, hatch: true },
    { rings: GEO.austria1914, col: '#8C939D', o: 0.3, line: 1, hatch: true },
    { rings: GEO.retreat1915, col: '#C9CED6', o: 0.5 * win(t, T.y1915 + 0.5, NEVER, 0.3, 0.1), line: 1.6, hatch: true, wipe: { lon: 19.5, lat: 52.5, g: kRet, R: 1.5e6 } },
  ];
  const lines: LineSpec[] = [
    { ring: front, f: clamp01((t - CLIP1 + 0.3) / 0.8), col: '#FF4B4B', w: 6, dash: '16 9', glow: true, o: fOn },
    ...ARROWS.map((a, i): LineSpec => ({ ring: curve(a, 6), f: inOut(clamp01((t - T.peeche + 0.2 - i * 0.12) / 0.9)), col: '#ffffff', w: 5, head: true, o: 0.85 * win(t, T.peeche - 0.2, T.chhod + 0.4, 0.2, 0.4) })),
  ];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the front line label */}
      {(() => { const q = projLL(c, START[4][0] + (END[4][0] - START[4][0]) * kRet, START[4][1] + (END[4][1] - START[4][1]) * kRet), o = fOn * (1 - win(t, T.nicholas, NEVER, 0.4, 0.1)); return o > 0 ? (
        <div style={{ position: 'absolute', left: q.x + 18, top: q.y - 24, opacity: o, padding: '4px 12px 3px', borderRadius: 8, background: 'rgba(8,10,14,0.85)', border: '1.5px solid #FF4B4B' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, color: '#fff', lineHeight: 1.1 }}>मोर्चा</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 2, color: '#FF8A8A' }}>FRONT · {kRet < 0.5 ? 'MAY 1915' : 'SEPT 1915'}</div>
        </div>) : null; })()}

      {/* into the trenches */}
      <Clip T0={S72_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V21.mp4" from={0.4} rate={1} enter="dive" exit="dive" ax={dive.x} ay={dive.y} tilt={c.tilt} grade="contrast(1.06) saturate(0.8)" />
      <AiTag o={win(t, CLIP0 + 0.3, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />

      {/* supplies running out */}
      {(() => { const o = win(t, T.gole - 0.15, T.y1915 + 0.9, 0.25, 0.4); if (o <= 0) return null;
        const rows = [
          { hi: 'गोले', en: 'SHELLS', at: T.gole, icon: 'shell' },
          { hi: 'राइफल्स', en: 'RIFLES', at: T.rifles, icon: 'rifle' },
        ];
        return (
          <div style={{ position: 'absolute', left: 1380, top: 300, width: 470, opacity: o, padding: '18px 22px', borderRadius: 16, background: 'rgba(8,10,14,0.88)', border: '1.5px solid rgba(255,255,255,0.18)' }}>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', marginBottom: 8 }}>RUSSIAN ARMY · SUPPLIES 1915</div>
            {rows.map((r) => { const k = inOut(clamp01((t - r.at) / 1.3)), lvl = 1 - 0.78 * k, on = clamp01((t - r.at + 0.25) / 0.25);
              return (
                <div key={r.en} style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '10px 0', opacity: 0.35 + 0.65 * on }}>
                  <svg width={46} height={46} viewBox="0 0 46 46">
                    {r.icon === 'shell'
                      ? <path d="M17 40 V18 Q17 6 23 4 Q29 6 29 18 V40 Z" fill={COL.gold} stroke="#fff" strokeWidth={1.5} />
                      : <g stroke="#fff" strokeWidth={3} strokeLinecap="round"><line x1={4} y1={36} x2={42} y2={10} /><line x1={6} y1={40} x2={16} y2={30} stroke={COL.gold} strokeWidth={6} /></g>}
                  </svg>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff' }}>{r.hi}</span>
                      <span style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 2, color: k > 0.5 ? '#FF6B6B' : 'rgba(255,255,255,0.6)' }}>{k > 0.5 ? `${r.en} · RUNNING OUT` : r.en}</span>
                    </div>
                    <div style={{ height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.12)', marginTop: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${lvl * 100}%`, height: '100%', borderRadius: 7, background: lvl < 0.45 ? '#FF4B4B' : COL.gold }} />
                    </div>
                  </div>
                </div>);
            })}
          </div>);
      })()}
      <Words t={t} words={[['पर', T.par], ['मोर्चे', T.morche], ['पर', 1464.73], ['हाल', 1464.98], ['बिल्कुल', 1465.45], ['उल्टा', T.ulta], ['था', 1466.4]]} y={70} size={110} hl={[1, 5]} hlCol={COL.gold} out={T.russian - 0.06} en="BUT AT THE FRONT, IT WAS THE OPPOSITE" enAt={T.ulta} />
      <Words t={t} words={[['रशियन', T.russian], ['सेना', 1467.33], ['के', 1467.6], ['पास', 1467.73], ['गोले', T.gole], ['कम', 1468.38], ['पड़', 1468.64], ['रहे', 1468.78], ['थे', 1469.04]]} y={70} size={100} hl={[4, 5]} hlCol={COL.russia} out={T.rifles - 0.06} en="THE ARMY WAS RUNNING SHORT OF SHELLS" enAt={T.gole} />
      <Words t={t} words={[['राइफल्स', T.rifles], ['कम', 1469.96], ['पड़', 1470.2], ['रही', 1470.35], ['थी', 1470.62]]} y={70} size={120} hl={[0, 1]} hlCol={COL.russia} out={T.y1915 - 0.06} en="...AND RIFLES" enAt={T.rifles} />

      {/* the Great Retreat */}
      <Words t={t} words={[['1915', T.y1915], ['में', 1471.8], ['रशियन', 1472.29], ['सेना', 1472.69], ['को', 1472.98], ['पीछे', T.peeche], ['हटना', 1473.55], ['पड़ा', T.pada]]} y={70} size={100} hl={[0, 5, 6]} hlCol={COL.gold} out={T.poland - 0.06} en="IN 1915 THE RUSSIAN ARMY HAD TO FALL BACK" enAt={T.peeche} />
      {(() => { const o = win(t, T.pada - 0.05, T.tab, 0.15, 0.4), k = clamp01((t - T.pada + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1500, top: 830, transform: `translate(-50%, -50%) rotate(-5deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 22px 2px', border: '6px solid #fff', borderRadius: 10, background: 'rgba(8,10,14,0.7)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, lineHeight: 1.1, color: '#fff' }}>महान पीछे-हटाव</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: 'rgba(255,255,255,0.8)' }}>THE GREAT RETREAT · 1915</div>
        </div>) : null; })()}
      {LOST.map((l) => { const p = projLL(c, l.lon, l.lat), o = win(t, l.at - 0.05, T.tab + 0.2, 0.2, 0.4), k = clamp01((t - l.at + 0.05) / 0.3), fl = t > T.chhod && t < T.chhod + 0.5 ? 1 : 0; return o > 0 ? (
        <div key={l.en} style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * back(k)})`, opacity: o, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.9)', lineHeight: 1.1 }}>{l.hi}</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.8)', textShadow: '0 2px 6px rgba(0,0,0,0.9)' }}>{l.en}</div>
          <div style={{ display: 'inline-block', marginTop: 6, padding: '2px 12px', borderRadius: 6, background: fl ? '#fff' : COL.russia, fontFamily: HI, fontWeight: 800, fontSize: 22, color: fl ? COL.russia : '#fff' }}>छोड़ा · LOST</div>
        </div>) : null; })}
      <Words t={t} words={[['पोलैंड,', T.poland], ['बाल्टिक', T.baltic], ['के', 1475.47], ['कुछ', 1475.6], ['हिस्से', 1475.78], ['और', 1476.13], ['बेलारूस,', T.belarus], ['सब', T.sab], ['छोड़कर', T.chhod]]} y={70} size={96} hl={[0, 1, 6]} hlCol={COL.gold} out={1478.03} en="GIVING UP POLAND, PART OF THE BALTIC AND BELARUS" enAt={T.baltic} />

      {/* the Tsar takes command */}
      <Pin c={c} lon={MOG[0]} lat={MOG[1]} o={win(t, T.tab - 0.1, NEVER, 0.3, 0.1)} hi="मोगिलेव" en="MOGILEV · ARMY HQ (STAVKA)" size={30} side="l" col={COL.gold} />
      {(() => { const o = win(t, T.naam - 0.1, NEVER, 0.2, 0.1); if (o <= 0) return null; return (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible' }}>
          {DEFEATS.map((d, i) => { const p = projLL(c, ...d), k = inOut(clamp01((t - T.naam - i * 0.08) / 0.7)); return (
            <line key={i} x1={p.x} y1={p.y} x2={p.x + (hand.x - p.x) * k} y2={p.y + (hand.y - p.y) * k} stroke="#fff" strokeWidth={3.5} strokeDasharray="12 8" opacity={0.9} />); })}
        </svg>); })()}
      <MapCard src={IMG('77')} asp={ASP('77')} t={t} t0={T.nicholas - 0.15} x={mog.x + 240} bottom={mog.y + 170} h={390} hi="निकोलस द्वितीय" en="NICHOLAS II · SUPREME COMMANDER" bar={t > T.zaar ? COL.russia : COL.gold} />
      {(() => { const o = win(t, T.commander - 0.05, T.ab + 0.3, 0.15, 0.3), k = clamp01((t - T.commander + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: mog.x + 240, top: mog.y + 250, transform: `translate(-50%, 0) rotate(-3deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 20px 2px', border: `5px solid ${COL.gold}`, borderRadius: 10, background: 'rgba(8,10,14,0.8)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 42, lineHeight: 1.1, color: '#fff' }}>खुद <span style={{ color: COL.gold }}>कमांडर</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: COL.gold }}>TAKES COMMAND · SEPTEMBER 1915</div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.zaar - 0.1, NEVER, 0.3, 0.1); return o > 0 ? (
        <div style={{ position: 'absolute', left: hand.x, top: hand.y - 20, transform: 'translate(-50%, -50%)', opacity: o, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(215,38,61,0.35), rgba(215,38,61,0) 70%)', pointerEvents: 'none' }} />) : null; })()}
      <Words t={t} words={[['और', 1478.09], ['तब,', T.tab], ['निकोलस', T.nicholas], ['द', 1479.62], ['सेकंड', 1479.75], ['एक', 1480.09], ['फैसला', T.faisla], ['लेता', 1480.93], ['है', 1481.22]]} y={70} size={100} hl={[2, 4, 6]} hlCol={COL.gold} out={T.vo - 0.06} en="THEN NICHOLAS II MAKES A DECISION" enAt={T.faisla} />
      <Words t={t} words={[['वो', T.vo], ['खुद', T.khud], ['सेना', 1482.13], ['का', 1482.71], ['कमांडर', T.commander], ['बन', 1483.36], ['जाता', 1483.49], ['है', 1483.8]]} y={70} size={104} hl={[1, 4]} hlCol={COL.gold} out={T.ab - 0.06} en="HE TAKES COMMAND OF THE ARMY HIMSELF" enAt={T.commander} />

      {/* every defeat, tied to the Tsar */}
      {DEFEATS.map((d, i) => { const p = projLL(c, ...d), at = T.morche2 + i * 0.2, k = clamp01((t - at) / 0.25), o = win(t, at, NEVER, 0.1, 0.1); return o > 0 ? (
        <svg key={i} width={60} height={60} style={{ position: 'absolute', left: p.x - 30, top: p.y - 30, opacity: o, transform: `scale(${0.4 + 0.6 * back(k)})`, overflow: 'visible' }}>
          <circle cx={30} cy={30} r={22} fill="rgba(8,10,14,0.8)" stroke={COL.russia} strokeWidth={3} />
          <path d="M20 20 L40 40 M40 20 L20 40" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </svg>) : null; })}
      {(() => { const o = win(t, T.judta - 0.1, NEVER, 0.2, 0.1), k = clamp01((t - T.judta + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 470, top: 860, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * back(k)})`, opacity: o, padding: '8px 22px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.russia}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff' }}>हर हार → <span style={{ color: COL.russia }}>ज़ार</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.7)' }}>EVERY DEFEAT NOW HAD HIS NAME ON IT</div>
        </div>) : null; })()}
      <Words t={t} words={[['अब', T.ab], ['मोर्चे', T.morche2], ['पर', 1484.82], ['जो', 1485.0], ['भी', 1485.25], ['हार', T.haar], ['होती', 1485.67]]} y={70} size={110} hl={[1, 5]} hlCol={COL.russia} out={T.uska - 0.06} en="NOW EVERY DEFEAT AT THE FRONT..." enAt={T.haar} />
      <Words t={t} words={[['उसका', T.uska], ['नाम', T.naam], ['सीधा', 1486.84], ['ज़ार', T.zaar], ['के', 1487.78], ['नाम', 1487.95], ['के', 1488.13], ['साथ', 1488.25], ['जुड़ता', T.judta]]} y={70} size={100} hl={[1, 3]} hlCol={COL.russia} en="...WENT STRAIGHT ON THE TSAR'S NAME" enAt={T.zaar} />

      <YearTag v={yearAt([[S72_T0, 1915], [T.y1916, 1916]], t)} o={1 - win(t, CLIP0 + 0.2, CLIP1 - 0.2, 0.2, 0.2)} />
      <PrevEnd src="russia/fx/s71_end.jpg" t={t} t0={S72_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders and front lines simplified (1915); India's boundary as per the Government of India · Nicholas II: AI illustration · trenches: AI video`} />
    </AbsoluteFill>
  );
};
