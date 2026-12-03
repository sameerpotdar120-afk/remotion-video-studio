import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';
import { Face } from './S25';
import { ShipIcon } from './S28';
import { CAT, NameBox } from './S32';

/** Scene 33 (9:46.55–10:08.67): "(1768) mein Turks ke saath phir yuddh chhidta hai. Zameen par General Rumyantsev, Danube ke paas
 * ek ke baad ek badi jeetein darj karta hai. Par asli kamaal samundar mein hota hai. Black Sea mein Russia ki koi navy nahi
 * thi. To Catherine apna beda Baltic se bhejti hai. Poore Europe ka chakkar laga kar, Mediterranean mein, seedha Turkey ke
 * darwaze tak. 1770…"
 * Crossed swords on the Ottoman border → Rumyantsev's card; the Danube drawn, red arrows drive south and three victories
 * pop up (Khotyn, Larga, Kagul) → "समुंदर": the camera pulls out; one ship on the Black Sea, struck out → Catherine at
 * Kronstadt; three red ships set off and the camera follows them right round Europe, through Gibraltar and the
 * Mediterranean, to the Dardanelles → the year turns to 1770. */
export const S33_T0 = 586.55, S33_T1 = 608.67;
export const S33_DUR = S33_T1 - S33_T0;
const NEVER = 1e9;
const T = {
  mein: 586.55, turks: 586.93, saath: 587.45, phir: 587.65, yuddh: 587.98, chhidta: 588.16, zameen: 588.98, par: 589.4,
  general: 589.62, rum: 590.02, danube: 590.71, ek: 591.73, ke: 592.11, baad: 592.25, ek2: 592.44, badi: 592.78, jeete: 593.15,
  darj: 593.45, par2: 594.44, asli: 594.6, kamaal: 595.04, samundar: 595.47, black: 596.96, russia: 597.69, koi: 598.2,
  navy: 598.58, nahi: 598.85, toCat: 599.2, apna: 600.09, beda: 600.51, baltic: 600.85, bhejti: 601.67, poore: 602.44,
  europe: 602.84, chakkar: 603.33, med: 604.38, seedha: 605.56, turkey: 606.0, darwaze: 606.6, y1770: 607.78,
};
const KRON: [number, number] = [29.77, 59.99], DARD: [number, number] = [26.4, 40.15];

// prettier-ignore
const KEYS: CK[] = [
  K(586.55, 29.0, 57.5, 2800, 33),    // where scene 32 ended
  K(588.6, 30.0, 47.6, 3000, 32),     // war on the Ottoman border
  K(591.0, 28.2, 46.6, 1800, 35),     // the Danube
  K(592.4, 27.8, 46.9, 1350, 37),
  K(594.0, 28.4, 46.4, 2100, 34),
  K(596.6, 31.0, 45.0, 4200, 30),     // the Black Sea
  K(599.1, 32.0, 45.0, 4600, 30),
  K(600.6, 24.0, 57.5, 5600, 28),     // Kronstadt; then follow the fleet
  K(602.1, 14.0, 55.5, 6000, 27),
  K(603.3, 2.0, 50.5, 6200, 27),
  K(604.4, -6.0, 42.0, 6200, 27),
  K(605.4, 2.0, 38.0, 6200, 27),
  K(606.4, 15.0, 37.5, 6000, 28),
  K(607.3, 22.0, 38.8, 4800, 30),     // the Aegean
  K(608.67, 24.5, 39.2, 4000, 32),
];

const DANUBE = curve([[22.88, 43.99], [24.0, 43.7], [25.3, 43.65], [26.0, 43.9], [27.0, 44.1], [27.9, 44.15], [28.1, 44.6], [28.0, 45.2], [28.4, 45.45], [29.0, 45.35], [29.7, 45.2]], 6);
const ARROWS = [
  curve([[30.4, 49.6], [28.6, 49.2], [26.75, 48.62]], 10),
  curve([[30.6, 48.0], [29.4, 47.2], [28.45, 46.6]], 10),
  curve([[30.2, 47.0], [29.0, 46.4], [28.3, 46.0]], 10),
];
const WINS: [string, string, number, number, number, boolean?][] = [
  ['खोतिन', 'KHOTYN · 1769', 26.5, 48.52, 591.75],
  ['लार्गा', 'LARGA · 1770', 28.4, 46.55, 592.15],
  ['कागुल', 'KAGUL · 1770', 28.25, 45.95, 592.55, true],
];
// the fleet's way round Europe, 1769–70 (simplified)
const ROUTE = curve([
  [29.77, 59.99], [27.0, 59.85], [24.0, 59.6], [21.0, 58.0], [19.5, 56.0], [16.5, 55.2], [13.0, 55.0], [12.7, 55.7], [12.5, 56.3], [11.6, 57.4],
  [9.5, 57.9], [6.5, 56.6], [3.6, 53.6], [2.0, 51.3], [-1.5, 50.2], [-5.6, 49.1], [-8.5, 46.0], [-9.8, 43.0], [-9.8, 38.6], [-8.2, 36.6],
  [-5.6, 35.95], [-2.0, 36.4], [3.0, 37.9], [8.4, 38.5], [11.4, 37.5], [15.3, 36.6], [20.3, 36.5], [23.4, 36.7], [25.0, 37.6], [26.1, 38.3],
], 4);

