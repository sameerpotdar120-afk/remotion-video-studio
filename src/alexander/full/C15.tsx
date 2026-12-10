import React from 'react';
import { AbsoluteFill } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, EN, HEAVY, NUM, back, clamp01, easeOut } from '../Kit';
import { Clip, LineSpec, Shot, Words, curve } from '../Doc';
import { CamKey, KWords, Medal, MedalImg, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, SCN, indiaLine, river } from '../Shared';
import { wt } from './T';

/** Scenes 71–73 (VO 1081.22 → 1138.12): 323 BC, Babylon (V27); a feast, the fever, worse every day (V28, the fever
 * line); the veterans insist and file past the bed one by one in silence; he cannot speak, only lifts his head (65,
 * 67, 66); dead at 32, the cause still unknown (typhoid? malaria?); the full answer to question 1: four reasons, and
 * the fourth (Alexander himself) is what sank the empire, because it all rested on one man: "to the strongest". */
const A = (w: string, n = 1) => wt(71, w, n);
const B = (w: string, n = 1) => wt(72, w, n);
const C = (w: string, n = 1) => wt(73, w, n);

const BAB: [number, number] = [44.42, 32.54];
const BACK: [number, number][] = [[57.1, 28.5], [54.5, 30.0], [52.6, 29.9], [49.5, 31.3], [47.2, 31.9], [44.42, 32.54]];
// the empire's far corners, wired back to the one man in Babylon
const CORNERS: [number, number][] = [[22.5, 40.8], [29.9, 31.2], [35.5, 37.0], [58.0, 37.5], [67.0, 39.6], [69.2, 34.5], [71.5, 30.2], [74.9, 31.5], [61.0, 26.5]];

