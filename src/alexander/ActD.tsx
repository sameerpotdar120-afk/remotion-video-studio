import React from 'react';
import { AbsoluteFill } from 'remotion';
import { GEO, H, W, projLL } from './geo';
import { AiTag, CAPS, COL, clamp01, easeOut } from './Kit';
import { MapCard, MapBoard, Shade } from './Doc';
import { CamKey, KWords, Medal, MedalImg, Scrubber, Versus, camAt, live } from './Nitish';
import { Embers, FireGlow, Heavy, Kick, Slam } from './FX';
import { ASPX, Board2, CUT, PlacePin, RegionLabel, Stamp, cracks, indiaLine, wipeFill } from './Shared';

/** Act D, VO 50.94 → 67.5 (shots 25–29): Alexander dies (326 → 323), the gold breaks into colours; Seleucus against
 * Chandragupta Maurya, the treaty (the seal); Kabul to Kandahar go to the Maurya empire; the question. */
const KEYS: CamKey[] = [
  [50.94, 79.5, 28.6, 960, 28],
  [51.75, 52.0, 32.5, 3500, 18, 'io'],           // out to the whole empire, Greece to the Beas
  [52.75, 52.5, 32.3, 3350, 18, 'lin'],
  [53.0, 64.8, 36.0, 3300, 20, 'io'],            // Babylon to Pataliputra
  [54.3, 64.8, 36.0, 3200, 20, 'lin'],
  [56.5, 69.4, 31.4, 1450, 28, 'hold'],          // after the card: the Indus to Kandahar
  [61.06, 70.0, 31.0, 1320, 28, 'lin'],
  [64.9, 57.0, 30.5, 3600, 18, 'io'],            // the slow pull-out to the whole empire and India beyond
  [67.5, 57.0, 30.5, 3480, 18, 'lin'],
];
const SHAKES = [52.1, 55.25];

