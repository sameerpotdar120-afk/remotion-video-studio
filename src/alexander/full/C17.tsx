import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, EN, HAND, HEAVY, NUM, back, clamp01, easeOut } from '../Kit';
import { Clip, LineSpec, MapCard, Shot, curve } from '../Doc';
import { CamKey, KWords, Scrubber, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, RegionLabel, SCN, Stamp, indiaLine, river, wipeFill } from '../Shared';
import { MORPH_CAM, MorphOver, MorphStill } from './Morphs';
import { Count } from './C05';
import { wt } from './T';

/** Scenes 78–82 (VO 1199.82 → 1276.08): Strabo: the land west of the Indus (Kabul, Kandahar, Baluchistan) to the
 * Mauryas for 500 elephants (V30); the Hindu Kush, once Alexander's border, now an Indian empire's; Megasthenes in
 * Pataliputra: ~14 km long, 570 towers, 64 gates (76, 77, V31); 301 BC, the same elephants decide Ipsus (V32 morph);
 * the close: the notebook's "जो जीता वही सिकंदर" answered, and the question for the comments. */
const A = (w: string, n = 1) => wt(78, w, n);
const B = (w: string, n = 1) => wt(79, w, n);
const C = (w: string, n = 1) => wt(80, w, n);
const D = (w: string, n = 1) => wt(81, w, n);
const E = (w: string, n = 1) => wt(82, w, n);

const V32M_READY = false;
const [M_LON, M_LAT, M_MPP, M_TILT] = MORPH_CAM.V32;
const PAT: [number, number] = [85.14, 25.6];
const IPSUS: [number, number] = [30.97, 38.67];
// Gedrosia/Baluchistan, sketched (the treaty's southern part)
const BALUCH: [number, number][][] = [[[61.6, 25.2], [66.5, 25.3], [68.2, 26.0], [68.0, 28.4], [67.0, 30.0], [64.5, 29.9], [62.0, 29.2], [61.0, 27.0]]];
const toRings = (rs: [number, number][][]) => rs.map((r) => r.map(([lo, la]) => [lo * 20037508.34 / 180, Math.log(Math.tan((90 + la) * Math.PI / 360)) * 6378137] as [number, number]));

