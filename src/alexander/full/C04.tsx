import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { H, W, projLL } from '../geo';
import { AiTag, COL, EN, HEAVY, NUM, back, clamp01, easeOut } from '../Kit';
import { Clip, LineSpec } from '../Doc';
import { CamKey, KWords, Phalanx, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, PlacePin, indiaLine, river } from '../Shared';
import { ColorTok, MORPH_CAM, MorphOver, MorphStill } from './Morphs';
import { wt } from './T';

/** Scenes 21–24 (VO 262.54 → 320.08): Philip's army (full-time, drilled like a machine: V05); the phalanx, 16 rows
 * shoulder to shoulder, the 6 m sarissa (as tall as a two-storey house), a moving wall of pikes (the V06 morph out of
 * the map); anvil and hammer (phalanx + Companions); reason #1, and the thing it will meet in India. */
const A = (w: string, n = 1) => wt(21, w, n);
const B = (w: string, n = 1) => wt(22, w, n);
const C = (w: string, n = 1) => wt(23, w, n);
const D = (w: string, n = 1) => wt(24, w, n);

/** set true once the creator's V06-M (map frame → V06's first frame) is in public/alexander/veo/ */
const V06M_READY = false;
const [M_LON, M_LAT, M_MPP, M_TILT] = MORPH_CAM.V06;
const PLAIN: [number, number] = [22.45, 40.66];

/** one half of the anvil-and-hammer prop (15 holds both, side by side) */
const Half: React.FC<{ part: 'anvil' | 'hammer'; x: number; y: number; h: number; o: number; rot?: number }> = ({ part, x, y, h, o, rot = 0 }) => {
  if (o <= 0.01) return null;
  const asp = ASPX('15'), fullW = h * asp, cut = part === 'anvil' ? 0.5 : 0.5;
  const w = fullW * cut;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, overflow: 'hidden', opacity: o, transform: `rotate(${rot}deg)`, transformOrigin: part === 'hammer' ? '85% 60%' : '50% 100%', clipPath: part === 'hammer' ? 'inset(30% 0 0 0)' : undefined, filter: 'drop-shadow(0 14px 20px rgba(0,0,0,0.7))' }}>
      <Img src={staticFile(CUT('15'))} style={{ position: 'absolute', left: part === 'anvil' ? 0 : -fullW * 0.5, top: 0, width: fullW, height: h }} />
    </div>
  );
};