export const C15: React.FC<{ v: number }> = ({ v }) => {
  const clip27 = { t0: A('Babylon') + 0.3, t1: A('बुख़ार') - 0.3 };
  const clip28 = { t0: clip27.t1, t1: A('उसके') - 0.1 };
  const bed = { t0: clip28.t1, t1: 1100.95 };

  const KEYS: CamKey[] = [
    [1081.22, 63.5, 26.6, 1650, 30],
    [A('Babylon') - 0.1, BAB[0], BAB[1], 260, 40, 'whip'],                // whip back west to Babylon (V27 dives here)
    [A('Babylon') + 0.4, BAB[0], BAB[1], 200, 42, 'lin'],
    [1100.9, BAB[0], BAB[1], 160, 44, 'lin'],
    [B('बत्तीस'), BAB[0], BAB[1], 150, 44, 'lin'],
    [B('मौत'), 48.0, 33.5, 4300, 22, 'io'],                                // out: the empire he leaves
    [1113.4, 48.0, 33.5, 4200, 22, 'lin'],
    [1138.12, 48.0, 33.5, 4000, 22, 'lin'],
  ];
  const c = live(camAt(KEYS, v), v, [C('डूबा')], v >= clip27.t0 && v < 1100.95 ? 0 : 1);
  const s71 = v < 1101.1, s72 = v >= 1101.1 && v < 1113.4, s73 = v >= 1113.4;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;
  const P = (ll: [number, number]) => projLL(c, ll[0], ll[1]);
  const empire = v >= B('मौत') - 0.2;
  const four = s73 && v >= C('यही') - 0.1;
  const wires = s73 && v >= C('सब', 2) - 0.1 && v < C('मरते') + 0.2;

  const fills = [
    { rings: GEO.empire, col: COL.gold, o: empire ? 0.4 * fr(B('मौत') - 0.2, 0.5) * (four ? 0.75 + 0.25 * Math.sin(v * 9) : 1) : 0, line: 0.9 },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(0.6, 2.5),
    ...river('Tigris', 1, 0.75, 4), ...river('Euphrates', 1, 0.75, 4), ...river('Indus', 1, 0.5, 4),
    ...(s71 && v < A('Babylon') + 0.4 ? [{ ring: curve(BACK, 20), f: easeOut(fr(1081.25, 1.4)), col: COL.gold, w: 8, head: true, dash: '18 10', o: 1 }] : []),
    ...(wires ? CORNERS.map(([lo, la], i) => ({ ring: curve([[lo, la], [(lo + BAB[0]) / 2, (la + BAB[1]) / 2 + 1.2], BAB], 10), f: easeOut(fr(C('सब', 2) - 0.1 + i * 0.05, 0.5)), col: '#ffd23f', w: 3, o: 0.85 * (1 - fr(C('मरते'), 0.25)) })) : []),
  ];

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c15" dim={s73 && !wires ? 0.45 : s72 && v >= B('असली') - 0.1 ? 0.35 : 0}>
        <PlacePin c={c} lon={BAB[0]} lat={BAB[1]} o={s71 ? fr(A('Babylon') - 0.3, 0.2) : empire ? 1 : 0} hi="Babylon" en="323 BC" size={s73 ? 34 : 44} side="r" col={COL.gold} />
      </Board2>

      {/* ===== S71: Babylon, the fever, the veterans ===== */}
      {s71 && v < clip27.t0 + 0.2 && <Slam t={v} at={1081.3} out={clip27.t0 + 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['323 ई.पू.', 'gold'], ' · Babylon']} size={104} /></Slam>}
      <Clip T0={-1.5} t={v} t0={clip27.t0} t1={clip27.t1} src="alexander/veo/V27.mp4" from={0.4} enter="dive" exit="cut" />
      <Clip T0={-1.5} t={v} t0={clip28.t0} t1={clip28.t1} src="alexander/veo/V28.mp4" from={0.6} enter="cut" exit="cut" />
      <AiTag o={on(clip27) || on(clip28) ? 1 : on(bed) ? 1 : 0} text={on(bed) ? 'ILLUSTRATION' : 'VIDEO'} />
      {on(clip27) && <Tape t={v} at={A('दावत')} out={clip27.t1} x={80} y={H * 0.14} anchor="l" hi="एक दावत के बाद..." en="AFTER A FEAST" size={58} />}
      {on(clip28) && (() => {
        // the fever line: day by day, higher
        const k = fr(A('बुख़ार') - 0.2, 3.4);
        const pts = Array.from({ length: 7 }, (_, i) => [i * 80, 210 - i * 26 - (i % 2) * 14] as [number, number]);
        const n = Math.max(1, Math.round(k * 6));
        const d = pts.slice(0, n + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
        return (
          <div style={{ position: 'absolute', right: 110, top: 120, width: 520, height: 300, padding: '20px 24px', borderRadius: 18, background: 'rgba(10,10,12,0.72)', border: '2px solid rgba(255,107,107,0.8)', opacity: fr(A('बुख़ार') - 0.2, 0.2) }}>
            <Heavy parts={[['बुख़ार', 'red']]} size={52} />
            <svg width={500} height={220} style={{ position: 'absolute', left: 24, top: 80 }}>
              <path d={d} fill="none" stroke="#ff6b6b" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              {pts.slice(0, n + 1).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#fff" />)}
            </svg>
            <div style={{ position: 'absolute', right: 24, bottom: 14, fontFamily: EN, fontWeight: 800, fontSize: 17, letterSpacing: 2, color: '#ffb3b3' }}>EVERY DAY WORSE</div>
          </div>
        );
      })()}
      {on(clip28) && v >= A('हर') - 0.05 && <Tape t={v} at={A('हर')} out={clip28.t1} x={80} y={H * 0.82} anchor="l" hi="हर दिन हालत और ख़राब" en="PLUTARCH 76 · ARRIAN 7.25" size={56} />}
      <Shot t={v} t0={bed.t0} t1={bed.t1} enter="cut" exit="fold" ax={P(BAB).x} ay={P(BAB).y} push={0.07} truck={1.2}
        layers={[
          { src: SCN('65'), x: -260, y: -200, w: W + 520, depth: 6, blur: 9, filter: 'brightness(0.55) saturate(0.9)' },
          { src: CUT('67'), x: -1500 + 75 * Math.max(0, v - bed.t0), y: H - 1000 + 40, w: 2000, depth: 26, filter: 'brightness(0.85)' },
          { src: CUT('66'), x: W - 1700, y: H - 1000 + 40, w: 1760, depth: 50 },
        ]} />
      {on(bed) && v >= A('ज़िद') - 0.05 && v < A('एक-एक') && <Tape t={v} at={A('ज़िद')} out={A('एक-एक') - 0.1} x={80} y={H * 0.12} anchor="l" hi="पुराने सैनिक ज़िद करते हैं" en="THE VETERANS INSIST" size={56} />}
      {on(bed) && v >= A('एक-एक') - 0.05 && v < A('सिकंदर', 2) && <KWords t={v} words={[['एक-एक', A('एक-एक')], ['करके,', A('करके')], ['चुपचाप', A('चुपचाप')]]} y={H * 0.13} size={100} x={W * 0.36} hl={[2]} hlCol="#cfd6de" out={A('सिकंदर', 2) - 0.1} />}
      {on(bed) && v >= A('सिकंदर', 2) - 0.05 && v < A('बस') && <Slam t={v} at={A('बोल')} out={A('बस') - 0.05} x={W * 0.36} y={H * 0.14} rot={-2}><Heavy parts={['बोल ', ['नहीं', 'red'], ' पाता']} size={104} /></Slam>}
      {on(bed) && v >= A('बस') - 0.05 && <Tape t={v} at={A('बस')} out={bed.t1} x={80} y={H * 0.12} anchor="l" hi="बस सिर उठाकर देखता है" en="HE COULD ONLY LIFT HIS HEAD · ARRIAN 7.26" size={56} />}

      {/* ===== S72: dead at 32 ===== */}
      {s72 && v < B('मौत', 2) && (() => {
        const o = fr(B('बत्तीस') - 0.1, 0.2);
        return (<>
          <Medal x={W * 0.24} y={H * 0.45} r={170} o={o} pop={fr(B('बत्तीस') - 0.1, 0.4)} fillK={1} grey={fr(B('मौत'), 0.7)} fill={<MedalImg src={CUT('A01')} asp={ASPX('A01')} zoom={1.25} dy={12} />} />
          <div style={{ position: 'absolute', left: W * 0.24, top: H * 0.45 + 195, transform: 'translateX(-50%)', textAlign: 'center', opacity: o, whiteSpace: 'nowrap' }}>
            <Heavy parts={['सिकंदर']} size={58} />
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 18, letterSpacing: 3, color: v >= B('मौत') ? '#ff6b6b' : COL.gold, textShadow: '0 2px 8px #000' }}>356 – 323 BC</div>
          </div>
          <div style={{ position: 'absolute', left: W * 0.62, top: H * 0.42, transform: `translate(-50%, -50%) scale(${back(fr(B('बत्तीस') - 0.05, 0.3))})`, opacity: fr(B('बत्तीस') - 0.05, 0.12), textAlign: 'center' }}>
            <div style={{ fontFamily: NUM, fontSize: 320, lineHeight: 0.9, color: '#fff', textShadow: '0 10px 40px #000' }}>32</div>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 66, color: '#fff', textShadow: '0 4px 16px #000' }}>साल की उम्र में <span style={{ color: '#ff6b6b', opacity: fr(B('मौत') - 0.05, 0.15) }}>मौत</span></div>
          </div>
        </>);
      })()}
      {s72 && v >= B('मौत', 2) - 0.1 && (<>
        <div style={{ position: 'absolute', left: W / 2, top: H * 0.2, transform: `translate(-50%, -50%) scale(${back(fr(B('मौत', 2) - 0.1, 0.3))})`, opacity: fr(B('मौत', 2) - 0.1, 0.15), padding: '14px 34px 10px', borderRadius: 18, background: 'rgba(12,14,18,0.9)', border: '2px solid #ff6b6b', whiteSpace: 'nowrap' }}>
          <span style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 60, color: '#fff' }}>मौत की असली वजह? </span>
          <span style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 60, color: '#ff6b6b', opacity: fr(B('पक्की') - 0.05, 0.15) }}>आज तक पक्की नहीं</span>
        </div>
        {v >= B('ज़्यादातर') - 0.05 && <Tape t={v} at={B('ज़्यादातर')} x={W / 2} y={H * 0.36} anchor="c" hi="ज़्यादातर इतिहासकार: बीमारी" en="MOST HISTORIANS: AN ILLNESS" size={56} />}
        {v >= B('typhoid') - 0.05 && <MiniCard x={W * 0.34} y={H * 0.62} t={v} at={B('typhoid')} hi="typhoid?" en="TYPHOID FEVER" rot={-4} />}
        {v >= B('malaria') - 0.05 && <MiniCard x={W * 0.66} y={H * 0.62} t={v} at={B('malaria')} hi="malaria?" en="MALARIA" rot={4} seed={47} />}
      </>)}

      {/* ===== S73: the full answer to question 1 ===== */}
      {s73 && (() => {
        const tick = fr(C('जवाब'), 0.3);
        const slots: [string, string, number][] = [['#1', 'Philip की सेना', C('Philip')], ['#2', 'भागने वाला शहंशाह', C('भागने')], ['#3', 'क़िस्मत', C('क़िस्मत')], ['#4', 'ख़ुद सिकंदर', C('चौथा')]];
        const out = fr(C('सब', 2) - 0.3, 0.25);
        return (
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
            <div style={{ position: 'absolute', left: W / 2, top: H * 0.15, transform: `translate(-50%, -50%) scale(${back(fr(1113.45, 0.3))})`, opacity: fr(1113.45, 0.15), display: 'flex', alignItems: 'center', gap: 22, padding: '14px 34px 10px', borderRadius: 18, background: 'rgba(12,14,18,0.9)', border: `2px solid ${COL.gold}` }}>
              <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 56, color: '#fff', whiteSpace: 'nowrap' }}>सवाल #1: <span style={{ color: COL.gold }}>सिकंदर जीता कैसे?</span></div>
              <div style={{ width: 62, height: 62, borderRadius: 31, background: '#2fbf71', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${back(tick)})`, opacity: tick, fontFamily: NUM, fontSize: 44, color: '#fff' }}>✓</div>
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.31, display: 'flex', justifyContent: 'center', gap: 30 }}>
              {slots.map(([n, hi, at], i) => {
                const is4 = i === 3, red = is4 && four ? fr(C('यही') - 0.1, 0.3) : 0;
                const bc = is4 ? (red > 0 ? '#ff6b6b' : COL.gold) : COL.gold;
                return (
                  <div key={n} style={{ position: 'relative', width: 400, height: 330, borderRadius: 26, background: red > 0 ? `rgba(${12 + 100 * red},${14},${18},0.92)` : 'rgba(12,14,18,0.9)', border: `${is4 ? 5 : 3}px solid ${bc}`, textAlign: 'center', paddingTop: 26,
                    opacity: fr(at - 0.1, 0.15) * (four && !is4 ? 1 - 0.65 * fr(C('यही') - 0.1, 0.3) : 1), transform: `scale(${back(fr(at - 0.1, 0.35)) * (is4 && four ? 1 + 0.12 * fr(C('यही') - 0.1, 0.3) : 1)})`,
                    boxShadow: is4 && v >= C('ख़ुद') ? `0 0 ${30 + 20 * red}px ${red > 0 ? 'rgba(255,90,90,0.7)' : 'rgba(255,210,63,0.6)'}` : undefined }}>
                    <div style={{ fontFamily: NUM, fontSize: 104, lineHeight: 1, color: bc }}>{n}</div>
                    <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 46, color: '#fff', marginTop: 10, padding: '0 14px' }}>{hi}</div>
                    {is4 && v >= C('ख़ुद') - 0.1 && <div style={{ position: 'absolute', left: '50%', bottom: -70, transform: 'translateX(-50%)', opacity: fr(C('ख़ुद') - 0.1, 0.2) }}>
                      <Medal x={0} y={0} r={62} pop={fr(C('ख़ुद') - 0.1, 0.3)} fillK={1} fill={<MedalImg src={CUT('A01')} asp={ASPX('A01')} zoom={1.25} dy={12} />} ring={bc} />
                    </div>}
                  </div>
                );
              })}
            </div>
            {v >= C('हर') - 0.05 && v < C('यही') && <Tape t={v} at={C('हर')} out={C('यही') - 0.1} x={W / 2} y={H * 0.86} anchor="c" hi="जो हर लड़ाई में सबसे आगे रहता था" en="ALWAYS AT THE FRONT OF EVERY BATTLE" size={56} />}
            {four && <Slam t={v} at={C('डूबा')} out={C('सब', 2) - 0.1} x={W / 2} y={H * 0.86} rot={-2}><Heavy parts={['यही कारण सल्तनत को ', ['ले डूबा', 'red']]} size={88} /></Slam>}
          </div>
        );
      })()}
      {wires && <Tape t={v} at={C('सब', 2)} out={C('मरते') - 0.05} x={W / 2} y={H * 0.15} anchor="c" hi="सब कुछ एक आदमी पर टिका था" en="EVERYTHING RESTED ON ONE MAN" size={62} />}
      {s73 && v >= C('मरते') - 0.1 && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <Medal x={W / 2} y={H * 0.36} r={150} o={fr(C('मरते') - 0.1, 0.25)} pop={fr(C('मरते') - 0.1, 0.4)} fillK={1} grey={0.6} fill={<MedalImg src={CUT('A01')} asp={ASPX('A01')} zoom={1.25} dy={12} />} />
          <Words t={v} y={H * 0.6} size={76} words={[['"सल्तनत', C('सल्तनत', 2)], ['किसको?"', C('किसको')]]} out={C('सबसे', 2) - 0.1} en="TO WHOM THE EMPIRE?" enAt={C('किसको')} />
          {v >= C('सबसे', 2) - 0.05 && <Slam t={v} at={C('सबसे', 2)} out={1138.1} x={W / 2} y={H * 0.66} from={1.6}><Heavy parts={['"', ['सबसे ताक़तवर', 'gold'], ' को"']} size={130} /></Slam>}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 60, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: 'rgba(255,255,255,0.8)', opacity: fr(C('सबसे', 2), 0.3) }}>“TO THE STRONGEST” · ARRIAN 7.26 · DIODORUS 17.117</div>
        </div>
      )}

      <Kick t={v} hits={[A('Babylon'), A('बुख़ार'), A('बोल'), B('बत्तीस'), B('मौत'), B('typhoid'), B('malaria'), C('जवाब'), C('Philip'), C('भागने'), C('क़िस्मत'), C('चौथा'), C('यही'), C('डूबा'), C('सबसे', 2)]} amt={0.3} />
    </AbsoluteFill>
  );
};
