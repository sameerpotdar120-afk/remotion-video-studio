import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Credit, FillSpec, FlipClock, GEO, IMG, K, MapBoard, MapCard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 79 (26:54.67–27:12.45): "Aur bas. Jo rajvansh 1613 mein ek khaali gaddi bharne ke liye chuna gaya tha, wo kareeb
 * 300 saal baad sirf 8 din mein khatm ho gaya. Gaddi ek baar phir khaali thi. Russia mein ise February Revolution kehte
 * hain, kyunki purane calendar mein tab February hi chal rahi thi."
 * Out of Petrograd to Moscow, 1613: Michael Romanov rises out of the map → the empire grows under the Romanov bar,
 * 1613 → 1917, 300 years → a flip clock counts the last 8 days, the bar drains → the empty throne from the start of the
 * film stands up again → "February Revolution" → two calendars: 23 February (old) = 8 March (new), 13 days apart. */
export const S79_T0 = 1614.67, S79_T1 = 1632.45;
export const S79_DUR = S79_T1 - S79_T0;
const T = {
  aur: 1615.02, bas: 1615.22, jo: 1616.04, rajvansh: 1616.3, y1613: 1616.84, ek: 1617.88, khaali: 1618.1, gaddi: 1618.44,
  bharne: 1618.74, chuna: 1619.32, vo: 1620.06, kareeb: 1620.54, s300: 1620.86, saal: 1621.28, baad: 1621.72, sirf: 1622.06,
  d8: 1622.56, din: 1622.92, khatm: 1623.44, gaya: 1623.92, gaddi2: 1624.48, ek2: 1625.1, baar: 1625.4, phir: 1625.62,
  khaali2: 1625.9, thi: 1626.22, russia: 1626.86, ise: 1627.54, feb: 1627.78, rev: 1628.4, kehte: 1628.9, kyunki: 1629.42,
  purane: 1629.84, calendar: 1630.22, tab: 1631.02, feb2: 1631.2, hi: 1631.74, chal: 1631.88, rahi: 1632.02,
};
const NEVER = 99999;
const POP0 = 1624.3, POP1 = 1626.65;   // the empty throne again
const MOSCOW: [number, number] = [37.62, 55.75], PETRO: [number, number] = [30.33, 59.935];

// prettier-ignore
const KEYS: CK[] = [
  K(1614.67, 29.85, 59.68, 640, 33),   // where scene 78 ended
  K(1615.9, 33.5, 57.8, 2600, 28),
  K(1617.2, 38.6, 56.6, 3600, 28),     // Moscow, 1613
  K(1619.9, 38.6, 56.5, 3300, 28),
  K(1621.6, 70.0, 57.0, 9000, 22),     // 300 years: the whole empire
  K(1624.2, 72.0, 56.5, 9300, 22),
  K(1626.7, 36.0, 58.0, 3800, 26),     // back towards Petrograd
  K(1632.45, 31.5, 59.2, 2200, 28),
];

const CalPage: React.FC<{ x: number; y: number; o: number; k: number; tag: string; tagEn: string; month: string; day: string; hl: number; col: string }> = ({ x, y, o, k, tag, tagEn, month, day, hl, col }) => {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 330, transform: `translate(-50%, 0) rotateX(${(1 - back(k)) * 70}deg) scale(${1 + 0.06 * hl})`, transformOrigin: '50% 0%', opacity: o }}>
      <div style={{ background: '#EDE3CC', borderRadius: 10, overflow: 'hidden', boxShadow: `0 18px 40px rgba(0,0,0,0.6)${hl > 0 ? `, 0 0 ${30 * hl}px rgba(255,210,63,${0.8 * hl})` : ''}`, textAlign: 'center', border: hl > 0 ? `${3 * hl}px solid ${COL.gold}` : 'none' }}>
        <div style={{ background: col, padding: '10px 0 8px' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, lineHeight: 1.1, color: '#fff' }}>{month}</div>
        </div>
        <div style={{ fontFamily: NUM, fontSize: 150, lineHeight: 1.05, color: '#2a2118' }}>{day}</div>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 3, color: 'rgba(42,33,24,0.7)', paddingBottom: 12 }}>1917</div>
      </div>
      <div style={{ marginTop: 14, fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff', textAlign: 'center', textShadow: '0 3px 12px #000' }}>{tag}</div>
      <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.65)', textAlign: 'center' }}>{tagEn}</div>
    </div>
  );
};

