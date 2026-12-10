import React from 'react';
import { AbsoluteFill } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, EN, clamp01, easeOut } from '../Kit';
import { Clip, LineSpec, MapCard, Shot, Words, curve } from '../Doc';
import { CamKey, Scrubber, Versus, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, RegionLabel, SCN, Stamp, indiaLine, river, wipeFill } from '../Shared';
import { wt } from './T';

/** Scenes 74–77 (VO 1138.12 → 1199.82): the generals split the empire and fight for ~40 years: Egypt to Ptolemy (whose
 * line ends with Cleopatra), most of Asia to Seleucus; back to India: Plutarch's young man who saw Alexander in the
 * Punjab (70, 71): Chandragupta Maurya; the Greek garrisons fade from the Punjab, Chanakya (72, 73), and the same
 * Nanda empire falls; 305 BC: Seleucus crosses the Indus (V29) and meets not Porus but Chandragupta: a treaty (74, G02). */
const A = (w: string, n = 1) => wt(74, w, n);
const B = (w: string, n = 1) => wt(75, w, n);
const C = (w: string, n = 1) => wt(76, w, n);
const D = (w: string, n = 1) => wt(77, w, n);

const PUNJAB: [number, number] = [73.4, 32.2];
const MAG: [number, number] = [85.14, 25.6];
const GARRISONS: [number, number, string][] = [[72.83, 33.75, 'Taxila'], [73.73, 32.93, 'Bucephala'], [71.2, 29.3, 'Alexandria (सिंधु पर)'], [68.4, 25.0, 'Patala']];
const SUCC: ['ptolemy' | 'seleucus' | 'cassander' | 'lysimachus', number][] = [['cassander', 0], ['lysimachus', 0.12], ['ptolemy', 0.24], ['seleucus', 0.36]];

