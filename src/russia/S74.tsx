import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, Pin, PrevEnd, Shade, Tok, Words, YearTag, camKeys, curve, drift, proj, projLL, yearAt } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 74 (25:05.73–25:29.24): "Aur desh ke andar ek doosri ladaai chal rahi thi. Yuddh ka kharch chalaane ke liye sarkar
 * note chhaapti gayi. 1917 tak cheezon ke daam lagbhag chaar guna ho chuke the. Kisan sochte the, aise bekaar paise ka
 * karein kya, jab bazaar mein khareedne ko kuch hai hi nahin? To kisanon ne anaaj bechna band kar diya. Desh mein anaaj
 * tha, par vo shehron tak nahin pahunch raha tha."
 * Out of the dark: European Russia, the front far west, a second fight at home → Petrograd prints money, notes pile up →
 * prices: 1914 ×1, 1917 about ×4 → out to the farmland: worthless money, an empty market, the grain carts stop → grain
 * in the fields, routes to Moscow and Petrograd that break off halfway. */
export const S74_T0 = 1505.73, S74_T1 = 1529.24;
export const S74_DUR = S74_T1 - S74_T0;
const T = {
  aur: 1505.73, doosri: 1507.44, ladaai: 1507.84, yuddh: 1508.65, kharch: 1509.67, sarkar: 1510.75, note: 1511.29,
  chhaapti: 1511.62, y1917: 1512.16, daam: 1514.24, chaar: 1514.93, guna: 1515.4, kisan: 1516.18, bekaar: 1518.13,
  kya: 1519.44, jab: 1519.62, bazaar: 1520.15, kuch: 1521.16, nahin: 1521.73, to: 1522.27, anaaj: 1523.16, bechna: 1523.65,
  band: 1524.04, desh: 1525.24, anaaj2: 1525.69, par: 1526.73, shehron: 1526.96, nahin2: 1527.55, pahunch: 1527.78,
};
const NEVER = 99999;
const PETRO: [number, number] = [30.32, 59.94], MOSCOW: [number, number] = [37.62, 55.75];
const FARMS = [
  { lon: 34.55, lat: 49.59, hi: 'यूक्रेन', en: 'UKRAINE' },
  { lon: 39.2, lat: 51.67, hi: 'काली मिट्टी', en: 'BLACK-EARTH BELT' },
  { lon: 50.1, lat: 53.2, hi: 'वोल्गा', en: 'VOLGA' },
];
const ROUTES = [
  [[34.55, 49.59], [36.2, 51.6], [37.62, 55.75]],
  [[39.2, 51.67], [38.6, 53.6], [37.62, 55.75]],
  [[50.1, 53.2], [44.0, 55.0], [37.62, 55.75]],
  [[39.2, 51.67], [35.0, 56.5], [30.32, 59.94]],
] as [number, number][][];
const FRONT: [number, number][] = [[24.0, 57.4], [24.1, 56.95], [25.86, 56.5], [26.53, 55.87], [26.8, 54.85], [26.0, 53.13], [26.1, 52.11], [24.9, 51.4], [24.7, 50.5], [24.4, 49.4], [24.6, 47.9]];

// prettier-ignore
const KEYS: CK[] = [
  K(1505.73, 29.5, 53.6, 2100, 26),    // where scene 73 ended
  K(1507.6, 37.0, 55.4, 1800, 30),     // European Russia
  K(1509.9, 31.8, 59.1, 1100, 32),     // Petrograd
  K(1515.8, 32.1, 59.15, 1150, 32),
  K(1517.4, 39.5, 52.8, 1500, 30),     // the farmland
  K(1524.8, 40.0, 53.0, 1450, 30),
  K(1526.2, 38.5, 54.6, 1850, 30),     // grain and cities
  K(1529.24, 37.5, 54.8, 1750, 31),
];

