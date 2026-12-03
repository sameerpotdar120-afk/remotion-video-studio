import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { S } from './S50';
import { DOTS } from './S53';

/** Scene 54 (18:23.53–18:40.73): "Uske baad naye court aate hain, sthaaniya sarkaarein aati hain, aur sab ke liye sainik
 * seva. Russia phir se Europe ko pakadne ki koshish mein lag jaata hai. Par is aazaadi mein ek pench tha: jo zameen kisaanon
 * ko mili, uske liye unhe kaanoonan 49 saal tak paisa bharna tha. Black Sea..."
 * The 230 dots fade → three reform cards stand up on the board (courts 1864, zemstvo 1864, military service 1874) → out
 * west: Europe ahead in gold, Russia's arrow reaching for it → back down to the village: a screw turns into the board on
 * "pench" → the peasants' strip fields wipe in → coins rise off the fields towards the state, a 49-coin timeline 1861 →
 * 1910 → a fast swing south to the Black Sea. */
export const S54_T0 = 1103.53, S54_T1 = 1120.73;
export const S54_DUR = S54_T1 - S54_T0;
const T = {
  uske: 1103.53, naye: 1104.31, court: 1104.76, sthaniya: 1105.6, sarkare: 1106.13, aur: 1107.0, sab: 1107.47, sainik: 1108.15,
  seva: 1108.69, russia: 1109.0, phir: 1109.75, europe: 1110.22, pakad: 1110.6, koshish: 1111.18, par: 1112.18, aazaadi: 1112.89,
  ek: 1113.67, pench: 1113.89, jo: 1114.49, zameen: 1115.0, kisaano: 1115.36, mili: 1115.93, uske2: 1116.18, kanoonan: 1117.35,
  y49: 1117.89, saal: 1118.56, paisa: 1119.11, bharna: 1119.47, black: 1119.93, sea: 1120.56,
};
const G = GEO as unknown as Record<string, Ring[]>;
const MOS: [number, number] = [37.62, 55.75], VIL: [number, number] = [38.6, 55.2], BERLIN: [number, number] = [13.4, 52.52];
const NEVER = 99999;
// strip fields round the village (lon/lat), wiped in one after another
const MX = (lo: number) => lo * 6378137 * Math.PI / 180, MY = (la: number) => 6378137 * Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
const STRIPS: Ring[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
  const lo0 = VIL[0] - 1.2 + 0.3 * i, lo1 = lo0 + 0.26, la0 = VIL[1] - 0.9 + 0.05 * (i % 2), la1 = VIL[1] - 0.12 - 0.04 * (i % 3);
  return [[MX(lo0), MY(la0)], [MX(lo1), MY(la0 + 0.02)], [MX(lo1 + 0.02), MY(la1)], [MX(lo0 + 0.01), MY(la1 + 0.02)], [MX(lo0), MY(la0)]];
});
const CHASE = curve([[37.62, 55.75], [32.5, 55.0], [27.0, 54.0], [21.0, 53.0], [21.5, 53.3]], 30);

// prettier-ignore
const KEYS: CK[] = [
  K(1103.53, 41.0, 54.8, 3700, 29),   // where scene 53 ended
  K(1104.3, 40.0, 55.0, 3900, 29),
  K(1108.9, 39.0, 55.2, 4100, 29),
  K(1109.9, 22.0, 53.5, 5600, 30),    // Europe and Russia
  K(1111.9, 23.0, 53.4, 5400, 30),
  K(1112.9, 38.4, 55.1, 1300, 32),    // back to the village
  K(1114.4, 38.5, 54.85, 1250, 33),
  K(1116.1, 38.5, 54.8, 1150, 33),
  K(1119.5, 38.5, 54.85, 1300, 33),
  K(1120.5, 34.0, 44.6, 3300, 30),    // the Black Sea
  K(1120.73, 34.0, 44.5, 3250, 30),
];

const Card: React.FC<{ x: number; y: number; k: number; o: number; hi: string; en: string; year: string; icon: React.ReactNode }> = ({ x, y, k, o, hi, en, year, icon }) => (o <= 0 || k <= 0 ? null : (
  <div style={{ position: 'absolute', left: x, top: y, width: 460, transform: `translate(-50%, -50%) perspective(900px) rotateX(${(1 - back(k)) * 70}deg)`, transformOrigin: '50% 100%', opacity: o, padding: '22px 20px 18px', borderRadius: 16, background: 'rgba(10,12,16,0.88)', border: `3px solid ${COL.gold}`, boxShadow: '0 20px 40px rgba(0,0,0,0.6)', textAlign: 'center' }}>
    <svg width={120} height={100} viewBox="0 0 120 100" style={{ display: 'block', margin: '0 auto 8px' }}>{icon}</svg>
    <div style={{ fontFamily: NUM, fontSize: 40, color: COL.gold, lineHeight: 1 }}>{year}</div>
    <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#fff', lineHeight: 1.2, marginTop: 6 }}>{hi}</div>
    <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>{en}</div>
  </div>
));