export const C04: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [262.54, JH0[0], JH0[1], 860, 31],
    [A('Philip') - 0.2, JH0[0] - 0.3, JH0[1] + 0.2, 1000, 30, 'lin'],
    [A('Philip') + 0.35, 22.6, 40.6, 420, 38, 'whip'],               // back to Macedon: Philip's army
    [A('training') - 0.1, 22.5, 40.64, 300, 40, 'lin'],
    [B('Phalanx') + 0.6, 22.5, 40.64, 300, 40, 'hold'],
    [B('सोलह') - 0.1, M_LON, M_LAT, M_MPP, M_TILT, 'io'],             // down onto the plain: the morph's frame
    [C('रोककर') - 0.3, M_LON, M_LAT, M_MPP, M_TILT, 'hold'],
    [C('रोककर') + 0.2, PLAIN[0], PLAIN[1], 95, 26, 'io'],              // the anvil and hammer, drawn on the plain
    [D('ये') + 0.1, PLAIN[0], PLAIN[1], 100, 26, 'lin'],
    [D('भारत') - 0.25, 23.0, 40.0, 1200, 28, 'io'],
    [D('भारत') + 0.35, 73.0, 32.6, 1300, 28, 'whip'],                // to India: what the phalanx will meet
    [320.08, 73.4, 32.8, 1050, 30, 'lin'],
  ];
  // the camera settles dead still on the morph frame (no drift) from the rows to the hand-off
  const still = v >= B('सोलह') - 0.6 && v < C('रोककर');
  const c = live(camAt(KEYS, v), v, [A('सेना', 2), C('मारता'), D('टकराएगी')], still ? 0 : 1);
  const s21 = v < 274.74, s22 = v >= 274.74 && v < 292.82, s23 = v >= 292.82 && v < 306.3, s24 = v >= 306.3;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);

  const rowsK = clamp01((v - B('सोलह') + 0.1) / (B('मिलाकर') - B('सोलह') + 0.3));
  const morphAt = B('सामने') + 0.4;                      // the hand-off to Veo on "सामने से देखो"
  const clip0 = V06M_READY ? morphAt + 1.4 : morphAt;     // V06 itself starts here
  const clipOut = C('रोककर') - 0.3;
  const panelOn = v >= B('छह') - 0.1 && v < B('सामने') + 0.1;
  const focus = panelOn ? fr(B('छह') - 0.1, 0.25) * (1 - fr(B('सामने') - 0.2, 0.25)) : 0;

  const lines: LineSpec[] = [...indiaLine(0.6, 2.5), ...(s24 ? river('Jhelum', 1, 0.9, 5) : [])];
  const pPlain = projLL(c, ...PLAIN);
  // anvil and hammer: the gold phalanx holds (left), the red enemy (right), the cavalry swings round the flank
  const dg = (s23 && v >= clipOut) || (s24 && v < D('पहली'));     // the gold phalanx stays on until reason #1
  const dgE = s23 ? 1 : 1 - fr(306.3, 0.3);
  const ax = W * 0.38, ay = H * 0.54, ex = W * 0.62;
  const swing = clamp01((v - C('साइड')) / (C('करती') - C('साइड') + 0.3));
  const cavX = ax - 280 + (ex + 120 - (ax - 280)) * easeOut(swing), cavY = ay + 200 - 120 * Math.sin(Math.PI * Math.min(1, swing)) + 40 * swing;
  const hit = clamp01((v - C('मारता')) / 0.25);

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} lines={lines} id="c04" focus={focus} dim={dg ? 0.25 : 0}>
        {/* S21: Philip's army on the plain below Pella */}
        {s21 && [[-1, 0], [0, 0.4], [1, 0], [-0.5, 1.2], [0.5, 1.2]].map(([dx, dy], i) => (
          <Phalanx key={i} x={pPlain.x + dx * 170} y={pPlain.y + 60 + dy * 70} s={1.1} o={fr(A('सेना', 2) + i * 0.12, 0.2)} seed={i + 2} dir={1} />
        ))}
        <PlacePin c={c} lon={22.52} lat={40.76} o={s21 && v < A('training') ? fr(A('Macedonia'), 0.2) : 0} hi="Pella" en="MACEDON" size={36} side="r" col={COL.gold} />
        {/* S22: sixteen rows fill in (the morph frame's tokens) */}
        {s22 && v < morphAt && <MorphOver id="V06" c={c} k={rowsK} t={v} />}
        {/* S24: the Jhelum, and something the phalanx has never seen */}
        {s24 && v > D('भारत') && (() => {
          const g = projLL(c, 72.1, 33.35), e = projLL(c, 75.3, 32.3);
          return (<>
            <Phalanx x={g.x} y={g.y} s={1.4} o={fr(D('भारत'), 0.2)} dir={1} seed={9} />
            <ColorTok src="alexander/cut/icon_elephant_white.png" asp={1.43} x={e.x} y={e.y + 30} h={170} col="#0b0d10" o={fr(D('चीज़'), 0.3)} pop={back(fr(D('चीज़'), 0.4))} flip />
            <div style={{ position: 'absolute', left: e.x, top: e.y - 120, transform: 'translate(-50%, -50%)', opacity: fr(D('चीज़') + 0.2, 0.2) }}><Heavy parts={[['?', 'red']]} size={120} /></div>
          </>);
        })()}
        
      </Board2>

      {/* ===== S21 ===== */}
      {s21 && v < A('Philip') && <Tape t={v} at={A('जिसके')} out={A('Philip') - 0.05} x={W / 2} y={H * 0.26} anchor="c" hi="जिसके बिना…" en="WITHOUT WHICH…" size={56} />}
      {s21 && v < A('Philip') && <Slam t={v} at={A('कुछ')} out={A('Philip') - 0.05} x={W / 2} y={H * 0.48} rot={-2}><Heavy parts={['सिकंदर ', ['कुछ भी नहीं', 'red']]} size={110} /></Slam>}
      <KWords t={v} words={[['Philip', A('Philip')], ['की', A('की', 2)], ['सेना', A('सेना')]]} y={H * 0.2} size={120} hl={[2]} out={A('ऐसी')} />
      {s21 && <Tape t={v} at={A('पूरे')} out={A('training')} x={W * 0.72} y={H * 0.78} anchor="c" hi="पूरे साल तैयार" en="A FULL-TIME ARMY" size={56} />}
      <Clip T0={-1.5} t={v} t0={A('training') - 0.1} t1={B('Phalanx') + 0.9} src="alexander/veo/V05.mp4" enter="dive" exit="dive" ax={pPlain.x} ay={pPlain.y} />
      <AiTag o={v >= A('training') && v < B('Phalanx') + 0.9 ? 1 : 0} />
      {v >= A('मशीन') - 0.05 && v < B('इसकी') && <Slam t={v} at={A('मशीन')} out={B('इसकी')} x={W / 2} y={H * 0.78} rot={-2}><Heavy parts={[['मशीन', 'steel'], ' जैसी training']} size={96} /></Slam>}

      {/* ===== S22 ===== */}
      {s22 && v < B('Phalanx') + 0.9 && (
        <div style={{ position: 'absolute', left: W / 2, top: H * 0.42, transform: `translate(-50%, -50%) scale(${1.2 - 0.2 * easeOut(fr(B('Phalanx'), 0.2))})`, opacity: fr(B('Phalanx') - 0.05, 0.12) * (1 - fr(B('Phalanx') + 0.7, 0.2)) }}>
          <Heavy parts={[['PHALANX', 'goldMetal']]} size={190} track={14} />
        </div>
      )}
      {s22 && v < morphAt && <Tape t={v} at={B('सोलह')} out={B('छह') - 0.1} x={W * 0.2} y={H * 0.16} anchor="c" hi="16 कतारें" en="16 ROWS DEEP" size={60} />}
      {s22 && v < morphAt && <Tape t={v} at={B('कंधे')} out={B('छह') - 0.1} x={W * 0.8} y={H * 0.16} anchor="c" hi="कंधे से कंधा" en="SHOULDER TO SHOULDER" size={54} rot={2} />}
      {/* the sarissa against a two-storey house, to scale (80 px a metre) */}
      {panelOn && (() => {
        const o = fr(B('छह') - 0.1, 0.2) * (1 - fr(B('सामने') - 0.15, 0.2));
        const base = H * 0.86, ppm = 78;
        const hHouse = 6.6 * ppm, hSol = 6.3 * ppm;
        const kS = back(fr(B('छह'), 0.35)), kH = back(fr(B('दो'), 0.35));
        return (
          <div style={{ position: 'absolute', inset: 0, opacity: o }}>
            <div style={{ position: 'absolute', left: W * 0.2, right: W * 0.2, top: base, height: 3, background: 'rgba(255,255,255,0.6)' }} />
            <Img src={staticFile(CUT('13'))} style={{ position: 'absolute', left: W * 0.4 - hSol * ASPX('13') / 2, top: base - hSol * kS, width: hSol * ASPX('13'), height: hSol * kS, filter: 'drop-shadow(0 0 2px #000)' }} />
            {kH > 0.01 && <Img src={staticFile(CUT('14'))} style={{ position: 'absolute', left: W * 0.58 - hHouse * ASPX('14') / 2, top: base - hHouse * kH, width: hHouse * ASPX('14'), height: hHouse * kH, filter: 'drop-shadow(0 0 2px #000)' }} />}
            {/* the 6 m bracket */}
            <div style={{ position: 'absolute', left: W * 0.4 - 90, top: base - hSol * kS, width: 3, height: hSol * kS, background: COL.gold }} />
            <div style={{ position: 'absolute', left: W * 0.4 - 280, top: base - hSol * 0.55, fontFamily: NUM, fontSize: 96, color: COL.gold, textShadow: '0 4px 16px #000', opacity: fr(B('मीटर'), 0.2) }}>~6 m</div>
            <div style={{ position: 'absolute', left: W * 0.4 - 290, top: base - hSol * 0.55 + 104, fontFamily: EN, fontWeight: 800, fontSize: 24, letterSpacing: 4, color: '#fff', opacity: fr(B('Sarissa'), 0.2) }}>SARISSA</div>
            <div style={{ position: 'absolute', left: W * 0.58 + hHouse * ASPX('14') / 2 + 24, top: base - hHouse * 0.6, fontFamily: HEAVY, fontWeight: 800, fontSize: 46, color: '#fff', textShadow: '0 3px 10px #000', opacity: fr(B('मकान'), 0.2), whiteSpace: 'nowrap' }}>दो-मंज़िला<br />मकान</div>
            <div style={{ position: 'absolute', right: 40, bottom: 36, fontFamily: EN, fontWeight: 700, fontSize: 16, color: 'rgba(255,255,255,0.7)' }}>to scale · AI illustration</div>
          </div>
        );
      })()}
      {/* the hand-off: the exact morph frame, then Veo */}
      {v >= B('सामने') - 0.15 && v < morphAt + 0.4 && <AbsoluteFill style={{ opacity: fr(B('सामने') - 0.15, 0.15) }}><MorphStill id="V06" /></AbsoluteFill>}
      {V06M_READY && v >= morphAt && v < clip0 + 0.1 && (
        <Sequence from={Math.round((morphAt + 1.5) * 30)} layout="none">
          <AbsoluteFill><OffthreadVideo src={staticFile('alexander/veo/V06-M.mp4')} muted playbackRate={5.6} style={{ width: W, height: H }} /></AbsoluteFill>
        </Sequence>
      )}
      <Clip T0={-1.5} t={v} t0={clip0} t1={clipOut} src="alexander/veo/V06.mp4" enter={V06M_READY ? 'cut' : 'dive'} exit="dive" scale={1.04} />
      <AiTag o={v >= morphAt && v < clipOut + 0.2 ? 1 : 0} />
      {v >= B('चलती') - 0.05 && v < clipOut && <Slam t={v} at={B('चलती')} out={clipOut} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['भालों की ', ['चलती दीवार', 'goldMetal']]} size={96} /></Slam>}

      {/* ===== S23: anvil and hammer ===== */}
      {dg && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <Half part="anvil" x={ax} y={ay + 250} h={300} o={fr(C('निहाई'), 0.2) * dgE} />
          <Phalanx x={ax} y={ay} s={3.1} o={fr(clipOut, 0.25)} dir={1} />
          <Phalanx x={ex} y={ay} s={3.1} o={fr(clipOut + 0.1, 0.25) * dgE} col={COL.persia} dir={-1} seed={4} crack={hit * 0.5} />
          <div style={{ position: 'absolute', left: ax, top: ay - 150, transform: 'translate(-50%, -50%)', fontFamily: HEAVY, fontWeight: 800, fontSize: 48, color: COL.gold, textShadow: '0 3px 10px #000', opacity: fr(clipOut + 0.2, 0.2) }}>Phalanx</div>
          <div style={{ position: 'absolute', left: ex, top: ay - 150, transform: 'translate(-50%, -50%)', fontFamily: HEAVY, fontWeight: 800, fontSize: 48, color: '#ff8a96', textShadow: '0 3px 10px #000', opacity: fr(clipOut + 0.3, 0.2) * dgE }}>दुश्मन</div>
          <ColorTok src={CUT('16')} asp={ASPX('16')} x={cavX} y={cavY} h={150} col={COL.gold} pop={back(fr(C('Companions'), 0.3))} o={dgE} />
          <div style={{ position: 'absolute', left: cavX, top: cavY + 34, transform: 'translateX(-50%)', fontFamily: HEAVY, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 3px 10px #000', whiteSpace: 'nowrap', opacity: fr(C('Companions'), 0.2) * dgE }}>Companions</div>
          {/* the hammer comes down from above the cavalry onto the enemy's flank */}
          <Half part="hammer" x={ex + 190} y={ay - 60 + 40 * hit} h={340} o={fr(C('हथौड़ा'), 0.2) * dgE} rot={-50 + 50 * easeOut(hit)} />
          {v >= C('लोहार') && <Tape t={v} at={C('लोहार')} out={306.2} x={W / 2} y={H * 0.12} anchor="c" hi="लोहार: निहाई + हथौड़ा" en="ANVIL AND HAMMER" size={56} />}
          {v >= C('निहाई') && <Tape t={v} at={C('निहाई')} out={306.2} x={ax - 260} y={H * 0.88} anchor="c" hi="निहाई = Phalanx" en="HOLDS THE FRONT" size={44} rot={-2} />}
          {v >= C('हथौड़ा') && <Tape t={v} at={C('हथौड़ा')} out={306.2} x={ex + 300} y={H * 0.88} anchor="c" hi="हथौड़ा = Companions" en="HITS THE FLANK" size={44} rot={2} />}
        </div>
      )}
      {s23 && v < clipOut + 0.4 && v >= C('रोककर') - 0.6 && <Tape t={v} at={C('रोककर') - 0.5} out={clipOut + 0.3} x={W / 2} y={H * 0.12} anchor="c" hi="सामने से रोककर" en="PINNED FROM THE FRONT" size={56} />}

      {/* ===== S24: reason #1, and India ===== */}
      <KWords t={v} words={[['यही', D('यही')], ['सेना', D('सेना')]]} y={H * 0.2} size={120} hl={[1]} out={D('पहली') - 0.1} />
      {s24 && v < D('भारत') && (
        <div style={{ position: 'absolute', left: W / 2, top: H * 0.42, transform: `translate(-50%, -50%) scale(${back(fr(D('पहली'), 0.3))})`, opacity: fr(D('पहली') - 0.05, 0.1) * (1 - fr(D('भारत') - 0.2, 0.15)), textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 200, lineHeight: 1, color: COL.gold, textShadow: '0 8px 30px #000' }}>#1</div>
          <Heavy parts={['जीत की ', ['पहली वजह', 'gold'], ': सेना']} size={84} />
        </div>
      )}
      <KWords t={v} words={[['भारत', D('भारत')], ['में', D('में')]]} y={H * 0.82} size={110} hl={[0]} hlCol={COL.porus} out={D('चीज़') - 0.1} />
      {s24 && v >= D('कभी') - 0.05 && <Slam t={v} at={D('कभी')} out={320.0} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['जो उसने ', ['कभी देखी ही नहीं', 'red'], ' थी']} size={78} /></Slam>}

      <Kick t={v} hits={[A('Philip') + 0.35, A('मशीन'), B('Phalanx'), B('सोलह'), B('छह'), B('दो'), C('Companions'), C('मारता'), D('पहली'), D('भारत') + 0.35, D('चीज़')]} amt={0.3} />
    </AbsoluteFill>
  );
};
const JH0: [number, number] = [73.72, 32.93];
