import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';

/** Scene 28 (8:06.40–8:27.73): "To Peter apna saara dhyan Baltic par laga deta hai. 1714 mein Gangut ke paas uski chhoti-chhoti
 * galleys Swedish jahazon ke ek daste ko gher kar pakad leti hain. Wahi navy, jiski shuruaat Peter ne ek nadi ke kinare ki thi.
 * Russia aaj bhi ise apni navy ki pehli badi jeet maanta hai. 1721..."
 * North from Azov to the Baltic: the coast Peter has taken from Sweden by 1710 wipes red out of St Petersburg → 1714, down to
 * Gangut (Hanko) → the Veo galley rows out of the fog at a becalmed Swedish ship → back on the map a swarm of small red galleys
 * closes on three yellow ships and takes them → the camera pulls out to Voronezh on the Don, where the navy began (1696), and a
 * dotted line runs from the river to the Baltic in the pause → a gold medal: the first big naval victory → 1721. */
export const S28_T0 = 486.4, S28_T1 = 507.73;
export const S28_DUR = S28_T1 - S28_T0;
const NEVER = 1e9;
const T = {
  to: 486.4, peter: 486.93, apna: 487.31, saara: 487.8, dhyan: 488.29, baltic: 488.58, par: 489.11, laga: 489.25, deta: 489.49,
  y1714: 490.2, mein: 490.8, gangut: 491.22, paas: 491.82, uski: 492.11, chhoti: 492.45, chhoti2: 492.8, galleys: 493.11,
  swedish: 493.58, jahazon: 494.25, ek: 494.85, daste: 495.13, gher: 495.6, kar: 495.89, pakad: 496.11, leti: 496.42,
  wahi: 497.25, navy: 497.49, jiski: 498.15, shuruat: 498.35, peter2: 498.82, ek2: 499.42, nadi: 499.62, kinare: 500.09,
  thi: 500.58, russia: 502.67, aaj: 503.36, bhi: 503.69, ise: 503.91, apni: 504.24, navy2: 504.47, pehli: 505.05, badi: 505.51,
  jeet: 505.85, manta: 506.05, y1721: 507.04,
};
const CLIP0 = 492.3, CLIP1 = 495.3;
const HANKO: [number, number] = [22.95, 59.83], FIGHT: [number, number] = [23.12, 59.88], SPB: [number, number] = [30.32, 59.94];
const VOR: [number, number] = [39.2, 51.67];

// prettier-ignore
const KEYS: CK[] = [
  K(486.4, 38.0, 47.4, 2300, 35),     // where scene 27 ended: Azov
  K(488.3, 29.0, 57.6, 4800, 31),     // north to the Baltic
  K(489.9, 26.0, 59.3, 3000, 33),
  K(491.6, 23.4, 59.85, 800, 40),     // Gangut
  K(492.3, 23.15, 59.87, 520, 43),
  K(495.3, 23.12, 59.88, 380, 44),
  K(497.0, 23.12, 59.88, 420, 43),
  K(499.4, 31.5, 55.6, 6400, 29),     // out to Voronezh
  K(501.0, 33.5, 54.6, 6600, 29),
  K(502.7, 27.0, 58.4, 3400, 32),     // the line runs on to the Baltic
  K(505.0, 23.6, 59.6, 1300, 38),
  K(507.73, 25.5, 59.3, 2400, 34),
];

const RIVER_TO_SEA = curve([VOR, [37.5, 54.0], [34.0, 57.0], [30.3, 59.94], [27.0, 60.2], [24.5, 59.9], FIGHT], 10);