export const C17: React.FC<{ v: number }> = ({ v }) => {
  const clip30 = { t0: A('बदले') - 0.1, t1: 1212.2 };
  const shotP = { t0: B('Pataliputra') - 0.1, t1: B('लकड़ी') - 0.1 };
  const clip31 = { t0: shotP.t1, t1: 1232.45 };
  const morphAt = C('Seleucus') + 0.15;
  const clip32 = { t0: V32M_READY ? morphAt + 1.0 : morphAt, t1: C('यानी') - 0.1 };
  const book = { t0: 1251.55, t1: D('जिस') - 0.1 };
  const qa = v >= 1267.22;

  const KEYS: CamKey[] = [
    [1199.82, 72.0, 29.0, 1950, 26],
    [A('Seleucus'), 67.5, 31.0, 1700, 28, 'io'],                            // west of the Indus
    [A('Maurya'), 69.0, 30.0, 1900, 26, 'io'],
    [1212.28, 72.0, 30.5, 2700, 24, 'io'],
    [B('Hindu') + 0.2, 70.6, 35.2, 900, 32, 'io'],                           // the Hindu Kush
    [B('भारत') - 0.3, 74.0, 30.0, 2600, 24, 'io'],
    [B('Megasthenes') + 0.2, PAT[0], PAT[1], 320, 40, 'io'],                 // Pataliputra
    [1232.45, PAT[0], PAT[1], 300, 40, 'lin'],
    [C('तीन') - 0.4, 50.0, 33.0, 5200, 22, 'whip'],                          // west, across the whole map
    [morphAt - 0.6, M_LON, M_LAT, M_MPP, M_TILT, 'io'],                      // the morph frame: Anatolia
    [morphAt, M_LON, M_LAT, M_MPP, M_TILT, 'hold'],
    [C('यानी'), 40.0, 35.5, 3000, 24, 'io'],                                 // (under V32) the successors
    [1251.46, 41.0, 35.0, 2900, 24, 'lin'],
    [D('जिस') - 0.2, 56.0, 32.0, 4300, 22, 'io'],                           // the close: the whole map
    [D('हौसला') - 0.2, 72.0, 28.0, 2600, 26, 'io'],
    [1267.22, 70.0, 29.0, 3000, 24, 'io'],
    [1277.3, 70.0, 29.0, 2950, 24, 'lin'],
  ];
  const still = v >= morphAt - 0.8 && v < morphAt + 0.5;
  const c = live(camAt(KEYS, v), v, [C('फ़ैसला', 2), D('टूटा')], still ? 0 : 1);
  const s78 = v < 1212.28, s79 = v >= 1212.28 && v < 1232.52, s80 = v >= 1232.52 && v < 1251.46, s81 = v >= 1251.46 && v < 1267.22;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;
  const P = (ll: [number, number]) => projLL(c, ll[0], ll[1]);
  const kM = clamp01((v - (C('तीन') - 0.2)) / (morphAt - 0.6 - (C('तीन') - 0.2)));
  const treatyOn = (s78 && v >= A('ज़मीन') - 0.1) || s79 ? 1 : 0;
  const late = v >= C('यानी') - 0.1 && v < 1251.46;

  const fills = [
    { rings: GEO.maurya, col: COL.maurya, o: s79 || (s78 && v >= A('Maurya') - 0.1) ? 0.45 * (s78 ? fr(A('Maurya') - 0.1, 0.5) : 1 - 0.75 * fr(B('Megasthenes') - 0.3, 0.6)) : 0, line: 0.9, grp: 'm' },
    { ...wipeFill(GEO.parop, COL.maurya, v, A('Kabul') - 0.1, 69.2, 34.5, 0.6, 0.62, 9e5), o: treatyOn ? 0.62 * (s79 ? 1 - 0.75 * fr(B('Megasthenes') - 0.3, 0.6) : 1) : 0, grp: 'm' },
    { ...wipeFill(GEO.arach, COL.maurya, v, A('Kandahar') - 0.1, 65.7, 31.6, 0.6, 0.62, 9e5), o: treatyOn ? 0.62 * (s79 ? 1 - 0.75 * fr(B('Megasthenes') - 0.3, 0.6) : 1) : 0, grp: 'm' },
    { ...wipeFill(toRings(BALUCH), COL.maurya, v, A('Baluchistan') - 0.1, 65.0, 27.5, 0.6, 0.62, 9e5), o: treatyOn ? 0.62 * (s79 ? 1 - 0.75 * fr(B('Megasthenes') - 0.3, 0.6) : 1) : 0, grp: 'm' },
    { rings: GEO.successors.seleucus, col: COL.seleucus, o: late ? 0.5 * fr(C('यानी') - 0.1, 0.4) : 0, line: 0.9 },
    { rings: GEO.successors.ptolemy, col: COL.ptolemy, o: late ? 0.35 : 0, line: 0.8 },
    { rings: GEO.successors.cassander, col: COL.cassander, o: late ? 0.35 : 0, line: 0.8 },
    { rings: GEO.successors.lysimachus, col: COL.lysimachus, o: late ? 0.35 : 0, line: 0.8 },
    { rings: GEO.persia, col: COL.persia, o: s81 && v >= D('दुनिया') - 0.1 && v < D('उसकी') ? 0.5 : 0, line: 0.9 },
    { ...wipeFill(GEO.india, '#ff9933', v, D('भारत') - 0.1, 78.9, 22.5, 0.8, 0.5, 3.6e6), o: s81 && v >= D('भारत') - 0.1 ? 0.42 : 0, grp: 'bharat' },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(0.65, 3),
    ...river('Indus', 1, s78 ? 0.95 : 0.55, s78 ? 7 : 4, s78 ? '#7fd0ff' : undefined), ...river('Ganges', 1, s79 ? 0.85 : 0.5, 5),
    ...(s79 && v >= B('Hindu') - 0.1 && v < B('Megasthenes') ? [{ ring: curve([[67.0, 34.6], [68.8, 35.0], [70.6, 35.4], [72.4, 35.9], [74.0, 36.4]], 16), f: easeOut(fr(B('Hindu') - 0.1, 0.8)), col: v >= B('वो') - 0.1 ? '#ff9933' : COL.gold, w: 12, glow: true, o: 1, dash: v >= B('वो') - 0.1 ? undefined : '18 10' }] : []),
  ];

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c17" dim={qa ? 0.6 * fr(1267.22, 0.4) : 0}>
        {s78 && (<>
          <PlacePin c={c} lon={69.17} lat={34.53} o={fr(A('Kabul') - 0.2, 0.2)} hi="Kabul" en="PAROPAMISADAE" size={36} side="r" />
          <PlacePin c={c} lon={65.71} lat={31.61} o={fr(A('Kandahar') - 0.2, 0.2)} hi="Kandahar" en="ARACHOSIA" size={36} side="l" />
          <RegionLabel c={c} lon={64.8} lat={27.4} o={fr(A('Baluchistan') - 0.1, 0.3)} hi="Baluchistan" en="GEDROSIA" size={40} />
          <RegionLabel c={c} lon={70.2} lat={31.8} o={fr(A('सिंधु') - 0.1, 0.3) * (1 - fr(A('Kabul') - 0.3, 0.3))} hi="सिंधु के पश्चिम" en="WEST OF THE INDUS" size={46} col="#cfeaff" />
        </>)}
        {s79 && v < B('Megasthenes') && <RegionLabel c={c} lon={70.6} lat={36.3} o={fr(B('Hindu'), 0.3)} hi="हिंदुकुश" en="HINDU KUSH" size={50} />}
        {s79 && v >= B('Megasthenes') - 0.2 && <PlacePin c={c} lon={PAT[0]} lat={PAT[1]} o={fr(B('Megasthenes'), 0.2)} hi="पाटलिपुत्र" en="MAURYA CAPITAL" size={44} side="r" col="#ff9933" />}
        {s80 && v >= C('तीन') - 0.2 && v < morphAt + 0.2 && <MorphOver id="V32" c={c} k={kM} t={v} />}
        {late && <PlacePin c={c} lon={IPSUS[0]} lat={IPSUS[1]} o={fr(C('यानी'), 0.3)} hi="Ipsus" en="301 BC" size={34} side="l" />}
        {late && <RegionLabel c={c} lon={52.0} lat={33.5} o={fr(C('यानी'), 0.4)} hi="Seleucus" en="THE LARGEST SHARE" size={48} />}
      </Board2>

      {/* ===== S78: the treaty, the 500 elephants ===== */}
      {s78 && v < A('Kabul') && <MiniCard x={W * 0.25} y={H * 0.28} t={v} at={1199.9} out={A('Kabul') - 0.1} hi="Strabo के मुताबिक़" en="STRABO, GEOGRAPHY 15.2.9" rot={-4} />}
      {s78 && v >= A('Maurya') - 0.05 && v < clip30.t0 && <Slam t={v} at={A('Maurya')} out={clip30.t0 - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['सब ', ['मौर्य साम्राज्य', 'saffron'], ' को']} size={100} /></Slam>}
      <Clip T0={-1.5} t={v} t0={clip30.t0} t1={clip30.t1} src="alexander/veo/V30.mp4" from={0.4} enter="dive" exit="dive" />
      <AiTag o={on(clip30) || on(clip31) || on(clip32) ? 1 : 0} />
      {on(clip30) && <Tape t={v} at={A('बदले')} out={A('पाँच') - 0.1} x={80} y={H * 0.13} anchor="l" hi="बदले में Seleucus को मिलते हैं..." en="IN RETURN" size={56} />}
      {on(clip30) && <Count v={v} at={A('पाँच')} to={500} hi="हाथी" x={W * 0.5} y={H * 0.3} out={clip30.t1 - 0.05} col={COL.gold} />}

      {/* ===== S79: the Hindu Kush, Megasthenes, Pataliputra ===== */}
      {s79 && v < B('जिस') && <Slam t={v} at={1212.35} out={B('जिस') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['सोचिए', 'gold']]} size={120} /></Slam>}
      {s79 && v >= B('जिस') - 0.05 && v < B('वो') && <Tape t={v} at={B('जिस')} out={B('वो') - 0.1} x={W / 2} y={H * 0.14} anchor="c" hi="जहाँ तक सिकंदर की सल्तनत की सीमा थी..." en="ONCE ALEXANDER'S FRONTIER" size={56} />}
      {s79 && v >= B('वो') - 0.05 && v < B('Megasthenes') - 0.2 && <Slam t={v} at={B('भारत')} out={B('Megasthenes') - 0.25} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['अब वो सीमा ', ['भारत', 'saffron'], ' के एक साम्राज्य की']} size={84} /></Slam>}
      {s79 && <MapCard src={CUT('75')} asp={ASPX('75')} t={v} t0={B('Megasthenes') - 0.1} t1={shotP.t0 + 0.1} x={W * 0.26} bottom={H * 0.94} h={560} hi="Megasthenes" en="SELEUCUS'S AMBASSADOR" bar={COL.seleucus} />}
      <Shot t={v} t0={shotP.t0} t1={shotP.t1} enter="dive" exit="cut" ax={P(PAT).x} ay={P(PAT).y} push={0.09} truck={1.0} fx="dust" fxAmt={0.4}
        layers={[
          { src: SCN('76'), x: -60, y: -30, w: W + 120, depth: 8 },
          { src: CUT('77'), x: -80, y: H - 620 + 70, w: 620 * ASPX('77'), depth: 60, filter: 'brightness(0.85)' },
        ]} />
      <AiTag o={on(shotP) || (s79 && v >= B('Megasthenes')) && v < shotP.t0 ? 1 : 0} text="ILLUSTRATION" />
      {on(shotP) && <Tape t={v} at={B('Pataliputra')} out={B('चौदह') - 0.1} x={80} y={H * 0.12} anchor="l" hi="Megasthenes लिखता है:" en="ARRIAN, INDICA 10 (FROM MEGASTHENES)" size={54} />}
      <Clip T0={-1.5} t={v} t0={clip31.t0} t1={clip31.t1} src="alexander/veo/V31.mp4" from={0.4} enter="cut" exit="dive" />
      {(on(shotP) || on(clip31)) && v >= B('चौदह') - 0.1 && (
        <div style={{ position: 'absolute', left: 80, top: H * 0.1, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {([['~14 km', 'लंबा शहर', B('चौदह')], ['570', 'बुर्ज', B('पाँच')], ['64', 'दरवाज़े', B('चौंसठ')]] as [string, string, number][]).map(([n, l, at], i) => {
            const k = fr(at - 0.1, 0.25);
            return (
              <div key={i} style={{ opacity: k, transform: `translateX(${(1 - easeOut(k)) * -80}px) scale(${back(k)})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'baseline', gap: 16, padding: '6px 24px 4px', borderRadius: 14, background: 'rgba(10,10,12,0.72)', border: '2px solid #ff9933', alignSelf: 'flex-start' }}>
                <span style={{ fontFamily: NUM, fontSize: 96, color: '#ff9933', lineHeight: 1 }}>{n}</span>
                <span style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 50, color: '#fff' }}>{l}</span>
              </div>
            );
          })}
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 18, letterSpacing: 2, color: 'rgba(255,255,255,0.8)', opacity: fr(B('लकड़ी'), 0.3) }}>A WOODEN WALL</div>
        </div>
      )}

      {/* ===== S80: Ipsus (V32 morph) ===== */}
      {s80 && v < morphAt - 0.3 && <Slam t={v} at={C('पाँच')} out={C('तीन') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['यही ', ['500 भारतीय हाथी', 'saffron']]} size={100} /></Slam>}
      <Scrubber v={301} o={s80 && v >= C('तीन') - 0.1 && v < morphAt - 0.3 ? fr(C('तीन') - 0.1, 0.2) : 0} label="Ipsus की लड़ाई" />
      {v >= morphAt - 0.25 && v < morphAt + 0.4 && <AbsoluteFill style={{ opacity: fr(morphAt - 0.25, 0.2) }}><MorphStill id="V32" /></AbsoluteFill>}
      {V32M_READY && v >= morphAt && v < clip32.t0 + 0.1 && (
        <Sequence from={Math.round((morphAt + 1.5) * 30)} layout="none">
          <AbsoluteFill><OffthreadVideo src={staticFile('alexander/veo/V32-M.mp4')} muted playbackRate={7.9} style={{ width: W, height: H }} /></AbsoluteFill>
        </Sequence>
      )}
      <Clip T0={-1.5} t={v} t0={clip32.t0} t1={clip32.t1} src="alexander/veo/V32.mp4" enter={V32M_READY ? 'cut' : 'dive'} exit="dive" />
      {on(clip32) && <Tape t={v} at={C('Seleucus') + 0.3} out={C('जनरलों') - 0.1} x={80} y={H * 0.12} anchor="l" hi="301 ई.पू.: Ipsus, Seleucus की तरफ़ से" en="IPSUS · ON SELEUCUS'S SIDE" size={54} />}
      {on(clip32) && v >= C('जनरलों') - 0.05 && v < C('फ़ैसला') && <Tape t={v} at={C('जनरलों')} out={C('फ़ैसला') - 0.1} x={80} y={H * 0.12} anchor="l" hi="सिकंदर के जनरलों की आपसी जंग" en="THE WAR OF ALEXANDER'S GENERALS" size={54} />}
      {on(clip32) && v >= C('फ़ैसला') - 0.05 && <Slam t={v} at={C('फ़ैसला')} out={clip32.t1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['फ़ैसले में ', ['बड़ी भूमिका', 'saffron']]} size={100} /></Slam>}
      {late && v < C('फ़ैसला', 2) && <Tape t={v} at={C('यानी')} out={C('फ़ैसला', 2) - 0.1} x={W / 2} y={H * 0.14} anchor="c" hi="सल्तनत का बड़ा हिस्सा किसके पास जाएगा?" en="WHO GETS THE LARGEST SHARE?" size={58} />}
      {late && v >= C('फ़ैसला', 2) - 0.05 && <Slam t={v} at={C('फ़ैसला', 2)} out={1251.4} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['फ़ैसला ', ['भारत', 'saffron'], ' के हाथियों ने किया']} size={96} /></Slam>}

      {/* ===== S81: the notebook, answered ===== */}
      <Shot t={v} t0={book.t0} t1={book.t1} enter="popup" exit="fold" ax={W / 2} ay={H / 2} push={0.05} truck={0.3}
        layers={[{ src: SCN('K01'), x: -40, y: -22, w: 2000, depth: 6 }]}>
        <div style={{ position: 'absolute', left: 1035, top: 330, transform: 'rotate(-2deg)', fontFamily: HAND, fontSize: 86, lineHeight: 1.45, color: '#3a3a40', mixBlendMode: 'multiply' }}>
          {([['जो', D('जो')], ['जीता', D('जीता')], ['वही', D('वही')], ['सिकंदर', D('सिकंदर')]] as [string, number][]).map(([w, a], i) => (
            <React.Fragment key={i}>
              <span style={{ display: 'inline-block', marginRight: 22, clipPath: `inset(-20% ${100 - 100 * clamp01((v - a) / 0.32)}% -20% 0)` }}>{w}</span>
              {i === 1 && <br />}
            </React.Fragment>
          ))}
        </div>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <path d="M1010,505 C1180,492 1420,506 1590,488" fill="none" stroke="#c22" strokeWidth={9} strokeLinecap="round" strokeDasharray="700" strokeDashoffset={700 * (1 - easeOut(fr(D('याद'), 0.4)))} opacity={0.85} />
        </svg>
      </Shot>
      <AiTag o={on(book) ? 1 : 0} text="ILLUSTRATION" />
      {on(book) && v >= D('याद') - 0.05 && <Tape t={v} at={D('याद')} out={book.t1} x={W * 0.3} y={H * 0.82} anchor="c" hi="तो याद रखिएगा..." en="REMEMBER" size={62} />}
      {s81 && v >= D('जिस') - 0.05 && v < D('उसकी') && <KWords t={v} words={[['दुनिया', D('दुनिया')], ['की', D('की')], ['सबसे', D('सबसे')], ['बड़ी', D('बड़ी')], ['सल्तनत', D('सल्तनत')], ['नहीं', D('नहीं')], ['रोक', D('रोक')], ['पाई', D('पाई')]]} y={H * 0.13} size={80} hl={[5, 6, 7]} hlCol={COL.red} out={D('उसकी') - 0.1} />}
      {s81 && v >= D('उसकी') - 0.05 && v < D('और') && <Slam t={v} at={D('उसकी')} out={D('और') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['उसकी सेना का हौसला ', ['भारत', 'saffron'], ' में ', ['टूटा', 'red']]} size={88} /></Slam>}
      {s81 && v >= D('और') - 0.1 && (<>
        <MapCard src={CUT('S01')} asp={ASPX('S01')} t={v} t0={D('ताक़तवर') - 0.1} t1={1267.1} x={W * 0.26} bottom={H * 0.92} h={480} hi="सेल्यूकस" en="HIS STRONGEST GENERAL" bar={COL.seleucus} />
        <MapCard src={CUT('C01')} asp={ASPX('C01')} t={v} t0={D('भारत', 2) - 0.1} t1={1267.1} x={W * 0.74} bottom={H * 0.92} h={480} hi="चंद्रगुप्त मौर्य" en="INDIA" bar={COL.maurya} />
        <Stamp x={W / 2} y={H * 0.56} h={220} src={CUT('G02')} asp={ASPX('G02')} t={v} at={D('समझौता')} out={1267.1} />
        <Slam t={v} at={D('समझौता')} out={1267.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['भारत', 'saffron'], ' के साथ ', ['समझौता', 'gold']]} size={100} /></Slam>
      </>)}

      {/* ===== S82: who stopped Alexander? ===== */}
      {qa && (() => {
        const opts: [string, string, string, number, string, string][] = [
          ['A', 'Porus', CUT('P01'), E('Porus'), COL.porus, 'none'],
          ['B', 'Nanda सेना का डर', CUT('E02'), E('Nanda'), COL.nanda, 'none'],
          ['C', 'अपनी थकी हुई सेना', CUT('B01b'), E('उसकी'), COL.gold, 'brightness(0.9)'],
        ];
        return (
          <div style={{ position: 'absolute', inset: 0 }}>
            <div style={{ position: 'absolute', left: W / 2, top: H * 0.14, transform: `translate(-50%, -50%) scale(${back(fr(1267.25, 0.3))})`, opacity: fr(1267.25, 0.15), padding: '14px 38px 10px', borderRadius: 18, background: 'rgba(12,14,18,0.92)', border: `2px solid ${COL.gold}`, whiteSpace: 'nowrap' }}>
              <span style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 64, color: '#fff' }}>सिकंदर को असल में <span style={{ color: COL.gold }}>किसने रोका?</span></span>
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.27, display: 'flex', justifyContent: 'center', gap: 40 }}>
              {opts.map(([k, l, src, at, col, filt]) => (
                <div key={k} style={{ width: 500, height: 540, borderRadius: 26, overflow: 'hidden', position: 'relative', background: 'rgba(12,14,18,0.92)', border: `4px solid ${col}`, opacity: fr(at - 0.1, 0.15), transform: `scale(${back(fr(at - 0.1, 0.35))})` }}>
                  <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 380, backgroundImage: `url(${staticFile(src)})`, backgroundSize: k === 'C' ? '220% auto' : 'contain', backgroundPosition: k === 'C' ? '50% 30%' : '50% 100%', backgroundRepeat: 'no-repeat', filter: filt }} />
                  <div style={{ position: 'absolute', left: 18, top: 14, width: 70, height: 70, borderRadius: 35, background: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: 48, color: '#0b0d10' }}>{k}</div>
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: HEAVY, fontWeight: 800, fontSize: 48, color: '#fff' }}>{l}</div>
                </div>
              ))}
            </div>
            {v >= E('comment') - 0.1 && (
              <div style={{ position: 'absolute', left: W / 2, top: H * 0.88, transform: `translate(-50%, -50%) scale(${back(fr(E('comment') - 0.1, 0.3))})`, opacity: fr(E('comment') - 0.1, 0.15), display: 'flex', alignItems: 'center', gap: 20, padding: '12px 34px', borderRadius: 40, background: '#fff' }}>
                <svg width={54} height={50} viewBox="0 0 54 50"><path d="M6 4 h42 a4 4 0 0 1 4 4 v26 a4 4 0 0 1 -4 4 h-26 l-12 10 v-10 h-4 a4 4 0 0 1 -4 -4 v-26 a4 4 0 0 1 4 -4 z" fill="#0b0d10" /></svg>
                <span style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 54, color: '#0b0d10' }}>comment में लिखिए: A, B या C</span>
              </div>
            )}
          </div>
        );
      })()}
      <AiTag o={qa ? 1 : 0} text="ILLUSTRATION" />

      <Kick t={v} hits={[A('Kabul'), A('Kandahar'), A('Maurya'), A('पाँच'), B('भारत'), B('चौदह'), B('पाँच'), B('चौंसठ'), C('पाँच'), C('फ़ैसला'), C('फ़ैसला', 2), D('जो'), D('टूटा'), D('समझौता'), E('Porus'), E('Nanda'), E('उसकी'), E('comment')]} amt={0.3} />
    </AbsoluteFill>
  );
};
