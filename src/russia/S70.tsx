import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { Steamer } from './S67';

/** Scene 70 (23:45.85–24:09.42): "Nau saal baad 1914 mein pehla vishwayuddh shuru hota hai. Russia, Britain aur France ke
 * saath khada hota hai Germany, Austria-Hungary aur Ottoman Empire ke khilaaf. Aur yahin wo Straits laut aate hain jinhen
 * yaad rakhne ko kaha tha. Turk Straits band kar dete hain. Ab Britain aur France chaahkar bhi samundar ke raaste Russia
 * ko hathiyaar nahin bhej paate. 1915..."
 * Out of Eurasia onto Europe, the year rolls 1905 → 1914 → the Allies fill blue (Britain, France) beside red Russia, the
 * Central Powers fill grey (Germany, Austria-Hungary, the Ottoman Empire), the fronts face each other → dive to the
 * Bosporus and Dardanelles (gold), scene 35's "remember this" pin drops back in → the Turks close them: barriers, "closed"
 * → out to the Mediterranean: an Allied supply ship with arms sails from the Channel round Gibraltar and stops at the
 * Dardanelles; the way on to Odessa stays grey. */
export const S70_T0 = 1425.85, S70_T1 = 1449.42;
export const S70_DUR = S70_T1 - S70_T0;
const T = {
  nau: 1425.85, y1914: 1427.67, pehla: 1428.75, yuddh: 1429.13, russia: 1430.51, britain: 1431.58, france: 1432.07,
  khada: 1432.75, germany: 1433.49, austria: 1434.6, ottoman: 1435.58, khilaaf: 1436.56, aur: 1436.96, yahin: 1437.55,
  straits: 1438.35, laut: 1438.56, jinhen: 1439.24, yaad: 1439.78, turk: 1440.94, straits2: 1441.82, band: 1442.36,
  ab: 1443.58, britain2: 1443.86, chaahkar: 1444.74, samundar: 1445.48, raaste: 1446.12, russia2: 1446.52,
  hathiyaar: 1447.08, nahin: 1447.5, bhej: 1447.82, y1915: 1448.36,
};
const NEVER = 99999;
const ALLY = '#3D7DDE', CP = '#8C939D';
const BOSPORUS = curve([[29.13, 41.23], [29.07, 41.12], [29.0, 41.02]], 8);
const DARDANELLES = curve([[26.68, 40.48], [26.45, 40.25], [26.2, 40.05]], 8);
const DARD: [number, number] = [26.42, 40.22], BOSP: [number, number] = [29.06, 41.12];
// the Allied sea road to Russia's Black Sea ports
const ROUTE: Ring = curve([[-1.5, 49.6], [-6.5, 47.5], [-10.0, 42.5], [-9.6, 37.2], [-5.6, 35.95], [2.0, 37.4], [11.5, 37.6], [19.5, 36.0], [24.5, 37.4], [26.0, 39.6], [26.4, 40.2]], 10);
const ONWARD: Ring = curve([[26.4, 40.2], [28.2, 40.8], [29.06, 41.12], [30.0, 42.6], [30.73, 46.48]], 10);
const FRONTS: Ring[] = [
  curve([[40.0, 55.0], [30.0, 54.0], [23.5, 53.0]], 12),
  curve([[36.0, 50.0], [30.0, 49.8], [25.5, 49.3]], 12),
  curve([[2.35, 48.86], [4.5, 49.2], [6.0, 49.4]], 8),
];
const cumOf = (r: Ring) => { const d = [0]; for (let i = 1; i < r.length; i++) d.push(d[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); return d; };
const RCUM = cumOf(ROUTE);
const along = (r: Ring, d: number[], f: number): [number, number] => {
  const L = d[d.length - 1] * clamp01(f);
  let i = 1;
  while (i < d.length - 1 && d[i] < L) i++;
  const q = (L - d[i - 1]) / Math.max(1, d[i] - d[i - 1]);
  return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * q, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * q];
};
const toLL = ([x, y]: [number, number]): [number, number] => [x / 111319.49, (Math.atan(Math.exp(y / 6378137)) * 2 - Math.PI / 2) * 180 / Math.PI];

// prettier-ignore
const KEYS: CK[] = [
  K(1425.85, 79.0, 50.8, 7900, 14),    // where scene 69 ended
  K(1428.3, 24.0, 47.0, 3600, 24),     // Europe, 1914
  K(1433.4, 22.0, 47.5, 3700, 24),
  K(1436.6, 21.5, 46.5, 3600, 24),
  K(1437.9, 27.8, 40.65, 520, 34),     // the Straits are back
  K(1441.2, 27.7, 40.6, 470, 35),
  K(1443.0, 27.6, 40.6, 520, 34),
  K(1444.4, 11.0, 43.0, 3100, 24),     // the Allied sea road to Russia
  K(1447.4, 12.5, 42.5, 3000, 24),
  K(1449.42, 24.5, 41.6, 1600, 30),    // back towards the Straits
];

