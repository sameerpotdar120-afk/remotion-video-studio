import React from 'react';
import { AbsoluteFill } from 'remotion';
import { H, W, projLL } from '../geo';
import { AiTag, COL, EN, HI, NUM, back, clamp01, easeOut } from '../Kit';
import { Clip, LineSpec, MapCard, Shot, Smoke, curve } from '../Doc';
import { CamKey, Flash, KWords, Phalanx, Scrubber, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, PlacePin, SCN, indiaLine, wipeFill } from '../Shared';
import { HELLAS, MACEDON_CORE } from './C02';
import { wt } from './T';

/** Scenes 25–27 (VO 320.08 → 359.52): Chaeronea 338 BC, Philip beats Athens and Thebes, and part of the cavalry is
 * led by Alexander, 18 (V07); 336 BC Philip is stabbed by his own bodyguard at his daughter's wedding in Aegae;
 * Alexander, 20, is king; Thebes revolts and is razed (V08): 6,000 killed, 30,000 sold, by the Greek writers. */
const A = (w: string, n = 1) => wt(25, w, n);
const B = (w: string, n = 1) => wt(26, w, n);
const C = (w: string, n = 1) => wt(27, w, n);

const CHAER: [number, number] = [22.84, 38.49];
const THEBES: [number, number] = [23.32, 38.32];
const ATHENS: [number, number] = [23.73, 37.98];
const AEGAE: [number, number] = [22.32, 40.48];
const PELLA: [number, number] = [22.52, 40.76];
const TO_THEBES = curve([[22.52, 40.76], [22.4, 40.0], [22.5, 39.3], [22.9, 38.8], [23.32, 38.32]], 12);

