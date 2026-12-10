import React from 'react';
import { AbsoluteFill } from 'remotion';
import { GEO, H, W } from '../geo';
import { COL, EN, clamp01, easeOut } from '../Kit';
import { MapCard } from '../Doc';
import { CamKey, KWords, Scrubber, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, indiaLine } from '../Shared';
import { wt } from './T';

/** Scenes 11–12 (VO 104.08 → 133.1): who wrote the record (Greek and Roman writers who praised Alexander), and if
 * even they praise Porus...; "next time someone says जो जीता वही सिकंदर"; every year here is BC and counts down. */
const A = (w: string, n = 1) => wt(11, w, n);
const B = (w: string, n = 1) => wt(12, w, n);

export const C01: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [104.08, 80.6, 25.3, 1250, 30],
    [A('साफ़') + 0.2, 79.5, 25.8, 1350, 30, 'lin'],
    [A('इस') + 0.25, 25.5, 38.9, 1400, 28, 'whip'],          // whip west: Greece and Rome, where the record was written
    [A('तारीफ़', 2) - 0.3, 26.0, 39.0, 1320, 28, 'lin'],
    [B('यक़ीन') + 0.35, 78.0, 23.0, 3300, 16, 'whip'],         // back to India
    [B('गिनती'), 78.5, 23.4, 3150, 17, 'lin'],
    [133.1, 78.6, 23.5, 3100, 17, 'lin'],
  ];
  const c = live(camAt(KEYS, v), v, [A('Greek'), A('Roman')]);
  const west = v < B('यक़ीन') + 0.2;
  const india = !west;
  // the five writers: three Greek (on "Greek"), two Roman (on "Roman")
  const tG = A('Greek'), tR = A('Roman');
  const cardsOut = A('जहाँ') - 0.1;     // the clippings clear on the turn, before Porus rises
  const cards: [string, string, number][] = [
    ['Arrian', 'GREEK · 2nd c. AD', tG], ['Plutarch', 'GREEK · c. 100 AD', tG + 0.12], ['Diodorus', 'GREEK · 1st c. BC', tG + 0.24],
    ['Curtius', 'ROMAN · 1st c. AD', tR], ['Justin', 'ROMAN · 2nd–3rd c. AD', tR + 0.12],
  ];
  const focus = v >= A('record') - 0.1 && v < cardsOut + 0.3 ? clamp01((v - A('record') + 0.1) / 0.2) * (1 - clamp01((v - cardsOut) / 0.3)) : 0;
  const porusOn = v >= A('Porus') - 0.15 && v < A('जाइए') + 0.1;
  const fills = [
    { rings: GEO.india, col: '#ffffff', o: india ? 0.28 * clamp01((v - B('भारत')) / 0.3) : 0, line: 0 },
  ];
  const lines = [...indiaLine(india && v > B('भारत') ? 1 : 0.6, india && v > B('भारत') ? 4 : 2.5)];
  // the BC ruler: 356 → 323 slides as "गिनती कम होती जाएगी"
  const yr = v < B('गिनती') ? 356 : 356 - 33 * easeOut((v - B('गिनती')) / 1.6);
  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c01" focus={focus + (porusOn ? 0.8 : 0)}>
        {west && (<>
          <PlacePin c={c} lon={23.73} lat={37.98} o={clamp01((v - tG) / 0.15)} hi="Greece" en="GREEK WRITERS" size={34} side="r" />
          <PlacePin c={c} lon={12.5} lat={41.9} o={clamp01((v - tR) / 0.15)} hi="Rome" en="ROMAN WRITERS" size={34} side="l" />
        </>)}
      </Board2>
      <KWords t={v} words={[['एक', A('एक')], ['बात', A('बात')], ['साफ़', A('साफ़')]]} y={H * 0.46} size={150} hl={[2]} out={A('इस')} />
      {/* the record: torn clippings, one per writer */}
      {cards.map(([n, en, at], i) => {
        const x = 300 + i * 330, y = H * 0.44 + (i % 2) * 40;
        return (
          <div key={n} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: 'scale(0.56)', transformOrigin: `${x}px ${y}px` }}>
            <MiniCard x={x} y={y} t={v} at={at} hi={n} en={en} out={cardsOut + i * 0.03} seed={40 + i} rot={-5 + i * 2.5} glow={v > A('तारीफ़') ? clamp01((v - A('तारीफ़')) / 0.3) : 0} />
          </div>
        );
      })}
      {v >= A('record') - 0.05 && v < cardsOut && <Tape t={v} at={A('record')} out={cardsOut} x={W / 2} y={150} anchor="c" hi="लिखा हुआ record" en="WHAT SURVIVES IN WRITING" size={56} />}
      <Slam t={v} at={A('तारीफ़')} out={cardsOut} x={W / 2} y={H * 0.82} rot={-2}><Heavy parts={['सिकंदर की ', ['तारीफ़', 'gold']]} size={96} /></Slam>
      {/* even they praise Porus */}
      {porusOn && <MapCard src={CUT('P01')} asp={ASPX('P01')} t={v} t0={A('Porus') - 0.1} t1={A('जाइए')} x={W * 0.28} bottom={H * 0.93} h={700} hi="पोरस" en="PORUS · PAURAVA KING" bar={COL.porus} />}
      <KWords t={v} words={[['वो', A('ये', 1) - 0.05], ['भी', A('भी')]]} x={W * 0.7} y={H * 0.33} size={110} out={A('जाइए')} />
      <KWords t={v} words={[['Porus', A('Porus')], ['की', A('की', 2)], ['तारीफ़', A('तारीफ़', 2)]]} x={W * 0.7} y={H * 0.53} size={120} hl={[0]} hlCol={COL.porus} out={A('जाइए')} />
      <KWords t={v} words={[['बात', A('बात', 2)], ['कितनी', A('कितनी')], ['बड़ी', A('बड़ी')]]} y={H * 0.5} size={170} hl={[2]} out={B('यक़ीन') + 0.15} />
      {/* the proverb, then it cracks on "actually" */}
      <KWords t={v} words={[['जो', B('जो')], ['जीता', B('जीता')], ['वही', B('वही')], ['सिकंदर', B('सिकंदर')]]} y={H * 0.42} size={150} hl={[3]} crack={B('actually')} out={B('actually') + 0.9} />
      {v >= B('actually') - 0.1 && v < B('यहाँ') && (
        <Slam t={v} at={B('क्या')} out={B('यहाँ')} x={W / 2} y={H * 0.72} rot={-2}><Heavy parts={['भारत में ', ['actually', 'gold'], ' क्या हुआ?']} size={84} /></Slam>
      )}
      {/* every year is BC (ईसा पूर्व) and the count goes down */}
      <Scrubber v={yr} o={clamp01((v - B('साल')) / 0.3)} from={360} to={320} />
      {v >= B('ईसा') && <Tape t={v} at={B('ईसा')} x={W / 2} y={H * 0.24} anchor="c" hi="ई.पू. = ईसा पूर्व" en="BC · BEFORE CHRIST" size={64} />}
      {v >= B('कम') - 0.1 && (
        <div style={{ position: 'absolute', left: W / 2, top: H * 0.58, transform: 'translate(-50%, -50%)', opacity: clamp01((v - B('कम') + 0.1) / 0.2), fontFamily: EN, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 2px 10px #000', whiteSpace: 'nowrap' }}>
          <Heavy parts={['356 → 323  ', ['कम', 'red']]} size={92} />
        </div>
      )}
      <Kick t={v} hits={[tG, tR, A('तारीफ़'), A('Porus'), B('सिकंदर'), B('actually')]} amt={0.3} />
    </AbsoluteFill>
  );
};