export const ActD: React.FC<{ v: number }> = ({ v }) => {
  const c = live(camAt(KEYS, v), v, SHAKES);
  const brk = clamp01((v - 52.0) / 0.5);              // the gold breaking into the successors
  const back2 = clamp01((v - 61.06) / 0.5);           // and back to the gold for the question
  const succ = (1 - back2) * brk;
  const S = GEO.successors;
  const fills = [
    { rings: GEO.nanda, col: COL.nanda, o: 0.5 * (1 - clamp01((v - 50.94) / 0.35)), line: 0.9 },
    { rings: GEO.empire, col: COL.gold, o: 0.5 * Math.max(1 - brk, back2) * clamp01((v - 50.9) / 0.35), line: 0.85 },
    { rings: S.cassander, col: COL.cassander, o: 0.5 * succ, line: 0.9 },
    { rings: S.lysimachus, col: COL.cassander, o: 0.5 * succ, line: 0.9 },
    { rings: S.ptolemy, col: COL.ptolemy, o: 0.5 * succ, line: 0.9 },
    { rings: S.seleucus, col: COL.seleucus, o: 0.5 * succ, line: 0.9 },
    // the Maurya empire, then Kabul and Kandahar flooding west across the Indus (56.72)
    { rings: GEO.maurya, col: COL.maurya, o: v < 56.5 ? 0 : 0.5 * (1 - back2), line: 0.9 },
    { ...wipeFill(GEO.parop, COL.maurya, v, 56.72, 71.5, 33.6, 0.7, 0.62, 9e5), o: v < 56.72 ? 0 : 0.62 * (1 - back2) },
    { ...wipeFill(GEO.arach, COL.maurya, v, 57.2, 70.8, 31.0, 0.7, 0.62, 9e5), o: v < 57.2 ? 0 : 0.62 * (1 - back2) },
    // the question: the biggest empire of its day (Persia) flashes under the gold, India glows beyond
    { rings: GEO.persia, col: COL.persia, o: 0.24 * clamp01((v - 62.8) / 0.3) * (1 - clamp01((v - 64.6) / 0.4)), line: 0 },
    { rings: GEO.india, col: '#ffffff', o: 0.2 * clamp01((v - 65.3) / 0.4), line: 0 },
  ];
  const lines = [
    ...indiaLine(v >= 65.3 ? 1 : 0.7, v >= 65.3 ? 4 : 2.5),
    ...cracks(43.0, 33.0, 7, 9, 3, v < 52.0 ? 0 : (v - 52.0) / 0.35, '#ffffff', 5).map((l) => ({ ...l, o: 1 - clamp01((v - 52.9) / 0.4) })),
  ];
  const babylon = projLL(c, 44.42, 32.54), patali = projLL(c, 85.14, 25.6);
  const card = v >= 54.3 && v < 56.55;
  const year = v < 51.0 ? 326 : v < 53.0 ? 326 - 3 * easeOut((v - 51.0) / 0.8) : 323 - 18 * easeOut((v - 53.0) / 0.6);
  const medO = clamp01((v - 50.94) / 0.25) * (1 - clamp01((v - 52.8) / 0.3));
  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="D" credit={!card} focus={v >= 65.1 ? 0.85 * clamp01((v - 65.1) / 0.15) : 0}>
        {v >= 51.9 && v < 54.3 && (<>
          <RegionLabel c={c} lon={50.5} lat={33.5} o={succ} hi="सेल्यूकस" en="SELEUCUS" size={40} />
          <RegionLabel c={c} lon={30.5} lat={27.0} o={succ} hi="टॉलेमी" en="PTOLEMY · EGYPT" size={34} />
          <RegionLabel c={c} lon={24.0} lat={41.0} o={succ} hi="मक़दूनिया" en="MACEDON" size={30} />
        </>)}
        {v >= 52.6 && v < 54.4 && (<>
          <MapCard src={CUT('S01')} asp={ASPX('S01')} t={v} t0={52.95} t1={54.2} x={babylon.x} bottom={babylon.y} h={380} hi="सेल्यूकस" en="SELEUCUS I" bar={COL.seleucus} />
          <MapCard src={CUT('C01')} asp={ASPX('C01')} t={v} t0={53.75} t1={54.2} x={patali.x} bottom={patali.y} h={380} hi="चंद्रगुप्त मौर्य" en="CHANDRAGUPTA MAURYA" bar={COL.maurya} />
        </>)}
        {v >= 56.5 && v < 61.4 && (<>
          <PlacePin c={c} lon={69.17} lat={34.53} o={clamp01((v - 56.72) / 0.2) * (1 - back2)} hi="Paropamisadae → आज Kabul" en="PAROPAMISADAE · TODAY KABUL" size={34} side="l" />
          <PlacePin c={c} lon={65.71} lat={31.61} o={clamp01((v - 57.38) / 0.2) * (1 - back2)} hi="Arachosia → आज Kandahar" en="ARACHOSIA · TODAY KANDAHAR" size={34} side="l" />
          <RegionLabel c={c} lon={76.5} lat={27.6} o={clamp01((v - 59.02) / 0.3) * (1 - back2)} hi="मौर्य साम्राज्य" en="MAURYA EMPIRE" size={64} />
          <RegionLabel c={c} lon={62.0} lat={35.6} o={clamp01((v - 56.8) / 0.3) * (1 - back2)} hi="सेल्यूकस का साम्राज्य" en="SELEUCID EMPIRE" size={32} />
        </>)}
        {v >= 61.5 && (<>
          <RegionLabel c={c} lon={45.0} lat={34.5} o={clamp01((v - 61.6) / 0.4) * (1 - clamp01((v - 65.0) / 0.3))} hi="सिकंदर का साम्राज्य" en="ALEXANDER'S EMPIRE · 323 BC" size={48} />
        </>)}
      </Board2>
      <Scrubber v={year} o={card || v > 60.9 ? 0 : clamp01((v - 50.94) / 0.25)} label={v > 51.6 && v < 52.9 ? 'सिकंदर की मौत' : v > 53.4 ? 'समझौता' : undefined} />
      {/* Alexander's medallion greys on "मरने" (12 f) */}
      <Medal x={130} y={140} r={84} o={medO} pop={clamp01((v - 50.94) / 0.3)} fillK={1} grey={clamp01((v - 51.48) / 0.4)} fill={<MedalImg src={CUT('A01')} asp={ASPX('A01')} zoom={1.25} dy={12} />} />
      {/* Seleucus against Chandragupta; the clay seal stamps the treaty on "समझौता" */}
      <Versus t={v} at={54.3} out={56.4} date="305 ई.पू." vsOut={55.22}
        l={{ src: CUT('S01'), asp: ASPX('S01'), hi: 'सेल्यूकस', en: 'SELEUCUS I', col: COL.seleucus, vAt: 99 }}
        r={{ src: CUT('C01'), asp: ASPX('C01'), hi: 'चंद्रगुप्त मौर्य', en: 'CHANDRAGUPTA MAURYA', col: COL.maurya, vAt: 99 }}
        mid={<>
          <Stamp x={W / 2} y={H / 2 - 10} h={240} src={CUT('G02')} asp={ASPX('G02')} t={v} at={55.22} />
          <Slam t={v} at={55.3} x={W / 2} y={H / 2 + 210} rot={-3}><Heavy parts={[['समझौता', 'gold']]} size={130} /></Slam>
        </>} />
      {card && <AiTag text="ILLUSTRATION" />}
      {v >= 52.95 && v < 54.3 && <AiTag text="ILLUSTRATION" />}
      {/* the question */}
      <KWords t={v} words={[['उसे', 65.18], ['भारत', 65.4], ['में', 65.78], ['आकर', 65.92]]} hl={[1]} hlFace="saffron" y={H * 0.38} size={150} />
      <KWords t={v} words={[['वापस', 66.28], ['क्यों', 66.68], ['मुड़ना', 66.82], ['पड़ा?', 67.12]]} hl={[1]} hlFace="gold" y={H * 0.62} size={150} />
      <Kick t={v} hits={[52.1, 55.22, 65.4, 66.68]} amt={0.33} />
    </AbsoluteFill>
  );
};

