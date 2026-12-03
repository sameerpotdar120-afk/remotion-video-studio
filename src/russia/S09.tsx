import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, Atmos, CK, CREDIT_MAP, Credit, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, RouteTok, Shade, Shot, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 9 (1:35.98–1:50.31): "Ghar mein aag lagi ho, to padosi mauka dekhte hain. 1610 mein Polish sena seedhe Moscow
 * ke Kremlin mein ghus jaati hai. Agle saal Sweden Novgorod par kabza kar leta hai. Ek waqt aisa lagta hai ki Russia
 * naam ka desh hi khatm ho jaayega."
 * The Tsardom smoulders (embers on the board) → the neighbours light up: Poland-Lithuania and Sweden → a winged hussar
 * rides the arrow from Warsaw into Moscow → the Kremlin under Polish occupation stands up out of the board and folds
 * back → Sweden's arrow takes Novgorod → the red drains and the name "रूस" cracks. */
export const S09_T0 = 95.98, S09_T1 = 110.31;
export const S09_DUR = S09_T1 - S09_T0;
const COL_PL = '#4C7BD9', COL_SE = '#F2C14E', COL_DIM = '#23262c';
const T = { ghar: 95.98, aag: 96.42, padosi: 97.45, mauka: 97.87, y1610: 98.96, sena: 100.31, moscow: 101.25, kremlin: 101.85, agle: 103.2, sweden: 103.73, novgorod: 104.2, kabza: 105.24, ek: 106.38, russia: 107.89, khatm: 109.22 };
const POP0 = 101.75, POP1 = 103.25;
const MOS: [number, number] = [37.62, 55.75], NOV: [number, number] = [31.27, 58.52];

// prettier-ignore
const KEYS: CK[] = [
  K(95.98, 38.0, 55.5, 5000, 27),     // where scene 8 ended
  K(97.3, 32.0, 56.0, 6400, 26),      // the neighbours come into view
  K(99.9, 31.0, 55.5, 6000, 28),
  K(101.6, 36.0, 55.6, 4200, 34),     // the hussar reaches Moscow
  K(103.4, 34.0, 57.0, 4600, 32),
  K(105.4, 31.5, 58.0, 3900, 34),     // Novgorod
  K(107.0, 36.0, 56.5, 6200, 27),
  K(110.31, 37.0, 56.3, 6600, 26),
];
const ROUTE_PL = curve([[21.0, 52.23], [26.5, 53.6], [32.0, 54.78], [35.5, 55.4], [37.62, 55.75]]);
const ROUTE_SE = curve([[24.9, 60.2], [28.7, 60.7], [30.4, 59.7], [31.27, 58.52]]);

