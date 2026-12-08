import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GEO, H, W, projLL } from './geo';
import { AiTag, COL, HI, clamp01, easeOut } from './Kit';
import { Clip, MapCard, Smoke, curve } from './Doc';
import { CamKey, Chip, Punch, Scrubber, Versus, camAt, live } from './Nitish';
import { Kick, Tape } from './FX';
import { ASPX, Board2, CUT, IconField, PlacePin, RegionLabel, conquest, indiaLine, river, wipeFill } from './Shared';

/** Act B, VO 11.58 → 28.68 (shots 8–14): Darius ran twice; at the Jhelum an Indian king stood; Porus; his 200
 * elephants; the dive into the river (V01). */
const KEYS: CamKey[] = [
  [11.58, 51.5, 31.2, 1650, 28],
  [12.9, 46.5, 33.0, 1420, 30, 'out'],          // the 1 s move after the whip
  [15.56, 46.0, 33.2, 1330, 30, 'lin'],
  [16.56, 73.68, 32.7, 205, 40, 'io'],          // the big move east to the Jhelum (1 s)
  [20.3, 73.62, 32.62, 180, 42, 'lin'],
  [22.6, 73.6, 32.62, 168, 42, 'lin'],
  [24.9, 73.75, 32.8, 128, 46, 'lin'],
  [25.4, 73.8, 32.85, 80, 52, 'io'],             // dive toward the river
];
const SHAKES = [15.16, 23.36];
// the elephants on the east bank, facing the river (lon, lat)
const ELE: [number, number][] = [[73.8, 33.06], [73.84, 32.98], [73.88, 32.9], [73.92, 32.82], [73.96, 32.74]];

