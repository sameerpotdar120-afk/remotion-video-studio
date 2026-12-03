import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, MapBoard, MapCard, Pin, PrevEnd, Shade, Words, camKeys, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 83 (28:06.29–28:19.64): "Doosri wajah hai: saari taaqat ek aadmi ke haath mein thi. Duma bhi 1905 ki kranti ke baad
 * hi aayi, aur aakhri faisla tab bhi Tsar ka tha. Isliye yuddh ki har haar ne seedhe Tsar ko kamzor kiya."
 * "Reason 2: one man" → gold threads run from the empire's cities into one card, Nicholas → the Duma appears at Petrograd,
 * "only after the 1905 revolution", its paper goes up the thread and the Tsar's stamp says the final word → the war's
 * defeats send red threads straight into him, and his card greys. */
export const S83_T0 = 1686.29, S83_T1 = 1699.64;
export const S83_DUR = S83_T1 - S83_T0;
const T = {
  doosri: 1686.29, wajah: 1687.11, saari: 1687.47, taaqat: 1688.16, ek: 1688.53, aadmi: 1689.0, haath: 1689.36,
  duma: 1689.87, y1905: 1690.76, kranti: 1691.87, baad: 1692.36, aakhri: 1693.44, faisla: 1693.87, zaar: 1694.71,
  isliye: 1695.49, yuddh: 1696.2, har: 1696.73, haar: 1697.05, seedhe: 1697.53, zaar2: 1698.22, kamzor: 1698.75,
};
const NEVER = 99999;
const CITIES: [number, number][] = [[37.62, 55.75], [30.52, 50.45], [49.12, 55.79], [30.73, 46.48], [21.0, 52.23], [24.1, 56.95], [44.79, 41.72], [43.99, 56.33], [39.7, 47.24], [24.03, 49.84], [50.1, 53.2], [35.0, 48.46]];
const DEFEATS: [number, number][] = [[20.6, 53.6], [21.0, 52.23], [23.0, 49.8], [24.3, 54.9], [26.0, 53.0]];
const PETRO: [number, number] = [30.33, 59.935];

// prettier-ignore
const KEYS: CK[] = [
  K(1686.29, 74.0, 50.0, 10200, 21),   // where scene 82 ended
  K(1688.0, 36.0, 54.0, 3900, 25),     // European Russia
  K(1692.0, 35.0, 54.6, 3700, 26),
  K(1695.6, 33.0, 54.0, 3800, 26),
  K(1699.64, 32.0, 54.0, 3700, 26),
];

