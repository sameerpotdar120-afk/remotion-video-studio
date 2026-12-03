import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { Knight } from './S57';

/** Scene 58 (19:33.87–19:53.20): "Aakhir 1895 mein dono saamraajya ek samjhauta karte hain. Afghanistan ki ek patli si patti,
 * Wakhan, dono ke beech chhod di jaati hai, taaki Russia aur British India ki sarhadein kahin bhi ek doosre ko na chhuein. Aur
 * yahi patti aaj bhi Bharat ke official naqshe mein Bharat aur Afghanistan ki sarhad hai."
 * The knights fade → the 1895 agreement card, two seals → down onto the Pamirs: the Wakhan strip wipes in gold between
 * Russia (red, north) and British India (south) → two arrows push in and stop short of each other: "never touch" → today:
 * the empires fade, India in its official boundary fills in saffron and its border with Afghanistan, along the Wakhan, glows. */
export const S58_T0 = 1173.87, S58_T1 = 1193.2;
export const S58_DUR = S58_T1 - S58_T0;
const T = {
  aakhir: 1173.87, y1895: 1174.4, dono: 1175.88, samrajya: 1176.26, samjhauta: 1177.06, afg: 1177.93, patli: 1179.4, patti: 1180.02,
  wakhan: 1180.67, dono2: 1181.11, beech: 1181.73, chhod: 1181.96, taaki: 1182.78, russia: 1183.36, british: 1184.04, sarhaden: 1184.8,
  kahin: 1185.31, na: 1186.82, chhuen: 1187.07, aur: 1187.27, yahi: 1187.91, patti2: 1188.2, aaj: 1188.6, bharat: 1189.4,
  official: 1190.0, naksha: 1190.47, bharat2: 1191.22, afg2: 1191.87, sarhad: 1192.64,
};
const NEVER = 99999;
const PAPER = '#efe6cf';
const MX = (lo: number) => lo * 6378137 * Math.PI / 180, MY = (la: number) => 6378137 * Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
// India's official boundary where it meets the Wakhan (from the India point-of-view boundary data)
const IND_AFG: Ring = GEO.india[0].slice(2255, 2289);
const WAKHAN: Ring = [
  ...([[71.6, 36.72], [71.9, 36.98], [72.4, 37.02], [73.0, 37.05], [73.5, 37.3], [73.9, 37.45], [74.4, 37.4], [74.9, 37.24]] as [number, number][]).map(([a, b]) => [MX(a), MY(b)]),
  ...[...IND_AFG].reverse(),
  ...([[72.5, 36.58], [71.9, 36.55], [71.6, 36.72]] as [number, number][]).map(([a, b]) => [MX(a), MY(b)]),
];
const FROM_N = curve([[73.6, 38.9], [73.5, 38.2], [73.45, 37.55]], 16);
const FROM_S = curve([[73.4, 34.9], [73.45, 35.8], [73.45, 36.5]], 16);

// prettier-ignore
const KEYS: CK[] = [
  K(1173.87, 68.8, 34.9, 2750, 30),   // where scene 57 ended
  K(1175.0, 69.5, 35.5, 2800, 30),
  K(1177.9, 71.0, 36.2, 2300, 30),
  K(1179.4, 73.2, 36.95, 720, 33),    // the Wakhan
  K(1182.6, 73.3, 36.95, 660, 33),
  K(1183.4, 73.3, 36.7, 1150, 32),    // both sides of it
  K(1187.2, 73.4, 36.7, 1050, 32),
  K(1188.5, 74.4, 35.4, 1700, 31),    // today: India's northern tip
  K(1193.2, 74.5, 35.4, 1600, 31),
];

