import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, EN, HEAVY, NUM, back, clamp01, easeOut } from '../Kit';
import { Clip, LineSpec, Shot, curve } from '../Doc';
import { CamKey, Flash, KWords, Medal, MedalImg, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, RegionLabel, SCN, indiaLine, river, wipeFill } from '../Shared';
import { Count } from './C05';
import { wt } from './T';

/** Scenes 67–70 (VO 1007.95 → 1081.22): the twelve altars on the Beas, and the giant's arms left behind (Plutarch);
 * the answer to question 2 (not boredom: one battle with Porus, the fear of the Nanda army across the Ganga, and an army
 * that refused); the Malli fort on the way down the Indus, the leap, the arrow through the armour into the ribs (F01);
 * the Gedrosian desert, today south Pakistan and Iran: about sixty days, no water, thousands dead (V26). */
const A = (w: string, n = 1) => wt(67, w, n);
const B = (w: string, n = 1) => wt(68, w, n);
const C = (w: string, n = 1) => wt(69, w, n);
const D = (w: string, n = 1) => wt(70, w, n);

const CAMP: [number, number] = [74.95, 31.5];
const BEAS_BANK: [number, number][] = [[75.376, 31.581], [75.32, 31.51], [75.276, 31.483], [75.227, 31.457], [75.186, 31.397], [75.162, 31.338], [75.134, 31.316]];
const MULTAN: [number, number] = [71.47, 30.2];
// down the rivers from the Jhelum to the Malli country, then on to the Indus delta (sketched route)
const DOWN: [number, number][] = [[73.7, 32.4], [73.1, 31.6], [72.35, 31.0], [71.9, 30.55], [71.47, 30.2]];
const ON: [number, number][] = [[71.47, 30.2], [70.9, 29.2], [69.6, 27.6], [68.6, 25.9], [68.4, 25.0]];
// the Gedrosian march: from the Indus mouth west along the Makran to Pura, then into Carmania (sketched)
const GED: [number, number][] = [[68.4, 25.0], [66.6, 25.6], [65.0, 25.4], [63.3, 25.6], [61.8, 26.3], [60.8, 27.2], [58.9, 27.9], [57.1, 28.5]];

