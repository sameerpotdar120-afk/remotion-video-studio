import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, CAPS, COL, EN, HI, clamp01, easeOut } from '../Kit';
import { LineSpec, MapCard, RouteTok, Shot, Words, curve } from '../Doc';
import { CamKey, KWords, Scrubber, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, SCN, indiaLine, river, wipeFill } from '../Shared';
import { wt } from './T';
import { MACEDON_CORE } from './C02';

/** Scenes 17–20 (VO 198.46 → 262.54): Pella, 356 BC, Philip II's son Alexandros (our Sikandar); at 13 his teacher is
 * Aristotle at Mieza ("the world's biggest university's biggest professor, at home"); Plutarch's Bucephalus story (the
 * horse afraid of its own shadow, turned to the sun; Philip in tears: "Macedonia is too small for you"); and that horse
 * will walk thousands of km to the Jhelum and die there. */
const A = (w: string, n = 1) => wt(17, w, n);
const B = (w: string, n = 1) => wt(18, w, n);
const C = (w: string, n = 1) => wt(19, w, n);
const D = (w: string, n = 1) => wt(20, w, n);

const PELLA: [number, number] = [22.52, 40.76];
const MIEZA: [number, number] = [22.07, 40.63];
const JHELUM: [number, number] = [73.72, 32.93];
/** Alexander's road from Pella to the Jhelum (the march, as in the intro), smoothed */
const ROAD = curve([[22.52, 40.76], [26.6, 40.2], [27.2, 40.3], [33.0, 38.5], [36.2, 36.85], [36.0, 33.5], [31.0, 31.0], [36.0, 34.6], [43.45, 36.57], [44.42, 32.54], [48.25, 32.19], [52.89, 29.93], [58.0, 33.5], [63.0, 34.6], [66.9, 36.7], [69.17, 34.53], [71.6, 34.0], [72.83, 33.75], [73.72, 32.93]], 10);

