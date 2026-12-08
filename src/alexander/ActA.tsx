import React from 'react';
import { AbsoluteFill } from 'remotion';
import { GEO, H, W, projLL } from './geo';
import { COL, HI, clamp01, easeOut } from './Kit';
import { MapCard } from './Doc';
import { CamKey, KWords, Phalanx, SourceCard, camAt, live } from './Nitish';
import { Heavy, Kick, Rip, Slam, Tape } from './FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, RegionLabel, Stamp, indiaLine, river } from './Shared';
import { AiTag } from './Kit';

/** Act A, VO 0 → 11.58 (shots 1–7): the payoff picture at frame 0, the proverb, the twist (India), one battle, the
 * army's nerve breaking, and the proof (Plutarch 62). Times are VO seconds (the edit runs on the VO here). */
const KEYS: CamKey[] = [
  [0, 74.75, 31.85, 265, 36],
  [3.14, 74.75, 31.85, 232, 38, 'lin'],          // slow push under the proverb
  [3.54, 80.0, 23.0, 3300, 14, 'whip'],           // whip out to India (12 f)
  [5.5, 79.6, 23.4, 3050, 14, 'lin'],
  [5.84, 74.95, 31.5, 160, 44, 'whip'],           // dive back to the Beas: the army
  [6.75, 74.95, 31.5, 132, 46, 'lin'],
  [6.77, 74.95, 31.47, 92, 48, 'hold'],           // hard cut tight on the crack
  [11.6, 74.95, 31.47, 80, 48, 'lin'],
];
const SHAKES = [4.44, 6.76];
// the gold army at the Beas: four phalanx blocks on the west bank, facing east (toward India)
const BLOCKS: [number, number][] = [[74.86, 31.62], [74.9, 31.5], [74.94, 31.38], [74.8, 31.44]];