export const S83: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S83_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.12);
  const pet = projLL(c, ...PETRO);
  const HX = 1500, HY = 430;   // the Tsar's card: where every thread ends
  const grey = clamp01((t - T.kamzor + 0.2) / 0.6);
  const fills: FillSpec[] = [{ rings: GEO.russia1914, col: COL.russia, o: 0.32, line: 1 }];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} />
      <Shade c={c} />

      {/* reason 2 */}
      {(() => { const o = win(t, T.doosri, NEVER, 0.3, 0.1), k = clamp01((t - T.doosri) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 60, top: 230, transform: `translateX(${(1 - back(k)) * -60}px)`, opacity: o, padding: '10px 24px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.russia}` }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: COL.russia }}>REASON 2 · ALL POWER IN ONE MAN'S HANDS</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 48, color: '#fff', lineHeight: 1.15 }}>वजह <span style={{ fontFamily: NUM, color: COL.russia }}>2</span>: <span style={{ opacity: clamp01((t - T.ek + 0.1) / 0.3) }}>एक आदमी</span></div>
        </div>) : null; })()}

      {/* every thread into one man */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {CITIES.map((p, i) => { const q = projLL(c, ...p), k = inOut(clamp01((t - T.saari - i * 0.06) / 0.7)); if (k <= 0) return null;
          return (
            <g key={i} opacity={1 - 0.6 * grey}>
              <line x1={q.x} y1={q.y} x2={q.x + (HX - q.x) * k} y2={q.y + (HY - q.y) * k} stroke={COL.gold} strokeWidth={2.5} strokeOpacity={0.8} />
              <circle cx={q.x} cy={q.y} r={7} fill={COL.gold} stroke="#111" strokeWidth={2} />
            </g>); })}
        {DEFEATS.map((p, i) => { const q = projLL(c, ...p), at = T.har + i * 0.14, k = inOut(clamp01((t - at) / 0.6)), kx = clamp01((t - at + 0.15) / 0.3); if (kx <= 0) return null;
          return (
            <g key={`d${i}`}>
              <line x1={q.x} y1={q.y} x2={q.x + (HX - q.x) * k} y2={q.y + (HY - q.y) * k} stroke={COL.russia} strokeWidth={4} style={{ filter: `drop-shadow(0 0 6px ${COL.russia})` }} />
              <path d={`M${q.x - 16} ${q.y - 16} L${q.x + 16} ${q.y + 16} M${q.x + 16} ${q.y - 16} L${q.x - 16} ${q.y + 16}`} stroke={COL.russia} strokeWidth={8} strokeLinecap="round" opacity={kx} style={{ filter: 'drop-shadow(0 0 4px #000)' }} />
            </g>); })}
      </svg>
      <MapCard src={IMG('77')} asp={ASP('77')} t={t} t0={T.ek - 0.1} x={HX} bottom={HY + 330} h={400} hi="ज़ार निकोलस" en={t < T.isliye ? 'ALL POWER, ONE MAN' : 'EVERY DEFEAT IS HIS'} imgFilter={`contrast(1.06) saturate(${0.92 * (1 - grey)}) brightness(${1 - 0.35 * grey})`} />
      {(() => { const o = win(t, T.kamzor - 0.1, NEVER, 0.2, 0.1), k = clamp01((t - T.kamzor + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: HX, top: HY - 120, transform: `translate(-50%, -50%) rotate(-8deg) scale(${1.6 - 0.6 * back(k)})`, opacity: o * clamp01(k * 2), padding: '4px 24px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(237,227,204,0.92)', textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 60, lineHeight: 1.1, color: COL.russia }}>कमज़ोर</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 5, color: COL.russia }}>WEAKENED</div>
        </div>) : null; })()}
      <Words t={t} words={[['दूसरी', T.doosri], ['वजह', T.wajah], ['है:', 1687.35]]} y={70} size={120} hl={[0, 1]} hlCol={COL.russia} out={T.saari - 0.06} en="REASON TWO:" enAt={T.wajah} />
      <Words t={t} words={[['सारी', T.saari], ['ताक़त', T.taaqat], ['एक', T.ek], ['आदमी', T.aadmi], ['के', 1689.25], ['हाथ', T.haath], ['में', 1689.56], ['थी', 1689.75]]} y={70} size={110} hl={[1, 2, 3]} hlCol={COL.gold} out={T.duma - 0.06} en="ALL POWER WAS IN ONE MAN'S HANDS" enAt={T.aadmi} />

      {/* the Duma: only after 1905, and the final word still the Tsar's */}
      <Pin c={c} lon={PETRO[0]} lat={PETRO[1]} o={win(t, T.duma - 0.2, T.isliye, 0.3, 0.4)} hi="पेत्रोग्राद" en="ST PETERSBURG" size={26} side="l" />
      {(() => { const o = win(t, T.duma - 0.1, T.isliye + 0.2, 0.25, 0.4), k = clamp01((t - T.duma + 0.1) / 0.4), up = inOut(clamp01((t - T.aakhri) / 0.8)); if (o <= 0) return null;
        const x0 = pet.x + 40, y0 = pet.y + 40;
        return (<>
          <div style={{ position: 'absolute', left: x0, top: y0, transform: `scale(${0.7 + 0.3 * back(k)})`, transformOrigin: '0 0', opacity: o, padding: '10px 22px 8px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: '2px solid #9fc4ff', whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', lineHeight: 1.1 }}>दूमा</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 28, color: '#9fc4ff', opacity: clamp01((t - T.y1905 + 0.1) / 0.3) }}><span style={{ fontFamily: NUM }}>1905</span> की क्रांति <span style={{ opacity: clamp01((t - T.baad + 0.1) / 0.3) }}>के बाद ही</span></div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', opacity: clamp01((t - T.baad) / 0.3) }}>ONLY AFTER 1905</div>
          </div>
          {up > 0 && (
            <div style={{ position: 'absolute', left: x0 + 60 + (HX - 220 - x0 - 60) * up, top: y0 + 20 + (HY + 180 - y0 - 20) * up, width: 120, height: 80, transform: `rotate(${-6 + 12 * up}deg)`, background: '#EDE3CC', borderRadius: 3, boxShadow: '0 10px 24px rgba(0,0,0,0.6)', padding: '8px 10px' }}>
              {[0, 1, 2, 3].map((i) => <div key={i} style={{ height: 5, width: `${90 - i * 12}%`, background: 'rgba(42,33,24,0.45)', borderRadius: 2, marginTop: 7 }} />)}
            </div>)}
        </>); })()}
      {(() => { const o = win(t, T.zaar - 0.15, T.isliye + 0.3, 0.2, 0.4), k = clamp01((t - T.zaar + 0.15) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: HX - 60, top: HY + 210, transform: `translate(-50%, -50%) rotate(-8deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o * clamp01(k * 2), padding: '4px 18px 2px', border: `5px solid ${COL.gold}`, borderRadius: 10, background: 'rgba(8,10,14,0.88)', textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, lineHeight: 1.1, color: COL.gold }}>आख़िरी फ़ैसला: ज़ार</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: COL.gold }}>THE FINAL SAY: THE TSAR'S</div>
        </div>) : null; })()}
      <Words t={t} words={[['दूमा', T.duma], ['भी', 1690.55], ['1905', T.y1905], ['की', 1691.62], ['क्रांति', T.kranti], ['के', 1692.25], ['बाद', T.baad], ['ही', 1692.71], ['आई,', 1692.84]]} y={70} size={100} hl={[0, 2, 4, 6]} hlCol="#9fc4ff" out={1693.02 - 0.06} en="EVEN THE DUMA CAME ONLY AFTER THE 1905 REVOLUTION" enAt={T.kranti} />
      <Words t={t} words={[['और', 1693.02], ['आख़िरी', T.aakhri], ['फ़ैसला', T.faisla], ['तब', 1694.22], ['भी', 1694.51], ['ज़ार', T.zaar], ['का', 1695.16], ['था', 1695.33]]} y={70} size={104} hl={[1, 2, 5]} hlCol={COL.gold} out={T.isliye - 0.06} en="AND THE FINAL SAY WAS STILL THE TSAR'S" enAt={T.faisla} />
      <Words t={t} words={[['इसलिए', T.isliye], ['युद्ध', T.yuddh], ['की', 1696.55], ['हर', T.har], ['हार', T.haar], ['ने', 1697.35], ['सीधे', T.seedhe], ['ज़ार', T.zaar2], ['को', 1698.62], ['कमज़ोर', T.kamzor], ['किया', 1699.09]]} y={70} size={90} hl={[3, 4, 6, 7, 9]} hlCol={COL.russia} en="SO EVERY DEFEAT IN THE WAR WEAKENED THE TSAR HIMSELF" enAt={T.haar} />

      <PrevEnd src="russia/fx/s82_end.jpg" t={t} t0={S83_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · borders of 1914 simplified · Nicholas II: AI illustration`} />
    </AbsoluteFill>
  );
};