/** the title beat (edit 67.5 → 69.0, the VO holds): a hard cut with a kick to "सिकंदर और भारत" in metallic 3D type over
 * the dark Hindu Kush, fire light from below and embers; it burns out through a light leak into the notebook */
const TKEYS: CamKey[] = [[0, 70.6, 35.4, 150, 52], [1.5, 70.6, 35.5, 128, 54, 'lin']];
export const TitleBeat: React.FC<{ u: number }> = ({ u }) => {
  const c = camAt(TKEYS, u);
  const s1 = 1.12 - 0.12 * easeOut(clamp01(u * 30 / 6)) + 0.03 * u;
  const sw = clamp01((u - 0.25) / 0.7);
  const sub = clamp01((u - 0.35) * 30 / 8);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ filter: 'brightness(0.55) contrast(1.1)' }}>
        <MapBoard c={c} />
        <Shade c={c} v={0.7} />
      </AbsoluteFill>
      <FireGlow t={u} />
      <Embers t={u + 3} n={80} />
      <div style={{ position: 'absolute', left: W / 2, top: H * 0.46, transform: `translate(-50%, -50%) scale(${s1})`, textAlign: 'center', filter: u < 0.12 ? `blur(${((0.12 - u) * 80).toFixed(1)}px)` : undefined }}>
        <Heavy parts={[['सिकंदर', 'goldMetal'], [' और ', 'steel'], ['भारत', 'saffronMetal']]} size={214} depth={13} sweep={sw} glow="rgba(255,140,40,0.28)" extCol={[60, 40, 22]} />
        <div style={{ marginTop: 6, opacity: sub, letterSpacing: 18 * (1.4 - 0.4 * easeOut(sub)), fontFamily: CAPS, fontWeight: 700, fontSize: 36, color: 'rgba(255,236,210,0.92)', textShadow: '0 4px 18px #000' }}>ALEXANDER AND INDIA</div>
      </div>
      <Kick t={u} hits={[0]} amt={0.6} />
      <div style={{ position: 'absolute', left: 36, bottom: 22, fontFamily: 'AXMont', fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>हिंदूकुश · Hindu Kush · Sentinel-2 cloudless 2024 by EOX (CC BY 4.0)</div>
    </AbsoluteFill>
  );
};