const GalleyIcon: React.FC<{ x: number; y: number; col: string; o: number; s?: number; rot?: number; t: number; i: number }> = ({ x, y, col, o, s = 1, rot = 0, t, i }) => {
  const row = Math.sin(t * 7 + i) * 4;
  return (
    <svg width={70 * s} height={34 * s} viewBox="0 0 70 34" style={{ position: 'absolute', left: x - 35 * s, top: y - 17 * s, opacity: o, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.8))' }}>
      {[14, 24, 34, 44, 54].map((ox) => <path key={ox} d={`M${ox} 20 L${ox - 6 + row} 32`} stroke="#ddd" strokeWidth={1.6} />)}
      <path d="M4 14 L66 14 L58 22 L10 22 Z" fill={col} stroke="#fff" strokeWidth={1.6} />
      <path d="M34 14 L34 2 M34 3 L44 6 L34 9" stroke="#fff" strokeWidth={1.6} fill="#fff" />
    </svg>
  );
};
export const ShipIcon: React.FC<{ x: number; y: number; col: string; o: number; s?: number }> = ({ x, y, col, o, s = 1 }) => (
  <svg width={72 * s} height={72 * s} viewBox="0 0 72 72" style={{ position: 'absolute', left: x - 36 * s, top: y - 60 * s, opacity: o, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.8))' }}>
    <path d="M8 50 L64 50 L56 62 L16 62 Z" fill="#5a3a20" stroke="#fff" strokeWidth={2} />
    <path d="M24 48 L24 10 M44 48 L44 6" stroke="#fff" strokeWidth={2} />
    <path d="M14 14 Q24 22 34 14 L34 30 Q24 38 14 30 Z M34 10 Q44 18 54 10 L54 28 Q44 36 34 28 Z M18 34 Q28 40 40 34 L40 46 Q28 50 18 46 Z" fill={col} stroke="#fff" strokeWidth={1.4} />
  </svg>
);

