import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 85 (28:37.00–28:50.20): "Aur ek aakhri baat: Russia ko vo Constantinople aur Straits kabhi nahin mile, jinka vaada
 * yuddh mein hua tha. Jo empire samudra ki talaash se shuru hua tha, vo apne sabse bade samudri raaste ke bina khatm ho gaya."
 * "One last thing" → Constantinople and the Straits fill gold, then drain: never got them → the 1915 secret agreement comes
 * back, stamped "never received" → the sea arrows of scene 80 (north, north-west, south) → the southern sea road out through
 * the Straits draws gold and is cut at the Bosporus → the empire's fill goes dark: 1917. */
export const S85_T0 = 1717.0, S85_T1 = 1730.2;
export const S85_DUR = S85_T1 - S85_T0;
const T = {
  aur: 1717.18, aakhri: 1717.72, baat: 1718.14, russia: 1718.66, konst: 1719.5, straits: 1720.7, kabhi: 1721.12, nahin: 1721.5,
  mile: 1721.7, jinka: 1722.12, vaada: 1722.48, yuddh: 1722.8, jo: 1723.66, empire: 1724.16, samudra: 1724.66, talaash: 1725.34,
  shuru: 1725.88, wo: 1726.4, sabse: 1727.07, samudri: 1728.04, raaste: 1728.49, bina: 1728.98, khatm: 1729.33, gaya: 1729.85,
};
const NEVER = 99999;
const MOSCOW: [number, number] = [37.62, 55.75], KONST: [number, number] = [28.98, 41.01];
const NORTH = curve([MOSCOW, [38.5, 60.5], [40.5, 64.5]], 14);
const NW = curve([MOSCOW, [33.5, 58.3], [30.3, 59.9]], 14);
const SOUTH = curve([MOSCOW, [37.0, 50.5], [34.1, 44.9]], 14);
const SEAROAD = curve([[34.1, 44.9], [31.6, 43.2], [29.6, 41.6], KONST, [27.6, 40.6], [26.4, 40.15], [25.2, 38.6], [23.0, 36.4], [19.5, 35.2]], 30);

// prettier-ignore
const KEYS: CK[] = [
  K(1717.0, 55.0, 50.0, 8800, 22),     // where scene 84 ended
  K(1718.6, 30.0, 42.3, 2000, 30),     // Constantinople and the Straits
  K(1721.0, 29.4, 41.6, 1500, 32),
  K(1723.5, 29.6, 41.9, 1650, 31),
  K(1725.0, 37.0, 53.5, 6300, 24),     // the sea arrows, north and south
  K(1727.8, 33.0, 49.5, 5600, 25),     // the southern sea road
  K(1730.2, 35.0, 51.5, 6400, 24),
];