export const S09: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S09_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);
  const mos = projLL(c, ...MOS);

  // "ghar mein aag": the Tsardom flickers like a fire; later it drains away
  const fire = win(t, T.ghar, T.padosi + 0.4, 0.3, 0.6);
  const flick = 0.5 + 0.5 * Math.sin(t * 23) * Math.sin(t * 7.3);
  const drain = clamp01((t - T.khatm) / 0.7);
  const neigh = win(t, T.padosi - 0.1, 1e9, 0.4, 0.1);
  const novTaken = clamp01((t - T.kabza) / 0.5);
  const fills = [
    { rings: GEO.era['1613'], col: COL_DIM, o: 0.4 * drain, line: 0.3 * drain },
    { rings: GEO.era['1613'], col: fire > 0.05 ? '#E2572B' : COL.russia, o: (0.5 + 0.18 * fire * flick) * (1 - drain), line: 0.85 * (1 - 0.6 * drain) },
    { rings: GEO.plc1610, col: COL_PL, o: 0.6 * neigh, wipe: { lon: 21.0, lat: 52.2, g: (t - T.padosi) / 0.8, R: 2.6e6 }, line: 0.9 },
    { rings: GEO.sweden1610, col: COL_SE, o: 0.6 * neigh, wipe: { lon: 18.0, lat: 59.3, g: (t - T.padosi - 0.2) / 0.8, R: 3e6 }, line: 0.9 },
    // Novgorod's land under Sweden (hatched)
    { rings: NOV_LAND, col: COL_SE, o: 0.55 * novTaken, hatch: true, wipe: { lon: NOV[0], lat: NOV[1], g: (t - T.kabza) / 0.6, R: 3.2e6 }, line: 0.9 },
  ];
  const plArrow = inOut((t - T.sena) / 1.25);
  const lines: LineSpec[] = [
    { ring: ROUTE_PL, f: plArrow, col: COL_PL, w: 11, head: true, o: win(t, T.sena, 106.6, 0.05, 0.5) },
    { ring: ROUTE_SE, f: inOut((t - T.sweden) / 0.9), col: COL_SE, w: 11, head: true, o: win(t, T.sweden, 106.6, 0.05, 0.5) },
  ];
  const year = yearAt([[T.y1610 - 0.4, 1610], [T.agle, 1611]], t, 0.4);
  const rus = projLL(c, 44.0, 57.5);
  const crack = clamp01((t - T.khatm) / 0.35);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} night={0.35} />
      <Shade c={c} />
      {fire > 0 && <AbsoluteFill style={{ opacity: fire }}><Atmos kind="embers" t={t} t0={S09_T0} amt={0.9} /></AbsoluteFill>}

      <MapLabel c={c} lon={22.5} lat={51.3} hi="पोलैंड-लिथुआनिया" en="POLISH-LITHUANIAN COMMONWEALTH" size={40} col="#d8e4ff" o={win(t, T.padosi + 0.2, 106.4, 0.3, 0.4)} />
      <MapLabel c={c} lon={16.5} lat={62.5} hi="स्वीडन" en="SWEDEN" size={44} col="#ffe7a8" o={win(t, T.padosi + 0.4, 106.4, 0.3, 0.4)} />
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, T.moscow - 0.2, 106.6, 0.25, 0.4)} hi="मॉस्को" en="MOSCOW" size={34} side="r" />
      <Pin c={c} lon={NOV[0]} lat={NOV[1]} o={win(t, T.novgorod - 0.15, 106.6, 0.25, 0.4)} hi="नोवगोरोद" en="NOVGOROD" size={36} side="r" />

      {/* the winged hussar rides the arrow into Moscow */}
      <RouteTok c={c} ring={ROUTE_PL} f={plArrow * 0.97} src={IMG('09')} asp={ASP('09')} h={150} o={win(t, T.sena + 0.05, POP0 + 0.1, 0.2, 0.2)} />

      {/* the Kremlin under Polish occupation stands up out of Moscow and folds back */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={mos.x} ay={mos.y} tilt={c.tilt} fx="snow" fxAmt={0.6} push={0.07}
        grade="contrast(1.04) saturate(0.85)"
        layers={[{ src: PLATE('08'), x: -100, y: -60, w: 2120, depth: 40 }]}
        title={{ hi: 'क्रेमलिन में पोलिश सेना', en: 'POLISH TROOPS IN THE KREMLIN · 1610', x: 110, y: 820, at: T.kremlin + 0.15, size: 84 }}
      />

      {/* "Russia naam ka desh": the name on the map, cracking */}
      {t > T.russia - 0.15 && (
        <div style={{ position: 'absolute', left: rus.x, top: rus.y, transform: 'translate(-50%, -50%)', textAlign: 'center', opacity: clamp01((t - T.russia + 0.15) / 0.25) * (1 - 0.55 * crack) }}>
          <div style={{ position: 'relative', fontFamily: HI, fontWeight: 800, fontSize: 150, lineHeight: 1, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.8)' }}>
            <span style={{ display: 'inline-block', transform: `translate(${-14 * crack}px, ${10 * crack}px) rotate(${-4 * crack}deg)`, clipPath: 'polygon(0 0, 55% 0, 45% 100%, 0 100%)' }}>रूस</span>
            <span style={{ position: 'absolute', left: 0, top: 0, display: 'inline-block', transform: `translate(${14 * crack}px, ${22 * crack}px) rotate(${5 * crack}deg)`, clipPath: 'polygon(55% 0, 100% 0, 100% 100%, 45% 100%)' }}>रूस</span>
          </div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 26, letterSpacing: 10, color: 'rgba(255,255,255,0.85)', marginTop: 6, opacity: 1 - crack }}>RUSSIA?</div>
        </div>
      )}

      <YearTag v={year} o={win(t, T.y1610 - 0.4, 109.9, 0.3, 0.3)} />
      <PrevEnd src="russia/fx/s08_end.jpg" t={t} t0={S09_T0} dur={0.3} />
      <AiTag o={win(t, T.sena, POP1 + 0.4, 0.3, 0.3)} text="IMAGE" />
      <Credit text={`${CREDIT_MAP} · 1610 borders simplified · hussar, the Kremlin in 1610: AI illustration`} />
    </AbsoluteFill>
  );
};

/** the Novgorod land the Swedes held (a simplified patch around the city) */
const NOV_LAND = [curve([[29.0, 60.2], [31.5, 60.6], [34.6, 59.6], [34.4, 57.8], [31.8, 57.2], [29.0, 57.6], [28.2, 58.9], [29.0, 60.2]], 6)];