/** one subject cut out of a multi-subject prop sheet (64.png, 3799×1975) */
const Crop: React.FC<{ r: [number, number, number, number]; x: number; y: number; h: number; pop: number }> = ({ r, x, y, h, pop }) => {
  if (pop <= 0.01) return null;
  const s = h / (r[3] - r[1]), w = (r[2] - r[0]) * s;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, overflow: 'hidden', transform: `scale(${back(pop)})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.75))' }}>
      <Img src={staticFile('alexander/cut/c/64.png')} style={{ position: 'absolute', left: -r[0] * s, top: -r[1] * s, width: 3799 * s, height: 1975 * s }} />
    </div>
  );
};
/** a plain soldier silhouette for scale (drawn in code) */
const Soldier: React.FC<{ x: number; y: number; h: number; o: number }> = ({ x, y, h, o }) => (
  <svg width={h * 0.42} height={h} viewBox="0 0 42 100" style={{ position: 'absolute', left: x - h * 0.21, top: y - h, opacity: o }}>
    <g fill="rgba(210,214,220,0.9)" stroke="#fff" strokeWidth={0.8}>
      <circle cx={21} cy={9} r={7} />
      <path d="M12 19 h18 l4 32 h-6 l-1 -18 l-1 18 v45 h-6 l-1 -40 l-1 40 h-6 v-45 l-1 -18 l-1 18 h-6 z" />
    </g>
  </svg>
);
/** a stepped altar (drawn in code) that rises out of the bank */
const Altar: React.FC<{ x: number; y: number; h: number; k: number }> = ({ x, y, h, k }) => {
  if (k <= 0.01) return null;
  const hh = h * easeOut(k), w = h * 0.55;
  return (
    <svg width={w + 8} height={hh + 30} style={{ position: 'absolute', left: x - w / 2 - 4, top: y - hh - 26, overflow: 'visible' }}>
      <path d={`M4 ${hh + 26} h${w} l-${w * 0.08} -${hh * 0.25} h-${w * 0.84} z M${4 + w * 0.12} ${hh * 0.75 + 26} h${w * 0.76} l-${w * 0.1} -${hh * 0.75} h-${w * 0.56} z`} fill="rgba(226,196,140,0.85)" stroke="#fff" strokeWidth={2} />
      <ellipse cx={w / 2 + 4} cy={20} rx={w * 0.16} ry={10 * k} fill="#ff9a3c" opacity={0.9 * k} style={{ filter: 'blur(2px)' }} />
    </svg>
  );
};

export const C14: React.FC<{ v: number }> = ({ v }) => {
  const shotAlt = { t0: A('वेदियाँ') - 0.1, t1: A('सिकंदर') - 0.1 };
  const props = { t0: A('हथियार') - 0.2, t1: A('मतलब') - 0.1 };
  const leap = { t0: C('सबसे') - 0.1, t1: C('भारतीय') - 0.1 };
  const arrow = { t0: leap.t1, t1: C('कई') - 0.1 };
  const clip26 = { t0: D('करीब') - 0.1, t1: 1081.1 };
  const qcard = v >= 1031.85 && v < 1047.62;

  const KEYS: CamKey[] = [
    [1007.95, 79.5, 28.6, 1000, 28],
    [A('Beas'), 75.15, 31.45, 150, 42, 'io'],                                // the bank of the Beas
    [A('वेदियाँ'), 75.22, 31.45, 85, 44, 'lin'],
    [A('सिकंदर'), 75.15, 31.45, 140, 42, 'io'],
    [A('मतलब'), 78.0, 26.5, 2300, 24, 'io'],                                  // out: all of India
    [1031.85, 78.0, 26.5, 2200, 24, 'lin'],
    [1047.62, 76.0, 27.5, 1900, 24, 'lin'],
    [C('सिंधु') + 0.2, 72.6, 31.2, 420, 34, 'io'],                           // down the rivers
    [C('Malli'), MULTAN[0], MULTAN[1], 140, 46, 'io'],                        // the Malli fort
    [C('कई'), MULTAN[0], MULTAN[1], 130, 46, 'lin'],
    [1068.36, MULTAN[0], MULTAN[1], 125, 46, 'lin'],
    [D('Gedrosia') + 0.3, 64.0, 26.6, 2400, 26, 'whip'],                     // west: the Gedrosian desert
    [D('दक्षिणी'), 63.5, 26.8, 2300, 28, 'lin'],
    [D('करीब'), 63.5, 26.6, 1700, 30, 'io'],
    [1081.22, 63.5, 26.6, 1650, 30, 'lin'],
  ];
  const c = live(camAt(KEYS, v), v, [C('धँस')]);
  const s67 = v < 1031.85, s69 = v >= 1047.62 && v < 1068.36, s70 = v >= 1068.36;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;
  const P = (ll: [number, number]) => projLL(c, ll[0], ll[1]);
  const india = s67 && v >= A('भारत') - 0.1;
  const fills = [
    { ...wipeFill(GEO.india, '#ff9933', v, A('भारत') - 0.1, 78.9, 22.5, 0.8, 0.5, 3.6e6), o: india ? 0.42 : qcard ? 0.3 : 0, grp: 'bharat' },
    { rings: GEO.porus, col: COL.porus, o: qcard && v >= B('Porus') - 0.1 ? 0.55 * fr(B('Porus') - 0.1, 0.3) : 0, line: 0.8 },
    { rings: GEO.nanda, col: COL.nanda, o: qcard && v >= B('Ganga') - 0.1 ? 0.55 * fr(B('Ganga') - 0.1, 0.3) : 0, line: 0.8 },
  ];
  const modern = (k: 'pakistan' | 'iran', at: number): LineSpec[] => !s70 || v < at - 0.1 ? [] :
    GEO.now[k].filter((r) => r.length > 25).map((r) => ({ ring: [...r, r[0]], f: fr(at - 0.1, 0.8), col: '#ffffff', w: 3, o: 0.85 * (1 - fr(D('करीब') - 0.4, 0.3)), dash: '12 9' }));
  const lines: LineSpec[] = [
    ...indiaLine(0.65, 3),
    ...river('Beas', 1, s67 ? 0.95 : 0.5, s67 ? 7 : 4, s67 ? '#7fd0ff' : undefined), ...river('Sutlej', 1, 0.5), ...river('Jhelum', 1, 0.5), ...river('Chenab', 1, s69 ? 0.8 : 0.5, s69 ? 5 : 4), ...river('Ravi', 1, 0.5),
    ...river('Indus', 1, s69 || s70 ? 0.95 : 0.6, s69 || s70 ? 7 : 5, s69 || s70 ? '#7fd0ff' : undefined), ...river('Ganges', 1, qcard ? 0.85 : 0.5, 5), ...river('Yamuna', 1, 0.5),
    ...(s69 && v >= C('सिंधु') - 0.1 ? [{ ring: curve(DOWN, 24), f: easeOut(fr(C('सिंधु') - 0.1, 1.6)), col: COL.gold, w: 9, head: true, glow: true, o: 1 - 0.6 * fr(C('Malli'), 0.4) }] : []),
    ...(s70 ? [{ ring: curve(ON, 16), f: 1, col: COL.gold, w: 7, o: 0.7 },
      { ring: curve(GED, 28), f: easeOut(fr(D('रेगिस्तान') - 0.1, 2.2)), col: COL.gold, w: 9, head: true, glow: true, o: 1 }] : []),
    ...modern('pakistan', D('Pakistan')), ...modern('iran', D('Iran')),
  ];
  const dim = props.t0 <= v && v < props.t1 + 0.2 ? 0.72 * fr(props.t0, 0.3) * (1 - fr(props.t1, 0.3)) : qcard ? 0.45 : 0;

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c14" dim={dim}>
        {/* S67: twelve altars rise along the bank */}
        {s67 && v < A('मतलब') && BEAS_BANK.flatMap((p, i) => i < BEAS_BANK.length - 1 ? [p, [(p[0] + BEAS_BANK[i + 1][0]) / 2, (p[1] + BEAS_BANK[i + 1][1]) / 2] as [number, number]] : [p]).slice(0, 12).map(([lo, la], i) => {
          const q = P([lo - 0.035, la]);
          return <Altar key={i} x={q.x} y={q.y} h={70} k={fr(A('बारह') - 0.05 + i * 0.06, 0.25)} />;
        })}
        {s67 && v < A('मतलब') && <RegionLabel c={c} lon={75.45} lat={31.66} o={fr(A('Beas'), 0.3) * (1 - fr(A('बारह') - 0.2, 0.3))} hi="ब्यास का किनारा" en="THE BANK OF THE BEAS" size={42} col="#cfeaff" />}
        {/* S69: the Malli fort */}
        {s69 && v >= C('Malli') - 0.3 && <PlacePin c={c} lon={MULTAN[0]} lat={MULTAN[1]} o={fr(C('Malli') - 0.2, 0.25)} hi="मल्ली क़िला" en="MALLI FORT · NEAR MULTAN" year="325 BC" size={42} side="r" />}
        {s69 && v < C('Malli') && <RegionLabel c={c} lon={71.0} lat={31.2} o={fr(C('सिंधु'), 0.3)} hi="सिंधु के रास्ते" en="DOWN THE INDUS" size={46} col="#cfeaff" />}
        {/* S70: Gedrosia */}
        {s70 && v < clip26.t0 + 0.3 && (<>
          <RegionLabel c={c} lon={63.2} lat={26.9} o={fr(D('रेगिस्तान'), 0.3)} hi="Gedrosia का रेगिस्तान" en="THE GEDROSIAN DESERT · MAKRAN" size={58} />
          <RegionLabel c={c} lon={68.6} lat={29.0} o={fr(D('Pakistan'), 0.3)} hi="Pakistan" en="TODAY" size={40} col="#dfe6ee" />
          <RegionLabel c={c} lon={59.4} lat={30.0} o={fr(D('Iran'), 0.3)} hi="Iran" en="TODAY" size={40} col="#dfe6ee" />
        </>)}
      </Board2>

      {/* ===== S67: the altars, the giant's arms ===== */}
      {s67 && v >= A('बारह') - 0.05 && v < shotAlt.t0 + 0.3 && <Slam t={v} at={A('बारह')} out={shotAlt.t0 + 0.2} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['12', 'gold'], ' बड़ी वेदियाँ']} size={110} /></Slam>}
      <Shot t={v} t0={shotAlt.t0} t1={shotAlt.t1} enter="popup" exit="fold" ax={P(CAMP).x} ay={P(CAMP).y} push={0.08} truck={1.0} fx="embers" fxAmt={0.5}
        layers={[{ src: SCN('63'), x: -60, y: -30, w: W + 120, depth: 8 }]} />
      <AiTag o={on(shotAlt) || on(leap) || on(arrow) ? 1 : on(props) ? 1 : 0} text="ILLUSTRATION" />
      {on(shotAlt) && v >= A('Plutarch') - 0.05 && <MiniCard x={W * 0.72} y={H * 0.24} t={v} at={A('Plutarch')} out={shotAlt.t1} hi="Plutarch: एक और मज़ेदार बात" en="PLUTARCH, LIFE OF ALEXANDER 62" rot={3} />}
      {v >= props.t0 && v < props.t1 + 0.3 && (
        <AbsoluteFill style={{ opacity: 1 - fr(props.t1, 0.3) }}>
          <Soldier x={W * 0.1} y={H * 0.7} h={330} o={fr(props.t0, 0.25)} />
          <div style={{ position: 'absolute', left: W * 0.1, top: H * 0.72, transform: 'translateX(-50%)', fontFamily: EN, fontWeight: 800, fontSize: 18, letterSpacing: 2, color: '#cfd6de', opacity: fr(props.t0, 0.25), whiteSpace: 'nowrap' }}>A SOLDIER, FOR SCALE</div>
          {([
            [[2, 143, 1287, 1853], W * 0.3, A('हथियार'), 'बड़े हथियार', 500],
            [[2470, 1, 3799, 1974], W * 0.56, A('नाँदें'), 'ऊँची नाँदें', 560],
            [[1313, 794, 2462, 1940], W * 0.82, A('लगामें'), 'भारी लगामें', 330],
          ] as [[number, number, number, number], number, number, string, number][]).map(([r, x, at, l, h], i) => (
            <React.Fragment key={i}>
              <Crop r={r} x={x} y={H * 0.7} h={h} pop={fr(at - 0.15, 0.3)} />
              {v >= at - 0.05 && <div style={{ position: 'absolute', left: x, top: H * 0.73, transform: 'translateX(-50%)', opacity: fr(at - 0.05, 0.15) }}><Heavy parts={[[l, 'gold']]} size={58} /></div>}
            </React.Fragment>
          ))}
          {v >= A('ताकि') - 0.05 && v < A('दैत्य') && <Tape t={v} at={A('ताकि')} out={A('दैत्य') - 0.1} x={W / 2} y={H * 0.1} anchor="c" hi="ताकि आने वाली पीढ़ियों को लगे..." en="SO THAT LATER GENERATIONS WOULD THINK" size={56} />}
          {v >= A('दैत्य') - 0.05 && <Slam t={v} at={A('दैत्य')} out={props.t1} x={W / 2} y={H * 0.12} rot={-2}><Heavy parts={['यहाँ ', ['दैत्य', 'red'], ' जैसे लोग आए थे']} size={96} /></Slam>}
        </AbsoluteFill>
      )}
      {s67 && v >= A('मतलब') - 0.05 && v < A('अपनी') && <KWords t={v} words={[['दुनिया', A('दुनिया')], ['जीतने', A('जीतने')], ['वाले', A('वाले')], ['को', A('को', 2)], ['भी', A('भी')]]} y={H * 0.14} size={96} hl={[0, 1]} hlCol={COL.gold} out={A('अपनी') - 0.1} />}
      {s67 && v >= A('अपनी') - 0.05 && <Slam t={v} at={A('अपनी')} out={1031.8} x={W / 2} y={H * 0.14} rot={-2}><Heavy parts={['अपनी बड़ाई का ', ['सबूत', 'gold'], ' छोड़ना पड़ा']} size={90} /></Slam>}

      {/* ===== S68: the answer to question 2 ===== */}
      {qcard && (() => {
        const tick = fr(B('जवाब'), 0.3);
        const slots: [string, string, number, string][] = [['#1', 'Porus के साथ एक लड़ाई', B('Porus'), COL.porus], ['#2', 'Ganga पार Nanda सेना का डर', B('Ganga'), COL.nanda]];
        return (
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - fr(1047.4, 0.2) }}>
            <div style={{ position: 'absolute', left: W / 2, top: H * 0.15, transform: `translate(-50%, -50%) scale(${back(fr(1031.9, 0.3))})`, opacity: fr(1031.9, 0.15), display: 'flex', alignItems: 'center', gap: 22, padding: '14px 34px 10px', borderRadius: 18, background: 'rgba(12,14,18,0.9)', border: `2px solid ${COL.gold}` }}>
              <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 56, color: '#fff', whiteSpace: 'nowrap' }}>सवाल #2: <span style={{ color: COL.gold }}>सेना ने मना क्यों किया?</span></div>
              <div style={{ width: 62, height: 62, borderRadius: 31, background: '#2fbf71', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${back(tick)})`, opacity: tick, fontFamily: NUM, fontSize: 44, color: '#fff' }}>✓</div>
            </div>
            {v < B('Porus') && <MiniCard x={W / 2} y={H * 0.48} t={v} at={B('मन')} cross={B('वो')} out={B('Porus') - 0.1} hi="'मन भर गया था'" en="NOT BECAUSE HE HAD HAD ENOUGH" rot={-3} />}
            <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.31, display: 'flex', justifyContent: 'center', gap: 46 }}>
              {slots.map(([n, hi, at, col]) => (
                <div key={n} style={{ width: 520, height: 260, borderRadius: 26, background: 'rgba(12,14,18,0.9)', border: `3px solid ${col}`, textAlign: 'center', paddingTop: 26, opacity: fr(at - 0.1, 0.15), transform: `scale(${back(fr(at - 0.1, 0.35))})` }}>
                  <div style={{ fontFamily: NUM, fontSize: 100, lineHeight: 1, color: col }}>{n}</div>
                  <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 46, color: '#fff', marginTop: 12, padding: '0 16px' }}>{hi}</div>
                </div>
              ))}
            </div>
            {v >= B('उसकी') - 0.05 && (
              <div style={{ position: 'absolute', left: W / 2, top: H * 0.72, transform: `translate(-50%, 0) scale(${back(fr(B('उसकी') - 0.05, 0.3))})`, opacity: fr(B('उसकी') - 0.05, 0.15), padding: '18px 44px', borderRadius: 22, background: 'rgba(120,20,20,0.92)', border: '3px solid #ff6b6b', whiteSpace: 'nowrap' }}>
                <span style={{ fontFamily: EN, fontSize: 60, color: '#fff' }}>→ </span>
                <span style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 62, color: '#fff' }}>उसकी अपनी सेना ने <span style={{ color: '#ffd23f' }}>मना कर दिया</span></span>
              </div>
            )}
          </div>
        );
      })()}

      {/* ===== S69: the Malli fort, the arrow ===== */}
      {s69 && v < C('सिंधु') - 0.1 && <Slam t={v} at={C('आसान')} out={C('सिंधु') - 0.15} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['निकलना भी ', ['आसान नहीं', 'red']]} size={100} /></Slam>}
      <Shot t={v} t0={leap.t0} t1={leap.t1} enter="popup" exit="cut" ax={P(MULTAN).x} ay={P(MULTAN).y} push={0.06} truck={1.2} fx="dust" fxAmt={0.7}
        layers={[{ src: SCN('F01a'), x: -40, y: -20, w: 2000, depth: 10 }, { src: CUT('F01b'), x: 1180, y: 40, w: 560, depth: 30 }]} />
      {on(leap) && <Tape t={v} at={C('सबसे')} out={C('कूद') - 0.1} x={80} y={H * 0.14} anchor="l" hi="सबसे पहले दीवार पर" en="FIRST UP THE WALL" size={58} />}
      {on(leap) && v >= C('कूद') - 0.05 && <Slam t={v} at={C('कूद')} out={leap.t1} x={W * 0.38} y={H * 0.16} rot={-2}><Heavy parts={['अंदर ', ['कूद', 'gold'], ' जाता है']} size={100} /></Slam>}
      <Shot t={v} t0={arrow.t0} t1={arrow.t1} enter="cut" exit="fold" ax={P(MULTAN).x} ay={P(MULTAN).y} push={0.1} truck={0.6}
        layers={[{ src: SCN('F01c'), x: -40, y: -20, w: 2000, depth: 12 }]} />
      {on(arrow) && <KWords t={v} words={[['एक', C('एक', 2)], ['भारतीय', C('भारतीय')], ['तीर', C('तीर')]]} y={H * 0.16} size={110} x={W * 0.38} hl={[1]} hlCol="#ff9933" out={C('कवच') - 0.1} />}
      {on(arrow) && v >= C('कवच') - 0.05 && <KWords t={v} words={[['कवच', C('कवच')], ['चीरकर', C('चीरकर')], ['पसलियों', C('पसलियों')], ['में', C('में', 2)]]} y={H * 0.16} size={100} x={W * 0.5} hl={[1, 2]} hlCol={COL.red} out={arrow.t1 - 0.1} />}
      <Flash t={v} at={C('धँस')} peak={0.5} />
      {on(arrow) && <div style={{ position: 'absolute', left: 60, bottom: 50, fontFamily: EN, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: 'rgba(255,255,255,0.8)', opacity: fr(arrow.t0 + 0.3, 0.3) }}>ARRIAN, ANABASIS 6.10 · PLUTARCH, LIFE OF ALEXANDER 63</div>}
      {s69 && v >= C('कई') - 0.2 && (() => {
        const o = fr(C('कई') - 0.2, 0.3) * (1 - fr(1068.1, 0.25));
        const pulse = Math.max(0, Math.sin(clamp01((v - C('घाव')) / 0.8) * Math.PI));
        return (<>
          <Medal x={W * 0.3} y={H * 0.42} r={150} o={o} pop={fr(C('कई') - 0.2, 0.4)} fillK={1} pulse={v > C('घाव') ? pulse : 0} fill={<MedalImg src={CUT('A01')} asp={ASPX('A01')} zoom={1.25} dy={12} />} />
          <div style={{ position: 'absolute', left: W * 0.3, top: H * 0.42 + 175, transform: 'translateX(-50%)', textAlign: 'center', opacity: o, whiteSpace: 'nowrap' }}>
            <Heavy parts={['सिकंदर']} size={58} />
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 18, letterSpacing: 3, color: '#ff6b6b', textShadow: '0 2px 8px #000' }}>WOUNDED · 325 BC</div>
          </div>
          <Tape t={v} at={C('कई')} out={1068.1} x={W * 0.48} y={H * 0.36} anchor="l" hi="कई इतिहासकार मानते हैं:" en="MANY HISTORIANS BELIEVE" size={52} />
          {v >= C('कभी') - 0.05 && <Slam t={v} at={C('कभी')} out={1068.2} x={W * 0.7} y={H * 0.55} rot={-2}><Heavy parts={['कभी पूरी तरह ', ['उबर नहीं', 'red'], ' पाया']} size={80} /></Slam>}
        </>);
      })()}

      {/* ===== S70: the Gedrosian desert ===== */}
      <Clip T0={-1.5} t={v} t0={clip26.t0} t1={clip26.t1} src="alexander/veo/V26.mp4" from={0.4} enter="dive" exit="dive" />
      <AiTag o={on(clip26) ? 1 : 0} />
      {on(clip26) && <Count v={v} at={D('साठ')} to={60} hi="दिन का सफ़र" x={W * 0.2} y={H * 0.24} out={D('पानी') + 0.8} />}
      {on(clip26) && v >= D('पानी') - 0.05 && v < D('हज़ारों') && <Tape t={v} at={D('पानी')} out={D('हज़ारों') - 0.1} x={W / 2} y={H * 0.14} anchor="c" hi="पानी और खाने की भारी कमी" en="ALMOST NO WATER, NO FOOD" size={60} />}
      {on(clip26) && v >= D('हज़ारों') - 0.05 && <Slam t={v} at={D('हज़ारों')} out={clip26.t1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['हज़ारों', 'red'], ' लोग और जानवर रास्ते में मरे']} size={84} /></Slam>}

      <Kick t={v} hits={[A('बारह'), A('हथियार'), A('नाँदें'), A('लगामें'), A('दैत्य'), A('सबूत'), B('जवाब'), B('Porus'), B('Ganga'), B('उसकी'), C('आसान'), C('कूद'), C('तीर'), C('धँस'), C('कभी'), D('Gedrosia'), D('साठ'), D('हज़ारों')]} amt={0.3} />
    </AbsoluteFill>
  );
};