const Screw: React.FC<{ x: number; y: number; k: number; o: number }> = ({ x, y, k, o }) => (o <= 0 ? null : (
  <svg width={160} height={260} viewBox="0 0 160 260" style={{ position: 'absolute', left: x - 80, top: y - 250 + 90 * inOut(k), opacity: o, filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.7))' }}>
    <defs><clipPath id="screwclip"><rect x={0} y={0} width={160} height={250 - 90 * inOut(k)} /></clipPath></defs>
    <g clipPath="url(#screwclip)">
      <ellipse cx={80} cy={34} rx={62} ry={22} fill="#9aa1a9" stroke="#fff" strokeWidth={3} />
      <path d={`M ${80 - 40 * Math.cos(k * 12)} ${34 - 10 * Math.sin(k * 12)} L ${80 + 40 * Math.cos(k * 12)} ${34 + 10 * Math.sin(k * 12)}`} stroke="#2a2d31" strokeWidth={9} strokeLinecap="round" />
      <path d="M 62 52 L 98 52 L 94 220 L 80 250 L 66 220 Z" fill="#8a9098" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const yy = 62 + ((i * 20 + 20 * ((k * 6) % 1)) % 160); return <path key={i} d={`M 58 ${yy} L 102 ${yy + 12}`} stroke="#d9dde3" strokeWidth={4} strokeLinecap="round" />; })}
    </g>
  </svg>
));