const Note: React.FC<{ x: number; y: number; r: number; s: number; o: number; grey?: number }> = ({ x, y, r, s, o, grey = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 120 * s, height: 56 * s, transform: `translate(-50%, -50%) rotate(${r}deg)`, opacity: o, filter: `grayscale(${grey}) brightness(${1 - 0.35 * grey})`,
    borderRadius: 4 * s, background: 'linear-gradient(135deg, #d9c9a3, #b9a77e)', border: `${1.5 * s}px solid #6d5f3d`, boxShadow: '0 4px 10px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${8 * s}px` }}>
    <span style={{ fontFamily: NUM, fontSize: 26 * s, color: '#4a3f26' }}>100</span>
    <span style={{ width: 22 * s, height: 22 * s, borderRadius: '50%', border: `${2 * s}px solid #6d5f3d` }} />
    <span style={{ fontFamily: EN, fontWeight: 800, fontSize: 9 * s, letterSpacing: 1, color: '#4a3f26' }}>RUB.</span>
  </div>
);

export const S74: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S74_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const petro = projLL(c, ...PETRO), moscow = projLL(c, ...MOSCOW);
  const lift = win(t, S74_T0, NEVER, 0.6, 0.1);
  const grey = clamp01((t - T.bekaar + 0.2) / 0.8);
  const kRoute = inOut(clamp01((t - T.par + 0.4) / 1.4));

  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.28, line: 1.2 },
    { rings: GEO.germany1914, col: '#8C939D', o: 0.3, line: 1, hatch: true },
    { rings: GEO.austria1914, col: '#8C939D', o: 0.3, line: 1, hatch: true },
  ];
  const lines: LineSpec[] = [
    { ring: curve(FRONT, 8), f: 1, col: '#FF4B4B', w: 6, dash: '16 9', glow: true, o: 1 },
    ...ROUTES.map((r, i): LineSpec => ({ ring: curve(r, 10), f: 0.58 * clamp01((t - T.par + 0.4 - i * 0.12) / 1.2), col: COL.gold, w: 9, dash: '14 9', head: false, glow: true, o: win(t, T.par - 0.4, NEVER, 0.2, 0.1) })),
  ];
  const routeEnds = ROUTES.map((r) => { const ring = curve(r, 10), n = ring.length - 1, idx = Math.min(n, Math.round(n * 0.58)); return ring[idx]; });

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the home front */}
      {(() => { const o = win(t, T.doosri - 0.1, T.yuddh + 0.6, 0.3, 0.5), k = (t - T.doosri) * 1.6; if (o <= 0) return null; return (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible' }}>
          {[petro, moscow].map((p, i) => [0, 1].map((j) => { const ph = ((k + j * 0.5 + i * 0.25) % 1 + 1) % 1; return (
            <circle key={`${i}${j}`} cx={p.x} cy={p.y} r={20 + 110 * ph} fill="none" stroke={COL.russia} strokeWidth={4} opacity={1 - ph} />); }))}
        </svg>); })()}
      {(() => { const o = win(t, T.ladaai - 0.1, T.yuddh + 0.5, 0.2, 0.4), k = clamp01((t - T.ladaai + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: moscow.x + 60, top: moscow.y + 40, transform: `scale(${0.7 + 0.3 * back(k)})`, transformOrigin: 'left top', opacity: o, padding: '6px 16px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.russia}` }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>घर के अंदर</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: '#FF8A8A' }}>THE HOME FRONT</div>
        </div>) : null; })()}
      <Pin c={c} lon={PETRO[0]} lat={PETRO[1]} o={win(t, T.aur + 0.6, NEVER, 0.3, 0.1) * clamp01((petro.y - 190) / 80)} hi="पेत्रोग्राद" en="PETROGRAD" size={c.mpp > 1300 ? 28 : 36} side="r" />
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, T.aur + 0.6, NEVER, 0.3, 0.1) * clamp01((moscow.y - 190) / 80)} hi="मॉस्को" en="MOSCOW" size={c.mpp > 1300 ? 28 : 36} side="r" />
      <Words t={t} words={[['और', T.aur], ['देश', 1506.36], ['के', 1506.65], ['अंदर', 1506.8], ['एक', 1507.16], ['दूसरी', T.doosri], ['लड़ाई', T.ladaai], ['चल', 1508.09], ['रही', 1508.25], ['थी', 1508.49]]} y={70} size={100} hl={[3, 5, 6]} hlCol={COL.gold} out={T.yuddh - 0.06} en="AND AT HOME, A SECOND WAR WAS ON" enAt={T.doosri} />

      {/* printing money */}
      {Array.from({ length: 26 }).map((_, i) => { const at = T.sarkar + i * 0.11, k = clamp01((t - at) / 0.6), o = win(t, at, T.kisan + 0.3, 0.1, 0.4); if (o <= 0) return null;
        const ang = (i * 137.5) % 360, d = 90 + (i % 5) * 38, tx = petro.x + 180 + Math.cos((ang * Math.PI) / 180) * d, ty = petro.y + 120 + Math.sin((ang * Math.PI) / 180) * d * 0.6;
        return <Note key={i} x={petro.x + (tx - petro.x) * inOut(k)} y={petro.y + (ty - petro.y) * inOut(k) - 60 * Math.sin(Math.PI * k)} r={(i * 47) % 60 - 30} s={0.8} o={o} grey={grey} />; })}
      <Tok src={IMG('98')} asp={ASP('98')} x={petro.x + 180} y={petro.y + 230} h={150 + 70 * clamp01((t - T.note) / 1.5)} o={win(t, T.note - 0.1, T.kisan + 0.3, 0.3, 0.4)} pop={clamp01((t - T.note + 0.1) / 0.4)} />
      {(() => { const o = win(t, T.chhaapti - 0.1, T.y1917 + 0.6, 0.2, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: petro.x - 40, top: petro.y + 70, transform: 'translate(-100%, 0)', opacity: o, padding: '6px 16px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: COL.gold }}>नोट छपाई</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.7)' }}>PRINTING MONEY FOR THE WAR</div>
        </div>) : null; })()}
      <Words t={t} words={[['युद्ध', T.yuddh], ['का', 1509.55], ['ख़र्च', T.kharch], ['चलाने', 1509.96], ['के', 1510.35], ['लिए', 1510.51], ['सरकार', T.sarkar], ['नोट', T.note], ['छापती', T.chhaapti], ['गई', 1512.0]]} y={70} size={96} hl={[2, 7, 8]} hlCol={COL.gold} out={T.y1917 - 0.06} en="TO PAY FOR THE WAR, THE GOVERNMENT KEPT PRINTING MONEY" enAt={T.note} />

      {/* prices x4 */}
      {(() => { const o = win(t, T.y1917 - 0.1, T.kisan + 0.2, 0.25, 0.4); if (o <= 0) return null; const k = inOut(clamp01((t - T.daam) / 1.1));
        const bars = [{ y: '1914', v: 1, lab: '×1' }, { y: '1917', v: 1 + 3 * k, lab: k > 0.95 ? '≈ ×4' : `×${(1 + 3 * k).toFixed(1)}` }];
        return (
          <div style={{ position: 'absolute', left: 1350, top: 260, width: 500, opacity: o, padding: '18px 24px', borderRadius: 16, background: 'rgba(8,10,14,0.9)', border: '1.5px solid rgba(255,255,255,0.18)' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>चीज़ों के दाम</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', marginBottom: 14 }}>PRICES IN RUSSIA · ROUGHLY</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 50, height: 300, paddingLeft: 40 }}>
              {bars.map((b) => (
                <div key={b.y} style={{ textAlign: 'center', width: 130 }}>
                  <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 40, color: b.y === '1917' ? COL.russia : '#fff' }}>{b.lab}</div>
                  <div style={{ height: 46 * b.v, borderRadius: '8px 8px 0 0', background: b.y === '1917' ? COL.russia : 'rgba(255,255,255,0.55)' }} />
                  <div style={{ fontFamily: NUM, fontSize: 30, color: 'rgba(255,255,255,0.8)', marginTop: 6 }}>{b.y}</div>
                </div>))}
            </div>
          </div>);
      })()}
      <Words t={t} words={[['1917', T.y1917], ['तक', 1513.42], ['चीज़ों', 1513.65], ['के', 1514.15], ['दाम', T.daam], ['लगभग', 1514.51], ['चार', T.chaar], ['गुना', T.guna], ['हो', 1515.62], ['चुके', 1515.76], ['थे', 1515.98]]} y={70} size={96} hl={[0, 4, 6, 7]} hlCol={COL.russia} out={T.kisan - 0.06} en="BY 1917, PRICES HAD GONE UP ABOUT FOUR TIMES" enAt={T.chaar} />

      {/* the farmland: worthless money, an empty market, the grain stops */}
      {FARMS.map((fm, i) => { const p = projLL(c, fm.lon, fm.lat), o = win(t, T.kisan - 0.1 + i * 0.1, NEVER, 0.3, 0.1); return o > 0 ? (
        <div key={fm.en} style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, -50%)', opacity: o }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 380, height: 220, transform: 'translate(-50%, -50%)', borderRadius: '50%', background: `radial-gradient(ellipse, rgba(232,184,72,${0.45 * win(t, T.desh - 0.1, NEVER, 0.4, 0.1) + 0.15}), rgba(232,184,72,0) 70%)` }} />
          <div style={{ position: 'relative', textAlign: 'center', whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 42, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>{fm.hi}</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 3, color: COL.gold, textShadow: '0 2px 6px rgba(0,0,0,0.9)' }}>{fm.en}</div>
          </div>
        </div>) : null; })}
      {(() => { const o = win(t, T.kisan, T.to + 0.3, 0.3, 0.4); if (o <= 0) return null; return (
        <div style={{ position: 'absolute', left: 1360, top: 600, width: 470, opacity: o, padding: '16px 22px', borderRadius: 16, background: 'rgba(8,10,14,0.9)', border: '1.5px solid rgba(255,255,255,0.18)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ position: 'relative', width: 140, height: 80 }}>
              {[0, 1, 2].map((i) => <Note key={i} x={60 + i * 12} y={40 + i * 6} r={-12 + i * 9} s={0.75} o={1} grey={grey} />)}
            </div>
            <div>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff' }}>{grey > 0.5 ? 'बेकार पैसा?' : 'किसान का पैसा'}</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>{grey > 0.5 ? 'WORTHLESS MONEY?' : "THE FARMER'S MONEY"}</div>
            </div>
          </div>
          {(() => { const o2 = clamp01((t - T.bazaar + 0.1) / 0.3); return o2 > 0 ? (
            <div style={{ marginTop: 16, opacity: o2, borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 14, display: 'flex', alignItems: 'center', gap: 18 }}>
              <svg width={140} height={96} viewBox="0 0 140 96">
                <path d="M6 30 L70 6 L134 30 Z" fill="#7d1c25" />
                <rect x={14} y={30} width={112} height={62} fill="none" stroke="#fff" strokeWidth={3} />
                {[46, 64, 82].map((y) => <line key={y} x1={18} y1={y} x2={122} y2={y} stroke="rgba(255,255,255,0.7)" strokeWidth={3} />)}
              </svg>
              <div>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff' }}>बाज़ार <span style={{ color: COL.russia, opacity: clamp01((t - T.kuch) / 0.3) }}>खाली</span></div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>NOTHING TO BUY</div>
              </div>
            </div>) : null; })()}
        </div>); })()}
      <Words t={t} words={[['किसान', T.kisan], ['सोचते', 1516.93], ['थे', 1517.31], ['ऐसे', 1517.51], ['बेकार', T.bekaar], ['पैसे', 1518.64], ['का', 1518.95], ['करें', 1519.09], ['क्या', T.kya]]} y={70} size={100} hl={[0, 4, 5]} hlCol={COL.gold} out={T.jab - 0.06} en="FARMERS WONDERED: WHAT USE IS MONEY LIKE THIS..." enAt={T.bekaar} />
      <Words t={t} words={[['जब', T.jab], ['बाज़ार', T.bazaar], ['में', 1520.56], ['ख़रीदने', 1520.69], ['को', 1521.05], ['कुछ', T.kuch], ['है', 1521.35], ['ही', 1521.6], ['नहीं', T.nahin]]} y={70} size={96} hl={[1, 5, 8]} hlCol={COL.russia} out={T.to - 0.06} en="...WHEN THERE IS NOTHING IN THE MARKET TO BUY?" enAt={T.bazaar} />
      {(() => { const p = projLL(c, 39.2, 51.67); return (
        <Tok src={IMG('94')} asp={ASP('94')} x={p.x - 40} y={p.y + 120} h={150} o={win(t, T.to - 0.1, T.desh + 0.2, 0.3, 0.4)} pop={clamp01((t - T.to + 0.1) / 0.4)} />); })()}
      {(() => { const p = projLL(c, 39.2, 51.67), o = win(t, T.band - 0.05, T.desh + 0.2, 0.15, 0.4), k = clamp01((t - T.band + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x - 40, top: p.y + 200, transform: `translate(-50%, -50%) rotate(-6deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 20px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(8,10,14,0.75)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, lineHeight: 1.1, color: '#fff' }}>अनाज बेचना <span style={{ color: COL.russia }}>बंद</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 4, color: '#FF8A8A' }}>GRAIN SALES STOP</div>
        </div>) : null; })()}
      <AiTag o={win(t, T.note + 0.2, T.kisan, 0.2, 0.2) + win(t, T.to + 0.2, T.desh, 0.2, 0.2)} text="IMAGE" />
      <Words t={t} words={[['तो', T.to], ['किसानों', 1522.55], ['ने', 1522.95], ['अनाज', T.anaaj], ['बेचना', T.bechna], ['बंद', T.band], ['कर', 1524.36], ['दिया', 1524.55]]} y={70} size={104} hl={[1, 3, 5]} hlCol={COL.russia} out={T.desh - 0.06} en="SO THE FARMERS STOPPED SELLING GRAIN" enAt={T.band} />

      {/* grain that never reached the cities */}
      {routeEnds.map((e, i) => { const p = proj(c, e[0], e[1]), o = win(t, T.nahin2 - 0.1 + i * 0.1, NEVER, 0.15, 0.1), k = clamp01((t - T.nahin2 + 0.1 - i * 0.1) / 0.25); return o > 0 && kRoute > 0.9 ? (
        <svg key={i} width={56} height={56} style={{ position: 'absolute', left: p.x - 28, top: p.y - 28, opacity: o, transform: `scale(${0.4 + 0.6 * back(k)})`, overflow: 'visible' }}>
          <circle cx={28} cy={28} r={22} fill="rgba(8,10,14,0.85)" stroke={COL.russia} strokeWidth={3} />
          <path d="M19 19 L37 37 M37 19 L19 37" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </svg>) : null; })}
      {[petro, moscow].map((p, i) => { const o = win(t, T.shehron - 0.1, NEVER, 0.3, 0.1), ph = ((t * 1.4 + i * 0.5) % 1); return o > 0 ? (
        <svg key={i} width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible', pointerEvents: 'none' }}>
          <circle cx={p.x} cy={p.y} r={18 + 70 * ph} fill="none" stroke={COL.russia} strokeWidth={4} opacity={1 - ph} />
        </svg>) : null; })}
      {(() => { const o = win(t, T.pahunch - 0.1, NEVER, 0.2, 0.1), k = clamp01((t - T.pahunch + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1500, top: 860, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * back(k)})`, opacity: o, padding: '8px 22px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.russia}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff' }}>अनाज था · <span style={{ color: COL.russia }}>शहर भूखे</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.7)' }}>THE GRAIN WAS THERE · IT NEVER REACHED THE CITIES</div>
        </div>) : null; })()}
      <Words t={t} words={[['देश', T.desh], ['में', 1525.51], ['अनाज', T.anaaj2], ['था,', 1526.02], ['पर', T.par], ['वो', 1526.84], ['शहरों', T.shehron], ['तक', 1527.4], ['नहीं', T.nahin2], ['पहुँच', T.pahunch], ['रहा', 1527.98], ['था', 1528.2]]} y={70} size={90} hl={[2, 6, 8]} hlCol={COL.gold} en="THE COUNTRY HAD GRAIN, BUT IT WASN'T REACHING THE CITIES" enAt={T.shehron} />

      <YearTag v={yearAt([[S74_T0, 1916], [T.y1917, 1917]], t)} o={lift} />
      <PrevEnd src="russia/fx/s73_end.jpg" t={t} t0={S74_T0} dur={0.4} />
      <Credit text={`${CREDIT_MAP} · borders and front lines simplified (1917); India's boundary as per the Government of India · banknotes and cart: AI illustration · price rise approximate`} />
    </AbsoluteFill>
  );
};