export const S79: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S79_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.15);
  const mos = projLL(c, ...MOSCOW), pet = projLL(c, ...PETRO);
  const grow = inOut(clamp01((t - T.s300 + 0.1) / 1.1));
  const drain = clamp01((t - T.khatm) / 0.6);
  const endO = win(t, T.russia - 0.2, NEVER, 0.5, 0.1);

  const fills: FillSpec[] = [
    { rings: GEO.era['1613'], col: COL.russia, o: 0.4 * win(t, T.y1613 - 0.1, T.s300 + 0.2, 0.4, 0.4), wipe: { lon: 37.62, lat: 55.75, g: (t - T.y1613 + 0.1) / 0.9, R: 7e6 }, line: 0.85 },
    { rings: GEO.russia1914, col: COL.russia, o: 0.5 * win(t, T.s300 - 0.1, NEVER, 0.6, 0.1) * (1 - 0.75 * drain), wipe: { lon: 37.62, lat: 55.75, g: grow, R: 1.4e7 }, line: 1 },
  ];

  // the Romanov bar
  const barO = win(t, T.vo - 0.2, POP0 + 0.1, 0.35, 0.3);
  const x0 = 430, x1 = 1490, by = 880;

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} />
      <Shade c={c} />

      {/* "और बस." */}
      <Words t={t} words={[['और', T.aur], ['बस।', T.bas]]} y={70} size={130} hl={[1]} hlCol={COL.russia} out={T.jo - 0.06} en="AND THAT WAS IT." enAt={T.bas} />

      {/* Moscow, 1613: Michael Romanov */}
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, T.rajvansh - 0.1, T.vo + 0.4, 0.3, 0.4)} hi="मॉस्को" en="MOSCOW" size={30} side="l" col={COL.gold} />
      <MapCard src={IMG('13')} asp={ASP('13')} t={t} t0={T.y1613 + 0.1} t1={T.vo + 0.1} x={mos.x + 300} bottom={mos.y + 120} h={330} hi="मिखाइल रोमानोव" en="CHOSEN TSAR IN 1613" />
      {(() => { const o = win(t, T.y1613 - 0.1, T.vo + 0.1, 0.25, 0.35), k = clamp01((t - T.y1613 + 0.1) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: mos.x - 340, top: mos.y - 230, opacity: o, transform: `translate(-50%, 0) scale(${0.7 + 0.3 * back(k)})`, fontFamily: NUM, fontSize: 130, lineHeight: 1, color: COL.gold, textShadow: '0 6px 30px rgba(0,0,0,0.8)' }}>1613</div>) : null; })()}
      <Words t={t} words={[['जो', T.jo], ['राजवंश', T.rajvansh], ['1613', T.y1613], ['में', 1617.5]]} y={70} size={110} hl={[1, 2]} hlCol={COL.gold} out={T.ek - 0.06} en="THE DYNASTY THAT IN 1613..." enAt={T.y1613} />
      <Words t={t} words={[['एक', T.ek], ['ख़ाली', T.khaali], ['गद्दी', T.gaddi], ['भरने', T.bharne], ['के', 1619.06], ['लिए', 1619.2], ['चुना', T.chuna], ['गया', 1619.62], ['था', 1619.82]]} y={70} size={96} hl={[1, 2, 6]} hlCol={COL.gold} out={T.vo - 0.06} en="...WAS CHOSEN TO FILL AN EMPTY THRONE" enAt={T.khaali} />

      {/* the Romanov bar: 300 years, the last 8 days */}
      {barO > 0 && (() => { const f2 = inOut(clamp01((t - T.kareeb) / 1.1)); return (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: barO }}>
          <div style={{ position: 'absolute', left: x0, top: by - 74, fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 2px 10px #000' }}>रोमानोव राजवंश</div>
          <div style={{ position: 'absolute', left: x0, top: by - 34, fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>THE ROMANOV DYNASTY</div>
          <div style={{ position: 'absolute', left: x0, top: by, width: x1 - x0, height: 22, borderRadius: 11, background: 'rgba(12,14,18,0.85)', border: '2px solid rgba(255,255,255,0.35)', overflow: 'hidden' }}>
            <div style={{ width: `${f2 * 100}%`, height: '100%', background: `linear-gradient(90deg, ${COL.russia}, #ff4d5e)`, filter: `grayscale(${drain})`, opacity: 1 - 0.5 * drain }} />
          </div>
          {([[x0, '1613'], [x1, '1917']] as const).map(([x, y0], i) => (
            <div key={i} style={{ position: 'absolute', left: x - 60, width: 120, top: by + 30, textAlign: 'center', fontFamily: NUM, fontSize: 34, color: COL.gold, opacity: i ? clamp01((f2 - 0.9) * 10) : 1 }}>{y0}</div>))}
          <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 150, width: 300, top: by - 66, textAlign: 'center', fontFamily: NUM, fontSize: 54, color: '#fff', textShadow: '0 3px 14px #000', opacity: clamp01((t - T.s300 + 0.1) / 0.25) }}>
            ≈ 300 <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 40 }}>साल</span>
          </div>
          {t > T.sirf - 0.1 && <>
            <div style={{ position: 'absolute', left: x1 - 4, top: by - 8, width: 6, height: 38, background: COL.gold, boxShadow: `0 0 14px ${COL.gold}`, opacity: clamp01((t - T.sirf + 0.1) / 0.3) }} />
            <div style={{ position: 'absolute', left: x1 - 1, top: by - 120, width: 2, height: 110, background: COL.gold, opacity: clamp01((t - T.sirf + 0.1) / 0.3) }} />
          </>}
        </div>); })()}
      <FlipClock v={1 + 7 * inOut(clamp01((t - T.d8 + 0.25) / 0.6))} x={x1 - 105} y={by - 410} h={260} gold o={win(t, T.sirf - 0.05, POP0 + 0.1, 0.25, 0.3)} pop={clamp01((t - T.sirf + 0.05) / 0.35)} label="दिन" en="8 TO 15 MARCH" />
      {(() => { const o = win(t, T.khatm - 0.1, POP0 + 0.1, 0.2, 0.3), k = clamp01((t - T.khatm + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 820, top: 560, transform: `translate(-50%, -50%) rotate(-8deg) scale(${1.6 - 0.6 * back(k)})`, opacity: o * clamp01(k * 2), padding: '6px 30px 4px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(237,227,204,0.92)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 84, lineHeight: 1.1, color: COL.russia }}>ख़त्म</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 5, color: COL.russia }}>OVER</div>
        </div>) : null; })()}
      <Words t={t} words={[['वो', T.vo], ['क़रीब', T.kareeb], ['300', T.s300], ['साल', T.saal], ['बाद', T.baad]]} y={70} size={110} hl={[2, 3]} hlCol={COL.gold} out={T.sirf - 0.06} en="ABOUT 300 YEARS LATER..." enAt={T.s300} />
      <Words t={t} words={[['सिर्फ़', T.sirf], ['8', T.d8], ['दिन', T.din], ['में', 1623.16], ['ख़त्म', T.khatm], ['हो', 1623.74], ['गया', T.gaya]]} y={70} size={110} hl={[1, 2, 4]} hlCol={COL.russia} out={T.gaddi2 - 0.06} en="...WAS OVER IN JUST 8 DAYS" enAt={T.d8} />

      {/* the empty throne, again */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={pet.x} ay={pet.y} tilt={c.tilt} push={0.1} truck={1} fx="dust" fxAmt={0.8}
        grade="contrast(1.05) saturate(0.7) brightness(0.9)"
        layers={[
          { src: PLATE('01'), x: -110, y: -70, w: 2140, depth: 30 },
          { src: IMG('02'), x: 600, y: 640, w: 1300, depth: 150, blur: 3.5, flip: true, filter: 'brightness(0.62) saturate(0.9)' },
        ]}
        title={{ hi: 'गद्दी फिर ख़ाली', en: 'THE THRONE IS EMPTY AGAIN', x: 110, y: 760, at: T.khaali2 - 0.1, size: 104 }} />
      <AiTag o={win(t, POP0 + 0.3, POP1 - 0.2, 0.2, 0.2)} text="IMAGE" />
      <Words t={t} words={[['गद्दी', T.gaddi2], ['एक', T.ek2], ['बार', T.baar], ['फिर', T.phir], ['ख़ाली', T.khaali2], ['थी', T.thi]]} y={70} size={120} hl={[0, 3, 4]} hlCol={COL.gold} out={T.russia - 0.06} en="THE THRONE WAS EMPTY ONCE AGAIN" enAt={T.phir} />

      {/* the February Revolution; two calendars */}
      <AbsoluteFill style={{ background: 'rgba(5,6,9,0.55)', opacity: endO }} />
      {(() => { const o = win(t, T.feb - 0.15, T.purane - 0.1, 0.3, 0.3), k = clamp01((t - T.feb + 0.15) / 0.45), up = 0; return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 470 - 230 * up, transform: `translate(-50%, -50%) scale(${(0.7 + 0.3 * back(k)) * (1 - 0.35 * up)})`, opacity: o, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 150, lineHeight: 1.05, color: '#fff', textShadow: '0 8px 40px rgba(0,0,0,0.8)', whiteSpace: 'nowrap' }}><span style={{ color: COL.russia }}>फ़रवरी</span> <span style={{ opacity: clamp01((t - T.rev + 0.1) / 0.3) }}>क्रांति</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 24, letterSpacing: 8, color: 'rgba(255,255,255,0.75)', opacity: clamp01((t - T.rev) / 0.3) }}>THE FEBRUARY REVOLUTION</div>
        </div>) : null; })()}
      <CalPage x={700} y={440} o={win(t, T.purane - 0.15, NEVER, 0.3, 0.1)} k={clamp01((t - T.purane + 0.15) / 0.45)} tag="पुराना कैलेंडर" tagEn="RUSSIA'S OLD (JULIAN) CALENDAR" month="फ़रवरी" day="23" hl={clamp01((t - T.feb2 + 0.1) / 0.3)} col={COL.russia} />
      <CalPage x={1220} y={440} o={win(t, T.calendar + 0.1, NEVER, 0.3, 0.1)} k={clamp01((t - T.calendar - 0.1) / 0.45)} tag="बाक़ी दुनिया" tagEn="THE CALENDAR WE USE" month="मार्च" day="8" hl={0} col="#3a4150" />
      {(() => { const o = win(t, T.calendar + 0.4, NEVER, 0.3, 0.1); return o > 0 ? (
        <>
          <div style={{ position: 'absolute', left: 960, top: 560, transform: 'translate(-50%, -50%)', opacity: o, fontFamily: NUM, fontSize: 110, color: '#fff' }}>=</div>
          <div style={{ position: 'absolute', left: 960, top: 905, transform: 'translate(-50%, 0)', opacity: clamp01((t - T.tab) / 0.3), padding: '6px 22px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.gold}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>13 दिन पीछे</span>
            <span style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: COL.gold, marginLeft: 14 }}>THE OLD CALENDAR RAN 13 DAYS BEHIND</span>
          </div>
        </>) : null; })()}
      <Words t={t} words={[['रशिया', T.russia], ['में', 1627.26], ['इसे', T.ise], ['फ़रवरी', T.feb], ['रेवोल्यूशन', T.rev], ['कहते', T.kehte], ['हैं,', 1629.24]]} y={70} size={96} hl={[3, 4]} hlCol={COL.russia} out={T.kyunki - 0.06} en="IN RUSSIA IT IS CALLED THE FEBRUARY REVOLUTION" enAt={T.feb} />
      <Words t={t} words={[['क्योंकि', T.kyunki], ['पुराने', T.purane], ['कैलेंडर', T.calendar], ['में', 1630.64], ['तब', T.tab], ['फ़रवरी', T.feb2], ['ही', T.hi], ['चल', T.chal], ['रही', T.rahi], ['थी', 1632.28]]} y={70} size={88} hl={[1, 2, 5]} hlCol={COL.gold} en="BECAUSE IN THE OLD CALENDAR IT WAS STILL FEBRUARY" enAt={T.feb2} />

      <YearTag v={yearAt([[S79_T0, 1917], [T.y1613 - 0.2, 1613], [T.s300, 1917]], t)} o={win(t, S79_T0 + 0.3, T.russia, 0.3, 0.3) * (1 - win(t, POP0, POP1, 0.3, 0.3))} />
      <PrevEnd src="russia/fx/s78_end.jpg" t={t} t0={S79_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · Michael Romanov, the throne room: AI illustration · dates in the new calendar unless marked`} />
    </AbsoluteFill>
  );
};
