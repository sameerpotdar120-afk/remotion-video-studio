import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GEO, H, W, projLL } from './geo';
import { AiTag, COL, EN, HI, HSERIF, clamp01, easeOut, inOut } from './Kit';
import { Clip, Shot, Smoke } from './Doc';
import { CamKey, KWords, Medal, MedalImg, Phalanx, Punch, camAt, live } from './Nitish';
import { ASPX, Board2, CUT, IconField, PlacePin, RegionLabel, SCN, indiaLine, river, wipeFill } from './Shared';

/** Act C, VO 28.68 → 50.94 (shots 15–24): out of the mist, south down the Indus to the Malli fort; the arrow; east to
 * the Ganga and the Nanda army (6,000 elephants, V02); the Beas, where the army said "बस" (B01, V03); the arrow snaps. */
const KEYS: CamKey[] = [
  [28.68, 73.75, 32.85, 95, 50],
  [29.15, 73.7, 32.75, 150, 42, 'out'],
  [29.55, 71.55, 30.3, 150, 44, 'whip'],         // whip south down the Indus to the Malli fort
  [30.3, 71.5, 30.22, 118, 48, 'lin'],
  [35.55, 71.5, 30.22, 116, 48, 'lin'],
  [36.0, 71.5, 30.22, 130, 46, 'lin'],
  [37.0, 83.2, 26.0, 1050, 30, 'io'],            // the big move east, across India to the Ganga
  [40.1, 84.0, 25.7, 900, 32, 'lin'],
  [41.3, 85.0, 25.6, 700, 36, 'lin'],
  [43.15, 85.0, 25.6, 690, 36, 'lin'],
  [43.17, 75.0, 31.47, 175, 42, 'hold'],         // under the dust: cut to the Beas
  [45.88, 75.0, 31.47, 140, 45, 'lin'],
  [50.25, 75.0, 31.47, 138, 45, 'lin'],
  [50.27, 79.5, 28.6, 1000, 28, 'hold'],         // out of V03: the road to the Ganga
  [50.94, 79.5, 28.6, 960, 28, 'lin'],
];
const SHAKES = [40.25, 48.45, 50.6];
const BLOCKS: [number, number][] = [[74.86, 31.62], [74.9, 31.5], [74.94, 31.38], [74.8, 31.44]];
// the Nanda elephant field around Magadha (lon, lat): a loose grid
const FIELD: [number, number][] = [];
for (let r = 0; r < 12; r++) for (let i = 0; i < 22; i++) FIELD.push([82.6 + i * 0.22 + (r % 2) * 0.11, 26.25 - r * 0.15]);