/** a cut-out standing on the ground with its long sunset shadow thrown to the right */
const Standing: React.FC<{ src: string; asp: number; x: number; foot: number; h: number; o: number; sx?: number; shadow?: number }> = ({ src, asp, x, foot, h, o, sx = 1, shadow = 0.55 }) => {
  if (o <= 0.01) return null;
  const w = h * asp;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: foot - h, width: w, height: h, transformOrigin: '50% 100%', transform: 'scaleY(-0.24) skewX(-58deg)', opacity: o * shadow }}>
        <Img src={staticFile(src)} style={{ width: w, height: h, filter: 'brightness(0) blur(5px)' }} />
      </div>
      <Img src={staticFile(src)} style={{ position: 'absolute', left: x, top: foot - h, width: w, height: h, opacity: o, transform: `scaleX(${sx})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.5))' }} />
    </>
  );
};

export const C03: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [198.46, 22.55, 40.5, 820, 32],
    [A('Pella') - 0.3, 22.54, 40.62, 700, 34, 'io'],
    [A('Pella') + 0.6, PELLA[0], PELLA[1], 230, 44, 'io'],      // into Pella
    [A('राजा') + 0.4, PELLA[0], PELLA[1] - 0.05, 260, 42, 'lin'],
    [A('सिकंदर') - 0.2, PELLA[0], PELLA[1] - 0.05, 280, 40, 'lin'],
    [B('Philip') - 0.2, 22.3, 40.66, 300, 40, 'io'],          // west to Mieza
    [B('Aristotle') + 0.3, MIEZA[0] + 0.03, MIEZA[1] - 0.02, 220, 44, 'io'],
    [C('Plutarch') + 0.2, MIEZA[0] + 0.03, MIEZA[1] - 0.02, 230, 44, 'lin'],
    [C('घोड़ा') - 0.1, PELLA[0] - 0.05, PELLA[1] - 0.03, 240, 44, 'io'], // the horse field outside Pella
    [C('Macedonia') - 0.1, PELLA[0], PELLA[1] - 0.05, 260, 42, 'lin'],
    [C('Macedonia') + 0.9, 23.0, 40.5, 1400, 28, 'io'],       // "too small": Macedonia shrinks under the camera
    [D('घोड़ा') - 0.2, 36.0, 34.0, 2900, 16, 'io'],
    [D('Jhelum') - 0.3, 67.0, 32.5, 2300, 20, 'io'],           // the road east, to the Jhelum
    [D('तक') + 0.3, JHELUM[0], JHELUM[1], 900, 30, 'io'],
    [262.54, JHELUM[0], JHELUM[1], 860, 31, 'lin'],
  ];
  const c = live(camAt(KEYS, v), v, [A('Pella'), C('जंगली'), D('दम')]);
  const s17 = v < 213.88, s18 = v >= 213.88 && v < 228.94, s19 = v >= 228.94 && v < 253.56, s20 = v >= 253.56;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);

  const roadF = clamp01((v - D('हज़ारों') + 0.4) / (D('Jhelum') - D('हज़ारों') + 0.5));
  const fills = [
    // core Macedonia, only when the camera is high enough to see it as a region (close up it would flood the frame)
    { ...wipeFill(MACEDON_CORE, COL.gold, v, 198.0, 22.5, 40.8, 0.1, 0.5, 3e5), o: s20 ? 0 : 0.55 * clamp01((c.mpp - 380) / 400) },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(0.6, 2.5),
    ...(s20 ? [{ ring: ROAD, f: roadF, col: COL.gold, w: 6, o: 1, glow: true, dash: '14 10' }] : []),
    ...(s20 ? river('Jhelum', fr(D('Jhelum') - 0.1, 0.6), 1, 6) : []),
  ];
  const pPella = projLL(c, ...PELLA), pMieza = projLL(c, ...MIEZA);

  // the shots
  const pellaShot = { t0: A('Pella') + 0.45, t1: A('राजा') - 0.15 };
  const schoolShot = { t0: B('आज') - 0.1, t1: C('Plutarch') - 0.2 };
  const horseShot = { t0: C('घोड़ा') + 0.15, t1: C('Philip', 2) - 0.1 };
  const inShot = (s: { t0: number; t1: number }) => v >= s.t0 + 0.3 && v < s.t1;
  const turn = clamp01((v - C('घुमाता')) / 0.4);        // the boy turns the horse to the sun
  const yr = s17 ? 356 : 356 - 13 * clamp01((v - B('तेरह')) / 0.6);
  const quote: [string, number][] = [['बेटा,', C('बेटा')], ['अपने', C('अपने')], ['लायक', C('लायक')], ['कोई', C('कोई', 2)], ['राज्य', C('राज्य')], ['ढूँढ,', C('ढूँढ')]];
  const quote2: [string, number][] = [['Macedonia', C('Macedonia')], ['तेरे', C('तेरे')], ['लिए', C('लिए')], ['छोटा', C('छोटा', 2)], ['है', C('है', 9)]];

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c03">
        <PlacePin c={c} lon={PELLA[0]} lat={PELLA[1]} o={(s17 || s19) && !s20 ? fr(198.5) : 0} hi="Pella" en="MACEDON'S CAPITAL" size={44} side="r" col={COL.gold} />
        <PlacePin c={c} lon={MIEZA[0]} lat={MIEZA[1]} o={s18 ? fr(B('Philip')) : 0} hi="Mieza" en="ARISTOTLE'S SCHOOL" size={40} side="l" />
        {s20 && <PlacePin c={c} lon={JHELUM[0]} lat={JHELUM[1]} o={fr(D('Jhelum'))} hi="Jhelum नदी" en="HYDASPES · 326 BC" size={44} side="r" col={COL.river} />}
        {s20 && v < D('दम') + 0.6 && <RouteTok c={c} ring={ROAD} f={roadF} src={CUT('10')} asp={ASPX('10')} h={v > D('Jhelum') ? 120 : 80} o={fr(D('घोड़ा'), 0.25)} />}
      </Board2>

      {/* ===== S17: Pella, the birth, the name ===== */}
      <Shot t={v} t0={pellaShot.t0} t1={pellaShot.t1} enter="popup" exit="fold" ax={pPella.x} ay={pPella.y} push={0.1} rise={30} truck={0.4} fx="dust" fxAmt={0.4}
        layers={[{ src: SCN('05'), x: -40, y: -30, w: W + 80, depth: 8 }]}
        title={{ hi: 'Pella', en: "CAPITAL OF MACEDON", x: 90, y: 100, at: A('Pella') + 0.6, size: 110 }} />
      <AiTag o={inShot(pellaShot) ? 1 : 0} text="ILLUSTRATION" />
      <Scrubber v={yr} o={(s17 && v >= A('तीन') - 0.1 ? fr(A('तीन') - 0.1, 0.25) * (1 - fr(A('नाम'), 0.3)) : 0) + (s18 && v < B('Aristotle') ? fr(B('तेरह') - 0.1, 0.25) * (1 - fr(B('Aristotle') - 0.3, 0.3)) : 0)} from={360} to={320} label={s18 ? '· उम्र 13' : '· गर्मियाँ'} />
      {s17 && <MapCard src={CUT('04')} asp={ASPX('04')} t={v} t0={A('राजा') - 0.05} t1={A('नाम')} x={pPella.x - 330} bottom={pPella.y + 120} h={560} hi="फ़िलिप द्वितीय" en="PHILIP II · KING OF MACEDON" bar={COL.gold} />}
      {s17 && <Slam t={v} at={A('लड़के')} out={A('नाम')} x={W * 0.68} y={H * 0.3} rot={-2}><Heavy parts={['एक लड़के का ', ['जन्म', 'gold']]} size={92} /></Slam>}
      {s17 && v >= A('Alexandros') - 0.05 && (
        <div style={{ position: 'absolute', left: W / 2, top: H * 0.36, transform: `translate(-50%, -50%) scale(${1.25 - 0.25 * easeOut(fr(A('Alexandros'), 0.25))})`, opacity: fr(A('Alexandros') - 0.05, 0.15) * (1 - fr(213.7, 0.2)), textAlign: 'center' }}>
          <div style={{ fontFamily: CAPS, fontWeight: 700, fontSize: 150, letterSpacing: 10, color: '#F3E2B3', textShadow: '0 6px 30px rgba(0,0,0,0.9)' }}>ALEXANDROS</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 30, letterSpacing: 8, color: 'rgba(255,255,255,0.8)', marginTop: 6, opacity: fr(A('वही'), 0.3) }}>ALEXANDROS → ISKANDAR (PERSIAN) → SIKANDAR</div>
        </div>
      )}
      <KWords t={v} words={[['सिकंदर', A('सिकंदर')]]} y={H * 0.66} size={190} hl={[0]} out={213.7} />

      {/* ===== S18: Aristotle ===== */}
      {s18 && <Slam t={v} at={B('तेरह')} out={B('Aristotle') - 0.2} x={W * 0.66} y={H * 0.3} rot={-3}><Heavy parts={[['13', 'gold'], ' साल का सिकंदर']} size={96} /></Slam>}
      {s18 && <MapCard src={CUT('06')} asp={ASPX('06')} t={v} t0={B('Aristotle') - 0.1} t1={B('आज') - 0.15} x={pMieza.x + 300} bottom={pMieza.y + 160} h={600} hi="अरस्तू" en="ARISTOTLE · PHILOSOPHER" bar="#3D7DD8" />}
      {s18 && v < B('आज') && <Tape t={v} at={B('दार्शनिक')} out={B('आज') - 0.1} x={W * 0.3} y={H * 0.24} anchor="c" hi="Greece के सबसे बड़े दार्शनिक" en="GREECE'S GREATEST PHILOSOPHER" size={52} />}
      <Shot t={v} t0={schoolShot.t0} t1={schoolShot.t1} enter="popup" exit="fold" ax={pMieza.x} ay={pMieza.y} push={0.07} truck={0.9} fx="dust" fxAmt={0.3}
        layers={[{ src: SCN('07'), x: -40, y: -20, w: W + 80, depth: 8 }, { src: CUT('08'), x: 380, y: H - 1300 / ASPX('08') + 30, w: 1300, depth: 60 }]}
        title={{ hi: 'Mieza', en: "ARISTOTLE TEACHES ALEXANDER · c. 343 BC", x: 80, y: 80, at: schoolShot.t0 + 0.5, size: 86 }} />
      <AiTag o={inShot(schoolShot) ? 1 : 0} text="ILLUSTRATION" />
      {inShot(schoolShot) && v >= B('university') - 0.05 && <Tape t={v} at={B('university')} out={schoolShot.t1 - 0.1} x={W - 90} y={H * 0.2} anchor="r" hi="दुनिया की सबसे बड़ी university" en="THE WORLD'S BEST UNIVERSITY" size={50} bg="rgba(240,240,236,0.95)" col="#111" rot={2} />}
      {inShot(schoolShot) && v >= B('professor') - 0.05 && <Tape t={v} at={B('professor')} out={schoolShot.t1 - 0.1} x={W - 90} y={H * 0.32} anchor="r" hi="…का सबसे बड़ा professor" en="ITS BEST PROFESSOR" size={50} rot={-1.5} />}
      {inShot(schoolShot) && <Slam t={v} at={B('घर')} out={schoolShot.t1 - 0.1} x={W - 260} y={H * 0.46} rot={-3}><Heavy parts={[['घर आकर', 'gold']]} size={84} /></Slam>}

      {/* ===== S19: Plutarch's story; Bucephalus ===== */}
      {s19 && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <MiniCard x={W / 2} y={H * 0.45} t={v} at={C('Plutarch')} hi="Plutarch" en="LIFE OF ALEXANDER · CH. 6" out={C('घोड़ा') - 0.1} seed={44} rot={-3} />
          {v >= C('मज़ेदार') && v < C('घोड़ा') && <Tape t={v} at={C('मज़ेदार')} out={C('घोड़ा') - 0.1} x={W / 2} y={H * 0.68} anchor="c" hi="एक मज़ेदार किस्सा" en="A STORY" size={54} />}
        </div>
      )}
      <Shot t={v} t0={horseShot.t0} t1={horseShot.t1} enter="popup" exit="fold" ax={pPella.x} ay={pPella.y} push={0.06} truck={0.5} fx="dust" fxAmt={0.6}
        layers={[{ src: SCN('09'), x: -40, y: -20, w: W + 80, depth: 6 }]}
        title={{ hi: 'Bucephalus', en: 'बूसेफ़ेलस · THE HORSE NO ONE COULD RIDE', x: 80, y: 80, at: C('Bucephalus'), size: 96 }}>
        {/* the horse rears (afraid of its shadow, which falls in front of it); on the turn the boy faces it into the sun */}
        <Standing src={CUT('10')} asp={ASPX('10')} x={760} foot={H - 210} h={680} o={(1 - turn) * fr(C('Bucephalus') - 0.2, 0.25)} sx={1 - 0.6 * turn} shadow={0.5 + 0.3 * fr(C('परछाईं'), 0.3) * (1 - turn)} />
        <Standing src={CUT('11')} asp={ASPX('11')} x={560} foot={H - 200} h={680} o={turn} sx={0.4 + 0.6 * turn} />
      </Shot>
      <AiTag o={inShot(horseShot) ? 1 : 0} text="ILLUSTRATION" />
      {inShot(horseShot) && <Slam t={v} at={C('जंगली')} out={C('छोटा') - 0.1} x={W * 0.3} y={H * 0.36} rot={-4}><Heavy parts={['इतना ', ['जंगली', 'red']]} size={90} /></Slam>}
      {inShot(horseShot) && v < C('घुमाता') && <Tape t={v} at={C('परछाईं')} out={C('घुमाता')} x={W * 0.78} y={H * 0.78} anchor="c" hi="अपनी ही परछाईं से डर" en="AFRAID OF ITS OWN SHADOW" size={50} rot={2} bg="rgba(240,240,236,0.95)" col="#111" />}
      {inShot(horseShot) && <Tape t={v} at={C('सूरज')} out={horseShot.t1 - 0.1} x={W * 0.18} y={H * 0.36} anchor="c" hi="मुँह सूरज की तरफ़" en="FACE TO THE SUN · SHADOW BEHIND" size={48} rot={-2} />}
      {inShot(horseShot) && <Slam t={v} at={C('साध')} out={horseShot.t1 - 0.1} x={W * 0.75} y={H * 0.3} rot={-3}><Heavy parts={[['साध', 'gold'], ' लिया']} size={100} /></Slam>}
      {/* Philip in tears, and his words */}
      {s19 && <MapCard src={CUT('12')} asp={ASPX('12')} t={v} t0={C('Philip', 2) - 0.05} t1={C('Macedonia') + 0.1} x={W * 0.25} bottom={H * 0.96} h={640} hi="फ़िलिप" en="PHILIP II · MOVED TO TEARS" bar={COL.gold} />}
      {s19 && v >= C('बेटा') - 0.05 && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - fr(253.3, 0.25) }}>
          <Words t={v} words={quote} y={H * 0.3} size={78} hl={[4]} out={253.3} />
          <Words t={v} words={quote2} y={H * 0.46} size={96} hl={[3]} hlCol={COL.red} out={253.3} />
        </div>
      )}

      {/* ===== S20: the same horse to the Jhelum ===== */}
      {s20 && <Tape t={v} at={D('हज़ारों')} out={D('Jhelum') - 0.1} x={W / 2} y={H * 0.18} anchor="c" hi="हज़ारों किलोमीटर" en="PELLA → THE JHELUM" size={60} />}
      {s20 && v >= D('दम') - 0.05 && (
        <div style={{ position: 'absolute', left: W / 2, top: H * 0.2, transform: 'translateX(-50%)', textAlign: 'center', opacity: fr(D('दम') - 0.05, 0.2) }}>
          <Heavy parts={['यहीं ', ['दम तोड़ा', 'red']]} size={92} />
          <div style={{ fontFamily: HI, fontWeight: 700, fontSize: 34, color: '#fff', textShadow: '0 2px 10px #000', marginTop: 6 }}>Bucephalus · 326 ई.पू.</div>
        </div>
      )}

      <Kick t={v} hits={[A('Pella'), A('जन्म'), A('Alexandros'), A('सिकंदर'), B('Aristotle'), C('Bucephalus'), C('जंगली'), C('साध'), C('छोटा', 2), D('Jhelum'), D('दम')]} amt={0.3} />
    </AbsoluteFill>
  );
};