const Swords: React.FC<{ x: number; y: number; k: number; o: number }> = ({ x, y, k, o }) => (
  <svg width={160} height={160} viewBox="0 0 160 160" style={{ position: 'absolute', left: x - 80, top: y - 80, opacity: o, transform: `scale(${back(k)})`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.8))' }}>
    <circle cx={80} cy={80} r={70} fill="rgba(12,14,18,0.85)" stroke="#fff" strokeWidth={4} />
    {[-1, 1].map((s) => (
      <g key={s} transform={`rotate(${s * 45} 80 80)`}>
        <path d="M80 26 L86 34 L86 102 L74 102 L74 34 Z" fill="#e8ecf0" stroke="#555" strokeWidth={2} />
        <rect x={62} y={102} width={36} height={8} rx={3} fill={COL.gold} />
        <rect x={76} y={110} width={8} height={22} rx={3} fill="#6b4524" />
      </g>
    ))}
  </svg>
);

export const S33: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S33_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);

  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.12 + 0.36 * zf, line: 0.85 },
    { rings: GEO.baltic1710, col: COL.russia, o: 0.12 + 0.44 * zf, line: 0.9 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.1 + 0.25 * zf, line: 0.8 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.2 + 0.25 * zf + 0.2 * win(t, T.yuddh - 0.1, T.zameen + 0.3, 0.1, 0.4) * (0.5 + 0.5 * Math.sin(t * 8)), line: 0.9 },
    { rings: GEO.crimea1700, col: COL_OT, o: 0.2 + 0.25 * zf, line: 0.8 },
    { rings: AZOV_RING, col: COL.russia, o: 0.6, line: 0.9 },
  ];
  const shipF = clamp01((t - T.baltic) / 6.05);
  const lines: LineSpec[] = [
    { ring: DANUBE, f: inOut(clamp01((t - T.danube + 0.1) / 0.8)), col: '#9fd3ff', w: 8, glow: true, o: win(t, T.danube - 0.2, T.samundar + 0.5, 0.1, 0.5) },
    ...ARROWS.map((r, i): LineSpec => ({ ring: r, f: inOut(clamp01((t - T.danube - 0.1 - i * 0.35) / 0.7)), col: COL.russia, w: 13, head: true, o: win(t, T.danube - 0.1, T.samundar + 0.4, 0.1, 0.5) })),
    { ring: ROUTE, f: Math.min(1, shipF + 0.015), col: COL.gold, w: 7, dash: '14 10', o: win(t, T.baltic - 0.2, NEVER, 0.2, 0.1) },
  ];

  const yr = yearAt([[0, 1762], [T.mein - 0.3, 1768], [T.y1770 - 0.1, 1770]], t, 0.6);
  const swK = clamp01((t - T.yuddh + 0.15) / 0.35);
  const border = projLL(c, 32.4, 47.4);
  const rumO = win(t, T.general - 0.2, T.par2, 0.25, 0.3);
  const rumK = clamp01((t - T.general + 0.2) / 0.4);
  const bs = projLL(c, 34.2, 43.4);
  const noNavyO = win(t, T.black - 0.1, T.toCat + 0.2, 0.25, 0.3);
  const noNavyX = clamp01((t - T.navy + 0.05) / 0.3);
  const kron = projLL(c, ...KRON);
  const catO = win(t, T.toCat - 0.15, T.poore, 0.2, 0.3);
  const catK = clamp01((t - T.toCat + 0.15) / 0.35);
  const shipsO = win(t, T.beda - 0.2, NEVER, 0.25, 0.1);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* war again */}
      <Swords x={border.x} y={border.y} k={swK} o={win(t, T.yuddh - 0.15, T.general + 0.2, 0.15, 0.35)} />
      <MapLabel c={c} lon={30.5} lat={44.0} hi="ऑटोमन साम्राज्य" en="OTTOMAN EMPIRE" size={30} col={COL_OT} o={win(t, T.turks, T.general, 0.3, 0.3)} />
      <Words t={t} words={[['1768', T.mein - 0.35], ['में', T.mein], ['तुर्कों', T.turks], ['के', T.turks + 0.34], ['साथ', T.saath], ['फिर', T.phir], ['युद्ध', T.yuddh], ['छिड़ता', T.chhidta], ['है', T.chhidta + 0.3]]} y={70} size={92} hl={[0, 6]} hlCol={COL.russia} out={T.zameen - 0.05} en="1768: WAR WITH THE TURKS AGAIN" enAt={T.yuddh} />

      {/* Rumyantsev on the Danube */}
      <MapLabel c={c} lon={25.6} lat={43.35} hi="डेन्यूब" en="DANUBE" size={30} col="#9fd3ff" o={win(t, T.danube, T.samundar, 0.3, 0.3)} />
      {WINS.map(([hi, en, lon, lat, at, left]) => {
        const p = projLL(c, lon, lat), k = clamp01((t - at) / 0.3);
        return k > 0 ? (
          <div key={en} style={{ position: 'absolute', left: p.x - 34, top: p.y - 34, opacity: win(t, at, T.samundar + 0.3, 0.01, 0.4), transform: `scale(${back(k)})` }}>
            <svg width={68} height={68} viewBox="0 0 68 68" style={{ filter: 'drop-shadow(0 0 10px rgba(255,210,63,0.8))' }}>
              <circle cx={34} cy={34} r={30} fill={COL.gold} stroke="#7a5a10" strokeWidth={3} />
              <path d="M34 12 L40 28 L57 28 L43 38 L48 55 L34 45 L20 55 L25 38 L11 28 L28 28 Z" fill="#fff" />
            </svg>
            <div style={{ position: 'absolute', ...(left ? { right: 76, textAlign: 'right' as const } : { left: 76 }), top: 6, whiteSpace: 'nowrap' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff', textShadow: '0 2px 8px #000' }}>{hi}</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: COL.gold, textShadow: '0 2px 6px #000' }}>{en}</div>
            </div>
          </div>
        ) : null;
      })}
      <Face x={1580} y={330} r={110} src={IMG('42')} w={653} l={-166} tp={1} ring={COL.russia} o={rumO} k={rumK} />
      <NameBox x={1580} y={452} hi="रुम्यान्त्सेव" en="GENERAL PYOTR RUMYANTSEV" o={rumO} />
      <Words t={t} words={[['ज़मीन', T.zameen], ['पर', T.par], ['जनरल', T.general], ['रुम्यान्त्सेव', T.rum]]} y={70} size={100} hl={[3]} hlCol={COL.gold} out={T.danube - 0.05} en="ON LAND, GENERAL RUMYANTSEV" enAt={T.rum} />
      <Words t={t} words={[['डेन्यूब', T.danube], ['के', T.danube + 0.62], ['पास', 591.45]]} y={70} size={110} hl={[0]} hlCol="#9fd3ff" out={T.ek - 0.05} en="BY THE DANUBE" enAt={T.danube} />
      <Words t={t} words={[['एक', T.ek], ['के', T.ke], ['बाद', T.baad], ['एक', T.ek2], ['बड़ी', T.badi], ['जीतें', T.jeete], ['दर्ज', T.darj], ['करता', 593.67], ['है', 593.98]]} y={70} size={96} hl={[4, 5]} hlCol={COL.gold} out={T.par2 - 0.05} en="WINS ONE BIG VICTORY AFTER ANOTHER" enAt={T.jeete} />
      <Words t={t} words={[['पर', T.par2], ['असली', T.asli], ['कमाल', T.kamaal], ['समुंदर', T.samundar], ['में', 596.15], ['होता', 596.29], ['है', 596.51]]} y={70} size={104} hl={[2, 3]} hlCol={COL.gold} out={T.black - 0.05} en="BUT THE REAL SHOCK CAME AT SEA" enAt={T.samundar} />

      {/* no navy on the Black Sea */}
      {noNavyO > 0 && (
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: noNavyO }}>
          <ShipIcon x={bs.x} y={bs.y} col={COL.russia} o={1 - 0.5 * noNavyX} s={2} />
          {noNavyX > 0 && (
            <svg width={140} height={140} viewBox="0 0 140 140" style={{ position: 'absolute', left: bs.x - 70, top: bs.y - 100, transform: `scale(${back(noNavyX)})` }}>
              <path d="M24 24 L116 116 M116 24 L24 116" stroke={COL.russia} strokeWidth={16} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 6px #000)' }} />
            </svg>
          )}
        </div>
      )}
      <MapLabel c={c} lon={34.2} lat={42.6} hi="काला सागर" en="BLACK SEA" size={30} o={win(t, T.black - 0.2, T.toCat + 0.3, 0.3, 0.3)} />
      <Words t={t} words={[['ब्लैक', T.black], ['सी', T.black + 0.34], ['में', T.black + 0.48], ['रूस', T.russia], ['की', T.koi - 0.15], ['कोई', T.koi], ['नेवी', T.navy], ['नहीं', T.nahi], ['थी', 599.09]]} y={70} size={96} hl={[6, 7]} hlCol={COL.russia} out={T.toCat - 0.05} en="RUSSIA HAD NO NAVY ON THE BLACK SEA" enAt={T.navy} />

      {/* Catherine sends the Baltic fleet round Europe */}
      <Face x={kron.x - 20} y={kron.y - 140} r={80} src={PLATE('R3')} w={CAT.w} l={CAT.l} tp={CAT.tp} ring={COL.gold} o={catO} k={catK} />
      <Pin c={c} lon={KRON[0]} lat={KRON[1]} o={win(t, T.beda - 0.3, T.europe, 0.3, 0.4)} hi="क्रोनश्टाट" en="KRONSTADT" size={24} side="r" />
      {shipsO > 0 && [0, 1, 2].map((i) => {
        const fi = Math.max(0, shipF - i * 0.012);
        const p = proj(c, ...alongR(ROUTE, fi)), q = proj(c, ...alongR(ROUTE, Math.min(1, fi + 0.004)));
        const west = q.x < p.x - 0.5;
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: 0, transform: west ? 'scaleX(-1)' : undefined, transformOrigin: `${p.x}px ${p.y}px` }}>
            <ShipIcon x={p.x + (i - 1) * 6} y={p.y + (i - 1) * 10} col={COL.russia} o={shipsO} s={1.25} />
          </div>
        );
      })}
      <MapLabel c={c} lon={-5.6} lat={35.2} hi="जिब्राल्टर" en="GIBRALTAR" size={26} o={win(t, 603.6, T.seedha, 0.3, 0.4)} />
      <MapLabel c={c} lon={17.5} lat={34.6} hi="भूमध्य सागर" en="MEDITERRANEAN" size={32} o={win(t, T.med - 0.2, NEVER, 0.3, 0.1)} />
      <Pin c={c} lon={DARD[0]} lat={DARD[1]} o={win(t, T.turkey - 0.1, NEVER, 0.3, 0.1)} hi="तुर्की का दरवाज़ा" en="THE DARDANELLES" size={28} side="r" col={COL.gold} />
      <Words t={t} words={[['तो', T.toCat], ['कैथरीन', T.toCat + 0.25], ['अपना', T.apna], ['बेड़ा', T.beda], ['बाल्टिक', T.baltic], ['से', T.bhejti - 0.14], ['भेजती', T.bhejti], ['है', 602.04]]} y={70} size={96} hl={[3, 4]} hlCol={COL.gold} out={T.poore - 0.3} en="SO CATHERINE SENDS HER BALTIC FLEET" enAt={T.beda} />
      <Words t={t} words={[['पूरे', T.poore], ['यूरोप', T.europe], ['का', T.chakkar - 0.11], ['चक्कर', T.chakkar], ['लगा', 603.65], ['कर', 603.87]]} y={70} size={104} hl={[1, 3]} hlCol={COL.gold} out={T.med - 0.05} en="ALL THE WAY ROUND EUROPE" enAt={T.chakkar} />
      <Words t={t} words={[['मेडिटेरेनियन', T.med], ['में', 605.05], ['सीधा', T.seedha], ['तुर्की', T.turkey], ['के', 606.47], ['दरवाज़े', T.darwaze], ['तक', 607.02]]} y={70} size={96} hl={[0, 5]} hlCol={COL.gold} out={T.y1770 - 0.05} en="INTO THE MEDITERRANEAN, RIGHT TO TURKEY'S DOOR" enAt={T.darwaze} />
      <Words t={t} words={[['1770', T.y1770]]} y={70} size={110} hl={[0]} hlCol={COL.gold} en="1770" enAt={NEVER} />

      <YearTag v={yr} o={win(t, S33_T0, T.ek, 0.01, 0.3) + win(t, T.y1770 - 0.2, NEVER, 0.2, 0.1)} />
      <PrevEnd src="russia/fx/s32_end.jpg" t={t} t0={S33_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · the fleet's route simplified (1769–70)`} />
    </AbsoluteFill>
  );
};