const Stamp: React.FC<{ x: number; y: number; t: number; at: number; until: number; hi: string; en: string; size?: number }> = ({ x, y, t, at, until, hi, en, size = 58 }) => {
  const o = win(t, at - 0.05, until, 0.15, 0.4), k = clamp01((t - at + 0.05) / 0.3);
  return o > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(-5deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 24px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(8,10,14,0.7)', textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, lineHeight: 1.1, color: '#fff' }}>{hi}</div>
      <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: COL.russia }}>{en}</div>
    </div>) : null;
};

const Side: React.FC<{ x: number; y: number; o: number; k: number; col: string; hi: string; en: string }> = ({ x, y, o, k, col, hi, en }) => o > 0 ? (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '6px 20px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `3px solid ${col}`, textAlign: 'center', whiteSpace: 'nowrap' }}>
    <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff' }}>{hi}</div>
    <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: col }}>{en}</div>
  </div>) : null;

export const S70: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S70_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const wipeG = (at: number) => clamp01((t - at + 0.1) / 0.9);
  const rf = inOut(clamp01((t - T.ab - 0.4) / (T.nahin - T.ab - 0.5)));
  const blocked = clamp01((t - T.nahin + 0.05) / 0.3);
  const ship = projLL(c, ...toLL(along(ROUTE, RCUM, rf)));
  const dard = projLL(c, ...DARD), bosp = projLL(c, ...BOSP);
  const closed = clamp01((t - T.band + 0.05) / 0.35);

  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.3 + 0.12 * win(t, T.russia, T.britain + 0.5, 0.2, 0.4), line: c.mpp > 1000 ? 1.2 : 0 },
    { rings: GEO.uk1914, col: ALLY, o: 0.45 * win(t, T.britain - 0.1, NEVER, 0.2, 0.1), line: 1.2, wipe: { lon: -0.13, lat: 51.5, g: wipeG(T.britain), R: 1.4e6 } },
    { rings: GEO.france1914, col: ALLY, o: 0.45 * win(t, T.france - 0.1, NEVER, 0.2, 0.1), line: 1.2, wipe: { lon: 2.35, lat: 48.86, g: wipeG(T.france), R: 1.6e6 } },
    { rings: GEO.germany1914, col: CP, o: 0.5 * win(t, T.germany - 0.1, NEVER, 0.2, 0.1), line: 1.2, hatch: true, wipe: { lon: 13.4, lat: 52.5, g: wipeG(T.germany), R: 1.6e6 } },
    { rings: GEO.austria1914, col: CP, o: 0.5 * win(t, T.austria - 0.1, NEVER, 0.2, 0.1), line: 1.2, hatch: true, wipe: { lon: 16.37, lat: 48.2, g: wipeG(T.austria), R: 1.6e6 } },
    { rings: GEO.ottoman1914, col: CP, o: (c.mpp > 1500 ? 0.5 : 0.2) * (1 + 0.5 * win(t, T.turk, T.band + 0.4, 0.2, 0.4)) * win(t, T.ottoman - 0.1, NEVER, 0.2, 0.1), line: c.mpp > 1000 ? 1.2 : 0, hatch: c.mpp > 1500, wipe: { lon: 28.98, lat: 41.01, g: wipeG(T.ottoman), R: 3.2e6 } },
  ];
  const lines: LineSpec[] = [
    ...FRONTS.map((r, i) => ({ ring: r, f: inOut(clamp01((t - T.khilaaf + 0.2 - i * 0.12) / 0.7)), col: i < 2 ? COL.russia : ALLY, w: 7, head: true, glow: true, o: win(t, T.khilaaf - 0.2, T.yahin + 0.1, 0.2, 0.3) })),
    { ring: BOSPORUS, f: inOut(clamp01((t - T.straits + 0.1) / 0.6)), col: COL.gold, w: 14, glow: true, o: win(t, T.straits - 0.1, NEVER, 0.2, 0.1) },
    { ring: DARDANELLES, f: inOut(clamp01((t - T.straits + 0.1) / 0.6)), col: COL.gold, w: 14, glow: true, o: win(t, T.straits - 0.1, NEVER, 0.2, 0.1) },
    { ring: ROUTE, f: rf, col: ALLY, w: 5, dash: '12 8', glow: true, o: win(t, T.ab + 0.3, NEVER, 0.2, 0.1) },
    { ring: ONWARD, f: inOut(clamp01((t - T.raaste) / 0.8)), col: '#9aa0a8', w: 4, dash: '4 10', o: 0.8 * win(t, T.raaste, NEVER, 0.3, 0.1) },
  ];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* 1914: two sides */}
      {(() => { const p = projLL(c, 2.0, 46.5); return <Side x={p.x} y={p.y} o={win(t, T.khada - 0.1, T.yahin, 0.25, 0.3)} k={clamp01((t - T.khada + 0.1) / 0.35)} col={ALLY} hi="मित्र देश" en="THE ALLIES · ENTENTE" />; })()}
      {(() => { const p = projLL(c, 16.0, 45.3); return <Side x={p.x} y={p.y} o={win(t, T.khilaaf - 0.1, T.yahin, 0.25, 0.3)} k={clamp01((t - T.khilaaf + 0.1) / 0.35)} col="#c9ced6" hi="केंद्रीय शक्तियाँ" en="THE CENTRAL POWERS" />; })()}
      <Words t={t} words={[['नौ साल', T.nau], ['बाद', 1426.85], ['1914', T.y1914], ['में', 1428.0], ['पहला', T.pehla], ['विश्वयुद्ध', T.yuddh], ['शुरू', 1429.69], ['होता', 1430.07], ['है', 1430.38]]} y={70} size={100} hl={[2, 4, 5]} hlCol={COL.gold} out={T.russia - 0.06} en="NINE YEARS LATER, IN 1914, THE FIRST WORLD WAR BEGINS" enAt={T.yuddh} />
      <Words t={t} words={[['रशिया', T.russia], ['ब्रिटेन', T.britain], ['और', 1431.98], ['फ़्रांस', T.france], ['के', 1432.42], ['साथ', 1432.58], ['खड़ा', T.khada], ['होता', 1433.0], ['है', 1433.29]]} y={70} size={100} hl={[0, 1, 3]} hlCol="#8fb6ff" out={T.germany - 0.06} en="RUSSIA STANDS WITH BRITAIN AND FRANCE..." enAt={T.khada} />
      <Words t={t} words={[['जर्मनी', T.germany], ['ऑस्ट्रिया-', T.austria], ['हंगरी', 1434.95], ['और', 1435.35], ['ऑटोमन', T.ottoman], ['एम्पायर', 1435.98], ['के', 1436.44], ['ख़िलाफ़', T.khilaaf]]} y={70} size={84} hl={[0, 1, 2, 4, 5]} hlCol="#c9ced6" out={T.aur - 0.06} en="...AGAINST GERMANY, AUSTRIA-HUNGARY AND THE OTTOMAN EMPIRE" enAt={T.ottoman} />

      {/* the Straits come back, and close */}
      <Pin c={c} lon={BOSP[0] + 0.05} lat={BOSP[1]} o={win(t, T.straits - 0.1, T.ab + 0.4, 0.3, 0.3)} hi="बोस्पोरस" en="BOSPORUS" size={34} side="r" col={COL.gold} />
      <Pin c={c} lon={DARD[0] - 0.05} lat={DARD[1]} o={win(t, T.straits - 0.1, T.ab + 0.4, 0.3, 0.3)} hi="डार्डनेल्स" en="DARDANELLES" size={34} side="l" col={COL.gold} />
      {(() => { const o = win(t, T.yaad - 0.1, T.ab + 0.3, 0.2, 0.3), k = clamp01((t - T.yaad + 0.1) / 0.4), p = projLL(c, 27.7, 40.75); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y - 30 - 140 * (1 - back(k)), transform: 'translate(-50%, -100%)', opacity: o, textAlign: 'center' }}>
          <div style={{ padding: '6px 20px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `3px solid ${COL.russia}`, whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: COL.russia, lineHeight: 1.1 }}>याद है?</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#fff' }}>REMEMBER THE STRAITS</div>
          </div>
          <div style={{ width: 4, height: 30, margin: '0 auto', background: COL.russia }} />
        </div>) : null; })()}
      {closed > 0 && [dard, bosp].map((p, i) => (
        <svg key={i} width={140} height={140} viewBox="-70 -70 140 140" style={{ position: 'absolute', left: p.x - 70, top: p.y - 70, opacity: win(t, T.band - 0.05, T.ab + 0.6, 0.1, 0.3) * (c.mpp < 1500 ? 1 : 0), transform: `scale(${back(closed)})`, overflow: 'visible' }}>
          <line x1={-46} y1={-20} x2={46} y2={20} stroke={COL.russia} strokeWidth={12} strokeLinecap="round" />
          <circle cx={-46} cy={-20} r={9} fill="#fff" stroke={COL.russia} strokeWidth={4} />
          <circle cx={46} cy={20} r={9} fill="#fff" stroke={COL.russia} strokeWidth={4} />
        </svg>))}
      <Stamp x={1420} y={760} t={t} at={T.band} until={T.ab + 0.3} hi="बंद" en="CLOSED · 1914" size={72} />
      <Words t={t} words={[['और', T.aur], ['यहीं', T.yahin], ['वो', 1437.89], ['स्ट्रेट्स', T.straits], ['लौट', T.laut], ['आते', 1438.84], ['हैं', 1439.09]]} y={70} size={110} hl={[3, 4]} hlCol={COL.gold} out={T.jinhen - 0.06} en="AND HERE THE STRAITS COME BACK..." enAt={T.straits} />
      <Words t={t} words={[['जिन्हें', T.jinhen], ['याद', T.yaad], ['रखने', 1440.13], ['को', 1440.4], ['कहा', 1440.51], ['था', 1440.74]]} y={70} size={120} hl={[1, 2]} hlCol={COL.russia} out={T.turk - 0.06} en="...THE ONES I ASKED YOU TO REMEMBER" enAt={T.yaad} />
      <Words t={t} words={[['तुर्क', T.turk], ['स्ट्रेट्स', T.straits2], ['बंद', T.band], ['कर', 1442.74], ['देते', 1442.88], ['हैं', 1443.16]]} y={70} size={120} hl={[0, 2]} hlCol={COL.russia} out={T.ab - 0.06} en="THE TURKS CLOSE THE STRAITS" enAt={T.band} />

      {/* the sea road to Russia, blocked */}
      <Pin c={c} lon={30.73} lat={46.48} o={win(t, T.raaste - 0.1, NEVER, 0.3, 0.1)} hi="ओडेसा" en="ODESSA · RUSSIA'S BLACK SEA PORT" size={30} side="r" col={COL.gold} />
      <Pin c={c} lon={-5.6} lat={35.95} o={win(t, T.britain2, NEVER, 0.3, 0.1)} hi="जिब्राल्टर" en="GIBRALTAR" size={28} side="l" col="#8fb6ff" />
      {(() => { const o = win(t, T.ab + 0.3, NEVER, 0.25, 0.1); return o > 0 ? (
        <>
          <Steamer x={ship.x} y={ship.y} col={ALLY} o={o} s={1.25} />
          <div style={{ position: 'absolute', left: ship.x, top: ship.y - 70, transform: 'translate(-50%, -100%)', opacity: o * clamp01((t - T.hathiyaar + 0.2) / 0.3), padding: '3px 12px 1px', borderRadius: 8, background: '#6b4a26', border: '2px solid #fff', whiteSpace: 'nowrap', textAlign: 'center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, color: '#fff' }}>हथियार</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 10, letterSpacing: 2, color: '#f3dcb8' }}>ARMS FOR RUSSIA</div>
          </div>
        </>) : null; })()}
      {blocked > 0 && (() => { const s = 70 * back(blocked); return (
        <svg width={200} height={200} viewBox="-100 -100 200 200" style={{ position: 'absolute', left: dard.x - 100, top: dard.y - 100, overflow: 'visible' }}>
          <line x1={-s} y1={-s} x2={s} y2={s} stroke={COL.russia} strokeWidth={16} strokeLinecap="round" />
          <line x1={s} y1={-s} x2={-s} y2={s} stroke={COL.russia} strokeWidth={16} strokeLinecap="round" />
        </svg>); })()}
      <Words t={t} words={[['अब', T.ab], ['ब्रिटेन', T.britain2], ['और', 1444.18], ['फ़्रांस', 1444.34], ['चाहकर', T.chaahkar], ['भी', 1445.3]]} y={70} size={110} hl={[1, 3]} hlCol="#8fb6ff" out={T.samundar - 0.06} en="NOW BRITAIN AND FRANCE, HOWEVER HARD THEY TRY..." enAt={T.chaahkar} />
      <Words t={t} words={[['समुंदर', T.samundar], ['के', 1445.98], ['रास्ते', T.raaste], ['रशिया', T.russia2], ['को', 1446.92], ['हथियार', T.hathiyaar], ['नहीं', T.nahin], ['भेज पाते', T.bhej]]} y={70} size={100} hl={[5, 6, 7]} hlCol={COL.russia} out={T.y1915 - 0.06} en="...CAN'T SEND RUSSIA ARMS BY SEA" enAt={T.nahin} />
      <Words t={t} words={[['1915', T.y1915]]} y={70} size={120} hl={[0]} hlCol={COL.gold} />

      <YearTag v={t < T.y1914 - 0.3 ? 1905 : t < T.y1914 + 0.6 ? 1905 + 9 * inOut(clamp01((t - T.y1914 + 0.3) / 0.9)) : t < T.y1915 ? 1914 : 1914 + clamp01((t - T.y1915) / 0.5)} o={win(t, S70_T0, NEVER, 0.01, 0.1)} />
      <PrevEnd src="russia/fx/s69_end.jpg" t={t} t0={S70_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (1914); India's boundary as per the Government of India · fronts and sea route simplified`} />
    </AbsoluteFill>
  );
};
