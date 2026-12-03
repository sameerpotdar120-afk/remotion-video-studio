import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 17 (3:55.69–4:06.30): "...Europe ki sabse taaqatwar senaaon mein se ek thi. Dakshin mein Black Sea ka raasta Ottoman
 * Empire ne rok rakha tha. Aur uske uttar mein baitha tha Crimean Khanate, Sultan ka saathi."
 * Sweden: crossed swords, one of Europe's strongest armies → the board swings south → the Black Sea; the Ottoman
 * Empire fills round it from Constantinople → Russia's way down the Don stops at a barrier in the Kerch Strait → the
 * Crimean Khanate fills north of the sea → a line ties it to Constantinople: the Sultan's ally. */
export const S17_T0 = 235.69, S17_T1 = 246.3;
export const S17_DUR = S17_T1 - S17_T0;
export const COL_SE = '#F2C14E', COL_OT = '#E8833A', COL_CR = '#A66BE0';
const NEVER = 1e9;
const T = { ki: 235.69, sabse: 236.27, taqat: 236.8, sena: 237.33, ek: 237.98, dakshin: 238.95, black: 239.6, raasta: 240.22, ottoman: 240.6, empire: 241.09, rok: 241.65, aur: 242.64, uttar: 243.05, baitha: 243.51, crimean: 244.07, khanat: 244.47, sultan: 245.11, saathi: 245.75 };
const CON: [number, number] = [28.98, 41.01], BAKH: [number, number] = [33.86, 44.75], KERCH: [number, number] = [36.55, 45.3];

// prettier-ignore
const KEYS: CK[] = [
  K(235.69, 24.0, 59.0, 3900, 33),    // where scene 16 ended
  K(238.6, 22.5, 59.5, 3500, 34),
  K(240.3, 33.0, 44.6, 2700, 34),     // south: the Black Sea
  K(242.4, 34.2, 44.6, 2200, 36),
  K(244.4, 34.4, 44.6, 1900, 38),     // the Crimean Khanate
  K(246.3, 32.6, 44.0, 2300, 35),     // back out to take in Constantinople
];
const DON = curve([[39.7, 47.25], [38.4, 46.7], [37.4, 45.9], [36.55, 45.3], [35.6, 44.2], [34.5, 43.3]]);
const ALLY = curve([[33.86, 44.75], [32.2, 43.2], [30.2, 41.9], [28.98, 41.01]]);