export const S85: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S85_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.12);
  const cst = projLL(c, ...KONST), mos = projLL(c, ...MOSCOW);

  const fillIn = clamp01((t - T.konst + 0.1) / 1.0);
  const drain = inOut(clamp01((t - T.kabhi) / 0.7));
  const dark = inOut(clamp01((t - T.khatm + 0.1) / 0.8));
  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.32 * (1 - 0.75 * dark), line: 1 },
    { rings: GEO.straitszone, col: COL.gold, o: 0.6 * (1 - drain) * win(t, T.konst - 0.1, NEVER, 0.2, 0.1), line: 1.6, wipe: { lon: KONST[0], lat: KONST[1], g: fillIn, R: 2.6e5 } },
    { rings: GEO.straitszone, col: '#9aa0a8', o: 0.35 * drain * (1 - clamp01((t - T.jo) / 0.6)), line: 1.2, hatch: true },
  ];
  const arrowsO = win(t, T.samudra - 0.2, NEVER, 0.3, 0.1) * (1 - 0.6 * dark);
  const lines: LineSpec[] = [
    { ring: NORTH, f: inOut(clamp01((t - T.samudra + 0.1) / 0.7)), col: '#7fc8ff', w: 7, head: true, glow: true, o: arrowsO },
    { ring: NW, f: inOut(clamp01((t - T.samudra) / 0.7)), col: '#7fc8ff', w: 7, head: true, glow: true, o: arrowsO },
    { ring: SOUTH, f: inOut(clamp01((t - T.talaash + 0.2) / 0.7)), col: '#7fc8ff', w: 7, head: true, glow: true, o: arrowsO },
    { ring: SEAROAD, f: inOut(clamp01((t - T.sabse + 0.1) / 1.2)), col: COL.gold, w: 7, dash: '14 9', head: true, o: win(t, T.sabse - 0.2, NEVER, 0.3, 0.1) * (1 - 0.5 * dark) },
  ];
  const cutK = clamp01((t - T.bina + 0.05) / 0.3);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* one last thing */}
      {(() => { const o = win(t, T.aur, T.konst, 0.3, 0.3), k = clamp01((t - T.aakhri + 0.1) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 560, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * back(k)})`, opacity: o * clamp01(k * 2), padding: '12px 40px 10px', borderRadius: 16, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 70, color: '#fff', lineHeight: 1.15 }}>एक <span style={{ color: COL.gold }}>आख़िरी</span> बात</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 5, color: 'rgba(255,255,255,0.65)' }}>ONE LAST THING</div>
        </div>) : null; })()}
      <Words t={t} words={[['और', T.aur], ['एक', 1717.48], ['आख़िरी', T.aakhri], ['बात:', T.baat]]} y={70} size={120} hl={[2]} hlCol={COL.gold} out={T.russia - 0.06} en="AND ONE LAST THING" enAt={T.aakhri} />

      {/* the prize fills gold, then drains */}
      <Pin c={c} lon={KONST[0]} lat={KONST[1]} o={win(t, T.konst - 0.1, T.jo + 0.3, 0.3, 0.4)} hi="कॉन्स्टेंटिनोपल" en="CONSTANTINOPLE (ISTANBUL)" size={36} side="r" col={COL.gold} />
      <MapLabel c={c} lon={26.0} lat={40.0} hi="स्ट्रेट्स" en="BOSPORUS · DARDANELLES" size={34} col={COL.gold} o={win(t, T.straits - 0.1, T.jo + 0.3, 0.3, 0.4)} />
      {(() => { const o = win(t, T.nahin - 0.1, T.jinka + 0.2, 0.2, 0.3), k = clamp01((t - T.nahin + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: cst.x + 40, top: cst.y + 150, transform: `translate(-50%, -50%) rotate(-6deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o * clamp01(k * 2), padding: '6px 28px 4px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(237,227,204,0.94)', textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 62, lineHeight: 1.1, color: COL.russia }}>कभी नहीं मिले</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 5, color: COL.russia }}>NEVER RUSSIA'S</div>
        </div>) : null; })()}
      <Words t={t} words={[['रशिया', T.russia], ['को', 1719.1], ['वो', 1719.34], ['कॉन्स्टेंटिनोपल', T.konst], ['और', 1720.46], ['स्ट्रेट्स', T.straits]]} y={70} size={100} hl={[3, 5]} hlCol={COL.gold} out={T.kabhi - 0.06} en="RUSSIA NEVER GOT CONSTANTINOPLE AND THE STRAITS..." enAt={T.konst} />
      <Words t={t} words={[['कभी', T.kabhi], ['नहीं', T.nahin], ['मिले,', T.mile]]} y={70} size={140} hl={[0, 1]} hlCol={COL.russia} out={T.jinka - 0.06} en="...NEVER" enAt={T.nahin} />

      {/* the 1915 agreement comes back, stamped */}
      {(() => { const o = win(t, T.jinka - 0.15, T.jo + 0.2, 0.3, 0.35), k = clamp01((t - T.jinka + 0.15) / 0.5), sk = clamp01((t - T.yuddh - 0.15) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1330, top: 330, width: 470, transform: `rotate(4deg) translateY(${(1 - back(k)) * 80}px)`, opacity: o }}>
          <div style={{ position: 'relative', padding: '26px 30px 30px', background: '#EDE3CC', borderRadius: 6, boxShadow: '0 18px 40px rgba(0,0,0,0.6)', color: '#2a2118' }}>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(42,33,24,0.65)' }}>LONDON · PARIS → PETROGRAD</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, lineHeight: 1.1, marginTop: 6 }}>युद्ध में <span style={{ color: '#8a6a14' }}>वादा</span></div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: COL.russia }}>THE CONSTANTINOPLE AGREEMENT · MARCH 1915</div>
            <div style={{ marginTop: 14, fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#8a6a14' }}>इनाम: कॉन्स्टेंटिनोपल + स्ट्रेट्स</div>
            {sk > 0 && (
              <div style={{ position: 'absolute', left: '55%', top: '66%', transform: `translate(-50%, -50%) rotate(-12deg) scale(${1.6 - 0.6 * back(sk)})`, opacity: clamp01(sk * 2), padding: '4px 22px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(237,227,204,0.85)', textAlign: 'center', whiteSpace: 'nowrap' }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: COL.russia }}>कभी नहीं मिला</div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: COL.russia }}>NEVER DELIVERED</div>
              </div>)}
          </div>
        </div>) : null; })()}
      <Words t={t} words={[['जिनका', T.jinka], ['वादा', T.vaada], ['युद्ध', T.yuddh], ['में', 1723.05], ['हुआ', 1723.26], ['था।', 1723.48]]} y={70} size={110} hl={[1, 2]} hlCol={COL.gold} out={T.jo - 0.06} en="THE ONES PROMISED IN THE WAR" enAt={T.vaada} />

      {/* the search for the sea, again */}
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, T.empire - 0.1, NEVER, 0.3, 0.1) * (1 - 0.5 * dark)} hi="मॉस्को" en="MOSCOW" size={28} side="l" col={COL.gold} />
      {(() => { const o = win(t, T.empire - 0.1, T.wo + 0.2, 0.3, 0.4), k = clamp01((t - T.empire + 0.1) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 60, top: 230, transform: `translateX(${(1 - back(k)) * -60}px)`, opacity: o, padding: '10px 24px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.9)', border: '2px solid #7fc8ff' }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: '#7fc8ff' }}>HOW IT BEGAN</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#fff', lineHeight: 1.15 }}><span style={{ color: '#7fc8ff' }}>समुद्र</span> की तलाश</div>
        </div>) : null; })()}
      {[[40.5, 64.5, 'सफ़ेद सागर', 'WHITE SEA', 170, 90], [22.5, 59.6, 'बाल्टिक', 'BALTIC', -20, -50], [34.0, 43.2, 'काला सागर', 'BLACK SEA', 120, 20]].map(([lon, lat, hi, en, dx, dy], i) => {
        const p = projLL(c, lon as number, lat as number), o = win(t, T.samudra + 0.3 + i * 0.25, T.sabse, 0.3, 0.4); if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: p.x + (dx as number), top: p.y + (dy as number), transform: 'translate(-50%, -50%)', opacity: o, padding: '4px 14px 3px', borderRadius: 10, background: 'rgba(8,10,14,0.85)', border: '1.5px solid #7fc8ff', textAlign: 'center', whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 28, color: '#fff' }}>{hi}</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 10, letterSpacing: 3, color: '#7fc8ff' }}>{en}</div>
          </div>); })}
      <Words t={t} words={[['जो', T.jo], ['एम्पायर', T.empire], ['समुद्र', T.samudra], ['की', 1725.18], ['तलाश', T.talaash], ['से', 1725.7], ['शुरू', T.shuru], ['हुआ', 1726.08], ['था,', 1726.28]]} y={70} size={100} hl={[2, 4]} hlCol="#7fc8ff" out={T.wo - 0.06} en="THE EMPIRE THAT BEGAN WITH A SEARCH FOR THE SEA..." enAt={T.samudra} />

      {/* the biggest sea road, cut at the Bosporus */}
      {(() => { const o = win(t, T.samudri - 0.1, T.khatm + 0.2, 0.3, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: cst.x - 400, top: cst.y - 170, transform: 'translate(-50%, 0)', opacity: o, padding: '6px 18px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.gold}`, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff' }}>सबसे बड़ा <span style={{ color: COL.gold }}>समुद्री रास्ता</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.65)' }}>BLACK SEA → STRAITS → MEDITERRANEAN</div>
        </div>) : null; })()}
      {cutK > 0 && (
        <svg width={120} height={120} style={{ position: 'absolute', left: cst.x - 60, top: cst.y - 60, overflow: 'visible', opacity: 1 - 0.5 * dark }}>
          <path d="M28 28 L92 92 M92 28 L28 92" stroke={COL.russia} strokeWidth={13} strokeLinecap="round" strokeDasharray={100} strokeDashoffset={100 * (1 - cutK)} style={{ filter: 'drop-shadow(0 0 6px rgba(0,0,0,0.9))' }} />
        </svg>)}
      <Words t={t} words={[['वो', T.wo], ['अपने', T.wo + 0.4], ['सबसे', T.sabse], ['बड़े', 1727.69], ['समुद्री', T.samudri], ['रास्ते', T.raaste], ['के', 1728.85], ['बिना', T.bina]]} y={70} size={100} hl={[4, 5, 7]} hlCol={COL.gold} out={T.khatm - 0.06} en="...ENDED WITHOUT ITS BIGGEST SEA ROAD" enAt={T.samudri} />

      {/* the end */}
      <YearTag v={1917} o={win(t, T.khatm - 0.1, NEVER, 0.3, 0.1)} />
      {(() => { const o = win(t, T.khatm - 0.05, NEVER, 0.25, 0.1); return o > 0 ? (
        <div style={{ position: 'absolute', left: mos.x, top: mos.y + 80, transform: 'translate(-50%, 0)', opacity: o * 0.9, fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 5, color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap' }}>ROMANOV RUSSIA · 1613–1917</div>) : null; })()}
      <Words t={t} words={[['ख़त्म', T.khatm], ['हो', T.gaya], ['गया।', T.gaya + 0.18]]} y={70} size={150} hl={[0]} hlCol={COL.russia} en="...AND IT WAS OVER" enAt={T.khatm} />

      <PrevEnd src="russia/fx/s84_end.jpg" t={t} t0={S85_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · borders of 1914 simplified`} />
    </AbsoluteFill>
  );
};
