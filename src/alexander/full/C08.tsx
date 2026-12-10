import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, EN, HI, NUM, back, clamp01, easeOut } from '../Kit';
import { Clip, LineSpec, MapCard, Shot, curve } from '../Doc';
import { CamKey, Phalanx, Scrubber, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, RegionLabel, SCN, indiaLine, wipeFill } from '../Shared';
import { MORPH_CAM, MorphOver, MorphStill } from './Morphs';
import { Bar } from './C02';
import { Count } from './C05';
import { wt } from './T';

/** Scenes 35–39 (VO 477.81 → 542.93): Egypt gives in without a fight and Alexandria is founded (today Egypt's
 * second city); Gaugamela 331 BC: the armies counted (Greek writers' 10 lakh against today's 50,000–1,00,000, and
 * Alexander's ~47,000); the scythed chariots and the opened lanes (V14 morph), the gap in the Persian line, the arrow,
 * Darius runs again; Babylon opens its gates, 50,000 talents of silver at Susa (fifty years of Athens's income);
 * Persepolis burns (V15), Darius is killed by his own satrap, and a ~220-year empire ends. */
const A = (w: string, n = 1) => wt(35, w, n);
const B = (w: string, n = 1) => wt(36, w, n);
const Cc = (w: string, n = 1) => wt(37, w, n);
const D = (w: string, n = 1) => wt(38, w, n);
const E = (w: string, n = 1) => wt(39, w, n);

const V14M_READY = false;
const [G_LON, G_LAT, G_MPP, G_TILT] = MORPH_CAM.V14;
const ALEX: [number, number] = [29.92, 31.2];
const GAUG: [number, number] = [43.45, 36.57];
const BABYLON: [number, number] = [44.42, 32.54];
const SUSA: [number, number] = [48.25, 32.19];
const PERSEPOLIS: [number, number] = [52.89, 29.93];
/** where Darius was killed, July 330 BC: in Parthia, near Hecatompylos */
const DEATH: [number, number] = [54.3, 36.1];
const FLEE_ON = curve([[48.5, 34.8], [50.4, 35.4], [52.4, 35.85], [54.3, 36.1]], 12);
/** the Persian line at Gaugamela: five blocks across the plain (west → east), the gap opening in the middle */
const P_LINE: [number, number][] = [[43.31, 36.6], [43.365, 36.6], [43.42, 36.6], [43.475, 36.6], [43.53, 36.6]];