export const ActA: React.FC<{ v: number }> = ({ v }) => {
  const c = live(camAt(KEYS, v), v, SHAKES);
  const india = v >= 3.2 && v < 5.9;
  const goldO = 0.5;
  const fills = [
    { rings: GEO.punjab_gold, col: COL.gold, o: india ? 0.45 : goldO, line: 0.9 },
    { rings: GEO.porus, col: COL.porus, o: india ? 0 : 0.55, line: 0.9 },
    // India flashes white on "भारत" (3.28), then keeps a soft white fill under its outline
    { rings: GEO.india, col: '#ffffff', o: v < 3.2 ? 0 : v < 5.9 ? 0.12 + 0.5 * (1 - clamp01((v - 3.28) / 0.6)) : 0, line: 0 },
  ];
  // India's official boundary, drawn as a line so it reads at every zoom
  const outline = v >= 3.2 && v < 5.9 ? indiaLine(1, 4) : indiaLine(0.55, 2.5, '12 8');
  const lines = [...outline, ...river('Jhelum', 1, 0.8), ...river('Chenab', 1, 0.6), ...river('Ravi', 1, 0.55), ...river('Beas', 1, 0.9, 6), ...river('Sutlej', 1, 0.5), ...river('Indus', 1, 0.6)];
  const crack = clamp01((v - 6.76) / 0.7);
  const beas = projLL(c, 74.62, 31.7);
  const card = v >= 7.6;
  const map = (
    <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="A" dim={card ? 0.55 * clamp01((v - 7.6) / 0.3) : 0} focus={v >= 1.2 && v < 3.14 ? clamp01((v - 1.2) / 0.15) : v >= 6.3 && v < 7.6 ? 0.7 * clamp01((v - 6.3) / 0.12) : 0}>
      {/* labels: the two rivers at frame 0 */}
      {!india && (v < 6.3) && (<>
        <RegionLabel c={c} lon={73.25} lat={32.95} o={1} hi="झेलम" en="JHELUM" size={34} col="#cfeaff" />
        <RegionLabel c={c} lon={75.35} lat={31.95} o={1} hi="ब्यास" en="BEAS" size={34} col="#cfeaff" />
        <RegionLabel c={c} lon={73.85} lat={32.25} o={v < 1.1 || v > 5.8 ? 0.9 : 0.6} hi="पोरस" en="PORUS" size={30} />
      </>)}
      {/* the army: gold blocks at the Beas, pikes lowered toward their own king (west); they crack on "टूट गया" */}
      {!india && BLOCKS.map(([lo, la], i) => {
        const p = projLL(c, lo, la);
        return <Phalanx key={i} x={p.x} y={p.y} s={0.9 * p.s * (200 / c.mpp) ** 0.55} lower={1} dir={-1} crack={crack} seed={i + 1} />;
      })}
      {/* Alexander is already half-risen at frame 0, behind his army */}
      {!india && v < 7.7 && <MapCard src={CUT('A01')} asp={ASPX('A01')} t={v} t0={-0.3} t1={3.0} x={beas.x - 150} bottom={beas.y + 30} h={470} hi="सिकंदर" en="ALEXANDER" bar={COL.gold} />}
      {/* India: its name on "भारत" */}
      {india && (() => { const p = projLL(c, 78.6, 22.5); return <Slam t={v} at={3.28} x={p.x} y={p.y} from={1.8}><div style={{ textAlign: 'center' }}><Heavy parts={['भारत']} size={150} /><div style={{ fontFamily: 'AXMont', fontWeight: 800, fontSize: 30, letterSpacing: 14, color: '#fff', textShadow: '0 3px 10px #000', marginTop: -10 }}>INDIA</div></div></Slam>; })()}
      {/* one battle: crossed swords stamp onto the Jhelum */}
      {india && (() => { const p = projLL(c, 73.72, 32.93); return (<>
        <Stamp x={p.x} y={p.y - 20} h={150} src={CUT('G03')} asp={ASPX('G03')} t={v} at={4.44} />
        <Tape t={v} at={4.62} x={p.x + 100} y={p.y - 10} hi="एक लड़ाई" en="JHELUM · 326 BC" size={58} />
      </>); })()}
      {v >= 5.84 && v < 7.7 && <PlacePin c={c} lon={74.98} lat={31.3} o={clamp01((v - 5.9) / 0.2)} hi="मक़दूनिया की सेना" en="ALEXANDER'S ARMY" size={30} side="c" />}
    </Board2>
  );
  // the proof: two small cards, then a paper tear into the source card
  const QUOTE: [string, number][] = [['इस', 10.5], ['लड़ाई', 10.6], ['ने', 10.7], ['मक़दूनियों', 10.8], ['की', 10.95], ['हिम्मत', 11.05], ['कुंद', 11.2], ['कर', 11.3], ['दी,', 11.4],
    ['और', 11.5], ['वे', 11.5], ['भारत', 11.5], ['में', 11.5], ['आगे', 11.5], ['बढ़ने', 11.5], ['से', 11.5], ['रुक', 11.5], ['गए।', 11.5]];
  const source = <>
    <SourceCard bg={v >= 9.7 ? <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="A2" credit={false} dim={0.35} focus={1} /> : null} t={v} at={9.7} author="Plutarch" work="Life of Alexander, 62" note="(सिकंदर के लगभग 420 साल बाद लिखा गया)" line={QUOTE} hl={[5, 6, 7, 8]} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', fontFamily: 'AXFell', fontStyle: 'italic', fontSize: 28, color: 'rgba(240,228,200,0.85)', opacity: clamp01((v - 10.6) / 0.3) }}>
      “this last battle with Porus took the edge off the courage of the Macedonians, and stayed their further progress into India.” (tr. B. Perrin, 1919)
    </div>
    <AiTag text="ILLUSTRATION" o={0.8} />
  </>;
  return (
    <AbsoluteFill>
      <Rip t={v} at={9.7} f={18} from={<AbsoluteFill>
        {map}
        {/* the proverb, word by word, "सिकंदर" in gold */}
        <KWords t={v} words={[['जो', 1.22], ['जीता', 1.42], ['वही', 2.02], ['सिकंदर', 2.26]]} hl={[3]} y={H * 0.5} size={168} out={3.12} />
        {/* "हौसला" types over the army, and on "टूट गया" it cracks and falls apart */}
        <KWords t={v} words={[['हौसला', 6.32]]} y={H * 0.36} size={210} crack={6.76} out={7.6} />
        <Slam t={v} at={6.78} out={7.5} x={W / 2} y={H * 0.66} rot={-3} from={1.7}><Heavy parts={[['टूट गया', 'red']]} size={150} glow="rgba(226,40,50,0.45)" /></Slam>
        <MiniCard x={W * 0.3} y={H * 0.5} t={v} at={7.68} hi="भारतीय लेखक" en="AN INDIAN WRITER" cross={9.06} />
        <MiniCard x={W * 0.7} y={H * 0.5} t={v} at={8.3} hi="Greek लेखक" en="A GREEK WRITER" tick={9.92} glow={clamp01((v - 9.58) / 0.2)} />
      </AbsoluteFill>} to={source} />
      <Kick t={v} hits={[2.26, 3.28, 6.76]} amt={0.4} />
    </AbsoluteFill>
  );
};