export const S54: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S54_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const europe = win(t, T.russia - 0.2, T.par + 0.4, 0.4, 0.5);
  const fieldsO = win(t, T.zameen - 0.2, T.black, 0.01, 0.4);

  const fills: FillSpec[] = [
    { rings: GEO.era['1881'] ?? GEO.era['1856'], col: COL.russia, o: (0.12 + 0.4 * zf) * (1 - 0.6 * fieldsO), line: 0.8 },
    { rings: G.uk1853, col: COL.gold, o: 0.45 * europe, line: 0.8 },
    { rings: G.france1853, col: COL.gold, o: 0.45 * europe, line: 0.8 },
    ...STRIPS.map((r, i): FillSpec => ({ rings: [r], col: i % 2 ? '#e8c35a' : '#c9a23f', o: 0.75 * fieldsO, line: 1.2, wipe: { lon: VIL[0], lat: VIL[1], g: clamp01((t - T.zameen - 0.08 * i) / 0.5) } })),
  ];
  const lines: LineSpec[] = [
    { ring: CHASE, f: inOut(clamp01((t - T.pakad + 0.3) / 1.4)), col: COL.russia, w: 14, head: true, glow: true, o: win(t, T.pakad - 0.3, T.par + 0.3, 0.1, 0.4) },
  ];
  const vil = projLL(c, ...VIL), mos = projLL(c, ...MOS), ber = projLL(c, ...BERLIN);
  const cardsO = win(t, T.court - 0.2, T.russia + 0.2, 0.01, 0.4);
  const coinsO = win(t, T.uske2 - 0.1, T.black + 0.1, 0.3, 0.3);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} v={0.25 * cardsO} />

      {/* the dots of scene 53 thin out */}
      {(() => { const o = 1 - clamp01((t - T.uske - 0.1) / 0.6); return o > 0 ? (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}>
          {DOTS.map(([lo, la], i) => { const p = projLL(c, lo, la); return <circle key={i} cx={p.x} cy={p.y - 6} r={9 * (1 - 0.5 * clamp01((t - T.uske - 0.002 * i) / 0.4))} fill={COL.gold} stroke="rgba(0,0,0,0.55)" strokeWidth={1.2} />; })}
        </svg>) : null; })()}

      {/* the reforms */}
      {(() => { const o = win(t, T.naye - 0.1, T.russia + 0.1, 0.3, 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 250, transform: 'translateX(-50%)', opacity: o, padding: '6px 22px 4px', borderRadius: 10, background: COL.russia, border: '2px solid #fff', whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff', lineHeight: 1.1 }}>सुधार</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 4, color: '#fff' }}>THE GREAT REFORMS</div>
        </div>) : null; })()}
      <Card x={480} y={590} k={clamp01((t - T.court + 0.15) / 0.45)} o={cardsO} year="1864" hi="नए कोर्ट" en="COURTS WITH JURIES" icon={
        <g {...S}><path d="M60 14 L60 88 M40 90 L80 90 M22 30 L98 30" /><path d="M22 30 L10 58 L34 58 Z M98 30 L86 58 L110 58 Z" /><path d="M8 58 Q22 70 36 58 M84 58 Q98 70 112 58" /></g>} />
      <Card x={960} y={590} k={clamp01((t - T.sarkare + 0.15) / 0.45)} o={cardsO} year="1864" hi="स्थानीय सरकारें" en="ZEMSTVO · LOCAL COUNCILS" icon={
        <g {...S}><path d="M18 44 L60 18 L102 44 Z M24 44 L24 86 L96 86 L96 44" /><circle cx={44} cy={60} r={7} /><circle cx={60} cy={58} r={7} /><circle cx={76} cy={60} r={7} /><path d="M34 84 Q44 68 54 84 M50 82 Q60 66 70 82 M66 84 Q76 68 86 84" /></g>} />
      <Card x={1440} y={590} k={clamp01((t - T.sainik + 0.15) / 0.45)} o={cardsO} year="1874" hi="सबके लिए सैनिक सेवा" en="MILITARY SERVICE FOR ALL" icon={
        <g {...S}><path d="M20 88 L96 12 M88 20 L100 32 M30 78 L42 90" /><path d="M38 52 Q60 30 82 52 L82 60 L38 60 Z M34 60 L86 60" /></g>} />
      <Words t={t} words={[['उसके', T.uske], ['बाद', 1104.07], ['नए', T.naye], ['कोर्ट', T.court], ['आते', 1105.0], ['हैं', 1105.29]]} y={70} size={110} hl={[3]} out={T.sthaniya - 0.12} en="THEN COME NEW COURTS" enAt={T.court} />
      <Words t={t} words={[['स्थानीय', T.sthaniya], ['सरकारें', T.sarkare], ['आती', 1106.6], ['हैं', 1106.85]]} y={70} size={110} hl={[0, 1]} out={T.aur - 0.12} en="LOCAL GOVERNMENTS" enAt={T.sarkare} />
      <Words t={t} words={[['और', T.aur], ['सब', T.sab], ['के', 1107.76], ['लिए', 1107.93], ['सैनिक', T.sainik], ['सेवा', T.seva]]} y={70} size={110} hl={[4, 5]} out={T.russia - 0.12} en="AND MILITARY SERVICE FOR ALL" enAt={T.sainik} />

      {/* Europe ahead, Russia reaching for it */}
      {(() => { const o = europe * clamp01((t - T.europe + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: ber.x - 340, top: ber.y - 150, opacity: o, transform: `scale(${0.85 + 0.15 * back(clamp01((t - T.europe + 0.1) / 0.35))})`, padding: '6px 18px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.84)', border: `3px solid ${COL.gold}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: COL.gold, lineHeight: 1.1 }}>यूरोप आगे</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#fff' }}>EUROPE AHEAD</div>
        </div>) : null; })()}
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={europe} hi="मॉस्को" en="MOSCOW" size={28} side="r" />
      <Words t={t} words={[['रशिया', T.russia], ['फिर', T.phir], ['से', 1110.02], ['यूरोप', T.europe], ['को', 1110.45]]} y={70} size={110} hl={[3]} out={T.pakad - 0.1} en="RUSSIA, ONCE AGAIN, AFTER EUROPE" enAt={T.europe} />
      <Words t={t} words={[['पकड़ने', T.pakad], ['की', 1111.02], ['कोशिश', T.koshish], ['में', 1111.55], ['लग', 1111.65], ['जाता', 1111.75], ['है', 1112.07]]} y={70} size={110} hl={[0, 2]} out={T.par - 0.1} en="TRYING TO CATCH UP" enAt={T.koshish} />

      {/* the catch: a screw turns into the village */}
      <Pin c={c} lon={VIL[0]} lat={VIL[1]} o={win(t, T.par + 0.3, T.black - 0.1, 0.3, 0.3)} hi="गाँव" en="A VILLAGE" size={28} side="r" />
      <Screw x={vil.x - 260} y={vil.y - 40} k={clamp01((t - T.pench + 0.25) / 0.9)} o={win(t, T.ek - 0.15, T.mili, 0.25, 0.4)} />
      <Words t={t} words={[['पर', T.par], ['इस', 1112.65], ['आज़ादी', T.aazaadi], ['में', 1113.4], ['एक', T.ek], ['पेंच', T.pench], ['था', 1114.22]]} y={70} size={120} hl={[2, 5]} hlCol={COL.russia} out={T.jo - 0.1} en="BUT THIS FREEDOM HAD A CATCH" enAt={T.pench} />

      {/* the peasants' land, and 49 years of payments */}
      {(() => { const o = win(t, T.mili - 0.1, T.uske2 + 0.6, 0.3, 0.3), p = projLL(c, VIL[0], VIL[1] - 1.0); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, 0)', opacity: o, padding: '6px 18px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.84)', border: '3px solid #e8c35a', whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.1 }}>किसानों की ज़मीन</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#e8c35a' }}>THE LAND THE PEASANTS GOT</div>
        </div>) : null; })()}
      {coinsO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: coinsO }}>
          {Array.from({ length: 18 }, (_, i) => { const st = T.uske2 + 0.18 * i, u = ((t - st) / 1.4); if (u <= 0) return null; const uu = u % 1, x0 = vil.x - 220 + 90 * (i % 6), y0 = vil.y + 70;
            return <g key={i} opacity={1 - uu} transform={`translate(${x0 + (180 - x0) * uu * 0.6} ${y0 - (y0 - 140) * uu})`}><circle r={16} fill={COL.gold} stroke="#6b4a10" strokeWidth={3} /><text y={6} textAnchor="middle" fontFamily={NUM} fontSize={17} fill="#6b4a10">₽</text></g>; })}
        </svg>
      )}
      {(() => { const o = win(t, T.kanoonan - 0.1, T.black + 0.1, 0.3, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 120, top: 250, opacity: o, transform: `rotate(-4deg) scale(${back(clamp01((t - T.kanoonan + 0.1) / 0.3))})`, transformOrigin: '0% 0%', padding: '4px 18px 2px', border: `5px solid ${COL.russia}`, borderRadius: 10, color: COL.russia, background: 'rgba(8,10,14,0.7)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, lineHeight: 1.1 }}>कानूनन</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 4 }}>BY LAW · REDEMPTION PAYMENTS</div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.uske2 + 0.1, T.black + 0.1, 0.3, 0.3); const n = Math.round(49 * clamp01((t - T.uske2 - 0.2) / (T.saal - T.uske2 - 0.2))); return o > 0 ? (
        <div style={{ position: 'absolute', left: 260, top: 850, width: 1400, opacity: o }}>
          <div style={{ position: 'absolute', left: -60, top: -40, right: -60, height: 200, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.6), transparent 70%)' }} />
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between' }}>
            {Array.from({ length: 49 }, (_, i) => <div key={i} style={{ width: 22, height: 22, borderRadius: 11, background: i < n ? COL.gold : 'rgba(255,255,255,0.12)', border: `2px solid ${i < n ? '#6b4a10' : 'rgba(255,255,255,0.25)'}`, transform: `scale(${i === n - 1 ? 1.3 : 1})` }} />)}
          </div>
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', marginTop: 10, fontFamily: NUM, fontSize: 42, color: '#fff' }}>
            <span>1861</span>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: COL.gold, opacity: clamp01((t - T.y49 + 0.1) / 0.3) }}>{n} साल</span>
            <span style={{ textAlign: 'right' }}>{1861 + n}<div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.7)' }}>{n >= 49 ? 'PLANNED END' : ' '}</div></span>
          </div>
        </div>) : null; })()}
      <Words t={t} words={[['जो', T.jo], ['ज़मीन', T.zameen], ['किसानों', T.kisaano], ['को', 1115.8], ['मिली', T.mili]]} y={70} size={120} hl={[1]} hlCol="#e8c35a" out={T.uske2 - 0.1} en="THE LAND THE PEASANTS RECEIVED" enAt={T.zameen} />
      <Words t={t} words={[['उसके', T.uske2], ['लिए', 1116.84], ['उन्हें', 1117.05], ['कानूनन', T.kanoonan]]} y={70} size={110} hl={[3]} out={T.y49 - 0.1} en="FOR IT, BY LAW," enAt={T.kanoonan} />
      <Words t={t} words={[['49', T.y49], ['साल', T.saal], ['तक', 1118.87], ['पैसा', T.paisa], ['भरना', T.bharna], ['था', 1119.76]]} y={70} size={120} hl={[0, 1, 3]} out={T.black - 0.1} en="THEY HAD TO PAY FOR 49 YEARS" enAt={T.saal} />

      {/* south to the Black Sea */}
      <MapLabel c={c} lon={34.0} lat={43.4} hi="ब्लैक सी" en="BLACK SEA" size={44} col="#fff" o={win(t, T.black + 0.1, NEVER, 0.3, 0.1)} />
      <Words t={t} words={[['ब्लैक', T.black], ['सी', T.sea]]} y={70} size={120} hl={[0, 1]} en="THE BLACK SEA" enAt={T.sea} />

      <YearTag v={t < T.court ? 1861 : t < T.sainik ? 1864 : t < T.uske2 ? 1874 : 1861} o={win(t, 0, T.uske2 + 0.1, 0.01, 0.3)} />
      <PrevEnd src="russia/fx/s53_end.jpg" t={t} t0={S54_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified`} />
    </AbsoluteFill>
  );
};