/** a big number in the NUM face with a line under it; a red strike can cross it out */
const BigNum: React.FC<{ v: number; at: number; out: number; x: number; y: number; num: string; hi: string; col: string; strike?: number; size?: number }> = ({ v, at, out, x, y, num, hi, col, strike = 1e9, size = 190 }) => {
  if (v < at - 0.05 || v > out + 0.25) return null;
  const k = back(clamp01((v - at) / 0.3)), o = clamp01((v - at + 0.05) / 0.1) * (1 - clamp01((v - out) / 0.2));
  const s = easeOut(clamp01((v - strike) / 0.25));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${k})`, opacity: o * (1 - 0.35 * s), textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <div style={{ fontFamily: NUM, fontSize: size, lineHeight: 1, color: col, letterSpacing: 2, textShadow: '0 4px 0 #15120c, 0 10px 34px rgba(0,0,0,0.95)' }}>{num}</div>
        {s > 0 && <div style={{ position: 'absolute', left: -20, top: '48%', width: `calc(${s * 100}% + 40px)`, height: size * 0.09, background: COL.red, borderRadius: 8, transform: 'rotate(-4deg)', boxShadow: '0 4px 14px rgba(0,0,0,0.7)' }} />}
      </div>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, color: '#fff', marginTop: 6, textShadow: '0 3px 12px #000' }}>{hi}</div>
    </div>
  );
};

/** a fire on the map at a place: a flickering orange bloom, no lift (it lies on the board) */
const MapFire: React.FC<{ x: number; y: number; o: number; t: number; r?: number }> = ({ x, y, o, t, r = 90 }) => o <= 0.01 ? null : (
  <>
    {[0, 1, 2].map((i) => {
      const f = 1 + 0.12 * Math.sin(t * (9 + i * 3.1) + i * 2) + 0.06 * Math.sin(t * 23 + i);
      const rr = r * (1 - i * 0.28) * f;
      return <div key={i} style={{ position: 'absolute', left: x - rr, top: y - rr * 0.7, width: rr * 2, height: rr * 1.4, borderRadius: '50%', mixBlendMode: 'screen', opacity: o * (0.75 - i * 0.12),
        background: `radial-gradient(closest-side, ${['rgba(255,120,30,0.9)', 'rgba(255,170,60,0.95)', 'rgba(255,235,170,1)'][i]}, transparent)` }} />;
    })}
  </>
);

export const C08: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [477.81, 35.205, 33.272, 10, 33],
    [A('लड़े') + 0.2, 31.2, 29.6, 1500, 26, 'whip'],               // Egypt
    [A('वहाँ'), 31.0, 29.8, 1400, 26, 'lin'],
    [A('शहर'), 29.95, 31.15, 150, 40, 'io'],                        // down to the coast: Alexandria
    [A('जो'), 29.93, 31.18, 130, 40, 'lin'],
    [A('Egypt', 2), 29.91, 31.2, 75, 40, 'io'],
    [487.15, 29.91, 31.2, 66, 40, 'lin'],
    [B('तीन') + 0.6, 43.7, 35.2, 2600, 24, 'whip'],                 // 331 BC: east to Iraq
    [B('Gaugamela'), 43.6, 35.4, 2400, 24, 'lin'],
    [B('मैदान'), 43.45, 36.48, 700, 32, 'io'],
    [B('Iraq') - 0.2, 43.45, 36.48, 680, 32, 'lin'],
    [B('Greek'), 43.8, 33.6, 2800, 22, 'io'],                       // today's Iraq
    [B('Darius'), 43.8, 33.6, 2750, 22, 'lin'],
    [B('सिकंदर') - 0.4, G_LON, 36.575, 78, 44, 'io'],               // (under V13) down onto the plain
    [502.11, G_LON, 36.567, 68, 45, 'lin'],
    [Cc('हँसिया') + 0.3, G_LON, G_LAT, G_MPP, G_TILT, 'io'],        // the morph frame
    [Cc('रथ') + 0.2, G_LON, G_LAT, G_MPP, G_TILT, 'hold'],
    [Cc('Persian', 2) - 0.2, 43.43, 36.585, 72, 40, 'io'],          // (under V14)
    [Cc('तीर'), 43.43, 36.59, 64, 40, 'lin'],
    [Cc('Darius'), 43.45, 36.615, 56, 40, 'io'],
    [Cc('जाता') + 0.3, 44.9, 35.8, 900, 28, 'io'],                  // he runs east
    [D('Babylon') + 0.7, BABYLON[0], 32.6, 260, 36, 'io'],
    [D('Susa') - 0.1, BABYLON[0], 32.6, 250, 36, 'lin'],
    [D('ख़ज़ाने') + 0.2, SUSA[0], 32.25, 300, 36, 'whip'],
    [531.43, SUSA[0], 32.22, 270, 36, 'lin'],
    [E('Persepolis'), PERSEPOLIS[0], 30.0, 300, 36, 'whip'],
    [E('महल'), PERSEPOLIS[0], 29.98, 260, 38, 'lin'],
    [E('Darius') - 0.3, 52.8, 33.0, 2000, 26, 'io'],                 // (under V15) up to Parthia
    [E('उसका'), 53.2, 33.4, 1900, 26, 'lin'],
    [E('करीब') + 0.4, 49.0, 32.0, 3300, 18, 'io'],                   // the whole empire
    [542.93, 49.0, 32.0, 3150, 18, 'lin'],
  ];
  const morphAt = Cc('रथ') + 0.2;
  const still = v >= morphAt - 0.8 && v < morphAt + 0.5;
  const c = live(camAt(KEYS, v), v, [B('तीन') + 0.6, Cc('भाग'), D('ख़ज़ाने') + 0.2, E('Persepolis')], still ? 0 : 1);
  const s35 = v < 487.15, s36 = v >= 487.15 && v < 502.11, s37 = v >= 502.11 && v < 514.85, s38 = v >= 514.85 && v < 531.43, s39 = v >= 531.43;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;

  const shotAlex = { t0: A('बसाता') - 0.1, t1: A('जो') - 0.1 };
  const clip13 = { t0: B('Darius') - 0.1, t1: B('सिकंदर') - 0.1 };
  const clip14 = { t0: V14M_READY ? morphAt + 1.0 : morphAt, t1: Cc('Persian', 2) - 0.1 };
  const shotBab = { t0: D('दरवाज़े') - 0.1, t1: D('Susa') - 0.15 };
  const clip15 = { t0: E('महल') - 0.1, t1: E('महीनों') + 0.2 };
  const shotDeath = { t0: E('उसका') - 0.1, t1: E('करीब') - 0.1 };
  const k14 = clamp01((v - 502.11) / 1.8);
  const gap = easeOut(fr(Cc('दरार') - 0.1, 0.6));
  const empireO = s39 && v >= E('करीब') ? 0.5 * fr(E('करीब'), 0.6) * (1 - 0.75 * fr(E('ख़त्म'), 0.5)) : 0;

  const fills = [
    { ...wipeFill(GEO.now.egypt, COL.gold, v, A('Egypt') + 0.3, 31.0, 30.0, 0.9, 0.42, 1.6e6), o: s35 && v >= A('Egypt') + 0.3 ? 0.42 * (1 - fr(A('वहाँ') - 0.2, 0.5)) : 0 },
    { ...wipeFill(GEO.persia, COL.persia, v, E('करीब'), 50, 32, 1.0, 0.5, 3.4e6), o: empireO },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(0.6, 2.5),
    ...(s36 && v >= B('Iraq') ? GEO.now.iraq.filter((r) => r.length > 25).map((r) => ({ ring: [...r, r[0]], f: fr(B('Iraq') - 0.1, 0.8), col: '#ffffff', w: 3, o: 0.9 * (1 - fr(B('Darius') - 0.2, 0.3)), dash: '12 9' })) : []),
    // the arrow through the gap, at Darius
    ...(s37 && v >= Cc('तीर') - 0.1 ? [{ ring: curve([[43.425, 36.535], [43.43, 36.575], [43.443, 36.612], [43.45, 36.638]], 8), f: easeOut(fr(Cc('तीर') - 0.1, 0.5)), col: COL.gold, w: 12, o: 1, head: true, glow: true }] : []),
    // Darius runs: Gaugamela → Ecbatana, then on to Parthia where he dies
    ...(s37 && v >= Cc('भाग') - 0.1 ? [{ ring: GEO.flee_gaug, f: easeOut(fr(Cc('भाग') - 0.1, 0.9)), col: COL.red, w: 5, o: 0.95, dash: '14 10', head: true }] : []),
    ...(s39 && v >= E('Darius') - 0.3 && v < E('करीब') + 0.3 ? [
      { ring: GEO.flee_gaug, f: 1, col: COL.red, w: 4, o: 0.6 * (1 - fr(E('करीब'), 0.3)), dash: '14 10' },
      { ring: FLEE_ON, f: easeOut(fr(E('Darius') - 0.3, 0.9)), col: COL.red, w: 4, o: 0.95 * (1 - fr(E('करीब'), 0.3)), dash: '14 10', head: true },
    ] : []),
  ];

  const pA = projLL(c, ...ALEX), pG = projLL(c, ...GAUG), pB = projLL(c, ...BABYLON), pP = projLL(c, ...PERSEPOLIS), pD = projLL(c, ...DEATH);
  const fireO = (s39 && v >= E('Persepolis') + 0.2 ? fr(E('Persepolis') + 0.2, 0.4) : 0) * (v < E('करीब') ? 1 : 1 - fr(E('करीब'), 0.4));

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c08" dim={s38 && v >= D('ख़ज़ाने') ? 0.45 * fr(D('ख़ज़ाने'), 0.4) : 0}>
        <RegionLabel c={c} lon={30.6} lat={27.6} o={s35 && v >= A('Egypt') + 0.3 && v < A('शहर') - 0.3 ? fr(A('Egypt') + 0.4, 0.3) : 0} hi="Egypt" en="NO BATTLE" size={56} />
        <PlacePin c={c} lon={ALEX[0]} lat={ALEX[1]} o={s35 && v >= A('Alexandria') ? fr(A('Alexandria'), 0.2) : 0} hi="Alexandria" en="TODAY · EGYPT" size={44} side="r" col={COL.gold} />
        <PlacePin c={c} lon={GAUG[0]} lat={GAUG[1]} o={s36 && v < B('Darius') ? fr(B('Gaugamela'), 0.2) : 0} hi="Gaugamela" en="331 BC" size={42} side="r" col={COL.gold} />
        <RegionLabel c={c} lon={43.0} lat={36.12} o={s36 && v < B('Greek') - 0.2 ? fr(B('मैदान') - 0.2, 0.3) : 0} hi="खुला मैदान" en="AN OPEN PLAIN" size={40} />
        <RegionLabel c={c} lon={43.6} lat={32.6} o={s36 && v >= B('Iraq') ? fr(B('Iraq'), 0.3) * (1 - fr(B('Darius') - 0.2, 0.3)) : 0} hi="Iraq" en="TODAY" size={60} />
        {/* S36 → S37: the two armies on the plain, the Persian line, and the gap that opens in it */}
        {((s36 && v >= B('सिकंदर') - 0.2) || (s37 && v < Cc('Darius') + 1.2)) && (() => {
          const inMorph = s37 && v < Cc('Persian', 2) - 0.1;
          const lineO = (s36 ? fr(B('सिकंदर') - 0.2, 0.3) : inMorph ? 1 - clamp01(k14 * 3) : fr(Cc('Persian', 2) - 0.1, 0.3)) * (1 - fr(Cc('Darius') + 0.8, 0.3));
          const gold = projLL(c, G_LON, 36.52);
          return (<>
            {P_LINE.map(([lo, la], i) => {
              const side = i < 2 ? -1 : i > 2 ? 1 : 0, q = projLL(c, lo + side * 0.022 * gap, la);
              return <Phalanx key={i} x={q.x} y={q.y} s={1.15} o={lineO * (i === 2 ? 1 - gap : 1)} col={COL.persia} dir={-1} seed={i + 11} />;
            })}
            <Phalanx x={gold.x} y={gold.y} s={1.3} o={(s36 ? fr(B('सिकंदर'), 0.3) : inMorph ? 1 - clamp01(k14 * 3) : 1) * (1 - fr(Cc('Darius') + 0.8, 0.3))} lower={0.6} dir={-1} />
          </>);
        })()}
        {s37 && v >= Cc('दरार') && v < Cc('तीर') + 0.4 && (() => {
          const q = projLL(c, 43.42, 36.6);
          return <div style={{ position: 'absolute', left: q.x - 70, top: q.y - 60, width: 140, height: 90, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,70,60,0.6), transparent)', opacity: fr(Cc('दरार'), 0.3) * (1 - fr(Cc('तीर'), 0.4)), mixBlendMode: 'screen' }} />;
        })()}
        {s37 && v < morphAt && <MorphOver id="V14" c={c} k={k14} t={v} />}
        <PlacePin c={c} lon={BABYLON[0]} lat={BABYLON[1]} o={s38 && v < D('ख़ज़ाने') ? fr(D('Babylon'), 0.2) : 0} hi="Babylon" en="331 BC" size={44} side="r" col={COL.gold} />
        <PlacePin c={c} lon={SUSA[0]} lat={SUSA[1]} o={s38 && v >= D('Susa') ? fr(D('Susa'), 0.2) * (1 - fr(D('ख़ज़ाने') + 0.3, 0.3)) : 0} hi="Susa" en="THE TREASURY" size={44} side="r" col={COL.gold} />
        <PlacePin c={c} lon={PERSEPOLIS[0]} lat={PERSEPOLIS[1]} o={s39 && v < E('करीब') + 0.4 ? fr(E('Persepolis'), 0.2) * (1 - fr(E('करीब'), 0.4)) : 0} hi="Persepolis" en="330 BC" size={44} side="r" col={COL.gold} />
        <PlacePin c={c} lon={DEATH[0]} lat={DEATH[1]} o={s39 && v >= E('Darius') && v < E('करीब') + 0.4 ? fr(E('Darius'), 0.2) * (1 - fr(E('करीब'), 0.4)) : 0} hi="Darius मारा गया" en="PARTHIA · 330 BC" size={40} side="r" col={COL.red} />
      </Board2>

      <MapFire x={pP.x} y={pP.y} o={fireO} t={v} r={c.mpp > 1000 ? 40 : 110} />

      <Scrubber v={s39 ? 330 : 331} o={(s36 ? fr(B('तीन'), 0.25) * (1 - fr(B('Gaugamela') + 0.6, 0.3)) : 0) + (s39 ? fr(E('तीन'), 0.25) * (1 - fr(E('Persepolis') + 0.5, 0.3)) : 0)} from={345} to={325} />

      {/* ===== S35: Egypt, Alexandria ===== */}
      {s35 && v >= A('बिना') - 0.05 && v < A('शहर') - 0.2 && <Slam t={v} at={A('बिना')} out={A('शहर') - 0.3} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['Egypt: ', ['बिना लड़े', 'gold'], ' हार मानी']} size={88} /></Slam>}
      <Shot t={v} t0={shotAlex.t0} t1={shotAlex.t1} enter="popup" exit="fold" ax={pA.x} ay={pA.y} push={0.07} truck={0.6} fx="dust" fxAmt={0.5}
        layers={[{ src: SCN('32'), x: -40, y: -20, w: W + 80, depth: 6 }]} title={{ hi: 'Alexandria', en: "ALEXANDER'S NEW CITY · 331 BC", x: 80, y: 80, at: shotAlex.t0 + 0.3, size: 96 }} />
      <AiTag o={on(shotAlex) ? 1 : 0} text="ILLUSTRATION" />
      {s35 && v >= A('दूसरा') - 0.05 && <Tape t={v} at={A('दूसरा')} out={487.05} x={W / 2} y={H * 0.82} anchor="c" hi="आज: Egypt का दूसरा सबसे बड़ा शहर" en="TODAY: EGYPT'S SECOND-LARGEST CITY" size={56} />}

      {/* ===== S36: Gaugamela, the count ===== */}
      {s36 && v >= B('Greek') - 0.05 && v < clip13.t0 + 0.3 && <MiniCard x={W * 0.72} y={H * 0.3} t={v} at={B('Greek')} out={clip13.t0 + 0.2} hi="Greek लेखक" en="ARRIAN · PLUTARCH" rot={-4} />}
      <Clip T0={-1.5} t={v} t0={clip13.t0} t1={clip13.t1} src="alexander/veo/V13.mp4" enter="dive" exit="dive" ax={pG.x} ay={pG.y} />
      <AiTag o={on(clip13) ? 1 : 0} />
      {on(clip13) && <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0.0) 20%, rgba(0,0,0,0.55) 100%)' }} />}
      <BigNum v={v} at={B('दस')} out={B('पचास') - 0.1} x={W / 2} y={H * 0.36} num="10,00,000" hi="Greek लेखकों के मुताबिक़" col={COL.gold} strike={B('इतिहासकार')} />
      <BigNum v={v} at={B('पचास')} out={clip13.t1} x={W / 2} y={H * 0.36} num="50,000 – 1,00,000" hi="आज के इतिहासकार" col="#ffffff" size={150} />
      {s36 && v >= B('सिकंदर') && (() => {
        const pr = projLL(c, 43.42, 36.6), gd = projLL(c, G_LON, 36.52);
        return (<>
          <div style={{ position: 'absolute', left: pr.x, top: pr.y - 190, transform: 'translate(-50%, -50%)', textAlign: 'center', opacity: fr(B('सिकंदर'), 0.3), whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: NUM, fontSize: 70, color: '#ff8a80', textShadow: '0 4px 16px #000' }}>50,000 – 1,00,000</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 20, letterSpacing: 4, color: '#fff', textShadow: '0 2px 8px #000' }}>PERSIA · DARIUS</div>
          </div>
          <div style={{ position: 'absolute', left: gd.x, top: gd.y + 120, transform: `translate(-50%, -50%) scale(${back(fr(B('सैंतालीस'), 0.3))})`, textAlign: 'center', opacity: fr(B('सैंतालीस') - 0.05, 0.15), whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: NUM, fontSize: 96, color: COL.gold, textShadow: '0 4px 16px #000' }}>~47,000</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 20, letterSpacing: 4, color: '#fff', textShadow: '0 2px 8px #000' }}>ALEXANDER</div>
          </div>
        </>);
      })()}

      {/* ===== S37: scythed chariots (V14 morph), the gap, the arrow, Darius runs again ===== */}
      {s37 && v >= Cc('हँसिया') - 0.05 && v < morphAt && <Slam t={v} at={Cc('हँसिया')} out={morphAt} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['पहियों पर ', ['हँसिया', 'red'], ' लगे रथ']} size={84} /></Slam>}
      {v >= morphAt - 0.25 && v < morphAt + 0.4 && <AbsoluteFill style={{ opacity: fr(morphAt - 0.25, 0.2) }}><MorphStill id="V14" /></AbsoluteFill>}
      {V14M_READY && v >= morphAt && v < clip14.t0 + 0.1 && (
        <Sequence from={Math.round((morphAt + 1.5) * 30)} layout="none">
          <AbsoluteFill><OffthreadVideo src={staticFile('alexander/veo/V14-M.mp4')} muted playbackRate={7.9} style={{ width: W, height: H }} /></AbsoluteFill>
        </Sequence>
      )}
      <Clip T0={-1.5} t={v} t0={clip14.t0} t1={clip14.t1} src="alexander/veo/V14.mp4" enter={V14M_READY ? 'cut' : 'dive'} exit="dive" />
      <AiTag o={on(clip14) ? 1 : 0} />
      {on(clip14) && <Slam t={v} at={Cc('रास्ता')} out={clip14.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['कतारों ने ', ['रास्ता', 'gold'], ' दे दिया']} size={96} /></Slam>}
      {s37 && v >= Cc('दरार') - 0.05 && v < Cc('तीर') - 0.1 && <Slam t={v} at={Cc('दरार')} out={Cc('तीर') - 0.15} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['Persian कतार में ', ['दरार', 'red']]} size={88} /></Slam>}
      {s37 && v >= Cc('तीर') - 0.05 && v < Cc('Darius') - 0.1 && <Slam t={v} at={Cc('तीर')} out={Cc('Darius') - 0.15} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['सिकंदर: ', ['तीर की तरह', 'gold']]} size={88} /></Slam>}
      {s37 && (() => {
        const q = projLL(c, 43.45, 36.645);
        return <MapCard src={CUT('27')} asp={ASPX('27')} t={v} t0={Cc('Darius') - 0.1} t1={Cc('भाग') + 0.2} x={q.x + 260} bottom={q.y + 120} h={420} hi="Darius" en="RUNS AGAIN" bar={COL.persia} />;
      })()}
      {s37 && v >= Cc('भाग') - 0.05 && <Slam t={v} at={Cc('भाग')} out={514.8} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['Darius ', ['फिर से भागा', 'red']]} size={92} /></Slam>}

      {/* ===== S38: Babylon, Susa, the silver ===== */}
      <Shot t={v} t0={shotBab.t0} t1={shotBab.t1} enter="dive" exit="dive" ax={pB.x} ay={pB.y} push={0.1} truck={0.3} fx="dust" fxAmt={0.6}
        layers={[{ src: SCN('33'), x: -40, y: -20, w: W + 80, depth: 6 }]} title={{ hi: 'Babylon', en: 'OPENS ITS GATES', x: 80, y: 80, at: shotBab.t0 + 0.25, size: 96 }} />
      <AiTag o={on(shotBab) ? 1 : 0} text="ILLUSTRATION" />
      {s38 && v >= D('ख़ज़ाने') - 0.1 && (() => {
        // the silver: a pile that rises up out of the board at Susa and settles on the right
        const k = easeOut(fr(D('ख़ज़ाने') - 0.1, 0.7)), w = 780, h = w / ASPX('34');
        return (
          <div style={{ position: 'absolute', left: 1460 - w / 2, top: H - 40 - h + (1 - k) * 140, width: w, height: h, opacity: fr(D('ख़ज़ाने') - 0.1, 0.25) }}>
            <div style={{ position: 'absolute', left: w * 0.05, right: w * 0.05, bottom: -h * 0.04, height: h * 0.16, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.75), transparent)' }} />
            <Img src={staticFile(CUT('34'))} style={{ position: 'absolute', inset: 0, width: w, height: h, filter: 'contrast(1.05) brightness(1.05)' }} />
          </div>
        );
      })()}
      <AiTag o={s38 && v >= D('ख़ज़ाने') ? 1 : 0} text="ILLUSTRATION" />
      {s38 && v < D('इसे') + 0.3 && <MiniCard x={W * 0.27} y={H * 0.62} t={v} at={D('Greek')} out={D('इसे')} hi="Greek लेखकों के मुताबिक़" en="ARRIAN" rot={-3} />}
      <Count v={v} at={D('पचास')} to={50000} hi="Talent चाँदी" x={1460} y={H * 0.2} col="#ffe08a" out={D('इसे') - 0.1} />
      {s38 && v >= D('Athens') - 0.05 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: 'scale(1.45)', transformOrigin: '0 0' }}>
          <Bar v={v} at={D('Athens')} y={190} hi="Athens: एक साल की कमाई" val="~1,000 Talent" frac={0.02} col="#9fd3ff" />
          <Bar v={v} at={D('यानी')} y={300} hi="Susa का ख़ज़ाना" val="50,000 Talent" frac={1} col={COL.gold} dur={1.2} />
        </div>
      )}
      {s38 && v >= D('पचास', 2) - 0.05 && <Slam t={v} at={D('पचास', 2)} out={531.3} x={W * 0.32} y={H * 0.72} rot={-2}><Heavy parts={['Athens की ', ['50 साल', 'gold'], ' की कमाई']} size={70} /></Slam>}
      {s38 && v >= D('ख़ज़ाने', 2) - 0.05 && <Tape t={v} at={D('ख़ज़ाने', 2)} out={531.3} x={W * 0.3} y={H * 0.87} anchor="c" hi="= एक ख़ज़ाना" en="ONE TREASURY" size={54} />}

      {/* ===== S39: Persepolis burns, Darius dies, the empire ends ===== */}
      <Clip T0={-1.5} t={v} t0={clip15.t0} t1={clip15.t1} src="alexander/veo/V15.mp4" from={1.0} enter="dive" exit="dive" ax={pP.x} ay={pP.y} />
      <AiTag o={on(clip15) ? 1 : 0} />
      {on(clip15) && <Slam t={v} at={E('जलता')} out={clip15.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['Persepolis ', ['जला', 'red']]} size={110} /></Slam>}
      <Shot t={v} t0={shotDeath.t0} t1={shotDeath.t1} enter="popup" exit="fold" ax={pD.x} ay={pD.y} push={0.06} truck={0.5} fx="dust" fxAmt={0.4}
        layers={[{ src: SCN('35'), x: -40, y: -20, w: W + 80, depth: 6 }]} title={{ hi: 'Darius की मौत', en: 'KILLED BY HIS OWN SATRAP, BESSUS · 330 BC', x: 80, y: 80, at: shotDeath.t0 + 0.3, size: 84 }} />
      <AiTag o={on(shotDeath) ? 1 : 0} text="ILLUSTRATION" />
      {on(shotDeath) && <Slam t={v} at={E('Satrap')} out={shotDeath.t1} x={W * 0.62} y={H * 0.8} rot={-2}><Heavy parts={['अपने ही ', ['Satrap', 'red'], ' ने मारा']} size={84} /></Slam>}
      {s39 && v >= E('करीब') && v < E('ख़त्म') - 0.1 && <Tape t={v} at={E('करीब') + 0.2} out={E('ख़त्म') - 0.15} x={W / 2} y={H * 0.15} anchor="c" hi="Persian सल्तनत: ~550 → 330 ई.पू." en="THE ACHAEMENID EMPIRE · ~220 YEARS" size={58} bg={COL.persia} />}
      {s39 && v >= E('ख़त्म') - 0.05 && <Slam t={v} at={E('ख़त्म')} out={542.9} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['220 साल की सल्तनत · ', ['ख़त्म', 'red']]} size={96} /></Slam>}

      <Kick t={v} hits={[A('लड़े') + 0.2, A('Alexandria'), B('Gaugamela'), B('दस'), B('इतिहासकार'), B('सैंतालीस'), Cc('हँसिया'), Cc('दरार'), Cc('तीर'), Cc('भाग'), D('Babylon'), D('पचास'), D('पचास', 2), E('Persepolis'), E('मार'), E('ख़त्म')]} amt={0.3} />
    </AbsoluteFill>
  );
};
