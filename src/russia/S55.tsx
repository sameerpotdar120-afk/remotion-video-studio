import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT } from './S17';
import { Face } from './S25';
import { NameBox } from './S32';

/** Scene 55 (18:40.73–19:03.64): "[Black Sea] ka raasta band ho gaya tha, par Empire ruka nahi. Wo dakshin aur poorab mein
 * badhta raha. Caucasus ke pahaadon mein dashakon tak yuddh chala. Chechnya aur Dagestan ke log Imam Shamil ki aguwaai mein
 * ladte rahe, aur Shamil 1859 mein jaakar pakda gaya. Pashchimi Caucasus se laakhon Circassians ko Turkey ki taraf nikaal
 * diya gaya. Unmein se kitne mare, historians aaj bhi bahas karte hain."
 * The Black Sea, locked → out wide: arrows push south and east → dive into the Caucasus (Veo: a mountain village, riders)
 * → Chechnya and Dagestan fill, Imam Shamil's medallion rises in Dagestan → Gunib, 1859: captured, the medallion greys →
 * west: Circassia fills, routes run across the Black Sea to the Ottoman ports, the boats thin out → a question mark over
 * the sea: the toll is still argued over. */
export const S55_T0 = 1120.73, S55_T1 = 1143.64;
export const S55_DUR = S55_T1 - S55_T0;
const T = {
  rasta: 1120.89, band: 1121.25, par: 1122.09, empire: 1122.58, ruka: 1123.16, nahi: 1123.6, dakshin: 1124.29, purab: 1125.0,
  badhta: 1125.56, caucasus: 1126.15, pahad: 1127.02, dashak: 1127.67, yuddh: 1128.33, chechnya: 1128.91, dagestan: 1129.98,
  log: 1130.7, imam: 1131.02, shamil: 1131.42, aguwai: 1131.98, ladte: 1132.54, aur: 1133.3, shamil2: 1133.46, y1859: 1133.92,
  pakda: 1135.48, pashchim: 1136.2, caucasus2: 1136.76, lakhon: 1137.36, circ: 1137.84, turkey: 1138.65, nikal: 1139.44,
  unme: 1140.2, kitne: 1140.91, mare: 1141.25, historians: 1141.49, aaj: 1142.35, bahas: 1142.85,
};
const NEVER = 99999;
const SH = { w: 480, l: -100, tp: 10 };   // IMG 64, Imam Shamil, face only
const GUNIB: [number, number] = [46.96, 42.39];
const CLIP0 = 1126.05, CLIP1 = 1129.05;
const CHECHNYA = curve([[45.0, 43.95], [45.6, 44.0], [46.65, 43.9], [46.6, 43.45], [46.2, 42.95], [45.7, 42.5], [45.2, 42.55], [44.85, 43.0], [45.0, 43.95]], 6);
const DAGESTAN = curve([[46.65, 43.9], [46.7, 44.6], [47.3, 44.7], [47.5, 43.9], [47.5, 43.0], [47.8, 42.6], [48.5, 41.9], [48.0, 41.25], [47.3, 41.2], [46.6, 41.8], [46.0, 42.2], [45.7, 42.5], [46.2, 42.95], [46.6, 43.45], [46.65, 43.9]], 6);
const CIRCASSIA = curve([[36.7, 45.2], [38.0, 45.4], [39.8, 45.2], [41.2, 44.6], [41.6, 43.8], [40.0, 43.4], [39.2, 43.8], [38.2, 44.3], [37.3, 44.65], [36.7, 45.2]], 6);
const SOUTH = curve([[44.0, 49.5], [44.3, 46.5], [44.8, 43.8]], 20);
const EAST = curve([[55.0, 53.5], [59.0, 50.0], [63.5, 46.5], [67.0, 43.5]], 24);
const EXODUS: Ring[] = [
  curve([[37.3, 44.85], [35.0, 43.7], [31.2, 42.4], [29.4, 41.4], [29.0, 41.1]], 30),   // to Constantinople
  curve([[37.8, 44.6], [37.3, 43.2], [36.5, 41.6]], 24),                                 // to Samsun
  curve([[39.6, 43.55], [39.8, 42.3], [39.72, 41.1]], 24),                               // to Trabzon
  curve([[37.0, 44.75], [34.0, 43.85], [30.2, 43.4], [28.1, 43.2]], 30),                 // to Varna
];
const PORTS: [number, number, string, string][] = [[28.98, 41.01, 'इस्तांबुल', 'CONSTANTINOPLE'], [36.33, 41.29, 'सैमसन', 'SAMSUN'], [39.72, 41.0, 'ट्रैबज़ॉन', 'TRABZON'], [27.91, 43.2, 'वर्ना', 'VARNA']];

