import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapCard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { Factory } from './S68';

/** Scene 76 (25:51.36–26:15.44): "Rajdhani, jiska naam tab Petrograd tha: roti ki lambi kataaron se thaki auratein sadkon par
 * utar aati hain. Unki maang sirf ek thi: roti. Ye pehla din tha. Doosre din sadkon par kareeb 2 lakh log the. Teesre din
 * lagbhag saari factories band ho chuki thin. Tsar us waqt morche ke headquarters mein tha. Wahin se hukm deta hai: bheed
 * ko taaqat se hatao."
 * Petrograd's streets → the bread queue pops up out of the map (women in front, snow) → a placard: BREAD → day 1, 2, 3:
 * marchers fill the streets (about 2 lakh on day 2), the factories stop on day 3 → out to Mogilev, the Tsar at army HQ →
 * a telegram runs to Petrograd: disperse the crowds by force. */
export const S76_T0 = 1551.36, S76_T1 = 1575.44;
export const S76_DUR = S76_T1 - S76_T0;
const T = {
  rajdhani: 1551.36, petrograd: 1552.98, roti: 1553.84, thaki: 1555.84, aurate: 1556.18, sadkon: 1556.64, unki: 1557.95,
  maang: 1558.6, roti2: 1560.02, ye: 1560.85, pehla: 1561.51, doosre: 1562.33, sadkon2: 1563.38, l2: 1564.4, lakh: 1564.71,
  teesre: 1565.64, factories: 1567.69, band: 1568.13, zaar: 1568.95, morche: 1570.25, hq: 1570.87, wahin: 1571.75,
  hukm: 1572.6, bheed: 1573.67, taaqat: 1574.18, hatao: 1574.82,
};
const NEVER = 99999;
const POP0 = 1553.7, POP1 = 1558.25;
const CENTRE: [number, number] = [30.33, 59.935], VYBORG: [number, number] = [30.355, 59.966], MOG: [number, number] = [30.33, 53.9];
// marchers' streets: the Vyborg side over the Liteyny bridge, and Nevsky Prospekt to Znamenskaya Square
const STREETS: [number, number][][] = [
  [[30.345, 59.985], [30.352, 59.968], [30.349, 59.952], [30.348, 59.94]],
  [[30.3157, 59.9389], [30.33, 59.935], [30.345, 59.933], [30.3615, 59.9316]],
  [[30.40, 59.955], [30.375, 59.948], [30.3615, 59.9316]],
  [[30.27, 59.95], [30.30, 59.945], [30.3157, 59.9389]],
  [[30.30, 59.905], [30.31, 59.92], [30.325, 59.932]],
];
const FACTORIES: [number, number][] = [[30.262, 59.879], [30.4645, 59.8645], [30.36, 59.972], [30.33, 59.975], [30.40, 59.96], [30.25, 59.93], [30.29, 59.90], [30.42, 59.89]];
const WIRE = curve([[30.33, 53.9], [29.6, 56.0], [30.0, 58.2], [30.33, 59.935]], 20);

// prettier-ignore
const KEYS: CK[] = [
  K(1551.36, 30.34, 59.935, 24, 38),   // where scene 75 ended
  K(1553.6, 30.34, 59.94, 20, 40),
  K(1558.4, 30.34, 59.935, 22, 38),    // the streets, day by day
  K(1568.3, 30.34, 59.93, 26, 36),
  K(1570.4, 31.4, 56.9, 1950, 26),     // Petrograd to Mogilev
  K(1572.8, 31.3, 56.8, 1900, 26),
  K(1575.44, 30.4, 58.4, 900, 30),
];

const dotsOn = (line: [number, number][], n: number) => {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * (line.length - 1), j = Math.min(line.length - 2, Math.floor(u)), f = u - j;
    out.push([line[j][0] + (line[j + 1][0] - line[j][0]) * f, line[j][1] + (line[j + 1][1] - line[j][1]) * f]); }
  return out;
};

