import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Shot, Tok, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { S } from './S50';

/** Scene 56 (19:03.64–19:13.49): "Phir Central Asia. Russian senaayein Tashkent, Samarkand aur Fergana ghaati par kabza karti
 * hain: kapaas ke liye, bazaar ke liye, aur ek surakshit sarhad ke liye."
 * East across the Caspian to Central Asia → columns push south from the steppe; the Turkestan squad stands up at Tashkent
 * (1865), Samarkand (1868), the Fergana valley fills (1876) → Samarkand pops up (the Registan, the column marching in) →
 * three reasons stack up: cotton, markets, a safe border (the new southern line glows) → the camera leans south. */
export const S56_T0 = 1143.64, S56_T1 = 1153.49;
export const S56_DUR = S56_T1 - S56_T0;
const T = {
  phir: 1143.64, central: 1144.09, asia: 1144.67, russian: 1145.07, sena: 1145.71, tashkent: 1146.27, samarkand: 1147.02,
  fergana: 1147.84, ghati: 1148.31, kabza: 1148.82, kapas: 1149.58, bazaar: 1150.78, aur: 1151.98, surakshit: 1152.16, sarhad: 1152.71,
};
const NEVER = 99999;
const TASH: [number, number] = [69.24, 41.3], SAM: [number, number] = [66.96, 39.65];
const POP0 = 1148.55, POP1 = 1150.75;
const FERGANA = curve([[70.6, 40.3], [71.3, 41.0], [72.3, 41.25], [73.3, 40.8], [72.9, 40.2], [71.7, 39.95], [70.6, 40.3]], 6);
const PUSH = [
  curve([[61.0, 47.5], [64.5, 45.0], [67.5, 42.8], [69.1, 41.45]], 24),
  curve([[56.5, 45.0], [60.5, 42.5], [64.5, 40.6], [66.8, 39.75]], 24),
  curve([[69.4, 41.25], [70.6, 40.9], [71.8, 40.6]], 16),
];
const BORDER = curve([[53.5, 37.4], [56.5, 38.1], [59.5, 37.0], [61.2, 36.6], [62.5, 35.6], [64.5, 36.4], [65.5, 37.5], [67.3, 37.2], [68.5, 37.1], [70.0, 37.6], [71.4, 36.9], [73.0, 37.3]], 40);

// prettier-ignore
const KEYS: CK[] = [
  K(1143.64, 34.3, 43.1, 1900, 30),   // where scene 55 ended
  K(1144.9, 64.0, 42.5, 3300, 30),    // Central Asia
  K(1146.2, 66.5, 41.6, 2500, 31),
  K(1148.4, 68.0, 40.9, 2300, 31),
  K(1151.0, 65.5, 40.0, 3000, 30),
  K(1153.49, 66.5, 38.8, 3200, 30),   // leaning south
];

const Reason: React.FC<{ i: number; t: number; at: number; hi: string; en: string; icon: React.ReactNode }> = ({ i, t, at, hi, en, icon }) => {
  const k = clamp01((t - at + 0.1) / 0.35);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', right: 70, top: 260 + 150 * i, width: 400, display: 'flex', alignItems: 'center', gap: 16, opacity: k, transform: `translateX(${(1 - back(k)) * 120}px)`, padding: '10px 18px', borderRadius: 14, background: 'rgba(8,10,14,0.88)', border: `3px solid ${COL.gold}`, boxShadow: '0 12px 30px rgba(0,0,0,0.6)' }}>
      <svg width={84} height={84} viewBox="0 0 120 120" style={{ flex: 'none' }}>{icon}</svg>
      <div>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>{hi}</div>
        <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.gold }}>{en}</div>
      </div>
    </div>
  );
};