// prettier-ignore
const KEYS: CK[] = [
  K(1120.73, 34.0, 44.5, 3250, 30),   // where scene 54 ended
  K(1121.9, 34.0, 44.4, 3100, 30),
  K(1123.0, 50.0, 47.0, 7600, 28),    // wide: south and east
  K(1125.8, 51.0, 46.6, 7300, 28),
  K(1126.7, 45.9, 42.9, 720, 33),     // the Caucasus
  K(1129.2, 46.2, 42.85, 660, 33),
  K(1133.2, 46.5, 42.7, 620, 33),
  K(1135.9, 46.7, 42.55, 580, 33),    // Gunib
  K(1137.0, 34.6, 43.3, 1800, 30),    // west: Circassia and the Black Sea
  K(1140.0, 34.4, 43.1, 1850, 30),
  K(1143.64, 34.3, 43.1, 1900, 30),
];

const Chip: React.FC<{ x: number; y: number; o: number; k: number; hi: string; en: string; col: string; size?: number }> = ({ x, y, o, k, hi, en, col, size = 40 }) => (o <= 0 ? null : (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * back(k)})`, opacity: o, padding: '6px 20px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.86)', border: `3px solid ${col}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
    <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, color: '#fff', lineHeight: 1.1 }}>{hi}</div>
    <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: col }}>{en}</div>
  </div>
));