export const S76: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S76_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.15);
  const vy = projLL(c, ...VYBORG), mog = projLL(c, ...MOG), cen = projLL(c, ...CENTRE);
  const day = t < T.doosre ? 1 : t < T.teesre ? 2 : 3;
  const crowd = clamp01((t - T.ye) / 1.0) * 0.18 + clamp01((t - T.doosre) / 2.2) * 0.62 + clamp01((t - T.teesre) / 1.5) * 0.2;
  const cityO = win(t, S76_T0, T.morche, 0.1, 0.5);

  const fills: FillSpec[] = [{ rings: GEO.russia1914, col: COL.russia, o: 0.28 * win(t, T.zaar, NEVER, 0.6, 0.1), line: 1 }];
  const lines: LineSpec[] = [
    { ring: WIRE, f: inOut(clamp01((t - T.wahin) / 1.2)), col: COL.gold, w: 5, dash: '10 7', head: true, glow: true, o: win(t, T.wahin - 0.1, NEVER, 0.2, 0.1) },
  ];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} night={0.25 * cityO} />
      <Shade c={c} />

      {/* the capital */}
      {(() => { const o = win(t, T.petrograd - 0.1, T.roti + 0.1, 0.25, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: cen.x, top: cen.y + 60, transform: 'translate(-50%, 0)', opacity: o, padding: '8px 22px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff' }}>पेत्रोग्राद</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: COL.gold }}>THE CAPITAL · ST PETERSBURG, RENAMED IN 1914</div>
        </div>) : null; })()}
      <Words t={t} words={[['राजधानी,', T.rajdhani], ['जिसका', 1552.05], ['नाम', 1552.51], ['तब', 1552.75], ['पेट्रोग्राद', T.petrograd], ['था', 1553.6]]} y={70} size={104} hl={[0, 4]} hlCol={COL.gold} out={T.roti - 0.06} en="THE CAPITAL, THEN CALLED PETROGRAD" enAt={T.petrograd} />

      {/* the bread queue */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={vy.x} ay={vy.y} tilt={c.tilt} push={0.07} truck={0.9} fx="snow" fxAmt={0.8}
        grade="contrast(1.06) saturate(0.85)"
        layers={[
          { src: PLATE('79'), x: -60, y: 0, w: 2040, depth: 10 },
          { src: IMG('80'), x: 760, y: 470, w: 1180, depth: 70, filter: 'brightness(0.95)' },
        ]}
        title={{ hi: 'रोटी की कतार', en: 'BREAD QUEUE · PETROGRAD, 1917', x: 90, y: 760, at: T.roti + 0.2, size: 86 }} />
      <AiTag o={win(t, POP0 + 0.3, POP1 - 0.2, 0.2, 0.2)} text="IMAGE" />
      <Words t={t} words={[['रोटी', T.roti], ['की', 1554.67], ['लंबी', 1554.85], ['कतारों', 1555.22], ['से', 1555.71], ['थकी', T.thaki], ['औरतें', T.aurate]]} y={70} size={104} hl={[0, 6]} hlCol={COL.gold} out={T.sadkon - 0.06} en="WOMEN, WORN OUT BY THE LONG BREAD QUEUES..." enAt={T.thaki} />
      <Words t={t} words={[['सड़कों', T.sadkon], ['पर', 1557.25], ['उतर', 1557.33], ['आती', 1557.55], ['हैं', 1557.8]]} y={70} size={120} hl={[0]} hlCol={COL.gold} out={T.unki - 0.06} en="...COME OUT INTO THE STREETS" enAt={T.sadkon} />

      {/* marchers fill the streets */}
      {(() => { if (crowd <= 0 || cityO <= 0) return null; return (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: cityO, overflow: 'visible' }}>
          {STREETS.map((s, si) => dotsOn(s, 150).map((p, i) => { const on = (i / 150) < crowd * (si === 0 || si === 1 ? 1.3 : 1) - (si > 1 ? 0.15 : 0); if (!on) return null;
            const q = projLL(c, p[0] + Math.sin(i * 12.9 + si) * 0.0022, p[1] + Math.cos(i * 7.3 + si) * 0.0011), w = Math.sin(t * 3 + i) * 1.5;
            return <circle key={`${si}-${i}`} cx={q.x + w} cy={q.y} r={4.8} fill={i % 9 === 0 ? COL.russia : '#f1e6cf'} opacity={0.9} />; }))}
        </svg>); })()}
      {(() => { const o = win(t, T.maang - 0.1, T.ye + 0.6, 0.2, 0.4), k = clamp01((t - T.roti2 + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: vy.x + 40, top: vy.y + 20, transform: `translate(-50%, 0) rotate(-4deg) scale(${0.8 + 0.2 * back(clamp01((t - T.maang + 0.1) / 0.4))})`, opacity: o }}>
          <div style={{ width: 10, height: 160, background: '#5b4630', position: 'absolute', left: '50%', top: 110, marginLeft: -5 }} />
          <div style={{ position: 'relative', padding: '12px 34px 10px', background: '#EDE3CC', border: '4px solid #5b4630', borderRadius: 6, boxShadow: '0 12px 30px rgba(0,0,0,0.6)', textAlign: 'center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 70, lineHeight: 1.05, color: COL.russia, transform: `scale(${0.9 + 0.1 * back(k)})` }}>रोटी!</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 16, letterSpacing: 5, color: '#2a2118' }}>BREAD!</div>
          </div>
        </div>) : null; })()}
      <Words t={t} words={[['उनकी', T.unki], ['माँग', T.maang], ['सिर्फ़', 1558.98], ['एक', 1559.49], ['थी:', 1559.78], ['रोटी', T.roti2]]} y={70} size={110} hl={[1, 5]} hlCol={COL.gold} out={T.ye - 0.06} en="THEY WANTED ONE THING: BREAD" enAt={T.roti2} />

      {/* day by day */}
      {(() => { const o = win(t, T.ye - 0.1, T.zaar + 0.3, 0.25, 0.4); if (o <= 0) return null; const flip = clamp01(((t - (day === 1 ? T.pehla : day === 2 ? T.doosre : T.teesre)) + 0.1) / 0.3);
        const dates = ['8 MARCH', '9 MARCH', '10 MARCH'], hi = ['पहला दिन', 'दूसरा दिन', 'तीसरा दिन'];
        return (
          <div style={{ position: 'absolute', left: 1440, top: 250, width: 400, opacity: o, padding: '16px 24px', borderRadius: 16, background: 'rgba(8,10,14,0.9)', border: '1.5px solid rgba(255,255,255,0.18)', textAlign: 'center' }}>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>{dates[day - 1]} 1917</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, color: '#fff', transform: `rotateX(${(1 - flip) * 80}deg)` }}>{hi[day - 1]}</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 6 }}>
              {[1, 2, 3].map((d) => <div key={d} style={{ width: 70, height: 8, borderRadius: 4, background: d <= day ? COL.russia : 'rgba(255,255,255,0.18)' }} />)}
            </div>
            {t > T.l2 - 0.1 && <div style={{ marginTop: 14, opacity: clamp01((t - T.l2 + 0.1) / 0.3) }}>
              <div style={{ fontFamily: NUM, fontSize: 64, color: COL.gold, lineHeight: 1 }}>≈ {Math.round(2 * inOut(clamp01((t - T.l2 + 0.1) / 0.6)) * 10) / 10} लाख</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>PEOPLE IN THE STREETS ON DAY 2</div>
            </div>}
            {t > T.band - 0.1 && <div style={{ marginTop: 12, opacity: clamp01((t - T.band + 0.1) / 0.3), fontFamily: HI, fontWeight: 800, fontSize: 34, color: COL.russia }}>फ़ैक्ट्रियाँ बंद <span style={{ fontFamily: EN, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>· GENERAL STRIKE</span></div>}
          </div>);
      })()}
      {FACTORIES.map((p, i) => { const q = projLL(c, ...p); return <Factory key={i} x={q.x} y={q.y} o={win(t, T.teesre - 0.1 + i * 0.06, T.morche, 0.25, 0.4)} band={clamp01((t - T.band - i * 0.07) / 0.3)} t={t} i={i} />; })}
      <Pin c={c} lon={30.262} lat={59.879} o={win(t, T.factories - 0.1, T.morche, 0.3, 0.4)} hi="पुतिलोव" en="PUTILOV WORKS" size={26} side="l" />
      <Words t={t} words={[['ये', T.ye], ['पहला', T.pehla], ['दिन', 1561.93], ['था', 1562.13]]} y={70} size={120} hl={[1]} hlCol={COL.gold} out={T.doosre - 0.06} en="THAT WAS DAY ONE" enAt={T.pehla} />
      <Words t={t} words={[['दूसरे', T.doosre], ['दिन', 1563.16], ['सड़कों', T.sadkon2], ['पर', 1563.91], ['करीब', 1564.04], ['2', T.l2], ['लाख', T.lakh], ['लोग', 1565.13], ['थे', 1565.44]]} y={70} size={104} hl={[0, 5, 6]} hlCol={COL.gold} out={T.teesre - 0.06} en="ON DAY TWO, ABOUT 200,000 WERE IN THE STREETS" enAt={T.l2} />
      <Words t={t} words={[['तीसरे', T.teesre], ['दिन', 1566.42], ['लगभग', 1566.65], ['सारी', 1567.2], ['फ़ैक्ट्रियाँ', T.factories], ['बंद', T.band], ['हो', 1568.42], ['चुकी', 1568.58], ['थीं', 1568.75]]} y={70} size={96} hl={[0, 4, 5]} hlCol={COL.russia} out={T.zaar - 0.06} en="ON DAY THREE, ALMOST EVERY FACTORY HAD STOPPED" enAt={T.band} />

      {/* the Tsar at Mogilev, the order */}
      <Pin c={c} lon={MOG[0]} lat={MOG[1]} o={win(t, T.zaar + 0.3, NEVER, 0.3, 0.1)} hi="मोगिलेव" en="MOGILEV · ARMY HQ" size={30} side="l" col={COL.gold} />
      <Pin c={c} lon={30.33} lat={59.935} o={win(t, T.zaar + 0.6, NEVER, 0.3, 0.1)} hi="पेत्रोग्राद" en="PETROGRAD" size={30} side="l" />
      <MapCard src={IMG('77')} asp={ASP('77')} t={t} t0={T.zaar + 0.4} x={mog.x + 220} bottom={mog.y + 40} h={300} hi="ज़ार निकोलस" en="AT THE FRONT'S HQ" />
      {(() => { const o = win(t, T.hukm - 0.15, NEVER, 0.25, 0.1), k = clamp01((t - T.hukm + 0.15) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1090, top: 300, width: 600, transform: `rotate(2deg) translateY(${(1 - back(k)) * 70}px)`, opacity: o }}>
          <div style={{ padding: '20px 28px 24px', background: '#EDE3CC', borderRadius: 4, boxShadow: '0 18px 40px rgba(0,0,0,0.6)', color: '#2a2118', borderTop: `10px solid ${COL.russia}` }}>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(42,33,24,0.65)' }}>TELEGRAM · MOGILEV → PETROGRAD · 10 MARCH 1917</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, lineHeight: 1.15, marginTop: 8 }}>हुक्म: <span style={{ opacity: clamp01((t - T.bheed + 0.1) / 0.3) }}>भीड़ को</span> <span style={{ color: COL.russia, opacity: clamp01((t - T.taaqat + 0.1) / 0.3) }}>ताक़त से हटाओ</span></div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: COL.russia, marginTop: 6, opacity: clamp01((t - T.hatao) / 0.3) }}>ORDER: PUT DOWN THE CROWDS BY FORCE</div>
          </div>
        </div>) : null; })()}
      <Words t={t} words={[['ज़ार', T.zaar], ['उस', 1569.78], ['वक़्त', 1570.0], ['मोर्चे', T.morche], ['के', 1570.69], ['हेडक्वार्टर्स', T.hq], ['में', 1571.45], ['था', 1571.58]]} y={70} size={96} hl={[0, 3, 5]} hlCol={COL.gold} out={T.wahin - 0.06} en="THE TSAR WAS AT THE ARMY'S HEADQUARTERS" enAt={T.hq} />
      <Words t={t} words={[['वहीं', T.wahin], ['से', 1572.45], ['हुक्म', T.hukm], ['देता', 1572.85], ['है:', 1573.09], ['भीड़', T.bheed], ['को', 1574.02], ['ताक़त', T.taaqat], ['से', 1574.65], ['हटाओ', T.hatao]]} y={70} size={96} hl={[2, 7, 9]} hlCol={COL.russia} en="FROM THERE HE ORDERS: CLEAR THE CROWDS BY FORCE" enAt={T.taaqat} />

      <YearTag v={1917} o={win(t, S76_T0 + 0.3, NEVER, 0.3, 0.1) * (1 - win(t, POP0, POP1, 0.3, 0.3))} />
      <PrevEnd src="russia/fx/s75_end.jpg" t={t} t0={S76_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · bread queue, women, Nicholas II: AI illustration · dates in the new calendar`} />
    </AbsoluteFill>
  );
};
