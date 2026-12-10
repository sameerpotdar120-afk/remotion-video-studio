import React from 'react';
import { AbsoluteFill } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, EN, HEAVY, back, clamp01, easeOut } from '../Kit';
import { Clip, LL, LineSpec, MapCard, Shot, Words, curve } from '../Doc';
import { CamKey, Flash, Scrubber, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, RegionLabel, SCN, indiaLine, river, wipeFill } from '../Shared';
import { Letter } from './C07';
import { wt } from './T';

/** Scenes 43–46 (VO 581.05 → 660.57): 327 BC over the Hindu Kush (V18) and down into the India of that time (today's
 * Pakistani Punjab and Khyber Pakhtunkhwa were part of it); the name India comes from the Sindhu (सिंधु → हिंदु →
 * Indos); Massaga in the Swat valley: an arrow in Alexander's ankle, the first wound on Indian soil, and the women who
 * took up their men's weapons and fought to the end; Taxila (तक्षशिला), Ambhi's old feud with Porus, his gifts and the
 * open road; Alexander's demand and Porus's answer: at my border, with my army. */
const A = (w: string, n = 1) => wt(43, w, n);
const B = (w: string, n = 1) => wt(44, w, n);
const C = (w: string, n = 1) => wt(45, w, n);
const D = (w: string, n = 1) => wt(46, w, n);

const MASSAGA: [number, number] = [71.95, 34.68];
const TAXILA: [number, number] = [72.83, 33.75];
const PORUS: [number, number] = [73.6, 32.35];
/** over the Hindu Kush: Bactra → the passes → the Kabul valley → down to the Indus */
const OVER = curve([[66.9, 36.76], [67.9, 35.9], [68.9, 35.2], [69.6, 34.6], [70.8, 34.3], [71.9, 34.1], [72.3, 33.95]], 14);
/** the north-west of the India of that time: today's Khyber Pakhtunkhwa and Pakistani Punjab (sketched) */
const NW = LL([[71.0, 36.9], [73.3, 36.9], [74.4, 35.6], [74.9, 33.2], [74.6, 31.0], [73.4, 29.6], [71.4, 28.8], [70.1, 29.6], [69.4, 31.4], [70.1, 32.6], [70.0, 33.6], [71.0, 34.2], [71.0, 35.2], [71.6, 36.0]]);
const ENVOY = curve([[72.83, 33.75], [73.1, 33.35], [73.35, 32.9], [73.6, 32.4]], 10);

/** one link of the name chain: a word, a small "who said it" line, and an arrow to the next */
const Link: React.FC<{ v: number; at: number; hi: string; en: string; col: string; arrow?: boolean }> = ({ v, at, hi, en, col, arrow }) => {
  const k = clamp01((v - at) / 0.25);
  return (
    <div style={{ display: 'flex', alignItems: 'center', opacity: k, transform: `translateY(${(1 - easeOut(k)) * 24}px) scale(${0.85 + 0.15 * back(k)})` }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 96, lineHeight: 1.05, color: col, textShadow: '0 4px 0 #15120c, 0 10px 30px rgba(0,0,0,0.95)', whiteSpace: 'nowrap' }}>{hi}</div>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 20, letterSpacing: 5, color: 'rgba(255,255,255,0.85)', textShadow: '0 2px 8px #000' }}>{en}</div>
      </div>
      {arrow && <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 64, color: 'rgba(255,255,255,0.75)', margin: '0 26px', textShadow: '0 4px 14px #000' }}>→</div>}
    </div>
  );
};

