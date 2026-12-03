import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, MapBoard, Pin, PrevEnd, Shade, Words, YearTag, camKeys, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_SE } from './S17';
import { COL_ALLY } from './S21';

/** Scene 23 (6:11.27–6:24.05): "Ye Peter ki sabse sharmnaak haar thi. Yahi haar Russia ko badal deti hai. Peter Europe ki tarz
 * par nayi sena banata hai. Topein nahi bachi, to church ki ghantiyan pighlakar nayi topein dhalwata hai."
 * A red stamp slams onto Narva: "हार" → the board pulls back to Russia; the red re-wipes out of Moscow, "बदल" → ranks of
 * new soldiers in European coats form up by Moscow, drilled in straight lines → a crossed-out gun: none left → the bells
 * swing → the Veo foundry pops up out of Moscow: bells beside the furnace, bronze poured into a gun mould. */
export const S23_T0 = 371.27, S23_T1 = 384.05;
export const S23_DUR = S23_T1 - S23_T0;
const NEVER = 1e9;
const T = {
  ye: 371.27, peter: 371.56, sabse: 372.2, sharm: 372.78, haar: 373.42, yahi: 373.8, haar2: 374.64, russia: 375.0, badal: 375.71,
  peter2: 376.84, europe: 377.36, tarz: 377.91, nahi: 378.4, sena: 378.78, banata: 379.05, topein: 379.87, bachi: 380.38, church: 381.07,
  ghantiyan: 381.55, pighla: 382.0, nayi: 382.53, topein2: 382.89, dhal: 383.18,
};
const CLIP0 = 380.85, CLIP1 = 383.6;
const NARVA: [number, number] = [28.2, 59.38], MOS: [number, number] = [37.62, 55.75];

// prettier-ignore
const KEYS: CK[] = [
  K(371.27, 27.6, 59.2, 1300, 40),    // where scene 22 ended: Narva
  K(373.2, 28.4, 58.9, 1700, 38),
  K(375.3, 35.0, 56.6, 3900, 32),     // back to Russia
  K(377.2, 37.0, 56.0, 2600, 35),     // Moscow
  K(380.6, 37.6, 55.8, 1900, 37),
  K(384.05, 37.4, 55.9, 2200, 36),
];

/** a soldier of the new army: European coat and tricorne, drawn in code */
const Recruit: React.FC<{ x: number; y: number; o: number; step: number }> = ({ x, y, o, step }) => (
  <svg width={58} height={96} viewBox="0 0 40 66" style={{ position: 'absolute', left: x - 29, top: y - 96, opacity: o, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.7))' }}>
    <path d="M8 9 L20 3 L32 9 L20 12 Z" fill="#111" />
    <circle cx={20} cy={15} r={6} fill="#e9c9a8" />
    <path d="M9 24 Q20 18 31 24 L30 46 L10 46 Z" fill="#2f6b3d" stroke="#173a20" strokeWidth={1.4} />
    <path d="M14 24 L26 46 M26 24 L14 46" stroke="#e8e2d0" strokeWidth={1.6} />
    <path d={`M13 46 L${12 - step * 3} 63 M27 46 L${28 + step * 3} 63`} stroke="#1c1c1c" strokeWidth={5} strokeLinecap="round" />
    <path d="M33 4 L33 46" stroke="#ccc" strokeWidth={2.4} />
  </svg>
);