export const ActB: React.FC<{ v: number }> = ({ v }) => {
  const c = live(camAt(KEYS, v), v, SHAKES);
  const persiaView = v < 16.0;
  const pc = conquest(v, 17.34);
  const fills = [
    { ...wipeFill(GEO.persia, COL.persia, v, 11.75, 52.9, 29.9, 0.75, 0.42, 3.2e6), o: v < 11.75 ? 0 : 0.42 * (1 - clamp01((v - 15.7) / 0.6)) },
    { rings: GEO.porus, col: COL.porus, o: pc.o, line: pc.line },
  ];
  const fl = (ring: number[][], at: number) => ({ ring, f: easeOut((v - at) / (12 / 30)), col: COL.persia, w: 12, dash: '26 14', head: true, o: v < at ? 0 : 1 });
  const lines = [
    fl(curve([[36.2, 36.85], [37.6, 36.2], [39.0, 35.5], [40.2, 34.8]]), 14.64),
    fl(curve([[43.45, 36.57], [45.0, 35.6], [46.8, 34.9], [48.4, 34.8]]), 14.98),
    ...(persiaView ? [] : indiaLine(0.55, 2.5, '12 8')),
    ...river('Jhelum', v < 16.1 ? 0 : clamp01((v - 16.1) / 0.6), 1, 7, '#7fd0ff'),
    ...river('Chenab', 1, persiaView ? 0 : 0.55), ...river('Indus', 1, persiaView ? 0 : 0.5), ...river('Ravi', 1, persiaView ? 0 : 0.45),
    ...river('Euphrates', 1, persiaView ? 0.6 : 0), ...river('Tigris', 1, persiaView ? 0.6 : 0),
  ];
  const pers = projLL(c, 52.89, 29.93);
  const porus = projLL(c, 74.2, 32.3);
  // the 200: four rows of fifty along the east bank (screen space, projected each frame)
  const rows: [number, number][] = [];
  if (v > 23.8) for (let r = 0; r < 10; r++) for (let i = 0; i < 20; i++) {
    const f = i / 19, lo = 73.84 + 0.34 * f + r * 0.045 + (r % 2) * 0.008, la = 33.1 - 0.5 * f + r * 0.012;
    const p = projLL(c, lo, la);
    rows.push([p.x, p.y]);
  }
  const vs = v >= 19.86 && v < 20.65;
  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="B" credit={!vs}>
        {persiaView && (<>
          <RegionLabel c={c} lon={47.8} lat={31.6} o={clamp01((v - 12.0) / 0.3)} hi="फ़ारस" en="PERSIA · ACHAEMENID EMPIRE" size={64} />
          <PlacePin c={c} lon={36.2} lat={36.85} o={clamp01((v - 14.5) / 0.15)} hi="Issus" year="333 BC" size={30} side="l" />
          <PlacePin c={c} lon={43.45} lat={36.57} o={clamp01((v - 14.85) / 0.15)} hi="Gaugamela" year="331 BC" size={30} side="r" />
          <MapCard src={CUT('D01')} asp={ASPX('D01')} t={v} t0={12.6} t1={15.6} x={pers.x} bottom={pers.y + 20} h={440} hi="दारा" en="DARIUS III" bar={COL.persia} />
          <Chip t={v} at={15.16} x={pers.x - 230} y={pers.y - 330} text="×2" out={15.75} />
        </>)}
        {!persiaView && (<>
          <RegionLabel c={c} lon={73.25} lat={33.05} o={clamp01((v - 16.3) / 0.3)} hi="झेलम नदी" en="JHELUM · HYDASPES" size={40} col="#cfeaff" />
          {v > 18.0 && v < 24.3 && <RegionLabel c={c} lon={73.2} lat={32.3} o={clamp01((v - 18.0) / 0.3)} hi="एक भारतीय राजा" en="AN INDIAN KING" size={58} />}
          <MapCard src={CUT('P01')} asp={ASPX('P01')} t={v} t0={20.95} t1={22.75} x={porus.x + 40} bottom={porus.y} h={470} hi="पोरस" en="PORUS · PAURAVA KING" bar={COL.porus} />
          {ELE.map(([lo, la], i) => {
            const p = projLL(c, lo, la), k = clamp01((v - 22.68 - i * 0.09) / 0.25);
            const h = 150 * p.s * (168 / c.mpp) ** 0.8;
            return k > 0 && v < 23.4 ? <Img key={i} src={staticFile(CUT('E01'))} style={{ position: 'absolute', left: p.x - h * ASPX('E01') / 2, top: p.y - h, height: h * easeOut(k), transform: 'scaleX(-1)', filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.7))' }} /> : null;
          })}
          <IconField pts={rows} src="alexander/cut/icon_elephant_gold.png" h={30 * (168 / c.mpp) ** 0.6} t={v} at={23.95} dur={0.7} />
          {v > 24.2 && (() => { const p = projLL(c, 73.84, 33.1); return <Tape t={v} at={24.2} x={p.x - 30} y={p.y - 10} anchor="r" hi="200 हाथी" en="200 WAR ELEPHANTS · ARRIAN 5.15" size={54} />; })()}
        </>)}
      </Board2>
      {/* the date scrubber rolls 334 → 333 (Issus) → 331 (Gaugamela) → 326 (the Jhelum) */}
      <Scrubber v={v < 14.64 ? 334 : v < 14.98 ? 334 - easeOut((v - 14.64) / 0.25) : v < 16.1 ? 333 - 2 * easeOut((v - 14.98) / 0.25) : 331 - 5 * easeOut((v - 16.1) / 0.6)} o={vs || v > 24.9 ? 0 : clamp01((v - 11.7) / 0.3)} />
      {/* versus: Darius ran twice, the Indian king stood */}
      <Versus t={v} at={19.86} out={20.4} date="Persia vs भारत"
        l={{ src: CUT('D01'), asp: ASPX('D01'), hi: 'दारा', en: 'DARIUS III', col: COL.persia, verdict: 'भागा ×2', vAt: 19.9 }}
        r={{ src: CUT('P01'), asp: ASPX('P01'), hi: 'पोरस', en: 'PORUS', col: COL.porus, verdict: 'डटा रहा', vAt: 20.05, silhouette: true }} />
      {vs && <AiTag text="ILLUSTRATION" />}
      {/* PUNCH: 200 */}
      <Punch t={v} at={23.3} text="200" sub="हाथी" tx={W * 0.55} ty={H * 0.4} />
      {/* the dive: river mist rolls up, V01 (horses refusing the water, the elephants across) */}
      <Clip T0={25.1} t={v} t0={25.15} t1={28.45} src="alexander/veo/V01.mp4" from={0.4} enter="dive" exit="dive" />
      {v > 25.2 && v < 28.6 && <AiTag text="VIDEO" />}
      <Smoke t={v} t0={24.85} peak={25.2} t1={25.65} col="#d3d9dd" seed={11} rise={0.6} />
      <Smoke t={v} t0={28.2} peak={28.62} t1={29.05} col="#d3d9dd" seed={23} rise={0.6} />
      {v >= 25.4 && v < 28.4 && <Tape t={v} at={25.5} out={28.3} x={70} y={96} hi="झेलम, 326 ई.पू." en="THE JHELUM · HYDASPES" size={52} />}
      <Kick t={v} hits={[15.16, 19.9, 20.05, 23.3]} amt={0.35} />
    </AbsoluteFill>
  );
};