export const C10: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [581.05, 66.96, 39.5, 270, 36],
    [A('सत्ताईस'), 69.4, 35.6, 1500, 28, 'whip'],                     // 327 BC: the Hindu Kush
    [A('Hindu') - 0.2, 69.3, 35.5, 1400, 28, 'lin'],
    [A('भारत') - 0.3, 71.6, 33.9, 1100, 28, 'io'],                     // (under V18) down to the Indus
    [A('उतरता') + 0.3, 71.8, 33.8, 1050, 28, 'lin'],
    [A('Pakistan') - 0.2, 72.4, 32.4, 2100, 24, 'io'],                 // today's Punjab and KP
    [A('ये') + 0.2, 74.5, 31.0, 3000, 22, 'io'],                       // the India of that time
    [A('मज़ेदार'), 74.6, 30.8, 2900, 22, 'lin'],
    [A('सिंधु') - 0.2, 71.2, 31.2, 2300, 24, 'io'],                    // the Sindhu
    [601.97, 71.0, 31.0, 2250, 24, 'lin'],
    [B('झटका'), 71.9, 34.4, 900, 30, 'io'],
    [B('Swat') + 0.2, MASSAGA[0] - 0.05, 34.6, 300, 36, 'io'],          // the Swat valley: Massaga
    [B('Massaga') + 0.3, MASSAGA[0] - 0.05, 34.6, 280, 36, 'lin'],
    [B('सोचिए'), MASSAGA[0] - 0.05, 34.6, 270, 36, 'lin'],
    [B('Diodorus'), MASSAGA[0] - 0.02, 34.62, 320, 34, 'io'],
    [624.77, MASSAGA[0] - 0.02, 34.62, 300, 34, 'lin'],
    [C('Taxila') + 0.2, TAXILA[0], 33.65, 260, 36, 'io'],              // Taxila
    [C('यहाँ') + 0.2, TAXILA[0], 33.65, 250, 36, 'lin'],
    [C('Jhelum') + 0.6, 73.25, 33.05, 900, 30, 'io'],                  // Taxila and Porus across the Jhelum
    [C('तोहफ़े') - 0.2, 73.2, 33.1, 860, 30, 'lin'],
    [C('भारत'), TAXILA[0] + 0.05, 33.6, 330, 34, 'io'],                // (under the gifts) back on Taxila
    [D('Porus') - 0.2, 73.25, 33.05, 800, 30, 'io'],                   // the message to Porus
    [D('Porus', 2) + 0.3, PORUS[0], 32.45, 300, 36, 'io'],
    [660.57, PORUS[0], 32.45, 280, 36, 'lin'],
  ];
  const c = live(camAt(KEYS, v), v, [A('सत्ताईस'), B('झटका'), B('टख़ने')], 1);
  const s43 = v < 602.87, s44 = v >= 602.87 && v < 624.77, s45 = v >= 624.77 && v < 648.23, s46 = v >= 648.23;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;

  const clip18 = { t0: A('पहाड़') - 0.1, t1: A('भारत') - 0.2 };
  const shotM = { t0: B('यहाँ') - 0.1, t1: B('टख़ने') - 0.05 };
  const shotAnkle = { t0: B('टख़ने') - 0.05, t1: B('सोचिए') - 0.05 };
  const shotW = { t0: B('औरतों') - 0.1, t1: 625.3 };
  const shotT = { t0: C('तक्षशिला') - 0.1, t1: C('यहाँ') - 0.1 };
  const shotG = { t0: C('तोहफ़े') - 0.1, t1: C('भारत') - 0.1 };
  const shotP = { t0: D('Porus', 2) - 0.1, t1: 660.45 };
  const pM = projLL(c, ...MASSAGA), pT = projLL(c, ...TAXILA), pP = projLL(c, ...PORUS);
  const bharatO = s43 && v >= A('ये') - 0.1 ? 0.36 * fr(A('ये') - 0.1, 0.6) * (1 - fr(A('सिंधु') - 0.3, 0.5)) : 0;

  const fills = [
    { ...wipeFill(GEO.india, '#ff9933', v, A('ये') - 0.1, 77, 26, 0.9, 0.36, 3.2e6), o: bharatO, grp: 'bharat' },
    { ...wipeFill(NW, '#ff9933', v, A('ये') - 0.1, 72.5, 33, 0.9, 0.36, 1.6e6), o: bharatO, line: 0, grp: 'bharat' },
    { rings: GEO.porus, col: COL.porus, o: s45 && v >= C('Porus') - 0.1 && v < C('तोहफ़े') ? 0.4 * fr(C('Porus') - 0.1, 0.5) * (1 - fr(C('तोहफ़े') - 0.4, 0.3)) : 0, line: 0.9 },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(0.7, 3),
    ...(s43 && v >= A('Hindu') - 0.2 && v < A('Pakistan') ? [{ ring: OVER, f: v < clip18.t0 ? 0.42 * easeOut(fr(A('Hindu') - 0.2, 0.9)) : 0.42 + 0.58 * easeOut(fr(clip18.t1, 1.0)), col: '#ffffff', w: 7, o: 1 - fr(A('Pakistan') - 0.4, 0.3), head: true, glow: true }] : []),
    ...(s43 && v >= A('सिंधु') - 0.3 ? river('Indus', fr(A('सिंधु') - 0.3, 1.0), 1, 9, '#7fd0ff') : []),
    ...(s45 && v >= C('Jhelum') - 0.1 && v < C('तोहफ़े') ? river('Jhelum', fr(C('Jhelum') - 0.1, 0.7), 1 - fr(C('तोहफ़े') - 0.4, 0.3), 6, '#7fd0ff') : []),
    ...(s45 && v >= C('दुश्मनी') - 0.1 && v < C('तोहफ़े') ? [{ ring: curve([TAXILA, PORUS], 8), f: easeOut(fr(C('दुश्मनी') - 0.1, 0.4)), col: COL.red, w: 6, o: 1 - fr(C('तोहफ़े') - 0.4, 0.3), dash: '6 10' }] : []),
    ...(s46 && v >= D('संदेश') - 0.1 && v < D('Porus', 2) ? [{ ring: ENVOY, f: easeOut(fr(D('संदेश') - 0.1, 1.2)), col: COL.gold, w: 6, o: 1, dash: '14 10', head: true }] : []),
  ];

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c10">
        <RegionLabel c={c} lon={70.2} lat={35.9} o={s43 && v < A('Pakistan') ? fr(A('Hindu'), 0.3) * (1 - fr(A('Pakistan') - 0.4, 0.3)) : 0} hi="Hindu Kush" en="THE MOUNTAINS" size={56} />
        <RegionLabel c={c} lon={72.6} lat={31.2} o={s43 && v >= A('Punjab') - 0.1 && v < A('मज़ेदार') ? fr(A('Punjab'), 0.3) * (1 - fr(A('मज़ेदार') - 0.3, 0.3)) : 0} hi="Punjab" en="TODAY: PAKISTAN" size={50} />
        <RegionLabel c={c} lon={71.6} lat={34.6} o={s43 && v >= A('Khyber') - 0.1 && v < A('मज़ेदार') ? fr(A('Khyber'), 0.3) * (1 - fr(A('मज़ेदार') - 0.3, 0.3)) : 0} hi="Khyber Pakhtunkhwa" en="TODAY: PAKISTAN" size={44} />
        <RegionLabel c={c} lon={77.5} lat={24.0} o={bharatO > 0 ? fr(A('भारत', 2), 0.3) * (bharatO / 0.36) : 0} hi="उस time का भारत" en="INDIA, 327 BC" size={64} col="#FFD9A0" />
        <RegionLabel c={c} lon={71.9} lat={35.15} o={s44 && v >= B('Swat') - 0.1 && v < B('यहाँ') ? fr(B('Swat'), 0.3) * (1 - fr(B('यहाँ') - 0.3, 0.3)) : 0} hi="Swat घाटी" en="SWAT VALLEY" size={46} />
        <PlacePin c={c} lon={MASSAGA[0]} lat={MASSAGA[1]} o={s44 && v >= B('Massaga') - 0.1 ? fr(B('Massaga') - 0.1, 0.2) : 0} hi="Massaga" en="ASSAKENOI FORT · 327 BC" size={44} side="r" col={COL.gold} />
        {s44 && v >= B('सोचिए') && v < B('Diodorus') && (() => {
          const k = (v - B('सोचिए')) % 1.1 / 1.1;
          return <div style={{ position: 'absolute', left: pM.x - 30 - 90 * k, top: pM.y - 30 - 90 * k, width: 60 + 180 * k, height: 60 + 180 * k, borderRadius: '50%', border: `5px solid ${COL.red}`, opacity: (1 - k) * 0.9 * (1 - fr(B('Diodorus') - 0.3, 0.3)) }} />;
        })()}
        <PlacePin c={c} lon={TAXILA[0]} lat={TAXILA[1]} o={(s45 || s46) && v < D('Porus', 2) ? fr(C('Taxila'), 0.2) : 0} hi="तक्षशिला" en="TAXILA" size={46} side="r" col={COL.gold} />
        <PlacePin c={c} lon={PORUS[0]} lat={PORUS[1]} o={(s45 && v >= C('Porus') - 0.1) || s46 ? fr(s45 ? C('Porus') - 0.1 : 648.0, 0.2) * (s46 && v >= D('Porus', 2) ? 1 - fr(D('Porus', 2), 0.3) : 1) : 0} hi="Porus" en="PAURAVA KINGDOM" size={46} side="r" col={COL.porus} />
      </Board2>

      <Scrubber v={327} o={s43 ? fr(A('तीन'), 0.25) * (1 - fr(A('Hindu') + 0.3, 0.3)) : 0} from={345} to={320} />

      {/* ===== S43: over the Hindu Kush, into India; the name India ===== */}
      <Clip T0={-1.5} t={v} t0={clip18.t0} t1={clip18.t1} src="alexander/veo/V18.mp4" from={0.5} enter="dive" exit="dive" />
      <AiTag o={on(clip18) ? 1 : 0} />
      {on(clip18) && <Slam t={v} at={A('पार')} out={clip18.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['Hindu Kush ', ['पार', 'steel']]} size={100} /></Slam>}
      {s43 && v >= A('उतरता') - 0.05 && v < A('Pakistan') - 0.1 && <Slam t={v} at={A('उतरता')} out={A('Pakistan') - 0.15} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['अब ', ['भारत', 'saffron'], ' में']} size={100} /></Slam>}
      {s43 && v >= A('हिस्सा') - 0.05 && v < A('मज़ेदार') && <Slam t={v} at={A('हिस्सा')} out={A('मज़ेदार') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['ये सब ', ['भारत', 'saffron'], ' का हिस्सा']} size={92} /></Slam>}
      {s43 && v >= A('India') - 0.05 && v < A('सिंधु') + 0.2 && <Tape t={v} at={A('India')} out={A('सिंधु') + 0.1} x={W / 2} y={H * 0.15} anchor="c" hi="India नाम कहाँ से आया?" en="WHERE THE NAME COMES FROM" size={60} />}
      {s43 && v >= A('सिंधु') - 0.05 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.1, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: 1 - fr(602.75, 0.12) }}>
          <Link v={v} at={A('सिंधु')} hi="सिंधु" en="THE RIVER" col="#9fdcff" arrow={v >= A('Persian') - 0.1} />
          {v >= A('Persian') - 0.1 && <Link v={v} at={A('हिंदु')} hi="हिंदु" en="IN PERSIAN" col="#ffffff" arrow={v >= A('Greeks') - 0.1} />}
          {v >= A('Greeks') - 0.1 && <Link v={v} at={A('Indos')} hi="Indos" en="IN GREEK" col="#ffffff" arrow={v >= A('Indos') + 0.12} />}
          {v >= A('Indos') + 0.12 && <Link v={v} at={A('Indos') + 0.15} hi="India" en="TODAY" col={COL.gold} />}
        </div>
      )}

      {/* ===== S44: Massaga ===== */}
      {s44 && v >= B('पहला') - 0.05 && v < B('Swat') && <Slam t={v} at={B('पहला')} out={B('Swat') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['पहला ', ['झटका', 'red']]} size={110} /></Slam>}
      <Shot t={v} t0={shotM.t0} t1={shotM.t1} enter="popup" exit="cut" ax={pM.x} ay={pM.y} push={0.07} truck={0.6} fx="dust" fxAmt={0.8}
        layers={[{ src: SCN('36'), x: -40, y: -20, w: W + 80, depth: 6 }]} title={{ hi: 'Massaga', en: 'THE ASSAKENOI FORT · SWAT', x: 80, y: 80, at: shotM.t0 + 0.3, size: 96 }} />
      {on(shotM) && <Slam t={v} at={B('तीर')} out={shotM.t1} x={W * 0.66} y={H * 0.8} rot={-2}><Heavy parts={['एक ', ['तीर', 'red']]} size={100} /></Slam>}
      <Shot t={v} t0={shotAnkle.t0} t1={shotAnkle.t1} enter="cut" exit="fold" ax={pM.x} ay={pM.y} push={0.12} truck={0.3}
        layers={[{ src: SCN('38'), x: -40, y: -20, w: W + 80, depth: 6 }]} />
      <Flash t={v} at={shotAnkle.t0} peak={0.6} />
      {on(shotAnkle) && <Slam t={v} at={B('टख़ने')} out={shotAnkle.t1} x={W * 0.3} y={H * 0.2} rot={-3}><Heavy parts={['सिकंदर के ', ['टख़ने', 'red'], ' में']} size={96} /></Slam>}
      <AiTag o={on(shotM) || on(shotAnkle) || on(shotW) ? 1 : 0} text="ILLUSTRATION" />
      {s44 && v >= B('भारत', 2) - 0.05 && v < B('Diodorus') - 0.1 && <Slam t={v} at={B('भारत', 2)} out={B('Diodorus') - 0.15} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['भारत की ज़मीन पर ', ['पहला घाव', 'red']]} size={92} /></Slam>}
      {s44 && v >= B('Diodorus') - 0.05 && v < shotW.t0 + 0.3 && <MiniCard x={W * 0.7} y={H * 0.3} t={v} at={B('Diodorus')} out={shotW.t0 + 0.2} hi="Diodorus लिखते हैं" en="DIODORUS SICULUS · BOOK 17" rot={-4} />}
      {s44 && v >= B('आदमी') - 0.05 && v < shotW.t0 && <Slam t={v} at={B('आदमी')} out={shotW.t0 - 0.05} x={W * 0.36} y={H * 0.72} rot={-2}><Heavy parts={['आदमी ', ['गिरने लगे', 'steel']]} size={84} /></Slam>}
      <Shot t={v} t0={shotW.t0} t1={shotW.t1} enter="popup" exit="fold" ax={pM.x} ay={pM.y} push={0.06} truck={0.8} fx="dust" fxAmt={0.9}
        layers={[
          { src: SCN('36'), x: -60, y: -30, w: W + 120, depth: 6, filter: 'brightness(0.8) contrast(1.05)' },
          { src: CUT('37'), x: W / 2 - (840 * ASPX('37')) / 2, y: H - 840 + 40, w: 840 * ASPX('37'), depth: 50 },
        ]} title={{ hi: 'Massaga की औरतें', en: 'THEY TOOK UP THE WEAPONS', x: 80, y: 80, at: shotW.t0 + 0.3, size: 84 }} />
      {on(shotW) && <Slam t={v} at={B('आख़िर')} out={shotW.t1} x={W * 0.66} y={H * 0.16} rot={-2}><Heavy parts={['आख़िर तक ', ['लड़ीं', 'gold']]} size={104} /></Slam>}

      {/* ===== S45: Taxila, Ambhi ===== */}
      <Shot t={v} t0={shotT.t0} t1={shotT.t1} enter="dive" exit="fold" ax={pT.x} ay={pT.y} push={0.08} truck={0.6} fx="dust" fxAmt={0.4}
        layers={[{ src: SCN('40'), x: -40, y: -20, w: W + 80, depth: 6 }]} title={{ hi: 'तक्षशिला', en: 'TAXILA · 326 BC', x: 80, y: 80, at: shotT.t0 + 0.3, size: 100 }} />
      <AiTag o={on(shotT) || on(shotG) ? 1 : 0} text="ILLUSTRATION" />
      {on(shotT) && <Tape t={v} at={C('दुनिया')} out={shotT.t1} x={W / 2} y={H * 0.84} anchor="c" hi="परंपरा में: दुनिया के सबसे पुराने विद्या-केंद्रों में" en="BY TRADITION, ONE OF THE WORLD'S OLDEST CENTRES OF LEARNING" size={52} />}
      {s45 && <MapCard src={CUT('39')} asp={ASPX('39')} t={v} t0={C('Ambhi') - 0.1} t1={C('तोहफ़े') - 0.3} x={pT.x - 300} bottom={pT.y + 300} h={520} hi="आम्भी" en="KING OF TAXILA" bar={COL.gold} />}
      {s45 && <MapCard src={CUT('P01')} asp={ASPX('P01')} t={v} t0={C('Porus') - 0.1} t1={C('तोहफ़े') - 0.3} x={pP.x + 300} bottom={pP.y + 220} h={520} hi="पोरस" en="PORUS · ACROSS THE JHELUM" bar={COL.porus} />}
      {s45 && v >= C('दुश्मनी') - 0.05 && v < C('दुश्मन', 2) - 0.1 && <Slam t={v} at={C('दुश्मनी')} out={C('दुश्मन', 2) - 0.15} x={W / 2} y={H * 0.14} rot={-2}><Heavy parts={['पुरानी ', ['दुश्मनी', 'red']]} size={100} /></Slam>}
      {s45 && v >= C('दुश्मन', 2) - 0.05 && v < C('तोहफ़े') - 0.2 && <Slam t={v} at={C('दुश्मन', 2)} out={C('तोहफ़े') - 0.25} x={W / 2} y={H * 0.14} rot={-2}><Heavy parts={['दुश्मन का दुश्मन = ', ['दोस्त', 'gold']]} size={92} /></Slam>}
      <Shot t={v} t0={shotG.t0} t1={shotG.t1} enter="popup" exit="fold" ax={pT.x} ay={pT.y} push={0.06} truck={1.0} fx="dust" fxAmt={0.7}
        layers={[{ src: SCN('41'), x: -40, y: -20, w: W + 80, depth: 6 }]} title={{ hi: 'तोहफ़े, और रास्ता', en: "AMBHI'S GIFTS REACH ALEXANDER", x: 80, y: 80, at: shotG.t0 + 0.3, size: 84 }} />
      {s45 && <MapCard src={CUT('39')} asp={ASPX('39')} t={v} t0={C('भारत') + 0.1} t1={647.9} x={pT.x - 320} bottom={pT.y + 300} h={520} hi="आम्भी" en="AMBHI" bar="#6b6f76" imgFilter="grayscale(1) contrast(1.05) brightness(0.85)" />}
      {s45 && v >= C('याद') - 0.05 && <Tape t={v} at={C('याद')} out={648.1} x={W * 0.64} y={H * 0.2} anchor="c" hi="इतिहास में: अच्छे शब्दों में याद नहीं" en="HISTORY DOES NOT REMEMBER HIM KINDLY" size={54} bg="#3a3d42" />}

      {/* ===== S46: the demand, and Porus's answer ===== */}
      <Letter v={v} at={D('भेजता') + 0.2} out={D('Porus', 2) - 0.2} x={W * 0.36} y={H * 0.3} rot={-2} head="ALEXANDER WRITES" col="#8a5a12" seed={41}
        lines={[['आकर मुझे नज़राना दो,', D('आकर')], ['और मेरे सामने झुको।', D('मेरे')]]} />
      <Shot t={v} t0={shotP.t0} t1={shotP.t1} enter="popup" exit="fold" ax={pP.x} ay={pP.y} push={0.05} truck={0.5}
        layers={[
          { src: SCN('42'), x: -40, y: -20, w: W + 80, depth: 6 },
          { src: CUT('43'), x: -120, y: H - 900 + 120, w: 900 * ASPX('43'), depth: 60, filter: 'brightness(0.8)' },
        ]} title={{ hi: 'Porus का जवाब', en: "PORUS'S ANSWER", x: 80, y: 70, at: shotP.t0 + 0.3, size: 84 }} />
      <AiTag o={on(shotP) ? 1 : 0} text="ILLUSTRATION" />
      {on(shotP) && <Words t={v} y={H * 0.62} size={84} words={[['मैं', D('मैं')], ['आपसे', D('आपसे')], ['ज़रूर', D('ज़रूर')], ['मिलूँगा।', D('मिलूँगा')]]} hl={[2]} out={D('अपनी') - 0.1} />}
      {on(shotP) && v >= D('अपनी') - 0.05 && <Words t={v} y={H * 0.62} size={92} words={[['अपनी', D('अपनी')], ['सरहद', D('सरहद')], ['पर।', D('पर')]]} hl={[1]} hlCol={COL.gold} out={D('अपनी', 2) - 0.1} />}
      {on(shotP) && v >= D('अपनी', 2) - 0.05 && <Slam t={v} at={D('अपनी', 2)} out={shotP.t1} x={W / 2} y={H * 0.66} rot={-2}><Heavy parts={['और अपनी ', ['सेना के साथ', 'gold']]} size={100} /></Slam>}

      <Kick t={v} hits={[A('सत्ताईस'), A('पार'), A('उतरता'), A('हिस्सा'), A('सिंधु'), A('हिंदु'), A('Indos'), B('झटका'), B('Massaga'), B('टख़ने'), B('पहला', 2), B('लड़ीं'), C('Taxila'), C('दुश्मनी'), C('तोहफ़े'), D('संदेश'), D('सरहद'), D('सेना')]} amt={0.3} />
    </AbsoluteFill>
  );
};