export const S23: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S23_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.5);

  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5, line: 0.85 },
    { rings: GEO.era['1700'], col: '#ff4a5e', o: 0.35 * win(t, T.badal - 0.2, T.peter2, 0.1, 0.8), wipe: { lon: MOS[0], lat: MOS[1], g: (t - T.badal + 0.2) / 0.9, R: 6e6 }, line: 0 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.5, line: 0.85 },
    { rings: GEO.plc1700, col: COL_ALLY, o: 0.45, hatch: true, line: 0.85 },
  ];

  const nv = projLL(c, ...NARVA), mos = projLL(c, ...MOS);
  const stampK = clamp01((t - T.haar + 0.12) / 0.22);
  const stampO = win(t, T.haar - 0.15, T.yahi + 0.9, 0.05, 0.5);
  const armyO = win(t, T.peter2 - 0.1, CLIP0 + 0.1, 0.3, 0.3);
  const gunO = win(t, T.topein - 0.15, CLIP0 + 0.1, 0.25, 0.25);
  const gunX = clamp01((t - T.bachi + 0.05) / 0.3);
  const year = yearAt([[S23_T0, 1700], [T.peter2, 1701]], t, 0.5);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} />
      <Shade c={c} />

      {/* the stamp */}
      <Pin c={c} lon={NARVA[0]} lat={NARVA[1]} o={win(t, S23_T0, T.yahi + 0.8, 0.01, 0.4)} hi="नार्वा" en="NARVA · 1700" size={30} side="r" />
      {stampO > 0 && (
        <div style={{ position: 'absolute', left: nv.x - 170, top: nv.y - 230, width: 340, height: 150, opacity: stampO, transform: `rotate(-12deg) scale(${2.2 - 1.2 * inOut(stampK)})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: `8px solid ${COL.russia}`, borderRadius: 14, background: 'rgba(215,38,61,0.12)', boxShadow: stampK >= 1 ? `0 0 ${30 * (1 - clamp01((t - T.haar - 0.1) / 0.5))}px rgba(255,80,90,0.8)` : undefined }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 78, lineHeight: 1, color: COL.russia }}>हार</div>
            <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 20, letterSpacing: 6, color: COL.russia }}>DEFEAT</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['सबसे', T.sabse], ['शर्मनाक', T.sharm], ['हार', T.haar]]} y={70} size={110} hl={[2]} hlCol={COL.russia} out={T.yahi - 0.05} en="PETER'S MOST SHAMEFUL DEFEAT" enAt={T.haar + 0.1} />
      <Words t={t} words={[['यही', T.yahi], ['हार', T.haar2], ['रूस', T.russia], ['को', T.russia + 0.56], ['बदल', T.badal], ['देती', T.badal + 0.38], ['है', T.badal + 0.67]]} y={70} size={100} hl={[4]} out={T.peter2 - 0.1} en="THE DEFEAT THAT CHANGED RUSSIA" enAt={T.badal + 0.2} />

      {/* a new army on the European model */}
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, T.peter2 - 0.3, CLIP0, 0.3, 0.2) + win(t, CLIP1 + 0.3, NEVER, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={30} side="l" />
      {armyO > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: armyO }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 600, height: 420, background: 'linear-gradient(180deg, rgba(7,9,12,0) 0%, rgba(7,9,12,0.55) 35%, rgba(7,9,12,0.55) 100%)' }} />
          {Array.from({ length: 36 }, (_, i) => {
            const row = Math.floor(i / 12), col = i % 12;
            const at = T.peter2 + row * 0.35 + col * 0.05;
            const k = clamp01((t - at) / 0.35);
            if (k <= 0) return null;
            const march = (t - at) * 2.2;
            const step = Math.sin(march * Math.PI) * (t < T.topein ? 1 : 0);
            return <Recruit key={i} x={420 + col * 98 + (1 - inOut(k)) * -120} y={780 + row * 88} o={k} step={step} />;
          })}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 18, letterSpacing: 5, color: 'rgba(255,255,255,0.8)', opacity: clamp01((t - T.sena) / 0.3) }}>NEW REGIMENTS · EUROPEAN DRILL, EUROPEAN UNIFORMS</div>
        </div>
      )}
      <Words t={t} words={[['यूरोप', T.europe], ['की', T.europe + 0.39], ['तर्ज़', T.tarz], ['पर', T.tarz + 0.27], ['नई', T.nahi], ['सेना', T.sena]]} y={70} size={100} hl={[0, 5]} out={T.topein - 0.1} en="A NEW ARMY, ON THE EUROPEAN MODEL" enAt={T.sena + 0.1} />

      {/* no guns left → bells into guns */}
      {gunO > 0 && (
        <div style={{ position: 'absolute', left: mos.x + 60, top: mos.y - 210, width: 180, height: 180, opacity: gunO, transform: `scale(${back(clamp01((t - T.topein + 0.15) / 0.3))})` }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 90, background: 'rgba(12,14,18,0.85)', border: '4px solid #fff' }} />
          <svg width={180} height={180} viewBox="0 0 180 180" style={{ position: 'absolute', inset: 0 }}>
            <path d="M34 92 L134 70 L138 86 L38 108 Z" fill="#555" stroke="#fff" strokeWidth={3} />
            <circle cx={66} cy={114} r={20} fill="none" stroke="#fff" strokeWidth={6} />
            <path d={`M44 44 L${44 + 92 * clamp01(gunX * 2)} ${44 + 92 * clamp01(gunX * 2)}`} stroke={COL.russia} strokeWidth={13} strokeLinecap="round" />
            {gunX > 0.5 && <path d={`M136 44 L${136 - 92 * clamp01(gunX * 2 - 1)} ${44 + 92 * clamp01(gunX * 2 - 1)}`} stroke={COL.russia} strokeWidth={13} strokeLinecap="round" />}
          </svg>
        </div>
      )}
      <Words t={t} words={[['तोपें', T.topein], ['नहीं', T.bachi - 0.18], ['बचीं', T.bachi]]} y={70} size={100} hl={[0]} hlCol={COL.russia} out={CLIP0 + 0.1} en="NO GUNS LEFT" enAt={T.bachi + 0.1} />
      <Clip T0={S23_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V08.mp4" from={0} enter="popup" exit="fold" ax={mos.x} ay={mos.y} tilt={c.tilt} grade="contrast(1.06) saturate(0.95) brightness(1.08)" />
      {t > CLIP0 && t < CLIP1 + 0.2 && (
        <>
          <Words t={t} words={[['चर्च', T.church], ['की', T.church + 0.31], ['घंटियाँ', T.ghantiyan]]} y={70} size={96} hl={[2]} out={T.pighla - 0.05} en="CHURCH BELLS" enAt={T.ghantiyan + 0.1} />
          <Words t={t} words={[['पिघलाकर', T.pighla], ['नई', T.nayi], ['तोपें', T.topein2]]} y={70} size={96} hl={[0, 2]} out={CLIP1 - 0.05} en="MELTED DOWN INTO NEW GUNS · 1701" enAt={T.topein2} />
        </>
      )}
      <AiTag o={win(t, CLIP0 + 0.2, CLIP1, 0.3, 0.3)} text="VIDEO" />

      <YearTag v={year} o={win(t, S23_T0, CLIP0, 0.01, 0.3) + win(t, CLIP1 + 0.2, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s22_end.jpg" t={t} t0={S23_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · soldiers drawn for illustration`} />
    </AbsoluteFill>
  );
};