/** a number counting up in the NUM face, with a Hindi line under it */
export const Count: React.FC<{ v: number; at: number; to: number; hi: string; x: number; y: number; col?: string; out: number }> = ({ v, at, to, hi, x, y, col = '#fff', out }) => {
  if (v < at - 0.05 || v > out + 0.2) return null;
  const k = easeOut(clamp01((v - at) / 0.8)), o = clamp01((v - at + 0.05) / 0.12) * (1 - clamp01((v - out) / 0.2));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${back(clamp01((v - at) / 0.3))})`, opacity: o, textAlign: 'center' }}>
      <div style={{ fontFamily: NUM, fontSize: 150, lineHeight: 1, color: col, textShadow: '0 6px 26px #000' }}>{Math.round(to * k).toLocaleString('en-IN')}</div>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff', textShadow: '0 3px 12px #000' }}>{hi}</div>
    </div>
  );
};

export const C05: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [320.08, 73.4, 32.8, 1050, 30],
    [A('तीन') + 0.5, 23.2, 38.7, 480, 34, 'whip'],                // back to Greece: Chaeronea
    [A('Chaeronea') + 0.2, 23.15, 38.55, 380, 36, 'io'],
    [A('घुड़सवार') - 0.1, 23.1, 38.55, 360, 36, 'lin'],
    [A('अठारह') - 0.1, CHAER[0] + 0.1, CHAER[1], 300, 38, 'io'],
    [B('तीन') + 0.6, AEGAE[0] + 0.05, AEGAE[1] - 0.05, 320, 40, 'io'], // north to Aegae, 336 BC
    [B('चाकू') + 0.5, AEGAE[0] + 0.05, AEGAE[1] - 0.05, 300, 40, 'lin'],
    [C('पड़ोसियों') + 0.6, 23.0, 39.3, 900, 30, 'io'],            // the neighbours: all of Greece
    [C('Thebes') + 0.3, 23.0, 39.2, 850, 30, 'lin'],
    [C('मिट्टी') - 0.2, 23.1, 38.9, 650, 32, 'io'],
    [C('message') - 0.2, 23.1, 38.9, 620, 32, 'lin'],
    [359.52, 23.6, 39.3, 900, 30, 'io'],
  ];
  const c = live(camAt(KEYS, v), v, [A('हरा'), B('चाकू'), C('मिट्टी')]);
  const s25 = v < 332.04, s26 = v >= 332.04 && v < 343.62, s27 = v >= 343.62;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const p = (ll: [number, number]) => projLL(c, ll[0], ll[1]);

  const thebesGone = fr(C('मिला'), 0.6);
  const fills = [
    { ...wipeFill(MACEDON_CORE, COL.gold, v, 320.2, 22.5, 40.8, 0.5, 0.6, 3e5), o: 0.6 * clamp01((c.mpp - 330) / 300) },
    { ...wipeFill(HELLAS, '#3D7DD8', v, s27 ? C('पड़ोसियों') : 1e9, 23.7, 38.0, 0.6, 0.5, 5e5), o: s27 ? 0.5 * (1 - 0.6 * fr(C('message'), 0.5)) : 0, line: 0 },
    { ...wipeFill(HELLAS, COL.gold, v, s27 ? C('message') : 1e9, 22.5, 40.5, 0.8, 0.45, 5e5), o: s27 && v > C('message') ? 0.45 : 0, line: 0 },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(0.6, 2.5),
    ...(s27 && v >= C('क्या') ? [{ ring: TO_THEBES, f: easeOut((v - C('क्या')) / 1.0), col: COL.gold, w: 8, o: 1 - fr(C('मिट्टी') + 0.3), head: true, glow: true }] : []),
  ];

  const clip7 = { t0: A('घुड़सवार') - 0.1, t1: A('अठारह') - 0.15 };
  const shot = { t0: B('Philip') - 0.1, t1: B('बीस') - 0.1 };
  const clip8 = { t0: C('मिट्टी') - 0.1, t1: C('ग़ुलाम') + 1.4 };
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;
  const yr = s25 ? 338 : 336;

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c05">
        {/* S25: Chaeronea; Philip's gold phalanx breaks Athens' and Thebes' line */}
        <PlacePin c={c} lon={CHAER[0]} lat={CHAER[1]} o={s25 ? fr(A('Chaeronea'), 0.2) : 0} hi="Chaeronea" en="338 BC" size={42} side="l" col={COL.gold} />
        <PlacePin c={c} lon={ATHENS[0]} lat={ATHENS[1]} o={s25 ? fr(A('Athens'), 0.2) : 0} hi="Athens" size={36} side="r" col="#3D7DD8" />
        <PlacePin c={c} lon={THEBES[0]} lat={THEBES[1]} o={s25 ? fr(A('Thebes'), 0.2) : s27 ? fr(C('Thebes'), 0.2) * (1 - thebesGone) : 0} hi="Thebes" en={s27 ? 'बग़ावत · REVOLT' : undefined} size={s27 ? 44 : 36} side="r" col={s27 ? COL.red : '#3D7DD8'} />
        {s25 && v < A('घुड़सवार') && (() => {
          const g = p([CHAER[0] - 0.02, CHAER[1] + 0.2]), e = p([CHAER[0] + 0.22, CHAER[1] + 0.16]);   // north of the labels
          return (<>
            <Phalanx x={g.x} y={g.y} s={1.6} o={fr(A('Philip'), 0.2)} dir={1} />
            <Phalanx x={e.x} y={e.y} s={1.6} o={fr(A('Athens'), 0.2)} col="#3D7DD8" dir={-1} seed={3} crack={fr(A('हरा'), 0.6) * 0.8} />
          </>);
        })()}
        {/* S26: Aegae */}
        <PlacePin c={c} lon={AEGAE[0]} lat={AEGAE[1]} o={s26 ? fr(B('Philip') - 0.4, 0.2) : 0} hi="Aegae" en="MACEDON'S OLD CAPITAL" size={40} side="l" col={COL.gold} />
        <PlacePin c={c} lon={PELLA[0]} lat={PELLA[1]} o={s27 && v < C('मिट्टी') ? fr(C('क्या') - 0.2, 0.2) : 0} hi="Pella" size={34} side="r" col={COL.gold} />
        {/* S27: Thebes razed: smoke where the city was */}
        {s27 && v >= C('मिला') && (() => {
          const q = p(THEBES);
          return <div style={{ position: 'absolute', left: q.x - 150, top: q.y - 200, width: 300, height: 260 }}><Smoke t={v} t0={C('मिला')} peak={C('मिला') + 1.2} t1={359.6} col="#1d1b1a" seed={7} /></div>;
        })()}
      </Board2>

      <Scrubber v={yr} o={(s25 ? fr(A('तीन'), 0.25) * (1 - fr(A('Chaeronea') + 0.8, 0.3)) : 0) + (s26 ? fr(B('तीन'), 0.25) * (1 - fr(B('Philip') - 0.2, 0.3)) : 0)} from={345} to={325} />

      {/* ===== S25 ===== */}
      {s25 && v < A('घुड़सवार') && <Slam t={v} at={A('हरा')} out={A('घुड़सवार') - 0.1} x={W * 0.3} y={H * 0.22} rot={-3}><Heavy parts={['Philip ', ['जीता', 'gold']]} size={100} /></Slam>}
      <Clip T0={-1.5} t={v} t0={clip7.t0} t1={clip7.t1} src="alexander/veo/V07.mp4" from={1.5} enter="dive" exit="dive" />
      <AiTag o={on(clip7) ? 1 : 0} />
      {on(clip7) && <Slam t={v} at={A('किसके')} out={clip7.t1} x={W / 2} y={H * 0.78} rot={-2}><Heavy parts={['कमान ', ['किसके हाथ', 'gold'], ' में?']} size={96} /></Slam>}
      {s25 && (() => {
        const q = p(CHAER);
        return <MapCard src={CUT('17')} asp={ASPX('17')} t={v} t0={A('अठारह') - 0.1} t1={332.0} x={q.x + 260} bottom={q.y + 260} h={620} hi="सिकंदर" en="AGE 18 · CHAERONEA" bar={COL.gold} wmul={1.3} />;
      })()}
      {s25 && v >= A('अठारह') - 0.05 && (
        <div style={{ position: 'absolute', left: W * 0.22, top: H * 0.42, transform: `translate(-50%, -50%) scale(${back(fr(A('अठारह'), 0.3))})`, opacity: fr(A('अठारह') - 0.05, 0.1) * (1 - fr(331.9, 0.15)), textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 280, lineHeight: 0.9, color: COL.gold, textShadow: '0 8px 30px #000' }}>18</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, color: '#fff', textShadow: '0 3px 12px #000' }}>साल</div>
        </div>
      )}

      {/* ===== S26: Aegae ===== */}
      {(() => {
        const q = p(AEGAE);
        const stab = fr(B('चाकू') - 0.15, 0.35);
        return (
          <Shot t={v} t0={shot.t0} t1={shot.t1} enter="popup" exit="fold" ax={q.x} ay={q.y} push={0.07} truck={0.6} fx="dust" fxAmt={0.3}
            layers={[
              { src: SCN('18'), x: -40, y: -20, w: W + 80, depth: 8 },
              { src: CUT('19'), x: 700, y: H - 860 + 40, w: 860 * ASPX('19'), depth: 30 },
              { src: CUT('20'), x: W - 760 + 420 * (1 - easeOut(stab)), y: H - 640, w: 760, depth: 90, o: stab },
            ]}
            title={{ hi: 'Aegae', en: "336 BC · HIS DAUGHTER'S WEDDING", x: 80, y: 80, at: shot.t0 + 0.5, size: 92 }} />
        );
      })()}
      <AiTag o={on(shot) ? 1 : 0} text="ILLUSTRATION" />
      {on(shot) && v < B('चाकू') && <Tape t={v} at={B('शादी')} out={B('अंगरक्षक') - 0.1} x={W - 80} y={H * 0.22} anchor="r" hi="बेटी की शादी का जश्न" en="A WEDDING FEAST" size={50} bg="rgba(240,240,236,0.95)" col="#111" />}
      {on(shot) && <Tape t={v} at={B('अंगरक्षक')} out={shot.t1 - 0.1} x={W - 80} y={H * 0.22} anchor="r" hi="अपना ही अंगरक्षक" en="HIS OWN BODYGUARD" size={54} bg={COL.persia} />}
      <Flash t={v} at={B('चाकू')} peak={0.5} />
      {s26 && (() => {
        const q = p(AEGAE);
        return <MapCard src={CUT('A01')} asp={ASPX('A01')} t={v} t0={B('बीस') - 0.05} t1={343.5} x={q.x + 360} bottom={q.y + 300} h={600} hi="सिकंदर" en="KING OF MACEDON · AGE 20" bar={COL.gold} wmul={1.3} />;
      })()}
      {s26 && v >= B('बीस') - 0.05 && (
        <div style={{ position: 'absolute', left: W * 0.2, top: H * 0.42, transform: `translate(-50%, -50%) scale(${back(fr(B('बीस'), 0.3))})`, opacity: fr(B('बीस') - 0.05, 0.1) * (1 - fr(343.45, 0.15)), textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 280, lineHeight: 0.9, color: COL.gold, textShadow: '0 8px 30px #000' }}>20</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, color: '#fff', textShadow: '0 3px 12px #000' }}>साल का राजा</div>
        </div>
      )}

      {/* ===== S27: Thebes ===== */}
      {s27 && v < C('Thebes') && <Tape t={v} at={C('जवान')} out={C('Thebes') - 0.05} x={W / 2} y={H * 0.2} anchor="c" hi="इतना जवान राजा = कमज़ोर?" en="TOO YOUNG = WEAK?" size={58} />}
      {s27 && v < C('क्या') && <Slam t={v} at={C('बग़ावत')} out={C('क्या') - 0.05} x={W * 0.7} y={H * 0.24} rot={-3}><Heavy parts={[['बग़ावत', 'red']]} size={120} /></Slam>}
      <KWords t={v} words={[['सिकंदर', C('सिकंदर')], ['क्या', C('क्या')], ['करता', C('करता')], ['है?', C('है', 2)]]} y={H * 0.2} size={110} hl={[0]} out={C('मिट्टी') - 0.1} />
      <Clip T0={-1.5} t={v} t0={clip8.t0} t1={clip8.t1} src="alexander/veo/V08.mp4" enter="dive" exit="dive" />
      <AiTag o={on(clip8) ? 1 : 0} />
      {on(clip8) && v < C('Greek') && <Slam t={v} at={C('मिट्टी')} out={C('Greek') - 0.05} x={W / 2} y={H * 0.78} rot={-2}><Heavy parts={['Thebes ', ['मिट्टी में', 'red']]} size={100} /></Slam>}
      {on(clip8) && v >= C('Greek') && (
        <div style={{ position: 'absolute', left: 60, top: 50, padding: '10px 16px', borderRadius: 10, background: 'rgba(10,12,15,0.8)', fontFamily: EN, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: '#fff', opacity: fr(C('Greek'), 0.2) }}>GREEK WRITERS: ARRIAN · DIODORUS</div>
      )}
      {on(clip8) && <Count v={v} at={C('छह')} to={6000} hi="मारे गए" x={W * 0.3} y={H * 0.55} out={clip8.t1 - 0.1} col="#ff6b6b" />}
      {on(clip8) && <Count v={v} at={C('तीस')} to={30000} hi="ग़ुलाम बनाकर बेचे" x={W * 0.7} y={H * 0.55} out={clip8.t1 - 0.1} />}
      {s27 && v >= C('message') - 0.05 && <Slam t={v} at={C('message')} out={359.45} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['message ', ['साफ़', 'gold'], ' था']} size={100} /></Slam>}

      <Kick t={v} hits={[A('तीन') + 0.5, A('हरा'), A('अठारह'), B('चाकू'), B('बीस'), C('बग़ावत'), C('मिट्टी'), C('छह'), C('तीस'), C('message')]} amt={0.3} />
    </AbsoluteFill>
  );
};