export const C16: React.FC<{ v: number }> = ({ v }) => {
  const shotY = { t0: B('जवान') - 0.15, t1: B('नाम') - 0.1 };
  const shotC = { t0: C('मिलकर') - 0.3, t1: C('Magadha') - 0.1 };
  const clip29 = { t0: D('Seleucus') - 0.1, t1: D('पर') - 0.1 };
  const shotT = { t0: D('आख़िर') - 0.15, t1: 1199.8 };
  const vs = { at: D('सामने') - 0.1, out: shotT.t0 - 0.05 };

  const KEYS: CamKey[] = [
    [1138.12, 48.0, 33.5, 4000, 22],
    [A('Egypt') - 0.3, 40.0, 32.5, 3600, 22, 'io'],
    [A('Asia'), 50.0, 33.0, 4000, 22, 'io'],
    [1152.68, 52.0, 33.0, 4100, 22, 'lin'],
    [B('भारत') + 0.2, PUNJAB[0], PUNJAB[1], 900, 30, 'whip'],               // back to India, the Punjab
    [B('जवान'), PUNJAB[0], PUNJAB[1], 700, 32, 'io'],
    [B('नाम'), 78.0, 27.0, 1800, 26, 'io'],
    [1169.42, 73.0, 30.5, 1300, 28, 'io'],                                  // the garrisons
    [C('Chanakya') - 0.3, 73.0, 30.5, 1250, 28, 'lin'],
    [C('Magadha'), 82.5, 26.0, 1500, 28, 'io'],                             // the Nanda empire falls
    [C('डर'), 79.5, 28.2, 1700, 26, 'io'],                                  // linked back to the Beas
    [1183.58, 79.5, 28.2, 1650, 26, 'lin'],
    [D('Seleucus') - 0.3, 69.5, 31.0, 1200, 30, 'io'],                      // the Indus
    [D('पर'), 72.0, 29.0, 2000, 26, 'io'],
    [1199.82, 72.0, 29.0, 1950, 26, 'lin'],
  ];
  const c = live(camAt(KEYS, v), v, [C('ख़त्म')]);
  const s74 = v < 1152.68, s75 = v >= 1152.68 && v < 1169.42, s76 = v >= 1169.42 && v < 1183.58, s77 = v >= 1183.58;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;
  const P = (ll: [number, number]) => projLL(c, ll[0], ll[1]);
  const split = s74 ? fr(A('बाँट') - 0.1, 0.6) : 0;
  const war = s74 && v >= A('लड़ते') - 0.2 && v < A('Egypt') ? Math.max(0, Math.sin(v * 14)) : 0;
  const hl = (k: string) => (k === 'ptolemy' && v >= A('Egypt') - 0.1) || (k === 'seleucus' && v >= A('Asia') - 0.1);
  const nandaFall = s76 ? fr(C('ख़त्म') - 0.1, 0.5) : 0;

  const fills = [
    { rings: GEO.empire, col: COL.gold, o: s74 ? 0.4 * (1 - split) : 0, line: 0.9 },
    ...SUCC.map(([k, d]) => ({ rings: GEO.successors[k], col: (COL as Record<string, string>)[k], o: s74 ? (0.5 + 0.2 * war) * fr(A('बाँट') - 0.1 + d, 0.3) * (v >= A('Egypt') - 0.1 && !hl(k) ? 0.35 : 1) : 0, line: 0.9 })),
    { ...wipeFill(GEO.india, '#ff9933', v, B('भारत') - 0.1, 78.9, 22.5, 0.8, 0.5, 3.6e6), o: s75 && v < shotY.t0 + 0.3 ? 0.35 : 0, grp: 'bharat' },
    { rings: GEO.nanda, col: nandaFall > 0.5 ? COL.maurya : COL.nanda, o: s76 && v >= C('Nanda') - 0.1 ? 0.55 : 0, line: 0.9 },
    { rings: GEO.punjab_gold, col: COL.gold, o: s76 ? 0.42 * (1 - fr(C('हटती') - 0.1, 1.0)) : 0, line: 0.8 },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(0.6, 2.5),
    ...river('Indus', 1, s77 ? 0.95 : 0.55, s77 ? 7 : 4, s77 ? '#7fd0ff' : undefined), ...river('Ganges', 1, s76 ? 0.8 : 0.5, 4), ...river('Beas', 1, s76 ? 0.8 : 0.45, 4), ...river('Jhelum', 1, 0.45),
    ...(s76 && v >= C('डर') - 0.1 ? [{ ring: curve([MAG, [80.5, 28.8], [76.5, 30.9], [75.05, 31.45]], 20), f: easeOut(fr(C('डर') - 0.1, 1.0)), col: '#ff6b6b', w: 7, head: true, dash: '16 10', o: 1 }] : []),
    ...(s77 && v >= D('सिंधु') - 0.2 ? [{ ring: curve([[62.0, 33.0], [66.0, 32.5], [70.5, 31.6]], 12), f: easeOut(fr(D('सिंधु') - 0.2, 0.9)), col: COL.seleucus, w: 12, head: true, glow: true, o: 1 - fr(vs.at, 0.3) }] : []),
  ];

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c16" dim={v >= vs.at && v < vs.out + 0.3 ? 0.5 : 0}>
        {s74 && v >= A('बाँट') && v < A('Egypt') && (<>
          <RegionLabel c={c} lon={23.5} lat={41.2} o={fr(A('बाँट'), 0.3)} hi="Cassander" en="MACEDON" size={34} col="#cfd8ff" />
          <RegionLabel c={c} lon={30.0} lat={39.6} o={fr(A('बाँट') + 0.12, 0.3)} hi="Lysimachus" en="THRACE · ANATOLIA" size={34} col="#ffd0e4" />
        </>)}
        {s74 && v >= A('Egypt') - 0.1 && <RegionLabel c={c} lon={30.0} lat={26.0} o={fr(A('Egypt'), 0.3)} hi="Egypt" en="PTOLEMY" size={48} />}
        {s74 && v >= A('Asia') - 0.1 && <RegionLabel c={c} lon={54.0} lat={34.0} o={fr(A('Asia'), 0.3)} hi="Asia का सबसे बड़ा हिस्सा" en="SELEUCUS" size={52} />}
        {s76 && GARRISONS.map(([lo, la, n], i) => <PlacePin key={i} c={c} lon={lo} lat={la} o={fr(C('Punjab') - 0.1 + i * 0.1, 0.2) * (1 - fr(C('हटती') + i * 0.18, 0.3))} hi={n} en="GREEK GARRISON" size={28} side={i % 2 ? 'r' : 'l'} col={COL.gold} />)}
        {s76 && v >= C('Nanda') - 0.1 && <RegionLabel c={c} lon={83.5} lat={24.7} o={fr(C('Nanda'), 0.3) * (1 - fr(C('डर') - 0.2, 0.3))} hi={nandaFall > 0.5 ? 'मौर्य साम्राज्य' : 'नंद साम्राज्य'} en={nandaFall > 0.5 ? 'MAURYA EMPIRE' : 'NANDA EMPIRE'} size={56} />}
        {s76 && v >= C('डर') - 0.1 && <PlacePin c={c} lon={75.05} lat={31.45} o={fr(C('Beas'), 0.2)} hi="ब्यास" en="WHERE THE ARMY STOPPED" size={34} side="l" />}
        {s77 && v < vs.at && <RegionLabel c={c} lon={68.4} lat={29.8} o={fr(D('सिंधु') - 0.1, 0.3)} hi="सिंधु" en="INDUS" size={44} col="#cfeaff" />}
      </Board2>

      {/* ===== S74: the generals divide the empire ===== */}
      {s74 && v >= A('चालीस') - 0.05 && v < A('Egypt') && <Slam t={v} at={A('चालीस')} out={A('Egypt') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['~40 साल ', ['आपसी जंग', 'red']]} size={100} /></Slam>}
      {s74 && v < A('चालीस') && <Tape t={v} at={1138.3} out={A('चालीस') - 0.1} x={W / 2} y={H * 0.15} anchor="c" hi="जनरल सल्तनत आपस में बाँट लेते हैं" en="THE GENERALS SPLIT THE EMPIRE" size={60} />}
      {s74 && <MapCard src={CUT('68')} asp={ASPX('68')} t={v} t0={A('Ptolemy') - 0.1} t1={A('Asia') - 0.1} x={W * 0.22} bottom={H * 0.92} h={480} hi="Ptolemy" en="EGYPT · 305 BC" bar={COL.ptolemy} />}
      {s74 && v >= A('जिसके') - 0.1 && v < A('Asia') && (
        <div style={{ position: 'absolute', left: W * 0.36, top: H * 0.6, width: W * 0.2, borderTop: `4px dotted ${COL.ptolemy}`, opacity: fr(A('जिसके') - 0.1, 0.2), transform: `scaleX(${easeOut(fr(A('जिसके') - 0.1, 1.2))})`, transformOrigin: '0 50%' }}>
          <div style={{ position: 'absolute', left: '50%', top: 10, transform: 'translateX(-50%)', fontFamily: EN, fontWeight: 800, fontSize: 18, letterSpacing: 3, color: '#bff0f0', whiteSpace: 'nowrap' }}>~275 YEARS</div>
        </div>
      )}
      {s74 && <MapCard src={CUT('69')} asp={ASPX('69')} t={v} t0={A('Cleopatra') - 0.1} t1={A('Asia') - 0.1} x={W * 0.64} bottom={H * 0.92} h={420} hi="Cleopatra" en="THE LAST OF THE LINE · 30 BC" bar={COL.ptolemy} imgFilter="brightness(0.35) contrast(1.2)" />}
      {s74 && <MapCard src={CUT('S01')} asp={ASPX('S01')} t={v} t0={A('Seleucus') - 0.1} t1={1152.6} x={W * 0.75} bottom={H * 0.92} h={480} hi="सेल्यूकस" en="SELEUCUS I" bar={COL.seleucus} />}
      <AiTag o={(s74 && v >= A('Ptolemy')) || on(shotY) || on(shotC) || on(shotT) || (v >= vs.at && v < vs.out) ? 1 : on(clip29) ? 1 : 0} text={on(clip29) ? 'VIDEO' : 'ILLUSTRATION'} />

      {/* ===== S75: a young man in the Punjab ===== */}
      {s75 && v < B('Plutarch') && <Slam t={v} at={B('भारत')} out={B('Plutarch') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['कहानी फिर ', ['भारत', 'saffron'], ' लौटती है']} size={100} /></Slam>}
      {s75 && v >= B('Plutarch') - 0.05 && v < shotY.t0 + 0.2 && <MiniCard x={W * 0.27} y={H * 0.28} t={v} at={B('Plutarch')} out={shotY.t0 + 0.1} hi="Plutarch" en="LIFE OF ALEXANDER 62" rot={-4} />}
      <Shot t={v} t0={shotY.t0} t1={shotY.t1} enter="popup" exit="fold" ax={P(PUNJAB).x} ay={P(PUNJAB).y} push={0.08} truck={1.0} fx="dust" fxAmt={0.5}
        layers={[
          { src: SCN('70'), x: -60, y: -30, w: W + 120, depth: 8 },
          { src: CUT('71'), x: W * 0.66, y: H - 900 + 40, w: 900 * ASPX('71'), depth: 46 },
        ]} />
      {on(shotY) && v < B('उस', 2) && <Tape t={v} at={B('जवान')} out={B('उस', 2) - 0.1} x={80} y={H * 0.13} anchor="l" hi="एक जवान ने सिकंदर को अपनी आँखों से देखा" en="A YOUNG MAN WHO SAW ALEXANDER" size={54} />}
      {on(shotY) && v >= B('उस', 2) - 0.05 && (
        <div style={{ position: 'absolute', left: -W * 0.16, right: 0, top: 0 }}>
          <Words t={v} y={H * 0.08} size={64} words={[['किसी', B('किसी')], ['ने', B('ने', 2)], ['नहीं', B('नहीं')], ['सोचा', B('सोचा')], ['था', B('था', 3)], ['कि', B('कि', 3)], ['यही', B('यही')], ['जवान...', B('जवान', 2)]]} />
          {v >= B('भारत', 2) - 0.05 && <Slam t={v} at={B('भारत', 2)} out={shotY.t1} x={W * 0.5} y={H * 0.26} rot={-2}><Heavy parts={[['भारत', 'saffron'], ' का सबसे बड़ा साम्राज्य']} size={84} /></Slam>}
        </div>
      )}
      {s75 && v >= B('नाम') - 0.1 && (
        <>
          <MapCard src={CUT('C01')} asp={ASPX('C01')} t={v} t0={B('नाम') - 0.05} t1={1169.35} x={W * 0.3} bottom={H * 0.94} h={640} hi="चंद्रगुप्त मौर्य" en="CHANDRAGUPTA MAURYA" bar={COL.maurya} />
          {v >= B('Chandragupta') - 0.05 && <Slam t={v} at={B('Chandragupta')} out={1169.35} x={W * 0.64} y={H * 0.3} rot={-2}><Heavy parts={[['Chandragupta', 'saffron'], ' Maurya']} size={110} /></Slam>}
        </>
      )}

      {/* ===== S76: the garrisons go, Chanakya, the Nandas fall ===== */}
      {s76 && v < C('Chanakya') && <Tape t={v} at={1169.5} out={C('Chanakya') - 0.1} x={W / 2} y={H * 0.13} anchor="c" hi="कुछ ही साल बाद: Punjab से Greek छावनियाँ हटती हैं" en="WITHIN A FEW YEARS THE GREEK GARRISONS ARE GONE" size={52} />}
      {s76 && <MapCard src={CUT('72')} asp={ASPX('72')} t={v} t0={C('Chanakya') - 0.1} t1={shotC.t0 + 0.1} x={W * 0.3} bottom={H * 0.94} h={560} hi="चाणक्य" en="CHANAKYA · KAUTILYA" bar={COL.maurya} />}
      <Shot t={v} t0={shotC.t0} t1={shotC.t1} enter="popup" exit="fold" ax={P([73.0, 30.5]).x} ay={P([73.0, 30.5]).y} push={0.1} truck={0.8} fx="dust" fxAmt={0.3}
        layers={[{ src: SCN('73'), x: -60, y: -30, w: W + 120, depth: 10 }]} />
      {on(shotC) && <Tape t={v} at={C('मिलकर')} out={shotC.t1} x={W / 2} y={H * 0.12} anchor="c" hi="Chanakya के साथ मिलकर" en="CHANDRAGUPTA AND CHANAKYA" size={58} />}
      {s76 && v >= C('ख़त्म') - 0.05 && v < C('डर') && <Slam t={v} at={C('ख़त्म')} out={C('डर') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['नंद साम्राज्य ', ['ख़त्म', 'red']]} size={104} /></Slam>}
      {s76 && v >= C('डर') - 0.05 && <Tape t={v} at={C('डर')} out={1183.5} x={W / 2} y={H * 0.15} anchor="c" hi="वही Nanda, जिसके डर से सेना Beas पर रुकी थी" en="THE SAME NANDAS WHOSE FEAR STOPPED THE ARMY" size={54} />}

      {/* ===== S77: 305 BC, Seleucus and Chandragupta ===== */}
      <Scrubber v={s77 ? 323 - 18 * easeOut(fr(D('तीन') - 0.2, 1.2)) : 323} o={s77 && v < clip29.t0 + 0.2 ? fr(1183.6, 0.25) : 0} label={v >= D('पूर्व') ? '' : undefined} />
      <Clip T0={-1.5} t={v} t0={clip29.t0} t1={clip29.t1} src="alexander/veo/V29.mp4" from={0.4} enter="dive" exit="dive" />
      {on(clip29) && <Tape t={v} at={D('Seleucus')} out={D('भारत') - 0.1} x={80} y={H * 0.13} anchor="l" hi="Seleucus: सिकंदर का वही जनरल" en="SELEUCUS, ALEXANDER'S OLD GENERAL" size={54} />}
      {on(clip29) && v >= D('भारत') - 0.05 && <Tape t={v} at={D('भारत')} out={clip29.t1} x={80} y={H * 0.13} anchor="l" hi="भारत वाला हिस्सा वापस लेने, सिंधु के पार" en="TO TAKE BACK THE INDIAN PROVINCES" size={54} />}
      <Versus t={v} at={vs.at} out={vs.out} date="305 ई.पू."
        l={{ src: CUT('S01'), asp: ASPX('S01'), hi: 'सेल्यूकस', en: 'SELEUCUS I', col: COL.seleucus, vAt: 99 }}
        r={{ src: CUT('C01'), asp: ASPX('C01'), hi: 'चंद्रगुप्त मौर्य', en: 'CHANDRAGUPTA MAURYA', col: COL.maurya, vAt: 99 }}
        mid={v >= D('Porus') - 0.05 ? <div style={{ position: 'absolute', left: W / 2, top: H * 0.78, transform: 'translateX(-50%)' }}>
          <Slam t={v} at={D('Porus')} out={vs.out} x={0} y={0} rot={-2}><Heavy parts={['इस बार सामने ', ['Porus नहीं', 'red']]} size={70} /></Slam>
        </div> : null} />
      <Shot t={v} t0={shotT.t0} t1={shotT.t1} enter="popup" exit="fold" ax={P([70.5, 31.0]).x} ay={P([70.5, 31.0]).y} push={0.07} truck={0.8}
        layers={[{ src: SCN('74'), x: -60, y: -30, w: W + 120, depth: 8 }]} />
      {on(shotT) && <Stamp x={W * 0.5} y={H * 0.72} h={230} src={CUT('G02')} asp={ASPX('G02')} t={v} at={D('समझौता')} />}
      {on(shotT) && v >= D('समझौता') - 0.05 && <Slam t={v} at={D('समझौता') + 0.1} out={shotT.t1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['Seleucus को ', ['समझौता', 'gold'], ' करना पड़ा']} size={96} /></Slam>}

      <Kick t={v} hits={[A('बाँट'), A('चालीस'), A('Egypt'), A('Cleopatra'), A('Seleucus'), B('भारत'), B('भारत', 2), B('Chandragupta'), C('Chanakya'), C('ख़त्म'), C('डर'), D('Seleucus'), D('Porus'), D('समझौता')]} amt={0.3} />
    </AbsoluteFill>
  );
};