export const ActC: React.FC<{ v: number }> = ({ v }) => {
  const c = live(camAt(KEYS, v), v, SHAKES);
  const ganga = v >= 36.0 && v < 43.17;
  const beas = v >= 43.17 && v < 50.27;
  const fills = [
    { rings: GEO.punjab_gold, col: COL.gold, o: ganga || v >= 50.27 ? 0.45 : 0.32, line: 0.8 },
    wipeFill(GEO.nanda, COL.nanda, v, 36.94, 85.14, 25.6, 0.8, 0.5, 1.6e6),
  ];
  // the road to the Ganga, drawn, then snapping back at the Beas (50.55)
  const snap = clamp01((v - 50.55) / 0.2);
  const lines = [
    ...indiaLine(ganga || v >= 50.27 ? 0.75 : 0.55, ganga || v >= 50.27 ? 3 : 2.5, ganga || v >= 50.27 ? undefined : '12 8'),
    ...river('Indus', 1, 0.7, 5), ...river('Jhelum', 1, 0.6), ...river('Chenab', 1, 0.55), ...river('Ravi', 1, 0.5),
    ...river('Beas', beas ? clamp01((v - 43.36) / 0.6) : 1, beas ? 1 : 0.6, beas ? 8 : 4, beas ? '#7fd0ff' : undefined), ...river('Sutlej', 1, 0.5),
    ...river('Ganges', ganga ? clamp01((v - 35.9) / 0.8) : 1, 0.9, 6, '#7fd0ff'), ...river('Yamuna', 1, 0.6), ...river('Son', 1, 0.5),
    { ring: GEO.onward, f: v < 50.27 ? 0 : 1 - snap, col: COL.gold, w: 14, head: true, o: 1 },
  ];
  const multan = projLL(c, 71.47, 30.2);
  const magadha = projLL(c, 85.14, 25.6);
  const field: [number, number][] = v > 40.8 ? FIELD.map(([lo, la]) => { const p = projLL(c, lo, la); return [p.x, p.y]; }) : [];
  const camp = projLL(c, 74.95, 31.5);
  // the A01 medallion (top left) from the arrow on: it pulses red on "धँस" (34.82)
  const medO = clamp01((v - 33.0) / 0.3) * (1 - clamp01((v - 35.6) / 0.3));
  const map = (
    <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="C">
      {v < 30.4 && <PlacePin c={c} lon={71.47} lat={30.2} o={clamp01((v - 29.5) / 0.2)} hi="मल्ली क़िला" en="MALLI FORT · MULTAN" year="325 BC" size={40} />}
      {ganga && (<>
        <PlacePin c={c} lon={85.14} lat={25.6} o={clamp01((v - 37.0) / 0.2)} hi="पाटलिपुत्र" en="PATALIPUTRA · MAGADHA" size={36} side="r" />
        <RegionLabel c={c} lon={81.2} lat={24.6} o={clamp01((v - 37.3) / 0.3)} hi="नंद साम्राज्य" en="NANDA EMPIRE" size={64} />
        <RegionLabel c={c} lon={83.9} lat={28.2} o={clamp01((v - 35.9) / 0.4) * (1 - clamp01((v - 40.0) / 0.3))} hi="गंगा" en="GANGA" size={42} col="#cfeaff" />
        <IconField pts={field} src="alexander/cut/icon_elephant_white.png" h={16} t={v} at={40.85} dur={0.35} />
        {v > 41.0 && <RegionLabel c={c} lon={85.0} lat={27.0} o={clamp01((v - 41.0) / 0.2)} hi="6,000 हाथी" en="PLUTARCH, LIFE OF ALEXANDER 62" size={46} />}
      </>)}
      {beas && (<>
        <RegionLabel c={c} lon={75.4} lat={31.95} o={clamp01((v - 43.5) / 0.3)} hi="ब्यास नदी" en="BEAS · HYPHASIS" size={40} col="#cfeaff" />
        {BLOCKS.map(([lo, la], i) => { const p = projLL(c, lo, la); return <Phalanx key={i} x={p.x} y={p.y} s={0.9 * p.s * (200 / c.mpp) ** 0.55} lower={0} seed={i + 1} />; })}
        <PlacePin c={c} lon={74.95} lat={31.12} o={clamp01((v - 44.9) / 0.2)} hi="दुनिया जीतने निकली सेना" en="THE ARMY THAT SET OUT TO CONQUER THE WORLD" size={34} side="c" />
      </>)}
      {v >= 50.27 && (<>
        <PlacePin c={c} lon={85.14} lat={25.6} o={1 - snap} hi="गंगा" en="GANGA" size={34} />
        <PlacePin c={c} lon={75.05} lat={31.45} o={1} hi="ब्यास" en="BEAS · 326 BC" size={34} side="l" />
      </>)}
    </Board2>
  );
  // Malli fort shot (F01a plate with Alexander on the wall), popping up out of the fort pin
  const P1 = [
    { src: SCN('F01a'), x: -40, y: -20, w: 2000, depth: 10 },
    { src: CUT('F01b'), x: 1430, y: -30, w: 330, depth: 26 },
  ];
  const strobe1 = (
    <AbsoluteFill style={{ background: '#1d150c', overflow: 'hidden' }}>
      <Img src={staticFile(SCN('F01a'))} style={{ position: 'absolute', left: -200, top: -100, width: 2400, filter: 'blur(6px) brightness(0.7)' }} />
      <Img src={staticFile(CUT('F01b'))} style={{ position: 'absolute', left: 420, top: 40, width: 1100 }} />
    </AbsoluteFill>
  );
  const strobe2 = (
    <AbsoluteFill style={{ background: '#140e08', overflow: 'hidden' }}>
      <Img src={staticFile(CUT('F01b'))} style={{ position: 'absolute', left: -300, top: -420, width: 2600, filter: 'contrast(1.1)' }} />
    </AbsoluteFill>
  );
  // the camp at the Beas (B01): the plate, Alexander facing his men, the soldiers from behind; their pikes drop on "बस"
  const drop = v > 48.42 ? 8 * easeOut((v - 48.42) / 0.12) : 0;
  const B1 = [
    { src: SCN('B01a'), x: -60, y: -40, w: 2040, depth: 8, filter: 'brightness(0.85)' },
    { src: CUT('B01c'), x: 860, y: 150, w: 250, depth: 22 },
    { src: CUT('B01b'), x: -60, y: 420 + drop, w: 2040, depth: 60, filter: 'brightness(0.78)' },
  ];
  return (
    <AbsoluteFill>
      {map}
      <Smoke t={v} t0={28.2} peak={28.62} t1={29.05} col="#d3d9dd" seed={23} rise={0.6} />
      <Shot t={v} t0={30.32} t1={31.86} layers={P1} enter="popup" exit="cut" ax={multan.x} ay={multan.y} push={0.05} fx="dust" fxAmt={0.6} />
      {v >= 31.86 && v < 31.96 && (v < 31.91 ? strobe1 : strobe2)}
      <Shot t={v} t0={31.96} t1={35.6} layers={[{ src: SCN('F01c'), x: -40, y: -20, w: 2000, depth: 12 }]} enter="cut" exit="fold" ax={multan.x} ay={multan.y} push={0.09} truck={0.6} />
      {v >= 30.32 && v < 35.9 && <AiTag text="ILLUSTRATION" />}
      {v >= 31.96 && v < 35.6 && (<>
        <KWords t={v} words={[['कवच', 33.04], ['चीरकर', 33.36]]} y={H * 0.16} size={110} x={W * 0.64} out={35.4} />
        <div style={{ position: 'absolute', left: 60, bottom: 50, fontFamily: EN, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: 'rgba(255,255,255,0.8)', opacity: clamp01((v - 32.3) / 0.3) }}>ARRIAN, ANABASIS 6.10 · PLUTARCH, LIFE OF ALEXANDER 63</div>
      </>)}
      <Medal x={130} y={140} r={84} o={medO} pop={clamp01((v - 33.0) / 0.4)} fillK={1} pulse={v > 34.82 ? Math.max(0, Math.sin(clamp01((v - 34.82) / 0.7) * Math.PI)) : 0}
        fill={<MedalImg src={CUT('A01')} asp={ASPX('A01')} zoom={1.25} dy={12} />} />
      {medO > 0 && <div style={{ position: 'absolute', left: 230, top: 120, fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff', opacity: medO, textShadow: '0 2px 10px #000' }}>सिकंदर<div style={{ fontFamily: EN, fontSize: 15, letterSpacing: 2, opacity: 0.8 }}>WOUNDED · 325 BC</div></div>}
      {/* PUNCH: 6,000 elephants, landing over Magadha */}
      <Punch t={v} at={40.18} text="6,000" sub="हाथी" tx={magadha.x} ty={magadha.y - 60} dur={0.8} />
      {/* through the dawn dust into the Nanda army (V02) and back out at the Beas */}
      <Clip T0={41.4} t={v} t0={41.4} t1={43.0} src="alexander/veo/V02.mp4" from={0.3} enter="dive" exit="dive" />
      {v > 41.45 && v < 43.1 && <><AiTag text="VIDEO" /><div style={{ position: 'absolute', left: 60, top: 54, fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', textShadow: '0 3px 14px #000' }}>नंद साम्राज्य की सेना</div></>}
      <Smoke t={v} t0={41.1} peak={41.42} t1={41.85} col="#e3c38f" seed={31} />
      <Smoke t={v} t0={42.85} peak={43.17} t1={43.7} col="#e3c38f" seed={37} />
      {/* the camp at the Beas, in the monsoon */}
      <Shot t={v} t0={45.88} t1={49.2} layers={B1} enter="popup" exit="cut" ax={camp.x} ay={camp.y} push={0.07} truck={1.4} fx="rain" fxAmt={1.2} />
      {v >= 45.88 && v < 49.2 && <AiTag text="ILLUSTRATION" />}
      {v >= 48.42 && v < 49.25 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.36, textAlign: 'center', fontFamily: HSERIF, fontSize: 300, color: '#fff', textShadow: '0 10px 50px rgba(0,0,0,0.9)',
          transform: `scale(${1.5 - 0.5 * easeOut((v - 48.42) / 0.12)})`, opacity: clamp01((v - 48.42) / 0.05) * (1 - clamp01((v - 49.05) / 0.15)) }}>बस।</div>
      )}
      {/* V03: rain on the camp, "अब आगे नहीं" */}
      <Clip T0={49.2} t={v} t0={49.2} t1={50.0} src="alexander/veo/V03.mp4" from={0.5} enter="dive" exit="dive" />
      {v >= 49.2 && v < 50.3 && <AiTag text="VIDEO" />}
      <KWords t={v} words={[['अब', 49.2], ['आगे', 49.58], ['नहीं।', 50.06]]} y={H * 0.78} size={120} hl={[2]} hlCol={COL.red} out={50.85} />
      <Smoke t={v} t0={49.95} peak={50.25} t1={50.7} col="#9aa3ab" seed={41} rise={0.3} />
      {v >= 50.55 && v < 50.94 && <div style={{ position: 'absolute', left: W * 0.5, top: H * 0.3, transform: `translate(-50%, -50%) scale(${1.2 - 0.2 * inOut((v - 50.55) / 0.15)})`, fontFamily: HSERIF, fontSize: 96, color: COL.gold, textShadow: '0 6px 30px #000', opacity: clamp01((v - 50.55) / 0.08) }}>वापस</div>}
    </AbsoluteFill>
  );
};
