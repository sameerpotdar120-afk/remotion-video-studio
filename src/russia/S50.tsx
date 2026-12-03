import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT } from './S17';
import { ShipIcon } from './S28';
import { Steamer } from './S48';

/** Scene 50 (16:40.69–17:19.56): "Unki senaein Crimea mein utarti hain, seedha Sevastopol ke paas, wahi adda jo Catherine ne
 * banwaya tha, Russian Navy ka sabse bada adda. Aur shuru hoti hai ek gherabandi, jo lagbhag ek saal chalti hai. Isi gherabandi
 * mein pehli baar saaf dikhta hai ki Russia kitna peeche reh gaya tha. Dushman ke paas door tak maar karne wali rifles thin,
 * bhaap ke jahaaz the, telegraph tha, aur Sevastopol ke paas unhone apni khud ki railway line tak bichha di thi. Aur Russia ke
 * paas? Zyadatar sainikon ke haath mein purani bandookein. Dakshin tak ek bhi railway line nahi. Naye sainik Sevastopol tak
 * mahinon paidal chalkar pahunchte the."
 * The allied fleets cross from Varna and land in Crimea → down onto Sevastopol: Catherine's base, the fleet in the bay → the
 * siege lines close round the city, a day counter runs → pop-up into the trenches (GPT plate + soldiers + gabions) → back on the
 * map: four allied medallions land word by word (rifle, steamship, telegraph, railway) with the real thing drawn on the map
 * (range bars, steamers at Balaklava, the Varna cable, the Balaklava railway) → Russia's side: an old musket, a short range bar
 * → pull out to the empire: one railway (St Petersburg–Moscow, 1851), nothing south; a soldier walks the months to Crimea. */
export const S50_T0 = 1000.69, S50_T1 = 1039.56;
export const S50_DUR = S50_T1 - S50_T0;
const T = {
  unki: 1000.69, senaein: 1001.38, crimea: 1001.8, utarti: 1002.49, seedha: 1002.96, sev: 1003.71, wahi: 1004.87, adda: 1005.47,
  catherine: 1006.07, banwaya: 1006.67, rnavy: 1007.25, navy: 1008.02, sabse: 1008.49, bada: 1009.04, adda2: 1009.4, aur: 1009.84,
  shuru: 1010.24, ek: 1011.04, ghera: 1011.35, jo: 1012.16, lagbhag: 1012.38, saal: 1013.22, chalti: 1013.62, isi: 1014.11,
  ghera2: 1014.73, pehli: 1015.62, saaf: 1016.25, dikhta: 1016.62, ki: 1017.16, russia: 1017.47, kitna: 1017.91, peeche: 1018.38,
  dushman: 1019.29, door: 1020.51, maar: 1021.07, rifles: 1021.87, bhaap: 1022.53, jahaz: 1023.38, telegraph: 1024.36, aur2: 1025.07,
  sev2: 1025.51, unhone: 1026.65, khud: 1027.5, railway: 1028.02, bichha: 1028.84, aur3: 1029.6, russia2: 1029.93, paas: 1030.4,
  zyadatar: 1030.87, sainikon: 1031.36, haath: 1031.89, purani: 1032.49, bandookein: 1032.84, dakshin: 1033.49, railway2: 1035.02,
  nahi: 1035.55, naye: 1036.26, sainik: 1036.38, sev3: 1037.25, mahinon: 1037.78, paidal: 1038.33, chalkar: 1038.75, pahunchte: 1039.05,
};
const G = GEO as unknown as Record<string, Ring[]>;
const COL_UK = '#FF6FA8', COL_FR = '#7A4FE0', ALLY = '#C77DFF';
const SEV: [number, number] = [33.522, 44.603], BALA: [number, number] = [33.598, 44.5], MOS: [number, number] = [37.62, 55.75], SPB: [number, number] = [30.32, 59.94];
const POP0 = 1013.95, POP1 = 1019.25;
const UK_IN = curve([[27.95, 43.2], [29.6, 43.9], [31.6, 44.6], [33.2, 45.0], [33.62, 44.98]], 30);
const FR_IN = curve([[27.95, 43.1], [29.8, 43.5], [31.9, 44.2], [33.3, 44.8], [33.6, 44.92]], 30);
const MARCH = curve([[33.63, 44.96], [33.62, 44.82], [33.66, 44.7], [33.62, 44.6], [33.6, 44.53]], 24);
const SIEGE = curve([[33.469, 44.584], [33.495, 44.579], [33.521, 44.58], [33.543, 44.584], [33.563, 44.591], [33.579, 44.6]], 40);
const RAIL = curve([[33.597, 44.5], [33.592, 44.517], [33.583, 44.535], [33.573, 44.556], [33.563, 44.572]], 30);
const CABLE = curve([[33.597, 44.495], [33.58, 44.475], [33.5, 44.44], [33.3, 44.36], [32.6, 44.1]], 24);
const SPB_MOS = curve([[30.32, 59.94], [31.3, 58.5], [34.4, 57.8], [35.9, 56.86], [37.62, 55.75]], 30);
const FOOT = curve([[37.62, 55.75], [37.62, 54.2], [36.08, 52.97], [36.19, 51.73], [36.23, 49.99], [35.1, 47.8], [33.7, 46.15], [34.1, 44.95], [33.52, 44.6]], 60);

