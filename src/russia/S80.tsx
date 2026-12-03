import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 80 (27:12.45–27:30.96): "To ab un teen sawaalon ke jawaab. Russia itna bada bana kaise? Empire teen dishaon mein
 * badha: uttar aur dakshin mein samudra ki talaash mein, paschim mein Europe ki zameen aur logon ki taraf, aur poorab mein
 * Siberia aur Asia ki steppe ko paar karte hue Pacific tak."
 * "3 questions" comes back as "3 answers" → question 1 on a card → the whole 1914 empire, three arrows out of Moscow:
 * north and south to the seas (Baltic, White Sea, Black Sea), west into Europe, east across Siberia and the steppe to the
 * Pacific. */
export const S80_T0 = 1632.45, S80_T1 = 1650.96;
export const S80_DUR = S80_T1 - S80_T0;
const T = {
  to: 1632.45, ab: 1633.05, teen: 1633.62, sawaal: 1633.98, jawaab: 1634.47, russia: 1634.91, itna: 1635.78, bada: 1636.13,
  kaise: 1636.73, empire: 1637.09, teen2: 1638.05, disha: 1638.44, badha: 1638.89, uttar: 1639.13, dakshin: 1640.11,
  samudra: 1640.82, talaash: 1641.51, paschim: 1642.13, europe: 1643.2, zameen: 1643.75, log: 1644.45, poorab: 1645.71,
  siberia: 1646.53, asia: 1647.51, steppe: 1648.09, paar: 1648.49, pacific: 1649.33, tak: 1650.04,
};
const NEVER = 99999;
const MOSCOW: [number, number] = [37.62, 55.75];
const NORTH = curve([MOSCOW, [38.5, 60.5], [40.5, 64.5]], 14);              // to the White Sea (Arkhangelsk)
const NW = curve([MOSCOW, [33.5, 58.3], [30.3, 59.9]], 14);                  // to the Baltic (St Petersburg)
const SOUTH = curve([MOSCOW, [37.0, 50.5], [34.1, 44.9]], 14);              // to the Black Sea (Crimea)
const WEST = curve([MOSCOW, [29.0, 54.6], [21.0, 52.2]], 14);               // into Europe (Warsaw)
const EAST = curve([MOSCOW, [60.6, 56.8], [82.9, 55.0], [104.3, 52.3], [120.0, 55.5], [135.1, 55.0], [143.2, 59.4]], 30); // Siberia to the Pacific
const STEPPE = curve([[53.0, 54.5], [59.0, 49.0], [66.0, 44.5], [69.2, 41.3]], 14); // the steppe, south-east

// prettier-ignore
const KEYS: CK[] = [
  K(1632.45, 31.5, 59.2, 2200, 28),    // where scene 79 ended
  K(1634.6, 70.0, 56.0, 8600, 22),
  K(1637.0, 88.0, 55.0, 9700, 22),     // the whole empire
  K(1642.0, 70.0, 54.0, 8000, 23),     // the west and the seas
  K(1645.4, 72.0, 54.0, 8200, 23),
  K(1650.96, 92.0, 54.5, 9900, 22),    // out east to the Pacific
];

