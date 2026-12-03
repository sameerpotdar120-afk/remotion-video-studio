import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapCard, PLATE, Pin, PrevEnd, Shade, Shot, Tok, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 69 (23:30.82–23:45.85): "[Nicholas desh mein] pehli baar logon ko aazaadiyon ka aur ek chuni hui sansad, Duma, ka
 * vaada karta hai. Par aakhiri faisla ab bhi Zaar ke hi haath mein tha. Aur ek baar phir ek haar ne wahi dikhaaya jo Narva
 * aur Crimea ne dikhaaya tha: Russia peeche tha."
 * St Petersburg: the October Manifesto lies on the board and its freedoms write themselves → the Duma hall stands up out
 * of the Tauride Palace (pop-up) → folds back: the crown stands up, the final say stays with the Tsar (veto, can dissolve
 * the Duma) → out to Eurasia: three defeats light up, Narva 1700, Crimea 1856, Tsushima 1905 → "Russia was behind". */
export const S69_T0 = 1410.82, S69_T1 = 1425.85;
export const S69_DUR = S69_T1 - S69_T0;
const T = {
  pehli: 1410.82, logon: 1411.42, aazadi: 1412.0, chuni: 1413.36, sansad: 1413.8, duma: 1414.25, vaada: 1415.09,
  par: 1415.87, aakhiri: 1416.4, faisla: 1416.8, zaar: 1417.82, haath: 1418.51, aur: 1419.04, phir: 1419.95,
  haar: 1420.96, wahi: 1421.42, narva: 1422.56, crimea: 1423.27, russia: 1424.31, peeche: 1425.15,
};
const NEVER = 99999;
const POP0 = 1413.3, POP1 = 1416.25;
const SPB: [number, number] = [30.32, 59.93], TAURIDE: [number, number] = [30.3755, 59.9483];
const DEFEATS: { ll: [number, number]; hi: string; en: string; at: number; side: 'r' | 'l' }[] = [
  { ll: [28.19, 59.38], hi: 'नार्वा', en: 'NARVA · 1700', at: T.narva, side: 'r' },
  { ll: [33.52, 44.6], hi: 'क्रीमिया', en: 'CRIMEA · 1853–56', at: T.crimea, side: 'r' },
  { ll: [129.33, 34.42], hi: 'सुशिमा', en: 'TSUSHIMA · 1905', at: T.haar, side: 'l' },
];
const ARC = curve([[28.19, 59.38], [31.0, 52.0], [33.52, 44.6], [80.0, 46.0], [129.33, 34.42]], 30);
const FREEDOMS: [string, string][] = [['बोलने की आज़ादी', 'SPEECH'], ['सभा की आज़ादी', 'ASSEMBLY'], ['संगठन की आज़ादी', 'ASSOCIATION'], ['धर्म की आज़ादी', 'CONSCIENCE']];

// prettier-ignore
const KEYS: CK[] = [
  K(1410.82, 31.2, 61.0, 1300, 30),    // where scene 68 ended: the Tsar in St Petersburg
  K(1412.7, 30.33, 59.955, 70, 38),    // St Petersburg: the manifesto
  K(1413.3, 30.34, 59.952, 60, 39),
  K(1416.25, 30.34, 59.952, 60, 39),
  K(1417.2, 30.6, 60.7, 1100, 32),     // the crown keeps the final say
  K(1419.0, 30.6, 60.7, 1150, 32),
  K(1420.6, 80.0, 50.5, 7600, 14),     // out to Eurasia: three defeats
  K(1425.85, 79.0, 50.8, 7900, 14),
];