// prettier-ignore
const KEYS: CK[] = [
  K(1000.69, 17.0, 43.5, 6700, 28),   // where scene 49 ended
  K(1002.5, 31.5, 44.6, 1900, 31),    // Crimea
  K(1004.0, 33.6, 44.75, 260, 33),
  K(1005.3, 33.545, 44.612, 16, 34),  // Sevastopol
  K(1009.8, 33.55, 44.608, 14, 35),
  K(1012.0, 33.53, 44.595, 15, 33),
  K(1019.3, 33.54, 44.585, 15, 30),   // the siege lines: rifles
  K(1022.3, 33.55, 44.58, 15, 30),
  K(1023.5, 33.59, 44.52, 16, 30),    // Balaklava: steam, telegraph, the railway
  K(1029.2, 33.585, 44.53, 16.5, 30),
  K(1030.4, 33.525, 44.587, 14, 31),  // back to the Russian side
  K(1033.3, 33.525, 44.587, 14, 31),
  K(1035.0, 34.5, 51.0, 4700, 28),    // the empire: one railway, nothing south
  K(1039.56, 34.6, 50.4, 4500, 28),
];

export const Medal: React.FC<{ x: number; y: number; k: number; o: number; col: string; hi: string; en: string; icon: React.ReactNode; side?: 'l' | 'r' }> = ({ x, y, k, o, col, hi, en, icon, side = 'l' }) => (o <= 0 || k <= 0 ? null : (
  <div style={{ position: 'absolute', left: x - 74, top: y - 74, width: 148, height: 148, opacity: o, transform: `scale(${0.5 + 0.5 * back(k)})` }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 74, background: 'radial-gradient(circle at 40% 35%, #2a2f38, #0d1015)', border: `6px solid ${col}`, boxShadow: `0 0 28px ${col}88, 0 12px 28px rgba(0,0,0,0.7)` }} />
    <svg viewBox="0 0 100 100" width={148} height={148} style={{ position: 'absolute', inset: 0 }}>{icon}</svg>
    <div style={{ position: 'absolute', top: 40, [side === 'l' ? 'right' : 'left']: 162, whiteSpace: 'nowrap', textAlign: side === 'l' ? 'right' : 'left' } as React.CSSProperties}>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1, textShadow: '0 2px 10px #000' }}>{hi}</div>
      <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 4, color: col, textShadow: '0 1px 6px #000' }}>{en}</div>
    </div>
  </div>
));
export const S = { fill: 'none', stroke: '#f4f1ea', strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const RIFLE = <g {...S}><path d="M14 60 L70 38 L88 31" /><path d="M14 60 L22 70 L36 64 L34 56" /><path d="M46 49 L50 56" /><path d="M84 33 L90 30" strokeWidth={2} /><circle cx={62} cy={42} r={2.5} fill="#f4f1ea" /></g>;
const STEAM = <g {...S}><path d="M14 64 L86 64 L78 76 L22 76 Z" /><path d="M42 64 L42 40 L52 40 L52 64" /><path d="M47 34 Q40 26 48 20 Q56 14 50 8" strokeWidth={2.4} /><circle cx={30} cy={64} r={9} /></g>;
const WIRE = <g {...S}><path d="M50 16 L50 86" /><path d="M30 28 L70 28 M34 40 L66 40" /><circle cx={32} cy={26} r={2.5} fill="#f4f1ea" /><circle cx={68} cy={26} r={2.5} fill="#f4f1ea" /><path d="M8 34 Q20 40 32 28 M68 28 Q80 40 92 34" strokeWidth={2} /></g>;
const TRAIN = <g {...S}><path d="M14 66 L14 46 L46 46 L46 34 L62 34 L62 46 L82 46 L82 66 Z" /><path d="M70 46 L70 26 L78 26 L78 46" /><circle cx={28} cy={70} r={7} /><circle cx={52} cy={70} r={7} /><circle cx={74} cy={70} r={7} /><path d="M6 82 L94 82" strokeWidth={2.4} /></g>;
const MUSKET = <g {...S}><path d="M12 62 L66 44 L80 40" /><path d="M12 62 L18 74 L32 68 L30 58" /><path d="M42 54 L46 60" /><path d="M58 46 L52 34 L60 30" strokeWidth={2.4} /></g>;
const Walker: React.FC<{ x: number; y: number; o: number; ph: number }> = ({ x, y, o, ph }) => (o <= 0 ? null : (
  <svg width={70} height={90} viewBox="0 0 70 90" style={{ position: 'absolute', left: x - 35, top: y - 86, opacity: o, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.85))' }}>
    <g fill="none" stroke="#f3e6c8" strokeWidth={4} strokeLinecap="round">
      <circle cx={34} cy={14} r={7} fill="#3a2a1c" />
      <path d="M34 22 L32 50" />
      <path d={`M32 50 L${26 + 8 * Math.sin(ph)} 82 M32 50 L${38 - 8 * Math.sin(ph)} 82`} />
      <path d={`M33 28 L${22 + 5 * Math.sin(ph)} 46 M33 28 L44 40`} />
      <path d="M44 40 L52 8" strokeWidth={3} />
    </g>
  </svg>
));

export const S50: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S50_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000), far = clamp01((c.mpp - 120) / 400);
  const NEVER = 99999;
  const sevO = win(t, T.wahi - 0.5, T.dakshin, 0.4, 0.4);

  const fills: FillSpec[] = [
    { rings: GEO.era['1815'], col: COL.russia, o: (0.08 + 0.44 * zf) * far, line: 0.8 },
    { rings: G.ottoman1853, col: COL_OT, o: (0.05 + 0.45 * zf) * far, line: 0.6 },
  ];
  const lines: LineSpec[] = [
    { ring: UK_IN, f: inOut(clamp01((t - T.unki + 0.1) / 1.6)), col: COL_UK, w: 12, head: true, glow: true, o: win(t, 0, T.sev + 0.4, 0.01, 0.4) } as LineSpec,
    { ring: FR_IN, f: inOut(clamp01((t - T.unki) / 1.6)), col: COL_FR, w: 12, head: true, glow: true, o: win(t, 0, T.sev + 0.4, 0.01, 0.4) } as LineSpec,
    { ring: MARCH, f: inOut(clamp01((t - T.seedha + 0.1) / 1.0)), col: ALLY, w: 10, head: true, glow: true, o: win(t, T.seedha - 0.2, T.wahi + 0.2, 0.2, 0.4) } as LineSpec,
    { ring: SIEGE, f: inOut(clamp01((t - T.ghera + 0.1) / 1.1)), col: COL.gold, w: 9, glow: true, o: win(t, T.ghera - 0.2, T.dakshin, 0.2, 0.5) } as LineSpec,
    { ring: SIEGE, f: inOut(clamp01((t - T.ghera + 0.1) / 1.1)), col: '#1b1206', w: 3, dash: '10 10', o: win(t, T.ghera - 0.2, T.dakshin, 0.2, 0.5) } as LineSpec,
    { ring: CABLE, f: inOut(clamp01((t - T.telegraph + 0.1) / 0.9)), col: '#9fe3ff', w: 4, dash: '5 9', glow: true, o: win(t, T.telegraph - 0.2, T.dakshin, 0.2, 0.5) } as LineSpec,
    { ring: RAIL, f: inOut(clamp01((t - T.railway + 0.1) / 1.2)), col: '#3b3f46', w: 14, o: win(t, T.railway - 0.2, T.dakshin, 0.2, 0.5) } as LineSpec,
    { ring: RAIL, f: inOut(clamp01((t - T.railway + 0.1) / 1.2)), col: '#cfd6de', w: 12, dash: '3 7', o: win(t, T.railway - 0.2, T.dakshin, 0.2, 0.5) } as LineSpec,
    { ring: RAIL, f: inOut(clamp01((t - T.railway + 0.1) / 1.2)), col: COL.gold, w: 3, glow: true, o: win(t, T.railway - 0.2, T.dakshin, 0.2, 0.5) } as LineSpec,
    { ring: SPB_MOS, f: inOut(clamp01((t - T.dakshin - 0.3) / 1.0)), col: '#cfd6de', w: 11, dash: '3 7', o: win(t, T.dakshin, NEVER, 0.3, 0.1) } as LineSpec,
    { ring: SPB_MOS, f: inOut(clamp01((t - T.dakshin - 0.3) / 1.0)), col: COL.gold, w: 3, glow: true, o: win(t, T.dakshin, NEVER, 0.3, 0.1) } as LineSpec,
    { ring: FOOT, f: inOut(clamp01((t - T.naye + 0.1) / 2.9)), col: COL.russia, w: 6, dash: '4 12', head: true, o: win(t, T.naye - 0.2, NEVER, 0.3, 0.1) } as LineSpec,
  ];
  const year = yearAt([[0, 1854], [T.saal - 0.2, 1855]], t, 0.6);
  const pop = t > POP0 + 0.4 && t < POP1 - 0.4;
  const sev = projLL(c, ...SEV);
  const days = Math.round(1 + 348 * inOut(clamp01((t - T.lagbhag + 0.1) / 1.6)));

  // medallions land on their words
  const mk = (at: number) => clamp01((t - at + 0.15) / 0.4);
  const medO = win(t, T.dushman, T.dakshin - 0.2, 0.3, 0.4) * (pop ? 0 : 1);
  const rangeO = win(t, T.door, T.dakshin - 0.2, 0.3, 0.4);
  const rifleK = inOut(clamp01((t - T.door) / 1.2)), musketK = inOut(clamp01((t - T.purani) / 0.6));
  const footK = inOut(clamp01((t - T.naye + 0.1) / 2.9));
  const wp = (() => { const n = FOOT.length - 1, i = Math.min(n - 1, Math.floor(footK * n)), u = footK * n - i; const a = FOOT[i], b = FOOT[i + 1]; return projLL(c, ...toLL([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])); })();

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the landings */}
      <MapLabel c={c} lon={34.2} lat={45.4} hi="क्रीमिया" en="CRIMEA" size={44} col="#fff" o={win(t, T.crimea - 0.2, T.wahi, 0.3, 0.4)} />
      <Pin c={c} lon={27.95} lat={43.2} o={win(t, 0, T.crimea + 0.3, 0.3, 0.3)} hi="वार्ना" en="VARNA" size={26} side="l" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ring = i % 2 ? FR_IN : UK_IN, k = clamp01(inOut(clamp01((t - T.unki + 0.05 * i) / 1.7)) - 0.04 * i), n = ring.length - 1, j = Math.min(n - 1, Math.floor(k * n)), u = k * n - j;
        const p = projLL(c, ...toLL([ring[j][0] + (ring[j + 1][0] - ring[j][0]) * u, ring[j][1] + (ring[j + 1][1] - ring[j][1]) * u]));
        return <ShipIcon key={i} x={p.x + 20 * Math.sin(i * 1.7)} y={p.y + 14 * (i % 3)} col={i % 2 ? COL_FR : COL_UK} o={win(t, 0, T.sev, 0.01, 0.4) * clamp01((c.mpp - 400) / 500)} s={1.1} />;
      })}
      {(() => { const p = projLL(c, 33.62, 44.98); return (
        <div style={{ position: 'absolute', left: p.x + 40, top: p.y - 120, opacity: win(t, T.utarti - 0.1, T.seedha + 0.35, 0.3, 0.3), padding: '6px 18px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.82)', border: `3px solid ${ALLY}`, whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff' }}>सितंबर 1854</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 4, color: ALLY }}>BRITAIN + FRANCE + OTTOMANS LAND</div>
        </div>); })()}
      <Words t={t} words={[['उनकी', T.unki], ['सेनाएँ', T.senaein], ['क्रीमिया', T.crimea], ['में', 1002.36], ['उतरती', T.utarti], ['हैं', 1002.82]]} y={70} size={110} hl={[2]} hlCol={ALLY} out={T.seedha - 0.12} en="THEIR ARMIES LAND IN CRIMEA" enAt={T.crimea} />
      <Words t={t} words={[['सीधा', T.seedha], ['सेवस्तोपोल', T.sev], ['के', 1004.42], ['पास', 1004.55]]} y={70} size={120} hl={[1]} hlCol={COL.gold} out={T.wahi - 0.12} en="RIGHT NEXT TO SEVASTOPOL" enAt={T.sev} />

      {/* Catherine's base */}
      <Pin c={c} lon={SEV[0]} lat={SEV[1]} o={sevO * (pop ? 0 : 1)} hi="सेवस्तोपोल" en="SEVASTOPOL" size={34} side="l" col={COL.gold} />
      {[[33.528, 44.622], [33.543, 44.621], [33.558, 44.62], [33.573, 44.619], [33.588, 44.617], [33.536, 44.626]].map(([lo, la], i) => {
        const p = projLL(c, lo, la); return <ShipIcon key={i} x={p.x} y={p.y} col={COL.russia} o={win(t, T.rnavy - 0.2 + 0.08 * i, T.isi, 0.3, 0.4) * (1 - far)} s={1.2} />;
      })}
      {(() => { const o = win(t, T.catherine - 0.1, T.aur, 0.3, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: sev.x - 470, top: sev.y + 40, opacity: o, transform: `scale(${0.85 + 0.15 * back(clamp01((t - T.catherine + 0.1) / 0.4))})`, padding: '8px 20px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.84)', border: `3px solid ${COL.gold}`, whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>1783 · कैथरीन का अड्डा</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 4, color: COL.gold }}>BUILT UNDER CATHERINE THE GREAT</div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.sabse - 0.1, T.ek, 0.3, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: sev.x + 520, top: sev.y - 120, opacity: o, transform: `scale(${0.85 + 0.15 * back(clamp01((t - T.sabse + 0.1) / 0.4))})`, padding: '8px 20px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.84)', border: `3px solid ${COL.russia}`, whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff' }}>नेवी का सबसे बड़ा अड्डा</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 4, color: COL.russia }}>THE BLACK SEA FLEET'S HOME</div>
        </div>) : null; })()}
      <Words t={t} words={[['वही', T.wahi], ['अड्डा', T.adda], ['जो', T.catherine - 0.31], ['कैथरीन', T.catherine], ['ने', 1006.58], ['बनवाया', T.banwaya], ['था', 1007.07]]} y={70} size={110} hl={[3]} hlCol={COL.gold} out={T.rnavy - 0.12} en="THE BASE CATHERINE BUILT" enAt={T.catherine} />
      <Words t={t} words={[['रशियन', T.rnavy], ['नेवी', T.navy], ['का', 1008.31], ['सबसे', T.sabse], ['बड़ा', T.bada], ['अड्डा', T.adda2]]} y={70} size={110} hl={[1, 4]} hlCol={COL.russia} out={T.aur - 0.12} en="THE RUSSIAN NAVY'S BIGGEST BASE" enAt={T.bada} />

      {/* the siege */}
      <MapLabel c={c} lon={33.52} lat={44.567} hi="घेराबंदी" en="SIEGE LINES · BRITAIN + FRANCE" size={30} col={COL.gold} o={win(t, T.ghera + 0.4, T.isi, 0.3, 0.3)} />
      {(() => { const o = win(t, T.jo - 0.1, T.isi + 0.1, 0.3, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', right: 70, top: 300, opacity: o, textAlign: 'right', padding: '10px 26px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.84)', border: `3px solid ${COL.gold}` }}>
          <div style={{ fontFamily: NUM, fontSize: 110, color: COL.gold, lineHeight: 1 }}>{days}</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>दिन की घेराबंदी</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.gold }}>OCT 1854 – SEP 1855</div>
        </div>) : null; })()}
      <Words t={t} words={[['और', T.aur], ['शुरू', T.shuru], ['होती', 1010.55], ['है', 1010.85], ['एक', T.ek], ['घेराबंदी', T.ghera]]} y={70} size={110} hl={[5]} hlCol={COL.gold} out={T.jo - 0.12} en="AND A SIEGE BEGINS" enAt={T.ghera} />
      <Words t={t} words={[['जो', T.jo], ['लगभग', T.lagbhag], ['एक', 1012.82], ['साल', T.saal], ['चलती', T.chalti], ['है', 1013.94]]} y={70} size={110} hl={[2, 3]} hlCol={COL.gold} out={T.isi - 0.05} en="THAT LASTS ALMOST A YEAR" enAt={T.saal} />

      {/* in the trenches */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={sev.x} ay={sev.y} tilt={c.tilt} push={0.06} truck={0.9} fx="smoke" fxAmt={0.4}
        grade="contrast(1.06) saturate(0.8) brightness(0.95)"
        layers={[
          { src: PLATE('58'), x: -60, y: -60, w: 2120, depth: 20 },
          { src: IMG('59'), x: -30, y: 400, w: 1180, depth: 70 },
          { src: IMG('60'), x: 960, y: 640, w: 1160, depth: 150 },
        ]} />
      {pop && (
        <>
          <Words t={t} words={[['इसी', T.isi], ['घेराबंदी', T.ghera2], ['में', 1015.33], ['पहली', T.pehli], ['बार', 1015.95], ['साफ़', T.saaf], ['दिखता', T.dikhta], ['है', 1016.98]]} y={840} size={92} hl={[3, 5]} hlCol={COL.gold} out={T.ki - 0.12} en="IN THIS SIEGE IT BECAME CLEAR FOR THE FIRST TIME" enAt={T.pehli} />
          <Words t={t} words={[['कि', T.ki], ['रशिया', T.russia], ['कितना', T.kitna], ['पीछे', T.peeche], ['रह', 1018.73], ['गया', 1018.93], ['था', 1019.11]]} y={840} size={100} hl={[1, 3]} hlCol={COL.russia} out={POP1 - 0.3} en="HOW FAR BEHIND RUSSIA HAD FALLEN" enAt={T.peeche} />
          <div style={{ position: 'absolute', right: 30, bottom: 30, fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.75)', opacity: win(t, POP0 + 0.5, POP1 - 0.5, 0.2, 0.2) }}>AI ILLUSTRATION</div>
        </>
      )}

      {/* the enemy had... */}
      <MapLabel c={c} lon={33.6} lat={44.535} hi="ब्रिटेन + फ़्रांस" en="ALLIED CAMP" size={30} col="#e9d8ff" o={win(t, T.dushman, T.dakshin - 0.2, 0.3, 0.3)} />
      <MapLabel c={c} lon={33.505} lat={44.596} hi="रशिया" en="RUSSIAN SEVASTOPOL" size={30} col="#ffd0d6" o={win(t, T.dushman, T.dakshin - 0.2, 0.3, 0.3)} />
      <Pin c={c} lon={BALA[0]} lat={BALA[1]} o={win(t, T.bhaap - 0.2, T.dakshin - 0.2, 0.3, 0.3)} hi="बालाक्लावा" en="BALAKLAVA · ALLIED PORT" size={26} side="l" />
      {[[33.62, 44.485], [33.645, 44.475], [33.6, 44.47], [33.66, 44.49]].map(([lo, la], i) => {
        const p = projLL(c, lo, la); return <Steamer key={i} x={p.x} y={p.y} o={win(t, T.bhaap + 0.1 * i, T.dakshin - 0.2, 0.3, 0.4)} flip={false} t={t + i} />;
      })}
      {(() => { const p = projLL(c, 33.5, 44.452); return (
        <div style={{ position: 'absolute', left: p.x - 330, top: p.y - 22, opacity: win(t, T.telegraph + 0.3, T.dakshin - 0.2, 0.3, 0.3), fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 3, color: '#9fe3ff', textShadow: '0 1px 6px #000', whiteSpace: 'nowrap' }}>CABLE TO VARNA → LONDON, PARIS</div>); })()}
      {(() => { const p = projLL(c, 33.583, 44.535); return (
        <div style={{ position: 'absolute', left: p.x + 36, top: p.y - 26, opacity: win(t, T.bichha - 0.2, T.dakshin - 0.2, 0.3, 0.3), padding: '5px 14px 3px', borderRadius: 8, background: 'rgba(8,10,14,0.84)', border: `2px solid ${COL.gold}`, whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, color: '#fff' }}>अपनी रेलवे · 1855</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.gold }}>BALAKLAVA → THE SIEGE LINES</div>
        </div>); })()}
      <Medal x={1770} y={300} k={mk(T.rifles)} o={medO} col={ALLY} hi="राइफ़ल्स" en="RIFLES" icon={RIFLE} />
      <Medal x={1770} y={480} k={mk(T.bhaap)} o={medO} col={ALLY} hi="भाप के जहाज़" en="STEAMSHIPS" icon={STEAM} />
      <Medal x={1770} y={660} k={mk(T.telegraph)} o={medO} col={ALLY} hi="टेलीग्राफ़" en="TELEGRAPH" icon={WIRE} />
      <Medal x={1770} y={840} k={mk(T.railway)} o={medO} col={ALLY} hi="रेलवे" en="RAILWAY" icon={TRAIN} />
      <Medal x={150} y={420} k={mk(T.purani)} o={win(t, T.russia2, T.dakshin - 0.2, 0.3, 0.4)} col={COL.russia} hi="पुरानी बंदूकें" en="OLD MUSKETS" icon={MUSKET} side="r" />
      {rangeO > 0 && (
        <div style={{ position: 'absolute', left: 60, top: 760, width: 860, padding: '16px 24px 10px', borderRadius: 14, background: 'rgba(8,10,14,0.82)', opacity: rangeO }}>
          {[{ hi: 'राइफ़ल', en: 'RIFLE · HITS FROM FAR', col: ALLY, k: rifleK, w: 760 }, { hi: 'मस्केट', en: 'OLD MUSKET · ONLY CLOSE', col: COL.russia, k: musketK, w: 130 }].map((b, i) => (
            <div key={i} style={{ marginBottom: 12, opacity: b.k > 0 ? 1 : 0.25 }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, color: '#fff', lineHeight: 1.2 }}>{b.hi}<span style={{ fontFamily: EN, fontSize: 12, letterSpacing: 4, color: b.col, marginLeft: 12 }}>{b.en}</span></div>
              <div style={{ position: 'relative', height: 20, width: Math.max(4, b.w * b.k), borderRadius: 4, background: `linear-gradient(90deg, ${b.col}, ${b.col}55)` }}>
                {b.k > 0.98 && <div style={{ position: 'absolute', right: -12, top: -6, width: 32, height: 32, borderRadius: 16, border: `3px solid ${b.col}` }} />}
              </div>
            </div>
          ))}
          <div style={{ fontFamily: EN, fontSize: 10, letterSpacing: 2, color: 'rgba(255,255,255,0.5)' }}>EFFECTIVE RANGE, NOT TO SCALE</div>
        </div>
      )}
      <Words t={t} words={[['दुश्मन', T.dushman], ['के', 1020.05], ['पास', 1020.2], ['दूर', T.door], ['तक', 1020.89], ['मार', T.maar], ['करने', 1021.35], ['वाली', 1021.62], ['राइफ़ल्स', T.rifles], ['थीं', 1022.35]]} y={70} size={92} hl={[3, 8]} hlCol={ALLY} out={T.bhaap - 0.1} en="THE ENEMY HAD LONG-RANGE RIFLES" enAt={T.rifles} />
      <Words t={t} words={[['भाप', T.bhaap], ['के', 1023.22], ['जहाज़', T.jahaz], ['थे', 1023.84], ['टेलीग्राफ़', T.telegraph], ['था', 1024.82]]} y={70} size={104} hl={[0, 2, 4]} hlCol={ALLY} out={T.aur2 - 0.1} en="STEAMSHIPS, THE TELEGRAPH" enAt={T.telegraph} />
      <Words t={t} words={[['और', T.aur2], ['सेवस्तोपोल', T.sev2], ['के', 1026.18], ['पास', 1026.33]]} y={70} size={110} hl={[1]} hlCol={COL.gold} out={T.unhone - 0.1} en="AND NEAR SEVASTOPOL" enAt={T.sev2} />
      <Words t={t} words={[['उन्होंने', T.unhone], ['अपनी', 1027.18], ['ख़ुद', T.khud], ['की', 1027.78], ['रेलवे', T.railway], ['लाइन', 1028.36], ['तक', 1028.68], ['बिछा', T.bichha], ['दी', 1029.08], ['थी', 1029.24]]} y={70} size={90} hl={[4, 5]} hlCol={COL.gold} out={T.aur3 - 0.1} en="THEY EVEN LAID THEIR OWN RAILWAY LINE" enAt={T.railway} />

      {/* ...and Russia? */}
      <Words t={t} words={[['और', T.aur3], ['रशिया', T.russia2], ['के', 1030.27], ['पास?', T.paas]]} y={70} size={130} hl={[1]} hlCol={COL.russia} out={T.zyadatar - 0.1} en="AND RUSSIA?" enAt={T.russia2} />
      <Words t={t} words={[['ज़्यादातर', T.zyadatar], ['सैनिकों', T.sainikon], ['के', 1031.8], ['हाथ', T.haath], ['में', 1032.16], ['पुरानी', T.purani], ['बंदूकें', T.bandookein]]} y={70} size={100} hl={[5, 6]} hlCol={COL.russia} out={T.dakshin - 0.1} en="MOST SOLDIERS CARRIED OLD MUSKETS" enAt={T.purani} />
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, T.dakshin + 0.3, NEVER, 0.3, 0.1)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={26} side="l" />
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, T.dakshin + 0.5, NEVER, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={26} side="r" />
      <Pin c={c} lon={33.52} lat={44.6} o={win(t, T.dakshin + 0.5, NEVER, 0.3, 0.1)} hi="सेवस्तोपोल" en="SEVASTOPOL" size={26} side="l" col={COL.gold} />
      <MapLabel c={c} lon={31.6} lat={58.0} hi="रेलवे · 1851" en="THE ONLY BIG LINE: ST PETERSBURG–MOSCOW" size={24} col={COL.gold} o={win(t, T.dakshin + 0.9, NEVER, 0.3, 0.1)} />
      {(() => { const p = projLL(c, 37.6, 51.0), k = clamp01((t - T.railway2 + 0.1) / 0.4); return k > 0 ? (
        <div style={{ position: 'absolute', left: p.x + 40, top: p.y - 60, opacity: k, transform: `scale(${0.8 + 0.2 * back(k)})`, display: 'flex', alignItems: 'center', gap: 14, padding: '8px 18px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.84)', border: `3px solid ${COL.russia}` }}>
          <svg viewBox="0 0 100 100" width={70} height={70}>{TRAIN}<path d="M10 10 L90 90 M90 10 L10 90" stroke={COL.russia} strokeWidth={8} strokeLinecap="round" /></svg>
          <div><div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>दक्षिण में रेलवे नहीं</div><div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.russia }}>NO RAILWAY TO THE SOUTH</div></div>
        </div>) : null; })()}
      <Walker x={wp.x} y={wp.y} o={win(t, T.naye - 0.1, NEVER, 0.3, 0.1)} ph={t * 8} />
      {(() => { const o = win(t, T.mahinon - 0.1, NEVER, 0.3, 0.1); return o > 0 ? (
        <div style={{ position: 'absolute', left: 120, top: 640, opacity: o, transform: `scale(${0.85 + 0.15 * back(clamp01((t - T.mahinon + 0.1) / 0.4))})`, padding: '10px 26px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.84)', border: `3px solid ${COL.russia}` }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#fff' }}>महीनों पैदल</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 4, color: COL.russia }}>NEW SOLDIERS WALKED FOR MONTHS</div>
        </div>) : null; })()}
      <Words t={t} words={[['दक्षिण', T.dakshin], ['तक', 1034.07], ['एक', 1034.4], ['भी', 1034.76], ['रेलवे', T.railway2], ['लाइन', 1035.27], ['नहीं', T.nahi]]} y={70} size={104} hl={[4, 6]} hlCol={COL.russia} out={T.naye - 0.1} en="NOT ONE RAILWAY LINE TO THE SOUTH" enAt={T.railway2} />
      <Words t={t} words={[['नए', T.naye], ['सैनिक', T.sainik], ['सेवस्तोपोल', T.sev3], ['तक', 1037.56], ['महीनों', T.mahinon], ['पैदल', T.paidal], ['चलकर', T.chalkar], ['पहुँचते', T.pahunchte], ['थे', 1039.4]]} y={70} size={90} hl={[4, 5]} hlCol={COL.russia} en="NEW SOLDIERS WALKED FOR MONTHS TO REACH SEVASTOPOL" enAt={T.paidal} />

      <YearTag v={year} o={pop ? 0 : 1} />
      <PrevEnd src="russia/fx/s49_end.jpg" t={t} t0={S50_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · siege scene: AI illustration · ranges not to scale`} />
    </AbsoluteFill>
  );
};

const toLL = ([x, y]: [number, number] | number[]): [number, number] => [x / 6378137 * 180 / Math.PI, (2 * Math.atan(Math.exp(y / 6378137)) - Math.PI / 2) * 180 / Math.PI];