export const S17: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S17_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);

  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.6 + 0.12 * Math.max(0, 1 - Math.abs(t - T.taqat - 0.2) / 0.5), line: 0.9 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.6, wipe: { lon: CON[0], lat: CON[1], g: (t - T.ottoman + 0.1) / 0.9, R: 2.6e6 }, line: 0.9 },
    { rings: GEO.crimea1700, col: COL_CR, o: 0.65, wipe: { lon: BAKH[0], lat: BAKH[1], g: (t - T.crimean + 0.1) / 0.7, R: 9e5 }, line: 0.95 },
  ];
  const don = inOut((t - T.raasta) / 1.1);
  const lines: LineSpec[] = [
    { ring: DON, f: 0.6 * don, col: COL.gold, w: 9, head: don < 0.98, o: win(t, T.raasta, NEVER, 0.05, 0.1) },
    { ring: ALLY, f: inOut((t - T.sultan) / 0.6), col: '#fff', w: 5, dash: '6 10', o: win(t, T.sultan, NEVER, 0.05, 0.1) },
  ];
  const k = projLL(c, ...KERCH);
  const shut = clamp01((t - T.rok) / 0.25);
  const swords = projLL(c, 15.0, 59.6);
  const swO = win(t, T.sabse - 0.1, T.dakshin + 0.2, 0.25, 0.4);
  const mid = projLL(c, 31.0, 43.1);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* Sweden's army */}
      {swO > 0 && (
        <svg width={150} height={150} style={{ position: 'absolute', left: swords.x - 75, top: swords.y - 75, opacity: swO, transform: `scale(${back(clamp01((t - T.sabse + 0.1) / 0.35))})` }}>
          <circle cx={75} cy={75} r={58} fill="rgba(12,14,18,0.8)" stroke={COL_SE} strokeWidth={4} />
          <path d="M42 42 L108 108 M108 42 L42 108" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
          <path d="M36 58 L58 36 M92 36 L114 58" stroke={COL_SE} strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
      <Words t={t} words={[['यूरोप', T.ki + 0.1], ['की', T.sabse - 0.12], ['सबसे', T.sabse], ['ताक़तवर', T.taqat], ['सेनाओं', T.sena], ['में', T.sena + 0.36], ['से', T.sena + 0.5], ['एक', T.ek]]} y={70} size={84} hl={[3]} hlCol={COL_SE} out={T.dakshin + 0.1} en="ONE OF EUROPE'S STRONGEST ARMIES" enAt={T.ek} />
      <MapLabel c={c} lon={16.5} lat={64.6} hi="स्वीडन" en="SWEDEN" size={46} col="#ffe7a8" o={win(t, S17_T0, T.dakshin + 0.3, 0.01, 0.4)} />

      {/* the Black Sea, the Ottomans, the barrier at Kerch */}
      <MapLabel c={c} lon={35.6} lat={42.9} hi="काला सागर" en="BLACK SEA" size={44} col="#cfe3ff" o={win(t, T.black - 0.1, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={34.5} lat={40.4} hi="ऑटोमन साम्राज्य" en="OTTOMAN EMPIRE" size={44} col="#ffd8b8" o={win(t, T.ottoman, NEVER, 0.3, 0.1)} />
      <Pin c={c} lon={CON[0]} lat={CON[1]} o={win(t, T.ottoman + 0.1, NEVER, 0.3, 0.1)} hi="कुस्तुंतुनिया" en="CONSTANTINOPLE" size={30} side="l" />
      {shut > 0 && (
        <div style={{ position: 'absolute', left: k.x - 60, top: k.y - 60, width: 120, height: 120, transform: `scale(${back(shut)}) rotate(35deg)` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 50, height: 20, borderRadius: 5, background: `repeating-linear-gradient(135deg, ${COL.russia} 0 16px, #fff 16px 32px)`, boxShadow: '0 4px 14px rgba(0,0,0,0.6)' }} />
        </div>
      )}
      <Words t={t} words={[['दक्षिण', T.dakshin], ['का', T.black - 0.05], ['रास्ता', T.raasta], ['बंद', T.rok]]} y={70} size={92} hl={[3]} hlCol={COL.russia} out={T.aur} en="THE WAY SOUTH: BLOCKED" enAt={T.rok + 0.1} />

      {/* the Crimean Khanate, the Sultan's ally */}
      <MapLabel c={c} lon={33.9} lat={46.3} hi="क्रीमियाई ख़ानत" en="CRIMEAN KHANATE" size={34} col="#ead8ff" o={win(t, T.khanat - 0.1, NEVER, 0.3, 0.1)} />
      {t > T.saathi - 0.15 && (
        <div style={{ position: 'absolute', left: mid.x - 160, width: 320, top: mid.y - 30, textAlign: 'center', opacity: clamp01((t - T.saathi + 0.15) / 0.25), transform: `scale(${back(clamp01((t - T.saathi + 0.15) / 0.3))}) rotate(-28deg)` }}>
          <span style={{ display: 'inline-block', padding: '4px 14px 2px', borderRadius: 8, background: 'rgba(12,14,18,0.86)', border: '2px solid #fff', fontFamily: 'inherit' }}>
            <span style={{ fontWeight: 800, fontSize: 32, color: "#fff" }}>सुल्तान का साथी</span>
          </span>
        </div>
      )}

      <YearTag v={1700} o={win(t, S17_T0, NEVER, 0.01, 0.1)} />
      <PrevEnd src="russia/fx/s16_end.jpg" t={t} t0={S17_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders around 1700 simplified`} />
    </AbsoluteFill>
  );
};