export const S56: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S56_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);

  const fills: FillSpec[] = [
    { rings: GEO.era['1856'], col: COL.russia, o: 0.12 + 0.4 * zf, line: 0.8, grp: 'ru' },
    { rings: GEO.era['1881'], col: COL.russia, o: 0.12 + 0.4 * zf, line: 0.8, wipe: { lon: 64, lat: 47, g: clamp01((t - T.tashkent + 0.3) / 2.2), R: 2200000 }, grp: 'ru' },
    { rings: [FERGANA], col: COL.gold, o: 0.6 * win(t, T.fergana - 0.1, NEVER, 0.3, 0.1), line: 1.2, wipe: { lon: 71.9, lat: 40.6, g: clamp01((t - T.fergana + 0.1) / 0.6) } },
  ];
  const lines: LineSpec[] = [
    ...PUSH.map((r, i): LineSpec => ({ ring: r, f: inOut(clamp01((t - [T.sena, T.tashkent + 0.2, T.fergana - 0.1][i] + 0.2) / 0.9)), col: COL.russia, w: 13, head: true, glow: true, o: win(t, T.sena - 0.3, T.kapas, 0.1, 0.4) })),
    { ring: BORDER, f: inOut(clamp01((t - T.surakshit + 0.1) / 1.0)), col: COL.gold, w: 9, glow: true, o: win(t, T.surakshit - 0.2, NEVER, 0.1, 0.1) },
  ];
  const sam = projLL(c, ...SAM), sqd = projLL(c, 65.6, 43.4);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      <MapLabel c={c} lon={64.5} lat={44.0} hi="सेंट्रल एशिया" en="CENTRAL ASIA" size={46} col="#fff" o={win(t, T.central, T.tashkent, 0.3, 0.4)} />
      <MapLabel c={c} lon={51.0} lat={42.0} hi="कैस्पियन" en="CASPIAN SEA" size={30} col="#fff" o={win(t, 0.0, T.sena, 0.01, 0.4)} />
      <Words t={t} words={[['फिर', T.phir], ['सेंट्रल', T.central], ['एशिया', T.asia]]} y={70} size={120} hl={[1, 2]} out={T.russian - 0.1} en="THEN, CENTRAL ASIA" enAt={T.central} />

      {/* the columns, the squad at Tashkent, the cities */}
      <Tok src={IMG('66')} asp={ASP('66')} x={sqd.x} y={sqd.y} h={170} o={win(t, T.sena - 0.1, POP0 + 0.1, 0.3, 0.2) + win(t, POP1 + 0.1, NEVER, 0.3, 0.1)} pop={(t - T.sena + 0.1) / 0.35} />
      <AiTag o={win(t, T.sena, POP0, 0.3, 0.2)} text="IMAGE" />
      {([[TASH, 'ताशकंद', 'TASHKENT', '1865', T.tashkent, 'r'], [SAM, 'समरकंद', 'SAMARKAND', '1868', T.samarkand, 'l']] as const).map(([p, hi, en, yr, at, side], i) => {
        const q = projLL(c, p[0], p[1]), o = win(t, at - 0.05, NEVER, 0.25, 0.1), k = clamp01((t - at + 0.05) / 0.3);
        return o > 0 ? (
          <React.Fragment key={i}>
            <Pin c={c} lon={p[0]} lat={p[1]} o={o} hi={hi} en={en} size={30} side={side} col={COL.gold} />
            <div style={{ position: 'absolute', left: q.x + (i === 0 ? -24 : -30), top: q.y + (i === 0 ? -22 : 26), transform: `translateX(-100%) scale(${back(k)})`, opacity: o, padding: '0 10px', borderRadius: 6, background: COL.russia, fontFamily: NUM, fontSize: 30, color: '#fff' }}>{yr}</div>
          </React.Fragment>
        ) : null; })}
      {(() => { const p = projLL(c, 72.1, 40.0), o = win(t, T.fergana, NEVER, 0.3, 0.1); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, 0)', opacity: o, textAlign: 'center', whiteSpace: 'nowrap', textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}>फ़रग़ाना घाटी</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.gold }}>FERGANA VALLEY · 1876</div>
        </div>) : null; })()}
      <Words t={t} words={[['रशियन', T.russian], ['सेनाएँ', T.sena], ['ताशकंद', T.tashkent], ['समरकंद', T.samarkand]]} y={70} size={110} hl={[2, 3]} out={T.fergana - 0.12} en="RUSSIAN ARMIES TAKE TASHKENT, SAMARKAND" enAt={T.tashkent} />
      <Words t={t} words={[['और', 1147.62], ['फ़रग़ाना', T.fergana], ['घाटी', T.ghati], ['पर', 1148.64], ['कब्ज़ा', T.kabza], ['करती', 1149.15], ['हैं', 1149.45]]} y={70} size={110} hl={[1, 2, 4]} out={T.kapas - 0.1} en="AND THE FERGANA VALLEY" enAt={T.ghati} />

      {/* Samarkand: the column marches into the Registan */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={sam.x} ay={sam.y} tilt={c.tilt} push={0.07} truck={1} fx="dust" fxAmt={0.4}
        grade="contrast(1.05) saturate(0.85) brightness(0.97)"
        layers={[{ src: PLATE('65'), x: -110, y: -70, w: 2140, depth: 50 }]}
        title={{ hi: 'समरकंद · 1868', en: 'RUSSIAN TROOPS ENTER SAMARKAND', x: 110, y: 110, at: POP0 + 0.3, size: 70 }} />
      <AiTag o={win(t, POP0 + 0.3, POP1 - 0.1, 0.3, 0.3)} text="IMAGE" />

      {/* why: cotton, markets, a safe border */}
      <Reason i={0} t={t} at={T.kapas} hi="कपास" en="COTTON" icon={
        <g {...S}><path d="M60 112 L60 70 M60 82 L40 96 M60 82 L80 96" /><circle cx={60} cy={40} r={18} fill="#f4f1ea" /><circle cx={40} cy={54} r={16} fill="#f4f1ea" /><circle cx={80} cy={54} r={16} fill="#f4f1ea" /><path d="M42 70 L60 62 L78 70" /></g>} />
      <Reason i={1} t={t} at={T.bazaar} hi="बाज़ार" en="MARKETS" icon={
        <g {...S}><path d="M14 46 L26 20 L94 20 L106 46 Z" /><path d="M14 46 Q24 58 34 46 Q44 58 54 46 Q64 58 74 46 Q84 58 94 46 Q100 54 106 46" /><path d="M24 54 L24 104 L96 104 L96 54 M48 104 L48 74 L72 74 L72 104" /></g>} />
      <Reason i={2} t={t} at={T.surakshit} hi="सुरक्षित सरहद" en="A SAFE BORDER" icon={
        <g {...S}><path d="M60 12 L98 26 L98 58 Q98 92 60 110 Q22 92 22 58 L22 26 Z" /><path d="M42 60 L56 74 L80 46" /></g>} />
      <Words t={t} words={[['कपास', T.kapas], ['के', 1150.4], ['लिए', 1150.47]]} y={70} size={120} hl={[0]} out={T.bazaar - 0.1} en="FOR COTTON" enAt={T.kapas} />
      <Words t={t} words={[['बाज़ार', T.bazaar], ['के', 1151.31], ['लिए', 1151.47]]} y={70} size={120} hl={[0]} out={T.aur - 0.1} en="FOR MARKETS" enAt={T.bazaar} />
      <Words t={t} words={[['और', T.aur], ['एक', 1152.04], ['सुरक्षित', T.surakshit], ['सरहद', T.sarhad], ['के', 1153.13], ['लिए', 1153.29]]} y={70} size={120} hl={[2, 3]} en="AND A SAFE BORDER" enAt={T.sarhad} />

      <YearTag v={t < T.tashkent ? 1864 : t < T.samarkand ? 1865 : t < T.fergana ? 1868 : 1876} />
      <PrevEnd src="russia/fx/s55_end.jpg" t={t} t0={S56_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · troops, Samarkand: AI illustration`} />
    </AbsoluteFill>
  );
};