export const S80: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S80_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.12);
  const mos = projLL(c, ...MOSCOW);
  const dim = win(t, S80_T0, T.empire - 0.1, 0.4, 0.5);

  const draw = (at: number, dur: number) => inOut(clamp01((t - at) / dur));
  const fills: FillSpec[] = [{ rings: GEO.russia1914, col: COL.russia, o: 0.42 * win(t, T.russia - 0.1, NEVER, 0.6, 0.1), line: 1 }];
  const arrowO = win(t, T.uttar - 0.2, NEVER, 0.2, 0.1);
  const lines: LineSpec[] = [
    { ring: NORTH, f: draw(T.uttar, 0.7), col: '#7fc8ff', w: 7, head: true, glow: true, o: arrowO },
    { ring: NW, f: draw(T.uttar + 0.2, 0.7), col: '#7fc8ff', w: 7, head: true, glow: true, o: arrowO },
    { ring: SOUTH, f: draw(T.dakshin, 0.7), col: '#7fc8ff', w: 7, head: true, glow: true, o: arrowO },
    { ring: WEST, f: draw(T.paschim, 0.8), col: COL.gold, w: 7, head: true, glow: true, o: win(t, T.paschim - 0.2, NEVER, 0.2, 0.1) },
    { ring: EAST, f: draw(T.poorab, T.pacific + 0.3 - T.poorab), col: '#fff', w: 7, head: true, glow: true, o: win(t, T.poorab - 0.2, NEVER, 0.2, 0.1) },
    { ring: STEPPE, f: draw(T.steppe - 0.1, 0.8), col: '#fff', w: 5, dash: '10 8', head: true, o: win(t, T.steppe - 0.3, NEVER, 0.2, 0.1) * 0.85 },
  ];

  const tag = (x: number, y: number, o: number, hi: string, en: string, col: string) => o > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * back(clamp01(o * 1.2))})`, opacity: o, padding: '6px 18px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `2px solid ${col}`, textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.1 }}>{hi}</div>
      <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: col }}>{en}</div>
    </div>) : null;
  const at = (ll: [number, number]) => projLL(c, ...ll);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* three questions, three answers */}
      <AbsoluteFill style={{ background: '#05070a', opacity: 0.6 * dim }} />
      {(() => { const o = win(t, T.teen - 0.15, T.russia + 0.2, 0.3, 0.35), k = clamp01((t - T.teen + 0.15) / 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 520, transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap', opacity: o }}>
          <span style={{ fontFamily: NUM, fontSize: 300, lineHeight: 1, color: COL.gold, transform: `scale(${back(k)})`, display: 'inline-block', textShadow: '0 8px 40px rgba(0,0,0,0.7)' }}>3</span>
          <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 150, color: '#fff', marginLeft: 30, textShadow: '0 6px 30px rgba(0,0,0,0.8)' }}>
            <span style={{ textDecoration: t > T.jawaab ? `line-through ${COL.russia}` : 'none' }}>सवाल</span>
            <span style={{ marginLeft: 26, color: COL.gold, opacity: clamp01((t - T.jawaab + 0.1) / 0.25) }}>जवाब</span>
          </span>
          <span style={{ fontFamily: EN, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: 'rgba(255,255,255,0.75)', marginLeft: 24, opacity: clamp01((t - T.jawaab) / 0.3) }}>THREE ANSWERS</span>
        </div>) : null; })()}
      <Words t={t} words={[['तो', T.to], ['अब', T.ab], ['उन', 1633.31], ['तीन', T.teen], ['सवालों', T.sawaal], ['के', 1634.4], ['जवाब', T.jawaab]]} y={70} size={110} hl={[3, 6]} hlCol={COL.gold} out={T.russia - 0.06} en="NOW, THE ANSWERS TO THOSE THREE QUESTIONS" enAt={T.jawaab} />

      {/* question 1 */}
      {(() => { const o = win(t, T.russia - 0.1, NEVER, 0.3, 0.1), k = clamp01((t - T.russia + 0.1) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 60, top: 840, width: 560, transform: `translateX(${(1 - back(k)) * -80}px)`, opacity: o, padding: '12px 22px 12px', borderRadius: 14, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.gold}` }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: COL.gold }}>QUESTION 1 · HOW DID IT GET SO BIG?</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#fff', lineHeight: 1.15, marginTop: 2 }}><span style={{ fontFamily: NUM, color: COL.gold }}>1.</span> इतना बड़ा कैसे बना?</div>
        </div>) : null; })()}
      <Words t={t} words={[['रशिया', T.russia], ['इतना', T.itna], ['बड़ा', T.bada], ['बना', 1636.36], ['कैसे?', T.kaise]]} y={70} size={120} hl={[1, 2, 4]} hlCol={COL.gold} out={T.empire - 0.06} en="HOW DID RUSSIA GET SO BIG?" enAt={T.bada} />

      {/* three directions */}
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, T.empire - 0.1, NEVER, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={28} side="l" col={COL.gold} />
      {(() => { const o = win(t, T.teen2 - 0.15, T.uttar + 0.6, 0.25, 0.4); if (o <= 0) return null; return (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible' }}>
          {[[-90, '#7fc8ff'], [90, '#7fc8ff'], [180, COL.gold], [0, '#fff']].map(([a, col], i) => { const k = clamp01((t - T.teen2 - i * 0.1) / 0.35), r = 40 + 80 * inOut(k), rad = (a as number) * Math.PI / 180;
            return <line key={i} x1={mos.x} y1={mos.y} x2={mos.x + Math.cos(rad) * r} y2={mos.y + Math.sin(rad) * r} stroke={col as string} strokeWidth={8} strokeLinecap="round" opacity={k} />; })}
          <circle cx={mos.x} cy={mos.y} r={16} fill={COL.gold} />
        </svg>); })()}
      <Words t={t} words={[['एम्पायर', T.empire], ['तीन', T.teen2], ['दिशाओं', T.disha], ['में', 1638.78], ['बढ़ा:', T.badha]]} y={70} size={110} hl={[1, 2]} hlCol={COL.gold} out={T.uttar - 0.06} en="THE EMPIRE GREW IN THREE DIRECTIONS" enAt={T.disha} />

      {/* north and south: the seas */}
      {(() => { const p = at([40.5, 64.5]); return tag(p.x + 150, p.y + 30, win(t, T.uttar + 0.4, NEVER, 0.3, 0.1), 'सफ़ेद सागर', 'WHITE SEA', '#7fc8ff'); })()}
      {(() => { const p = at([22.0, 59.8]); return tag(p.x - 30, p.y - 60, win(t, T.uttar + 0.6, NEVER, 0.3, 0.1), 'बाल्टिक', 'BALTIC SEA', '#7fc8ff'); })()}
      {(() => { const p = at([34.0, 43.0]); return tag(p.x, p.y + 50, win(t, T.dakshin + 0.4, NEVER, 0.3, 0.1), 'काला सागर', 'BLACK SEA', '#7fc8ff'); })()}
      <Words t={t} words={[['उत्तर', T.uttar], ['और', 1639.89], ['दक्षिण', T.dakshin], ['में', 1640.44], ['समुद्र', T.samudra], ['की', 1641.38], ['तलाश', T.talaash], ['में', 1641.8]]} y={70} size={100} hl={[0, 2, 4]} hlCol="#7fc8ff" out={T.paschim - 0.06} en="NORTH AND SOUTH, LOOKING FOR THE SEA" enAt={T.samudra} />

      {/* west: Europe's land and people */}
      {(() => { const p = at([19.0, 50.0]); return tag(p.x, p.y + 40, win(t, T.europe - 0.1, T.paar, 0.3, 0.4), 'यूरोप: ज़मीन और लोग', 'WEST: EUROPE\'S LAND AND PEOPLE', COL.gold); })()}
      <Words t={t} words={[['पश्चिम', T.paschim], ['में', 1642.78], ['यूरोप', T.europe], ['की', 1643.58], ['ज़मीन', T.zameen], ['और', 1644.2], ['लोगों', T.log], ['की', 1644.82], ['तरफ़', 1644.96]]} y={70} size={96} hl={[0, 2, 4, 6]} hlCol={COL.gold} out={T.poorab - 0.3} en="WEST, TOWARDS EUROPE'S LAND AND PEOPLE" enAt={T.europe} />

      {/* east: Siberia, the steppe, the Pacific */}
      <MapLabel c={c} lon={98} lat={63} hi="साइबेरिया" en="SIBERIA" size={56} o={win(t, T.siberia - 0.1, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={64} lat={46.5} hi="स्टेप" en="THE STEPPE" size={44} o={win(t, T.steppe - 0.1, NEVER, 0.3, 0.1)} />
      {(() => { const p = at([160.0, 50.0]); return tag(p.x, p.y, win(t, T.pacific - 0.1, NEVER, 0.3, 0.1), 'पैसिफ़िक', 'THE PACIFIC', '#fff'); })()}
      <Words t={t} words={[['और', 1645.22], ['पूरब', T.poorab], ['में', 1646.07], ['साइबेरिया', T.siberia], ['और', 1647.24], ['एशिया', T.asia], ['की', 1647.95], ['स्टेप', T.steppe]]} y={70} size={100} hl={[1, 3, 7]} hlCol={COL.gold} out={T.paar - 0.06} en="EAST, ACROSS SIBERIA AND ASIA'S STEPPE..." enAt={T.siberia} />
      <Words t={t} words={[['को', 1648.36], ['पार', T.paar], ['करते', 1648.8], ['हुए', 1649.11], ['पैसिफ़िक', T.pacific], ['तक', T.tak]]} y={70} size={110} hl={[4]} hlCol={COL.gold} en="...ALL THE WAY TO THE PACIFIC" enAt={T.pacific} />

      <PrevEnd src="russia/fx/s79_end.jpg" t={t} t0={S80_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · borders of 1914 simplified`} />
    </AbsoluteFill>
  );
};