export const S55: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S55_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const close = clamp01((2600 - c.mpp) / 1200);

  const fills: FillSpec[] = [
    { rings: GEO.era['1856'] ?? GEO.era['1815'], col: COL.russia, o: (0.12 + 0.4 * zf) * (1 - 0.7 * close), line: 0.8 },
    { rings: (GEO as unknown as Record<string, Ring[]>).ottoman1853, col: COL_OT, o: 0.1 + 0.35 * zf, line: 0.6 },
    { rings: [CHECHNYA], col: '#3fae6a', o: 0.6 * win(t, T.chechnya - 0.1, T.pashchim + 0.4, 0.4, 0.5), line: 1.2, wipe: { lon: 45.7, lat: 43.3, g: clamp01((t - T.chechnya + 0.1) / 0.6) } },
    { rings: [DAGESTAN], col: '#2f8f8a', o: 0.6 * win(t, T.dagestan - 0.1, T.pashchim + 0.4, 0.4, 0.5), line: 1.2, wipe: { lon: 47.0, lat: 42.8, g: clamp01((t - T.dagestan + 0.1) / 0.6) } },
    { rings: [CIRCASSIA], col: '#3fae6a', o: 0.6 * win(t, T.circ - 0.5, NEVER, 0.4, 0.1) * (1 - 0.5 * clamp01((t - T.nikal) / 1.2)), line: 1.2, wipe: { lon: 38.8, lat: 44.5, g: clamp01((t - T.circ + 0.5) / 0.7) } },
  ];
  const lines: LineSpec[] = [
    { ring: SOUTH, f: inOut(clamp01((t - T.dakshin + 0.2) / 0.8)), col: COL.russia, w: 16, head: true, glow: true, o: win(t, T.dakshin - 0.2, T.caucasus + 0.2, 0.1, 0.4) },
    { ring: EAST, f: inOut(clamp01((t - T.purab + 0.2) / 0.9)), col: COL.russia, w: 16, head: true, glow: true, o: win(t, T.purab - 0.2, T.caucasus + 0.2, 0.1, 0.4) },
    ...EXODUS.map((r, i): LineSpec => ({ ring: r, f: inOut(clamp01((t - T.turkey + 0.4 - 0.2 * i) / 1.2)), col: '#e8e2d4', w: 7, dash: '14 10', head: true, o: win(t, T.turkey - 0.4, NEVER, 0.2, 0.1) * (1 - 0.45 * clamp01((t - T.kitne) / 1.0)) })),
  ];
  const sea = projLL(c, 34.0, 43.4), qm = projLL(c, 34.4, 43.1), dag = projLL(c, 47.1, 42.9), gun = projLL(c, ...GUNIB);
  const captured = clamp01((t - T.pakda + 0.05) / 0.4);
  const faceO = win(t, T.imam - 0.1, T.pashchim + 0.1, 0.35, 0.4);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the Black Sea road is shut */}
      <MapLabel c={c} lon={34.0} lat={43.4} hi="ब्लैक सी" en="BLACK SEA" size={44} col="#fff" o={win(t, 0, T.par + 0.4, 0.01, 0.4) + win(t, T.pashchim + 0.5, T.turkey - 0.3, 0.3, 0.3)} />
      {(() => { const o = win(t, T.band - 0.25, T.par + 0.5, 0.2, 0.4), k = clamp01((t - T.band + 0.25) / 0.3); return o > 0 ? (
        <svg width={200} height={240} viewBox="0 0 200 240" style={{ position: 'absolute', left: sea.x - 100, top: sea.y - 260, opacity: o, transform: `scale(${1.2 - 0.2 * k})`, transformOrigin: '100px 240px', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.7))' }}>
          <path d={`M54 110 L54 70 A46 46 0 0 1 146 70 L146 ${110 - 46 * (1 - k)}`} fill="none" stroke="#d9dde3" strokeWidth={22} strokeLinecap="round" transform={`translate(0 ${-34 * (1 - k)})`} />
          <rect x={30} y={104} width={140} height={116} rx={18} fill={COL.russia} stroke="#fff" strokeWidth={6} />
          <circle cx={100} cy={152} r={14} fill="#111" /><rect x={93} y={156} width={14} height={34} rx={5} fill="#111" />
        </svg>) : null; })()}
      <Words t={t} words={[['का', 1120.73], ['रास्ता', T.rasta], ['बंद', T.band], ['हो', 1121.64], ['गया', 1121.75], ['था', 1121.89]]} y={70} size={120} hl={[2]} hlCol={COL.russia} out={T.par - 0.1} en="…ITS ROAD WAS SHUT" enAt={T.band} />

      {/* the empire keeps going: south and east */}
      {(() => { const p = projLL(c, 44.6, 45.2), q = projLL(c, 64.5, 48.0);
        return (
          <>
            <Chip x={p.x - 170} y={p.y} o={win(t, T.dakshin, T.caucasus, 0.25, 0.3)} k={clamp01((t - T.dakshin) / 0.35)} hi="दक्षिण" en="SOUTH" col={COL.gold} />
            <Chip x={q.x + 140} y={q.y - 30} o={win(t, T.purab, T.caucasus, 0.25, 0.3)} k={clamp01((t - T.purab) / 0.35)} hi="पूरब" en="EAST" col={COL.gold} />
          </>
        ); })()}
      <Words t={t} words={[['पर', T.par], ['एम्पायर', T.empire], ['रुका', T.ruka], ['नहीं', T.nahi]]} y={70} size={120} hl={[2, 3]} out={1123.85} en="BUT THE EMPIRE DID NOT STOP" enAt={T.ruka} />
      <Words t={t} words={[['वो', 1123.91], ['दक्षिण', T.dakshin], ['और', 1124.73], ['पूरब', T.purab], ['में', 1125.31], ['बढ़ता', T.badhta], ['रहा', 1125.93]]} y={70} size={120} hl={[1, 3]} out={T.caucasus - 0.1} en="IT KEPT GROWING SOUTH AND EAST" enAt={T.purab} />

      {/* the Caucasus: decades of war */}
      <MapLabel c={c} lon={43.6} lat={43.35} hi="कॉकेशस" en="CAUCASUS MOUNTAINS" size={40} col="#fff" o={win(t, CLIP1 - 0.1, T.imam, 0.3, 0.4)} />
      <Clip T0={S55_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V18.mp4" from={1.0} rate={1} enter="dive" exit="dive" ax={960} ay={560} tilt={c.tilt} grade="contrast(1.05) saturate(0.85)" />
      <AiTag o={win(t, CLIP0 + 0.4, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
      {(() => { const o = win(t, T.dashak - 0.1, CLIP1 + 0.6, 0.25, 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', right: 90, top: 250, opacity: o, transform: `scale(${0.85 + 0.15 * back(clamp01((t - T.dashak + 0.1) / 0.35))})`, transformOrigin: '100% 0%', padding: '8px 24px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.86)', border: `3px solid ${COL.russia}`, textAlign: 'right' }}>
          <div style={{ fontFamily: NUM, fontSize: 64, color: '#fff', lineHeight: 1 }}>1817–1864</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: COL.russia }}>दशकों तक युद्ध</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#fff' }}>THE CAUCASIAN WAR</div>
        </div>) : null; })()}
      <Words t={t} words={[['कॉकेशस', T.caucasus], ['के', 1126.87], ['पहाड़ों', T.pahad], ['में', 1127.4], ['दशकों', T.dashak], ['तक', 1128.13], ['युद्ध', T.yuddh], ['चला', 1128.58]]} y={70} size={104} hl={[0, 4]} out={T.chechnya - 0.1} en="DECADES OF WAR IN THE CAUCASUS MOUNTAINS" enAt={T.dashak} />

      {/* Chechnya and Dagestan; Imam Shamil */}
      <MapLabel c={c} lon={45.6} lat={43.45} hi="चेचन्या" en="CHECHNYA" size={34} col="#fff" o={win(t, T.chechnya, T.pashchim, 0.3, 0.3)} />
      <MapLabel c={c} lon={47.35} lat={43.75} hi="दागिस्तान" en="DAGESTAN" size={34} col="#fff" o={win(t, T.dagestan, T.pashchim, 0.3, 0.3)} />
      {faceO > 0 && (
        <div style={{ position: 'absolute', inset: 0, filter: `grayscale(${captured})` }}>
          <Face x={dag.x + 230} y={dag.y - 40} r={120} src={IMG('64')} w={SH.w} l={SH.l} tp={SH.tp} ring={captured > 0.5 ? '#9aa1a9' : COL.gold} o={faceO} k={clamp01((t - T.imam + 0.1) / 0.6)} />
          <NameBox x={dag.x + 230} y={dag.y + 90} hi="इमाम शामिल" en="IMAM SHAMIL · LED THE RESISTANCE 1834–59" o={faceO * clamp01((t - T.shamil) / 0.3)} />
        </div>
      )}
      <Words t={t} words={[['चेचन्या', T.chechnya], ['और', 1129.8], ['दागिस्तान', T.dagestan], ['के', 1130.56], ['लोग', T.log]]} y={70} size={120} hl={[0, 2]} hlCol="#5fd08a" out={T.imam - 0.1} en="THE PEOPLE OF CHECHNYA AND DAGESTAN" enAt={T.dagestan} />
      <Words t={t} words={[['इमाम', T.imam], ['शामिल', T.shamil], ['की', 1131.82], ['अगुवाई', T.aguwai], ['में', 1132.34], ['लड़ते', T.ladte], ['रहे', 1132.86]]} y={70} size={110} hl={[0, 1]} out={T.aur - 0.1} en="FOUGHT ON UNDER IMAM SHAMIL" enAt={T.shamil} />

      {/* Gunib, 1859: captured */}
      <Pin c={c} lon={GUNIB[0]} lat={GUNIB[1]} o={win(t, T.shamil2, T.pashchim, 0.3, 0.3)} hi="गुनीब" en="GUNIB" size={28} side="l" />
      <Chip x={gun.x - 40} y={gun.y + 90} o={win(t, T.pakda - 0.1, T.pashchim + 0.1, 0.2, 0.3)} k={clamp01((t - T.pakda + 0.1) / 0.3)} hi="1859 · पकड़ा गया" en="CAPTURED" col={COL.russia} size={36} />
      <Words t={t} words={[['और', T.aur], ['शामिल', T.shamil2], ['1859', T.y1859], ['में', 1135.02], ['जाकर', 1135.22], ['पकड़ा', T.pakda], ['गया', 1135.8]]} y={70} size={110} hl={[1, 2, 5]} out={T.pashchim - 0.1} en="AND SHAMIL WAS CAPTURED IN 1859" enAt={T.pakda} />

      {/* the Circassians driven out across the sea */}
      <MapLabel c={c} lon={39.3} lat={44.65} hi="सर्कैशिया" en="CIRCASSIA" size={34} col="#fff" o={win(t, T.circ - 0.3, NEVER, 0.3, 0.1)} />
      {PORTS.map(([lo, la, hi, en], i) => <Pin key={i} c={c} lon={lo} lat={la} o={win(t, T.turkey + 0.6 + 0.2 * i, NEVER, 0.3, 0.1)} hi={hi} en={en} size={24} side={i === 3 ? 'l' : 'r'} col={COL.gold} />)}
      {t > T.turkey - 0.2 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          {EXODUS.flatMap((r, i) => [0, 1, 2].map((j) => { const u = ((t - T.turkey - 0.2 * i - 0.55 * j) / 2.6); if (u <= 0) return null; const uu = u % 1, p = proj(c, ...alongR(r, uu)), fade = 1 - 0.6 * clamp01((t - T.kitne) / 1.0);
            return <g key={`${i}${j}`} transform={`translate(${p.x} ${p.y})`} opacity={Math.min(1, uu * 6, (1 - uu) * 6) * fade}>
              <path d="M -16 0 L 16 0 L 10 8 L -10 8 Z" fill="#2a2420" stroke="#f3ead8" strokeWidth={2} /><path d="M 0 0 L 0 -20 L 12 -4 Z" fill="#f3ead8" />
            </g>; }))}
        </svg>
      )}
      {(() => { const p = projLL(c, 36.6, 46.1); return <Chip x={p.x} y={p.y} o={win(t, T.lakhon - 0.1, T.unme + 0.2, 0.25, 0.35)} k={clamp01((t - T.lakhon + 0.1) / 0.3)} hi="लाखों लोग · 1864" en="HUNDREDS OF THOUSANDS DRIVEN OUT" col="#5fd08a" size={36} />; })()}
      <Words t={t} words={[['पश्चिमी', T.pashchim], ['कॉकेशस', T.caucasus2], ['से', 1137.16], ['लाखों', T.lakhon], ['सर्कैशियंस', T.circ], ['को', 1138.47]]} y={70} size={110} hl={[3, 4]} hlCol="#5fd08a" out={T.turkey - 0.1} en="FROM THE WESTERN CAUCASUS, HUNDREDS OF THOUSANDS OF CIRCASSIANS" enAt={T.circ} />
      <Words t={t} words={[['टर्की', T.turkey], ['की', 1139.07], ['तरफ', 1139.22], ['निकाल', T.nikal], ['दिया', 1139.73], ['गया', 1139.96]]} y={70} size={120} hl={[0, 3]} out={T.unme - 0.1} en="WERE DRIVEN OUT TOWARDS TURKEY" enAt={T.nikal} />

      {/* how many died: still argued over */}
      {(() => { const o = win(t, T.kitne - 0.1, NEVER, 0.35, 0.1), k = clamp01((t - T.kitne + 0.1) / 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: qm.x, top: qm.y - 20, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * back(k)})`, opacity: o, textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 200, color: '#fff', lineHeight: 1, textShadow: '0 10px 30px rgba(0,0,0,0.8)' }}>?</div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.historians - 0.1, NEVER, 0.3, 0.1); return o > 0 ? (
        <div style={{ position: 'absolute', left: qm.x, top: qm.y + 100, transform: 'translateX(-50%)', opacity: o, padding: '6px 20px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.86)', border: '2px solid rgba(255,255,255,0.3)', whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>मौतों की गिनती पर आज भी बहस</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>THE DEATH TOLL IS STILL DEBATED</div>
        </div>) : null; })()}
      <Words t={t} words={[['उनमें', T.unme], ['से', 1140.75], ['कितने', T.kitne], ['मरे', T.mare]]} y={70} size={120} hl={[2, 3]} out={T.historians - 0.1} en="HOW MANY OF THEM DIED" enAt={T.mare} />
      <Words t={t} words={[['हिस्टोरियंस', T.historians], ['आज', T.aaj], ['भी', 1142.69], ['बहस', T.bahas], ['करते', 1143.13], ['हैं', 1143.44]]} y={70} size={120} hl={[3]} en="HISTORIANS STILL ARGUE" enAt={T.bahas} />

      <YearTag v={t < T.y1859 ? 1856 : t < T.pashchim ? 1859 : 1864} o={win(t, T.chechnya, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s54_end.jpg" t={t} t0={S55_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · Imam Shamil: AI illustration`} />
    </AbsoluteFill>
  );
};