export const S58: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S58_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const today = clamp01((t - T.aaj + 0.3) / 0.8);
  const sides = win(t, T.dono2 - 0.2, NEVER, 0.4, 0.1) * (1 - today);

  const fills: FillSpec[] = [
    { rings: GEO.era['1881'], col: COL.russia, o: (0.12 + 0.4 * zf) * win(t, 0, T.patli, 0.01, 0.6), line: 0.8 },
    { rings: GEO.british_india1914, col: COL.bi1914, o: 0.5 * win(t, 0, T.patli, 0.01, 0.6), line: 0 },
    { rings: GEO.russia1914, col: COL.russia, o: 0.5 * sides, line: 0.9 * sides },
    { rings: GEO.british_india1914, col: COL.bi1914, o: 0.55 * win(t, T.beech - 0.2, NEVER, 0.4, 0.1) * (1 - today), line: 0.9 * sides },
    { rings: GEO.india, col: COL.india, o: 0.55 * today, line: 1.1 * Math.max(today, 0.5 * win(t, 0, T.patli, 0.01, 0.6)), wipe: { lon: 77.2, lat: 28.6, g: today, R: 4e6 } },
    { rings: [WAKHAN], col: COL.gold, o: 0.62 * win(t, T.patti - 0.1, NEVER, 0.3, 0.1) * (1 - 0.35 * today), line: 1.4, wipe: { lon: 71.6, lat: 36.8, g: clamp01((t - T.patti + 0.1) / 0.9), R: 9e5 } },
  ];
  const lines: LineSpec[] = [
    { ring: FROM_N, f: inOut(clamp01((t - T.russia + 0.2) / 0.7)), col: COL.russia, w: 14, head: true, glow: true, o: win(t, T.russia - 0.2, T.aur + 0.3, 0.1, 0.4) },
    { ring: FROM_S, f: inOut(clamp01((t - T.british + 0.2) / 0.7)), col: COL.eic, w: 14, head: true, glow: true, o: win(t, T.british - 0.2, T.aur + 0.3, 0.1, 0.4) },
    { ring: IND_AFG, f: inOut(clamp01((t - T.afg2 + 0.3) / 0.9)), col: COL.gold, w: 10, glow: true, o: win(t, T.afg2 - 0.3, NEVER, 0.1, 0.1) },
  ];
  const ru = projLL(c, 66.8, 39.6), br = projLL(c, 71.2, 31.0);
  const knO = 1 - clamp01((t - T.aakhir) / 0.6);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the knights of scene 57 leave the board */}
      <Knight x={ru.x} y={ru.y} col={COL.russia} o={knO} s={1.1} />
      <Knight x={br.x} y={br.y} col={COL.eic} o={knO} s={1.1} flip />

      {/* the 1895 agreement */}
      {(() => { const o = win(t, T.y1895 - 0.3, T.afg + 0.1, 0.3, 0.4), k = clamp01((t - T.y1895 + 0.3) / 0.5); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 580, width: 860, transform: `translate(-50%, -50%) translateY(${(1 - back(k)) * 380}px) rotate(${-2 + 2 * k}deg)`, opacity: o, background: PAPER, borderRadius: 6, padding: '26px 44px 34px', boxShadow: '0 24px 60px rgba(0,0,0,0.75)', color: '#1d1a14' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, textAlign: 'center', lineHeight: 1.1 }}>पामीर समझौता · 1895</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 15, letterSpacing: 5, textAlign: 'center', marginBottom: 18 }}>ANGLO-RUSSIAN PAMIR AGREEMENT</div>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{ height: 9, margin: '13px 0', background: '#1d1a1433', width: `${72 + 26 * ((i * 37) % 10) / 10}%` }} />)}
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 22 }}>
            {[['रशिया', 'RUSSIA', COL.russia, T.dono], ['ब्रिटेन', 'BRITAIN', COL.eic, T.samrajya]].map(([hi, en, col, at], i) => { const s = clamp01((t - (at as number) + 0.1) / 0.25); return (
              <div key={i} style={{ textAlign: 'center', opacity: s > 0 ? 1 : 0 }}>
                <div style={{ width: 96, height: 96, margin: '0 auto', borderRadius: 48, background: col as string, border: '4px solid rgba(0,0,0,0.25)', boxShadow: 'inset 0 0 0 8px rgba(255,255,255,0.18)', transform: `scale(${1.6 - 0.6 * back(s)})` }} />
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, marginTop: 6 }}>{hi}</div>
                <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3 }}>{en}</div>
              </div>); })}
          </div>
          <div style={{ position: 'absolute', right: 14, bottom: 6, fontFamily: EN, fontSize: 11, letterSpacing: 2, color: '#1d1a1499' }}>ILLUSTRATIVE · NOT THE REAL PAGE</div>
        </div>) : null; })()}
      <Words t={t} words={[['आख़िर', T.aakhir], ['1895', T.y1895], ['में', 1175.54], ['दोनों', T.dono], ['साम्राज्य', T.samrajya], ['एक', 1176.86], ['समझौता', T.samjhauta], ['करते', 1177.55], ['हैं', 1177.84]]} y={70} size={100} hl={[1, 6]} out={T.afg - 0.1} en="IN 1895 THE TWO EMPIRES MAKE A DEAL" enAt={T.samjhauta} />

      {/* the Wakhan strip between them */}
      <MapLabel c={c} lon={72.2} lat={36.8} hi="वाख़ान" en="WAKHAN CORRIDOR" size={40} col="#fff" o={win(t, T.wakhan - 0.05, T.aaj, 0.25, 0.4)} />
      <MapLabel c={c} lon={73.6} lat={38.3} hi="रशिया" en="RUSSIAN EMPIRE" size={36} col="#fff" o={win(t, T.dono2, T.aaj, 0.3, 0.4)} />
      <MapLabel c={c} lon={73.4} lat={35.6} hi="ब्रिटिश इंडिया" en="BRITISH INDIA" size={36} col="#fff" o={win(t, T.beech, T.aaj, 0.3, 0.4)} />
      {(() => { const o = win(t, T.wakhan + 0.3, T.taaki + 0.2, 0.3, 0.3), p = projLL(c, 72.9, 37.6); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, -50%)', opacity: o, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.85)', border: `2px solid ${COL.gold}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}>पतली सी पट्टी</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.gold }}>13–65 KM WIDE</div>
        </div>) : null; })()}
      <Words t={t} words={[['अफ़ग़ानिस्तान', T.afg], ['की', 1178.96], ['एक', 1179.2], ['पतली', T.patli], ['सी', 1179.85], ['पट्टी', T.patti]]} y={70} size={110} hl={[3, 5]} out={T.wakhan - 0.1} en="A THIN STRIP OF AFGHANISTAN" enAt={T.patli} />
      <Words t={t} words={[['वाख़ान', T.wakhan]]} y={70} size={150} hl={[0]} out={T.dono2 - 0.1} en="WAKHAN" enAt={T.wakhan + 0.1} />
      <Words t={t} words={[['दोनों', T.dono2], ['के', 1181.6], ['बीच', T.beech], ['छोड़', T.chhod], ['दी', 1182.27], ['जाती', 1182.4], ['है', 1182.69]]} y={70} size={110} hl={[2, 3]} out={T.taaki - 0.1} en="IS LEFT BETWEEN THE TWO" enAt={T.beech} />

      {/* they must never touch */}
      {(() => { const o = win(t, T.na - 0.1, T.aur + 0.4, 0.2, 0.3), k = clamp01((t - T.na + 0.1) / 0.3), p = projLL(c, 71.0, 37.6); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '6px 20px 4px', borderRadius: 10, background: COL.russia, border: '3px solid #fff', whiteSpace: 'nowrap', textAlign: 'center', boxShadow: '0 8px 20px rgba(0,0,0,0.6)' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>कभी न छुएँ</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#fff' }}>THE EMPIRES NEVER TOUCH</div>
        </div>) : null; })()}
      <Words t={t} words={[['ताकि', T.taaki], ['रशिया', T.russia], ['और', 1183.8], ['ब्रिटिश', T.british], ['इंडिया', 1184.4], ['की', 1184.65], ['सरहदें', T.sarhaden]]} y={70} size={110} hl={[1, 3, 4]} out={T.kahin - 0.1} en="SO THAT RUSSIA'S AND BRITISH INDIA'S BORDERS" enAt={T.british} />
      <Words t={t} words={[['कहीं', T.kahin], ['भी', 1185.85], ['एक', 1186.07], ['दूसरे', 1186.38], ['को', 1186.69], ['न', T.na], ['छुएँ', T.chhuen]]} y={70} size={120} hl={[5, 6]} hlCol={COL.russia} out={T.aur - 0.1} en="NEVER TOUCH ANYWHERE" enAt={T.na} />

      {/* today: India's official map */}
      {(() => { const o = win(t, T.official - 0.1, NEVER, 0.3, 0.1), p = projLL(c, 76.6, 33.2); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * back(clamp01((t - T.official + 0.1) / 0.35))})`, opacity: o, padding: '6px 20px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.86)', border: `3px solid ${COL.india}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff', lineHeight: 1.1 }}>भारत का ऑफ़िशियल नक्शा</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.india }}>INDIA'S OFFICIAL MAP</div>
        </div>) : null; })()}
      <MapLabel c={c} lon={70.8} lat={36.9} hi="अफ़ग़ानिस्तान" en="AFGHANISTAN" size={32} col="#fff" o={win(t, T.afg2, NEVER, 0.3, 0.1)} />
      {(() => { const o = win(t, T.sarhad - 0.1, NEVER, 0.3, 0.1), p = projLL(c, 74.1, 37.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -100%) scale(${back(clamp01((t - T.sarhad + 0.1) / 0.3))})`, transformOrigin: '50% 100%', opacity: o, padding: '4px 14px 2px', borderRadius: 8, background: COL.gold, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 28, color: '#1d1a14', lineHeight: 1.1 }}>भारत–अफ़ग़ानिस्तान सरहद</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: '#1d1a14' }}>INDIA–AFGHANISTAN BORDER</div>
        </div>) : null; })()}
      <Words t={t} words={[['और', T.aur], ['यही', T.yahi], ['पट्टी', T.patti2], ['आज', T.aaj], ['भी', 1189.16]]} y={70} size={120} hl={[2, 3]} out={T.bharat - 0.1} en="AND TODAY, THIS STRIP" enAt={T.aaj} />
      <Words t={t} words={[['भारत', T.bharat], ['के', 1189.8], ['ऑफ़िशियल', T.official], ['नक्शे', T.naksha], ['में', 1190.82]]} y={70} size={120} hl={[0, 2, 3]} hlCol={COL.india} out={T.bharat2 - 0.1} en="ON INDIA'S OFFICIAL MAP" enAt={T.official} />
      <Words t={t} words={[['भारत', T.bharat2], ['और', 1191.6], ['अफ़ग़ानिस्तान', T.afg2], ['की', 1192.49], ['सरहद', T.sarhad], ['है', 1193.05]]} y={70} size={110} hl={[0, 2, 4]} hlCol={COL.india} en="IS THE BORDER OF INDIA AND AFGHANISTAN" enAt={T.sarhad} />

      <YearTag v={1895} o={win(t, T.y1895, T.aaj, 0.3, 0.3)} />
      {today > 0 && (
        <div style={{ position: 'absolute', left: 960, bottom: 40, transform: 'translateX(-50%)', opacity: today, padding: '4px 26px 2px', borderRadius: 22, background: 'rgba(12,14,18,0.86)', border: `2px solid ${COL.india}`, fontFamily: HI, fontWeight: 800, fontSize: 40, color: COL.india }}>आज · TODAY</div>
      )}
      <PrevEnd src="russia/fx/s57_end.jpg" t={t} t0={S58_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified; India's boundary as per the Government of India`} />
    </AbsoluteFill>
  );
};