export const S28: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S28_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);

  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.45, line: 0.85 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.5, line: 0.9 },
    { rings: AZOV_RING, col: COL_OT, o: 0.6, line: 0.9 },
    { rings: GEO.baltic1710, col: COL.russia, o: 0.62 * win(t, T.baltic - 0.3, NEVER, 0.1, 0.1), wipe: { lon: SPB[0], lat: SPB[1], g: (t - T.baltic + 0.3) / 1.2, R: 1.2e6 }, line: 0.9 },
  ];
  const lines: LineSpec[] = [
    { ring: RIVER_TO_SEA, f: inOut(clamp01((t - T.thi + 0.1) / 2.0)), col: COL.gold, w: 8, dash: '4 14', head: true, glow: true, o: win(t, T.kinare, T.aaj + 0.5, 0.3, 0.5) },
  ];

  const fight = projLL(c, ...FIGHT), vor = projLL(c, ...VOR);
  const close = inOut(clamp01((t - T.gher + 0.3) / 0.9));
  const taken = clamp01((t - T.pakad) / 0.35);
  const fleetO = win(t, CLIP1 - 0.1, T.navy + 0.4, 0.3, 0.4);
  const medalK = clamp01((t - T.pehli + 0.2) / 0.45);
  const year = yearAt([[S28_T0, 1711], [T.y1714 - 0.1, 1714], [T.y1721, 1721]], t, 0.6);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* everything into the Baltic */}
      <MapLabel c={c} lon={25.8} lat={58.0} hi="स्वीडन से छीना" en="TAKEN FROM SWEDEN BY 1710" size={30} o={win(t, T.baltic + 0.5, T.y1714 + 0.4, 0.4, 0.4)} col="#ffd0d5" />
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, T.dhyan - 0.2, T.gangut, 0.3, 0.3)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={26} side="r" />
      <Words t={t} words={[['पीटर', T.peter], ['अपना', T.apna], ['सारा', T.saara], ['ध्यान', T.dhyan], ['बाल्टिक', T.baltic], ['पर', T.par], ['लगा', T.laga], ['देता', T.deta], ['है', T.deta + 0.24]]} y={70} size={92} hl={[4]} hlCol={COL.gold} out={T.y1714 - 0.05} en="PETER TURNS HIS WHOLE ATTENTION TO THE BALTIC" enAt={T.baltic} />

      {/* 1714, Gangut */}
      <Pin c={c} lon={HANKO[0]} lat={HANKO[1]} o={win(t, T.gangut - 0.2, CLIP0, 0.3, 0.2) + win(t, CLIP1 + 0.2, T.wahi + 0.3, 0.3, 0.3)} hi="गंगुट" en="GANGUT (HANKO) · 1714" size={30} side="l" />
      <Words t={t} words={[['1714', T.y1714], ['में', T.mein], ['गंगुट', T.gangut], ['के', T.paas - 0.2], ['पास', T.paas]]} y={70} size={110} hl={[0, 2]} hlCol={COL.gold} out={T.uski - 0.05} en="1714, OFF GANGUT" enAt={T.gangut} />
      <Clip T0={S28_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V11.mp4" from={0.6} enter="dive" exit="dive" ax={fight.x} ay={fight.y} tilt={c.tilt} grade="contrast(1.06) saturate(0.9)" />
      <Words t={t} words={[['उसकी', T.uski], ['छोटी-छोटी', T.chhoti], ['गैलीज़', T.galleys]]} y={70} size={100} hl={[1, 2]} hlCol={COL.russia} out={T.swedish - 0.05} en="HIS SMALL OARED GALLEYS" enAt={T.galleys} />
      <Words t={t} words={[['स्वीडिश', T.swedish], ['जहाज़ों', T.jahazon], ['के', T.jahazon + 0.42], ['एक', T.ek], ['दस्ते', T.daste], ['को', T.daste + 0.32]]} y={70} size={100} hl={[0, 1]} hlCol={COL_SE} out={T.gher - 0.05} en="A SQUADRON OF SWEDISH SHIPS" enAt={T.jahazon} />
      <AiTag o={win(t, CLIP0 + 0.2, CLIP1, 0.3, 0.3)} text="VIDEO" />

      {/* the swarm closes and takes them */}
      {fleetO > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: fleetO }}>
          {[[-40, 10], [30, -14], [70, 24]].map(([dx, dy], i) => (
            <ShipIcon key={`s${i}`} x={fight.x + dx} y={fight.y + dy} col={taken > 0.5 ? '#ff6a78' : COL_SE} o={1} s={1.5} />
          ))}
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2 + 0.4;
            const r0 = 520 + 120 * rnd(i + 2), r1 = 150 + 20 * rnd(i + 5);
            const r = r0 + (r1 - r0) * close;
            return <GalleyIcon key={`g${i}`} x={fight.x + 15 + Math.cos(a) * r * 1.3} y={fight.y + Math.sin(a) * r * 0.7} col={COL.russia} o={clamp01((t - CLIP1 + 0.1 - i * 0.03) / 0.3)} s={1.6} rot={(a * 180) / Math.PI + 90} t={t} i={i} />;
          })}
          {taken > 0 && (
            <div style={{ position: 'absolute', left: fight.x - 40, top: fight.y + 70, width: 160, textAlign: 'center', opacity: taken, transform: `scale(${back(taken)})` }}>
              <div style={{ display: 'inline-block', padding: '4px 14px', borderRadius: 6, background: COL.russia, fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}>क़ब्ज़ा</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: '#fff', textShadow: '0 2px 6px #000', marginTop: 4 }}>CAPTURED</div>
            </div>
          )}
        </div>
      )}
      <Words t={t} words={[['घेरकर', T.gher], ['पकड़', T.pakad], ['लेती', T.leti], ['हैं', T.leti + 0.27]]} y={70} size={110} hl={[0, 1]} hlCol={COL.russia} out={T.wahi - 0.05} en="SURROUND THEM AND TAKE THEM" enAt={T.pakad} />

      {/* where this navy began: a river */}
      <Pin c={c} lon={VOR[0]} lat={VOR[1]} o={win(t, T.nadi - 0.3, T.russia + 0.3, 0.3, 0.4)} hi="वोरोनेज़ · 1696" en="VORONEZH, ON THE DON: WHERE THE NAVY BEGAN" size={30} side="r" />
      {t > T.nadi - 0.3 && t < T.russia + 0.3 && <GalleyIcon x={vor.x - 50} y={vor.y - 10} col={COL.russia} o={win(t, T.nadi - 0.3, T.russia + 0.3, 0.3, 0.4)} s={1.3} t={t} i={0} />}
      <Words t={t} words={[['वही', T.wahi], ['नेवी', T.navy]]} y={70} size={110} hl={[1]} hlCol={COL.gold} out={T.jiski - 0.05} en="THE SAME NAVY" enAt={T.navy} />
      <Words t={t} words={[['जिसकी', T.jiski], ['शुरुआत', T.shuruat], ['पीटर', T.peter2], ['ने', T.peter2 + 0.38], ['एक', T.ek2], ['नदी', T.nadi], ['के', T.kinare - 0.15], ['किनारे', T.kinare], ['की', T.thi - 0.14], ['थी', T.thi]]} y={70} size={86} hl={[5, 7]} hlCol="#7fd3ff" out={T.russia - 0.05} en="THAT PETER STARTED ON THE BANK OF A RIVER" enAt={T.nadi} />

      {/* the first big victory */}
      {medalK > 0 && (
        <div style={{ position: 'absolute', left: 1440, top: 230, width: 300, textAlign: 'center', opacity: win(t, T.pehli - 0.2, T.y1721 + 0.3, 0.2, 0.4), transform: `scale(${back(medalK)}) rotate(${(1 - medalK) * -25}deg)` }}>
          <svg width={240} height={300} viewBox="0 0 240 300">
            <path d="M70 0 L120 90 L170 0 Z" fill="#1f4fa8" />
            <path d="M95 0 L120 50 L145 0 Z" fill="#fff" />
            <circle cx={120} cy={180} r={100} fill={COL.gold} stroke="#a77d10" strokeWidth={8} />
            <circle cx={120} cy={180} r={80} fill="none" stroke="#a77d10" strokeWidth={3} />
            <path d="M58 196 L182 196 L170 212 L70 212 Z" fill="#7a5a10" />
            {[78, 98, 118, 138, 158].map((ox) => <path key={ox} d={`M${ox} 210 L${ox - 8} 228`} stroke="#7a5a10" strokeWidth={3} />)}
            <path d="M120 196 L120 140 M120 142 L146 152 L120 162" stroke="#7a5a10" strokeWidth={4} fill="#7a5a10" />
          </svg>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff', textShadow: '0 3px 8px #000' }}>पहली बड़ी जीत</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.8)', textShadow: '0 2px 6px #000' }}>GANGUT 1714 · THE NAVY'S FIRST BIG WIN</div>
        </div>
      )}
      <Words t={t} words={[['रूस', T.russia], ['आज', T.aaj], ['भी', T.bhi], ['इसे', T.ise], ['अपनी', T.apni], ['नेवी', T.navy2], ['की', T.navy2 + 0.33]]} y={70} size={100} hl={[5]} hlCol={COL.gold} out={T.pehli - 0.05} en="RUSSIA STILL COUNTS THIS AS ITS NAVY'S" enAt={T.navy2} />
      <Words t={t} words={[['पहली', T.pehli], ['बड़ी', T.badi], ['जीत', T.jeet], ['मानता', T.manta], ['है', T.manta + 0.39]]} y={70} size={110} hl={[0, 1, 2]} hlCol={COL.gold} out={T.y1721 - 0.05} en="FIRST BIG VICTORY" enAt={T.jeet} />

      <YearTag v={year} o={win(t, S28_T0, CLIP0, 0.01, 0.3) + win(t, CLIP1 + 0.2, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s27_end.jpg" t={t} t0={S28_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · ships drawn for illustration`} />
    </AbsoluteFill>
  );
};