export const S69: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S69_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const spb = projLL(c, ...SPB), tau = projLL(c, ...TAURIDE);

  const fills: FillSpec[] = [
    { rings: GEO.russia1905, col: COL.russia, o: 0.18 * clamp01((c.mpp - 700) / 1500), line: c.mpp > 800 ? 1 : 0 },
  ];
  const lines: LineSpec[] = [
    { ring: ARC, f: inOut(clamp01((t - T.haar + 0.1) / 2.6)), col: COL.russia, w: 4, dash: '10 8', o: win(t, T.haar - 0.1, NEVER, 0.3, 0.1) },
  ];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the Tsar (from scene 68) gives way: the October Manifesto */}
      <MapCard src={IMG('03')} asp={ASP('03')} t={t} t0={S69_T0 - 2} t1={1411.5} x={spb.x + 30} bottom={spb.y + 30} h={400} hi="निकोलस द्वितीय" en="NICHOLAS II · OCTOBER 1905" />
      {(() => { const o = win(t, 1411.3, POP0 + 0.1, 0.3, 0.2), k = clamp01((t - 1411.3) / 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1180, top: 250, width: 560, transform: `rotate(-3deg) translateY(${(1 - back(k)) * 80}px)`, opacity: o, padding: '24px 34px 26px', background: '#F3EBD8', borderRadius: 6, boxShadow: '0 18px 40px rgba(0,0,0,0.6)', color: '#2a2118' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 54, lineHeight: 1.05 }}>अक्टूबर घोषणापत्र</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: COL.russia, marginTop: 4 }}>THE OCTOBER MANIFESTO · 30 OCTOBER 1905</div>
          {FREEDOMS.map(([hi, en], i) => (
            <div key={en} style={{ marginTop: 10, opacity: clamp01((t - T.aazadi - i * 0.15) / 0.25), transform: `translateX(${(1 - clamp01((t - T.aazadi - i * 0.15) / 0.25)) * 20}px)` }}>
              <span style={{ fontFamily: HI, fontWeight: 700, fontSize: 32 }}>✓ {hi}</span> <span style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 2, color: 'rgba(42,33,24,0.6)' }}>{en}</span>
            </div>))}
          <div style={{ marginTop: 12, paddingTop: 8, borderTop: '2px solid rgba(42,33,24,0.25)', opacity: clamp01((t - T.chuni + 0.1) / 0.25) }}>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: COL.russia }}>+ चुनी हुई संसद</span> <span style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 2, color: COL.russia }}>AN ELECTED DUMA</span>
          </div>
        </div>) : null; })()}
      <Pin c={c} lon={TAURIDE[0]} lat={TAURIDE[1]} o={win(t, T.chuni - 0.3, POP0 + 0.05, 0.25, 0.1)} hi="तौरीद महल" en="TAURIDE PALACE" size={30} side="r" col={COL.gold} />

      {/* the Duma stands up */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={tau.x} ay={tau.y} tilt={c.tilt} push={0.06} truck={0.8}
        grade="contrast(1.05) saturate(0.85) brightness(0.97)"
        layers={[{ src: PLATE('74'), x: -110, y: -70, w: 2140, depth: 50 }]}
        title={{ hi: 'ड्यूमा', en: 'THE STATE DUMA · FIRST SITTING 1906', x: 90, y: 90, at: T.duma - 0.1, size: 112 }} />
      <AiTag o={win(t, POP0 + 0.3, POP1 - 0.1, 0.3, 0.3)} text="IMAGE" />
      <Words t={t} words={[['पहली', T.pehli], ['बार', 1411.11], ['लोगों', T.logon], ['को', 1411.8], ['आज़ादियों', T.aazadi], ['का', 1412.67]]} y={70} size={120} hl={[0, 1, 4]} hlCol={COL.gold} out={1412.86} en="FOR THE FIRST TIME, FREEDOMS FOR THE PEOPLE..." enAt={T.aazadi} />
      <Words t={t} words={[['और', 1412.91], ['एक', 1413.2], ['चुनी', T.chuni], ['हुई', 1413.64], ['संसद', T.sansad], ['ड्यूमा', T.duma], ['का', 1414.93], ['वादा', T.vaada], ['करता', 1415.44], ['है', 1415.75]]} y={850} size={96} hl={[2, 3, 4, 5]} hlCol={COL.gold} out={T.par - 0.04} en="...AND AN ELECTED PARLIAMENT, THE DUMA, ARE PROMISED" enAt={T.vaada} />

      {/* but the final say stays with the Tsar */}
      <Tok src={IMG('96')} asp={ASP('96')} x={spb.x + 20} y={spb.y + 60} h={300} o={win(t, POP1 - 0.05, T.aur + 0.3, 0.3, 0.35)} pop={(t - POP1 + 0.05) / 0.45} i={4} />
      {[['आख़िरी फ़ैसला · ज़ार', 'THE FINAL SAY: THE TSAR', T.faisla - 0.1], ['हर क़ानून पर वीटो', 'A VETO OVER EVERY LAW', T.zaar - 0.1], ['ड्यूमा भंग कर सकता था', 'HE COULD DISSOLVE THE DUMA', T.haath - 0.1]].map(([hi, en, at], i) => {
        const a = at as number, o = win(t, a, T.aur + 0.3, 0.25, 0.35), k = clamp01((t - a) / 0.3);
        return o > 0 ? (
          <div key={en as string} style={{ position: 'absolute', left: spb.x + 230, top: spb.y - 230 + i * 92, transform: `scale(${back(k)})`, transformOrigin: '0 50%', opacity: o, padding: '6px 20px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `2px solid ${i === 0 ? COL.gold : 'rgba(255,255,255,0.25)'}`, whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: i === 0 ? 40 : 32, color: i === 0 ? COL.gold : '#fff' }}>{hi}</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.65)' }}>{en}</div>
          </div>) : null; })}
      <AiTag o={win(t, POP1 + 0.3, T.aur, 0.3, 0.3)} text="IMAGE" />
      <Words t={t} words={[['पर', T.par], ['आख़िरी', T.aakhiri], ['फ़ैसला', T.faisla], ['अब', 1417.24], ['भी', 1417.62], ['ज़ार', T.zaar], ['के', 1418.22], ['ही', 1418.38], ['हाथ', T.haath], ['में', 1418.73], ['था', 1418.93]]} y={70} size={96} hl={[1, 2, 5, 8]} hlCol={COL.gold} out={T.aur - 0.06} en="BUT THE FINAL SAY WAS STILL THE TSAR'S" enAt={T.faisla} />

      {/* one more defeat showed what Narva and Crimea had shown */}
      {DEFEATS.map((d, i) => { const p = projLL(c, ...d.ll), o = win(t, d.at - 0.1, NEVER, 0.25, 0.1), k = clamp01((t - d.at + 0.1) / 0.35); return o > 0 ? (
        <React.Fragment key={d.en}>
          <div style={{ position: 'absolute', left: p.x - 16, top: p.y - 16, width: 32, height: 32, borderRadius: '50%', background: COL.russia, border: '4px solid #fff', opacity: o, transform: `scale(${back(k)})`, boxShadow: `0 0 18px ${COL.russia}` }} />
          <div style={{ position: 'absolute', left: d.side === 'r' ? p.x + 30 : p.x - 30, top: p.y, transform: `translate(${d.side === 'r' ? 0 : -100}%, -50%) scale(${back(k)})`, transformOrigin: d.side === 'r' ? '0 50%' : '100% 50%', opacity: o, padding: '6px 18px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.russia}`, whiteSpace: 'nowrap', textAlign: d.side === 'r' ? 'left' : 'right' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff' }}>{d.hi} <span style={{ color: COL.russia }}>· हार</span></div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.russia }}>{d.en} · DEFEAT</div>
          </div>
        </React.Fragment>) : null; })}
      {(() => { const o = win(t, T.russia - 0.05, NEVER, 0.15, 0.1), k = clamp01((t - T.russia + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 600, transform: `translate(-50%, -50%) rotate(-4deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '6px 34px 4px', border: `7px solid ${COL.russia}`, borderRadius: 12, background: 'rgba(8,10,14,0.75)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 96, lineHeight: 1.08, color: '#fff' }}>रशिया <span style={{ color: COL.russia }}>पीछे था</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 20, letterSpacing: 5, color: COL.russia }}>RUSSIA WAS BEHIND</div>
        </div>) : null; })()}
      <Words t={t} words={[['और', T.aur], ['एक', 1419.56], ['बार', 1419.73], ['फिर', T.phir], ['एक', 1420.27], ['हार', T.haar], ['ने', 1421.25]]} y={70} size={120} hl={[5]} hlCol={COL.russia} out={T.wahi - 0.06} en="AND ONCE AGAIN, A DEFEAT..." enAt={T.haar} />
      <Words t={t} words={[['वही', T.wahi], ['दिखाया', 1421.76], ['जो', 1422.18], ['नार्वा', T.narva], ['और', 1423.0], ['क्रीमिया', T.crimea], ['ने', 1423.69], ['दिखाया', 1423.8], ['था', 1424.16]]} y={70} size={100} hl={[3, 5]} hlCol={COL.russia} out={T.russia - 0.06} en="...SHOWED WHAT NARVA AND CRIMEA HAD SHOWN" enAt={T.crimea} />

      <YearTag v={t < T.chuni + 1.5 ? 1905 : t < T.haar ? 1906 : 1905} o={win(t, S69_T0, T.aur, 0.01, 0.3) * (1 - win(t, POP0 + 0.1, POP1 - 0.1, 0.2, 0.2))} />
      <PrevEnd src="russia/fx/s68_end.jpg" t={t} t0={S69_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (1905); India's boundary as per the Government of India · Duma hall, crown, Nicholas II: AI illustration`} />
    </AbsoluteFill>
  );
};
