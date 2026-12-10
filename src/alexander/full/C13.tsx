import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, EN, HI, NUM, back, clamp01, easeOut } from '../Kit';
import { Atmos, Clip, LineSpec, Shot, Words } from '../Doc';
import { CamKey, KWords, Medal, MedalImg, Phalanx, SourceCard, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, IconField, MiniCard, PlacePin, RegionLabel, SCN, indiaLine, river, wipeFill } from '../Shared';
import { Count } from './C05';
import { scene, wt } from './T';

/** Scenes 61–66 (VO 887.27 → 1007.95): Bucephalus dies of his wounds and Alexander founds Bucephala on the Jhelum;
 * Plutarch: the battle with Porus broke the Macedonians' nerve (20,000 foot and 2,000 horse did this); across the
 * Ganga the Nanda army waits (2,00,000 / 80,000 / 8,000 chariots / 6,000 elephants: V02) and the soldiers do the sum,
 * 200 against 6,000; 326 BC, the Beas in the monsoon, eight years from home, seventy days of rain (V03), rags, worn
 * hooves, blunt swords; the speech and the silence (B01); Coenus speaks for them; three days in the tent; the omens; "वापस!" */
const A = (w: string, n = 1) => wt(61, w, n);
const B = (w: string, n = 1) => wt(62, w, n);
const C = (w: string, n = 1) => wt(63, w, n);
const D = (w: string, n = 1) => wt(64, w, n);
const E = (w: string, n = 1) => wt(65, w, n);
const F = (w: string, n = 1) => wt(66, w, n);

const BANK: [number, number] = [73.74, 32.93];          // the Jhelum bank by the battlefield (Bucephala: exact site unknown)
const CAMP: [number, number] = [74.95, 31.5];           // the camp on the Beas
const BLOCKS: [number, number][] = [[74.86, 31.62], [74.9, 31.5], [74.94, 31.38], [74.8, 31.44]];
const MAG: [number, number] = [85.14, 25.6];
// the Nanda elephant field around Magadha (as in the intro)
const FIELD: [number, number][] = [];
for (let r = 0; r < 12; r++) for (let i = 0; i < 22; i++) FIELD.push([82.6 + i * 0.22 + (r % 2) * 0.11, 26.25 - r * 0.15]);

/** the VO's own words in a time window, as [word, start] */
const sw = (n: number, a: number, b: number) => scene(n).words.filter(([t0]) => t0 >= a && t0 <= b).map(([t0, , w]) => [w, t0] as [string, number]);

/** one subject cut out of a multi-subject prop sheet (59.png, 3699×1841) */
const PROPS = { src: 'alexander/cut/c/59.png', w: 3699, h: 1841 };
const Crop: React.FC<{ r: [number, number, number, number]; x: number; y: number; h: number; grey: number; pop: number; clip?: string }> = ({ r, x, y, h, grey, pop, clip }) => {
  if (pop <= 0.01) return null;
  const s = h / (r[3] - r[1]), w = (r[2] - r[0]) * s;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, overflow: 'hidden', clipPath: clip, transform: `scale(${back(pop)})`, transformOrigin: '50% 100%',
      filter: `grayscale(${grey}) brightness(${1 - 0.45 * grey}) drop-shadow(0 12px 24px rgba(0,0,0,0.7))` }}>
      <Img src={staticFile(PROPS.src)} style={{ position: 'absolute', left: -r[0] * s, top: -r[1] * s, width: PROPS.w * s, height: PROPS.h * s }} />
    </div>
  );
};

/** 1 icon = 50 elephants: a block of icons that fills in quickly */
const EleGrid: React.FC<{ n: number; cols: number; x: number; y: number; size: number; at: number; v: number; dur: number; col?: string }> = ({ n, cols, x, y, size, at, v, dur }) => {
  if (v < at) return null;
  return (<>
    {Array.from({ length: n }, (_, i) => {
      const k = clamp01((v - at - (i / n) * dur) / 0.12);
      if (k <= 0) return null;
      const cx = x + (i % cols) * size * 1.12, cy = y + Math.floor(i / cols) * size * 0.92;
      return <Img key={i} src={staticFile('alexander/cut/icon_elephant_gold.png')} style={{ position: 'absolute', left: cx, top: cy, height: size * 0.8 * back(k), filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.8))' }} />;
    })}
  </>);
};

export const C13: React.FC<{ v: number }> = ({ v }) => {
  const shotB = { t0: A('Bucephalus') - 0.1, t1: A('सिकंदर') - 0.1 };
  const card = { t0: B('Plutarch') - 0.15, t1: 918.75 };
  const clip02 = { t0: C('इंतज़ार') - 0.1, t1: C('मक़दूनी') - 0.15 };
  const clip03 = { t0: D('लगातार') - 0.1, t1: D('कपड़े') - 0.15 };
  const props = { t0: D('कपड़े') - 0.15, t1: 970.5 };
  const speech = { t0: E('भाषण') - 0.25, t1: E('फिर') - 0.1 };
  const coenus = { t0: E('Coenus') - 0.15, t1: 989.75 };
  const tent = { t0: 989.95, t1: F('पर') - 0.1 };
  const omen = { t0: F('तब') - 0.1, t1: F('अब') - 0.1 };
  const cmp = v >= C('मक़दूनी') - 0.15 && v < 951.5;

  const KEYS: CamKey[] = [
    [887.27, 74.1, 32.25, 1250, 24],
    [A('Plutarch') + 0.3, 73.9, 32.6, 420, 32, 'io'],
    [A('Bucephalus') - 0.2, BANK[0], BANK[1], 95, 40, 'io'],                 // into the bank (the shot pops up here)
    [A('सिकंदर'), BANK[0], BANK[1], 90, 40, 'lin'],
    [A('शहर'), BANK[0] - 0.01, BANK[1], 60, 42, 'io'],                       // Bucephala
    [902.07, BANK[0] - 0.01, BANK[1], 58, 42, 'lin'],
    [B('Greek') - 0.2, 73.6, 32.7, 520, 30, 'io'],                          // out to the Paurava kingdom
    [B('Plutarch'), 73.6, 32.7, 480, 30, 'lin'],
    [919.0, 73.5, 32.6, 650, 30, 'io'],
    [926.61, 73.5, 32.6, 620, 30, 'lin'],
    [C('Ganga') + 0.3, 82.5, 26.6, 1250, 28, 'whip'],                       // whip east to the Ganga
    [C('Magadha'), 84.3, 25.8, 850, 32, 'io'],
    [C('इंतज़ार'), 84.6, 25.7, 760, 34, 'lin'],
    [C('मक़दूनी'), 80.0, 28.4, 1500, 26, 'io'],                              // (under V02) the whole road: Beas to Ganga
    [951.51, 80.0, 28.4, 1450, 26, 'lin'],
    [D('Beas'), CAMP[0], CAMP[1], 180, 42, 'io'],                             // the Beas
    [D('सैनिक') - 0.1, CAMP[0], CAMP[1], 165, 43, 'lin'],
    [D('आठ') + 0.2, 48.7, 34.5, 3900, 20, 'io'],                             // out: eight years from Pella
    [D('Diodorus') - 0.3, 48.7, 34.5, 3750, 20, 'lin'],
    [D('सत्तर'), CAMP[0], CAMP[1], 160, 44, 'io'],                          // back into the rain
    [970.61, CAMP[0], CAMP[1], 140, 45, 'lin'],
    [E('फिर'), CAMP[0], CAMP[1], 120, 46, 'io'],
    [989.83, CAMP[0], CAMP[1], 110, 46, 'lin'],
    [F('पर'), CAMP[0], CAMP[1], 130, 45, 'io'],
    [F('अब'), 79.5, 28.6, 1050, 28, 'io'],                                  // the road to the Ganga, then "वापस"
    [1007.95, 79.5, 28.6, 1000, 28, 'lin'],
  ];
  const c = live(camAt(KEYS, v), v, [F('वापस')]);
  const s61 = v < 902.07, s62 = v >= 902.07 && v < 926.61, s63 = v >= 926.61 && v < 951.51, s64 = v >= 951.51 && v < 970.61;
  const s65 = v >= 970.61 && v < 989.83, s66 = v >= 989.83;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;
  const P = (ll: [number, number]) => projLL(c, ll[0], ll[1]);
  const rain = v >= 951.51 ? 1 : 0;
  const ganga = v >= 926.61 && v < 951.51;
  const onwardOn = v >= F('अब') - 0.3;
  const snap = fr(F('वापस'), 0.25);

  const fills = [
    { rings: GEO.porus, col: COL.porus, o: s62 && v >= 919 ? 0.45 * fr(919, 0.4) : 0, line: 0.8 },
    { rings: GEO.punjab_gold, col: COL.gold, o: v >= C('मक़दूनी') - 0.2 && v < 952 ? 0.4 : v >= F('अब') - 0.3 ? 0.38 : 0, line: 0.8 },
    { ...wipeFill(GEO.nanda, COL.nanda, v, C('Nanda') - 0.1, 85.14, 25.6, 0.8, 0.5, 1.6e6), o: ganga && v >= C('Nanda') - 0.1 ? 0.5 : v >= F('अब') - 0.3 ? 0.4 : 0 },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(0.65, 3),
    ...river('Jhelum', 1, s61 ? 0.85 : 0.5, s61 ? 6 : 4, s61 ? '#7fd0ff' : undefined), ...river('Indus', 1, 0.55, 4), ...river('Chenab', 1, 0.45), ...river('Ravi', 1, 0.45),
    ...river('Beas', v >= 951.5 ? fr(D('Beas') - 0.2, 0.6) : 1, v >= 951.5 ? 1 : 0.45, v >= 951.5 ? 8 : 4, v >= 951.5 ? '#7fd0ff' : undefined), ...river('Sutlej', 1, 0.45),
    ...river('Ganges', ganga ? fr(C('Ganga') - 0.3, 0.8) : 1, ganga || onwardOn ? 0.9 : 0.5, ganga ? 6 : 4, ganga || onwardOn ? '#7fd0ff' : undefined), ...river('Yamuna', 1, 0.5), ...river('Son', 1, 0.4),
    ...(ganga && v >= C('पार') - 0.1 ? [{ ring: GEO.onward, f: easeOut(fr(C('पार') - 0.1, 1.2)), col: COL.gold, w: 10, head: true, o: 1 - fr(940.3, 0.3), dash: '22 14' }] : []),
    ...(s64 && v >= D('सैनिक') - 0.1 && v < D('सत्तर') ? [{ ring: GEO.march, f: easeOut(fr(D('सैनिक') - 0.1, 1.6)), col: COL.gold, w: 8, head: true, glow: true, o: 1 - fr(D('सत्तर') - 0.4, 0.3) }] : []),
    ...(onwardOn ? [{ ring: GEO.onward, f: v < F('वापस') ? easeOut(fr(F('अब') - 0.3, 1.4)) : 1 - snap, col: COL.gold, w: 14, head: true, o: 1, glow: true }] : []),
  ];
  const night = s64 || s65 || s66 ? fr(951.4, 0.6) : 0;

  const board = (
    <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c13" dim={cmp ? 0.6 * fr(C('मक़दूनी') - 0.15, 0.3) : props.t0 <= v && v < props.t1 ? 0.8 * fr(props.t0, 0.3) : 0}>
      {night > 0 && <AbsoluteFill style={{ background: '#1d2b44', mixBlendMode: 'multiply', opacity: 0.45 * night }} />}
      {/* S61: the bank, then Bucephala */}
      {s61 && v < shotB.t0 + 0.3 && <PlacePin c={c} lon={BANK[0]} lat={BANK[1]} o={fr(A('घावों') - 0.2, 0.3)} hi="Jhelum का किनारा" en="THE BATTLEFIELD BANK" size={36} side="r" />}
      {s61 && v >= A('शहर') - 0.2 && <PlacePin c={c} lon={BANK[0] - 0.01} lat={BANK[1]} o={fr(A('शहर') - 0.2, 0.25)} hi="Bucephala" en="NEAR TODAY'S JHELUM · EXACT SITE UNKNOWN" year="326 BC" size={44} side="r" />}
      {/* S62: the Paurava kingdom, the broken phalanx */}
      {s62 && v >= 919 && <RegionLabel c={c} lon={73.3} lat={32.15} o={fr(919.1, 0.3)} hi="Porus का राज्य" en="THE PAURAVA KINGDOM" size={50} />}
      {s62 && v >= 919 && (() => { const q = P([73.75, 32.9]); return <Phalanx x={q.x} y={q.y} s={1.2} o={fr(919, 0.3)} crack={fr(B('धकेलने') - 0.1, 0.6)} />; })()}
      {/* S63: the Ganga and the Nanda empire */}
      {ganga && (<>
        <RegionLabel c={c} lon={83.9} lat={28.0} o={fr(C('Ganga') + 0.3, 0.3) * (1 - fr(C('Nanda') - 0.3, 0.3))} hi="गंगा" en="GANGA" size={46} col="#cfeaff" />
        <PlacePin c={c} lon={MAG[0]} lat={MAG[1]} o={fr(C('Magadha') - 0.2, 0.25)} hi="पाटलिपुत्र" en="PATALIPUTRA · MAGADHA" size={36} side="r" />
        <RegionLabel c={c} lon={81.4} lat={24.6} o={fr(C('Nanda'), 0.3) * (1 - fr(C('दो') - 0.2, 0.3))} hi="नंद साम्राज्य" en="NANDA EMPIRE" size={62} />
        {v < clip02.t0 + 0.3 && <IconField pts={FIELD.map(([lo, la]) => { const q = projLL(c, lo, la); return [q.x, q.y] as [number, number]; })} src="alexander/cut/icon_elephant_gold.png" h={20} t={v} at={C('हाथियों') - 0.1} dur={0.6} />}
      </>)}
      {/* S64: the camp on the Beas, in the monsoon */}
      {(s64 || s65 || s66) && c.mpp < 600 && (<>
        <RegionLabel c={c} lon={75.35} lat={31.95} o={fr(D('Beas'), 0.3) * (1 - fr(D('सैनिक') - 0.3, 0.3)) + (v >= D('सत्तर') ? fr(D('सत्तर'), 0.3) : 0) * 0} hi="ब्यास नदी" en="BEAS · THE GREEKS' HYPHASIS" size={42} col="#cfeaff" />
        {BLOCKS.map(([lo, la], i) => { const q = P([lo, la]); return <Phalanx key={i} x={q.x} y={q.y} s={0.9 * (200 / c.mpp) ** 0.55} lower={0} seed={i + 1} o={fr(D('Beas'), 0.3)} />; })}
      </>)}
      {s64 && c.mpp > 2000 && (<>
        <PlacePin c={c} lon={22.52} lat={40.76} o={fr(D('घर') - 0.2, 0.25)} hi="घर: Pella" en="HOME · MACEDONIA" size={40} side="r" />
        <PlacePin c={c} lon={75.0} lat={31.47} o={fr(D('दूर') - 0.2, 0.25)} hi="ब्यास" en="THE BEAS" size={40} side="l" />
      </>)}
      {s66 && v >= F('अब') && (<>
        <PlacePin c={c} lon={MAG[0]} lat={MAG[1]} o={1 - snap} hi="गंगा" en="GANGA" size={34} />
        <PlacePin c={c} lon={75.05} lat={31.45} o={fr(F('अब'), 0.3)} hi="ब्यास" en="BEAS · 326 BC" size={34} side="l" />
      </>)}
    </Board2>
  );

  // the Plutarch clipping: the VO's own words, highlighted on "हौसला तोड़ दिया" and "रोक दिया"
  const qw = sw(62, 912.2, 918.4);
  const qhl = qw.map(([w], i) => (/हौसला|तोड़|रोक/.test(w) || (i > 0 && /तोड़|रोक/.test(qw[i - 1][0]))) ? i : -1).filter((i) => i >= 0);

  return (
    <AbsoluteFill>
      {board}
      {rain > 0 && <Atmos kind="rain" t={v} amt={s64 && v >= D('सत्तर') ? 1.4 : 0.9} />}

      {/* ===== S61: Bucephalus ===== */}
      {s61 && v >= A('Plutarch') - 0.05 && v < A('घावों') + 0.1 && <MiniCard x={W * 0.24} y={H * 0.26} t={v} at={A('Plutarch')} out={A('घावों') - 0.15} hi="Plutarch और ज़्यादातर लेखक" en="PLUTARCH, LIFE OF ALEXANDER 61" rot={-4} />}
      <Shot t={v} t0={shotB.t0} t1={shotB.t1} enter="popup" exit="fold" ax={P(BANK).x} ay={P(BANK).y} push={0.08} truck={0.6} fx="dust" fxAmt={0.4} grade="sepia(0.1)"
        layers={[{ src: SCN('58'), x: -60, y: -30, w: W + 120, depth: 10 }]} />
      <AiTag o={on(shotB) ? 1 : 0} text="ILLUSTRATION" />
      <Medal x={140} y={150} r={90} o={s61 && v < 898.2 ? fr(A('घावों') - 0.1, 0.3) * (1 - fr(897.9, 0.3)) : 0} pop={fr(A('घावों') - 0.1, 0.4)} fillK={1} grey={fr(A('दम'), 0.6)}
        fill={<MedalImg src={CUT('10')} asp={ASPX('10')} zoom={1.15} dy={6} />} />
      {s61 && v >= A('घावों') - 0.1 && v < 898.2 && (
        <div style={{ position: 'absolute', left: 250, top: 104, opacity: fr(A('घावों') - 0.1, 0.3) * (1 - fr(897.9, 0.3)) }}>
          <Heavy parts={['Bucephalus']} size={54} />
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 17, letterSpacing: 3, color: v >= A('दम') ? '#ff6b6b' : COL.gold, textShadow: '0 2px 8px #000', marginTop: -4 }}>{v >= A('दम') ? 'DIED OF HIS WOUNDS · 326 BC' : 'ALEXANDER\'S HORSE'}</div>
        </div>
      )}
      {on(shotB) && v >= A('दम') - 0.05 && v < A('वही') && <Slam t={v} at={A('दम')} out={A('वही') - 0.1} x={W * 0.62} y={H * 0.82} rot={-2}><Heavy parts={['घावों से ', ['दम तोड़ देता है', 'red']]} size={90} /></Slam>}
      {on(shotB) && v >= A('वही') - 0.05 && <Tape t={v} at={A('वही')} out={shotB.t1} x={W * 0.6} y={H * 0.84} anchor="c" hi="वही घोड़ा, जो Pella से चला था" en="THE SAME HORSE THAT LEFT PELLA" size={58} />}
      {s61 && v >= A('याद', 2) - 0.05 && v < A('शहर') && <Tape t={v} at={A('याद', 2)} out={A('शहर') - 0.1} x={W / 2} y={H * 0.15} anchor="c" hi="उसकी याद में, एक शहर" en="A CITY IN HIS MEMORY" size={58} />}
      {s61 && v >= A('Bucephala') - 0.05 && <Slam t={v} at={A('Bucephala')} out={902.0} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['Bucephala', 'gold']]} size={120} /></Slam>}

      {/* ===== S62: the real story ===== */}
      {s62 && v < B('Greek') && <Slam t={v} at={B('असली')} out={B('Greek') - 0.05} x={W / 2} y={H * 0.45} from={1.6}><Heavy parts={['अब ', ['असली', 'gold'], ' बात']} size={150} /></Slam>}
      {s62 && v >= B('Greek') - 0.05 && v < card.t0 + 0.2 && <MiniCard x={W * 0.3} y={H * 0.3} t={v} at={B('Greek')} out={card.t0 + 0.1} cross={B('कहानी')} hi="Greek लेखक: अपना नुक़सान 'बहुत कम'" en="THE GREEK ACCOUNTS: 'FEW LOSSES'" rot={-4} />}
      {s62 && v >= B('वो') - 0.05 && v < card.t0 && <Tape t={v} at={B('वो')} out={card.t0 - 0.05} x={W * 0.66} y={H * 0.6} anchor="c" hi="पर उसके बाद जो हुआ..." en="BUT WHAT HAPPENED NEXT" size={56} />}
      {v >= card.t0 && v < card.t1 + 0.4 && (
        <AbsoluteFill style={{ opacity: fr(card.t0, 0.2) * (1 - fr(card.t1, 0.35)) }}>
          <SourceCard bg={board} t={v} at={card.t0} author="Plutarch" work="Life of Alexander, 62" note="(सिकंदर के लगभग 420 साल बाद लिखा गया)" line={qw} hl={qhl} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 110, textAlign: 'center', fontFamily: 'AXFell', fontStyle: 'italic', fontSize: 28, color: 'rgba(240,228,200,0.85)', opacity: fr(card.t0 + 1.0, 0.3) }}>
            “this last battle with Porus took the edge off the courage of the Macedonians, and stayed their further progress into India.” (tr. B. Perrin, 1919)
          </div>
        </AbsoluteFill>
      )}
      {s62 && v >= 919 && (<>
        <Count v={v} at={B('बीस')} to={20000} hi="पैदल" x={W * 0.78} y={H * 0.32} out={B('धकेलने') - 0.1} />
        <Count v={v} at={B('दो')} to={2000} hi="घुड़सवार" x={W * 0.78} y={H * 0.62} out={B('धकेलने') - 0.1} />
        {v < B('धकेलने') && <Tape t={v} at={B('सिर्फ़')} out={B('धकेलने') - 0.15} x={W * 0.76} y={H * 0.12} anchor="c" hi="Porus के पास सिर्फ़" en="ALL PORUS HAD (PLUTARCH)" size={52} />}
        {v >= B('धकेलने') - 0.05 && <Slam t={v} at={B('धकेलने')} out={926.55} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['पीछे धकेलने में ही ', ['ये हालत', 'red']]} size={92} /></Slam>}
      </>)}

      {/* ===== S63: across the Ganga ===== */}
      {s63 && v >= C('पार') - 0.05 && v < C('Gangaridai') - 0.1 && <Slam t={v} at={C('पार')} out={C('Gangaridai') - 0.15} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['गंगा', 'gold'], ' के उस पार क्या था?']} size={96} /></Slam>}
      {s63 && v >= C('Gangaridai') - 0.05 && v < C('Nanda') && <Tape t={v} at={C('Gangaridai')} out={C('Nanda') - 0.1} x={W / 2} y={H * 0.15} anchor="c" hi="Gangaridai और Prasii के राजा" en="PLUTARCH, LIFE OF ALEXANDER 62" size={58} />}
      {s63 && v >= C('दो') - 0.1 && v < clip02.t0 + 0.2 && (
        <div style={{ position: 'absolute', right: 90, top: H * 0.12, textAlign: 'right' }}>
          {([['2,00,000', 'पैदल', C('दो'), '#fff'], ['80,000', 'घुड़सवार', C('अस्सी'), '#fff'], ['8,000', 'रथ', C('आठ'), '#fff'], ['6,000', 'हाथी', C('छह'), COL.gold]] as [string, string, number, string][]).map(([n, l, at, col], i) => {
            const k = fr(at - 0.05, 0.2);
            return (
              <div key={i} style={{ opacity: k, transform: `translateX(${(1 - easeOut(k)) * 80}px) scale(${i === 3 ? 1.25 : 1})`, transformOrigin: '100% 50%', marginBottom: i === 2 ? 28 : 6, whiteSpace: 'nowrap' }}>
                <span style={{ fontFamily: NUM, fontSize: 112, color: col, textShadow: '0 6px 24px #000', lineHeight: 1 }}>{n}</span>
                <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff', textShadow: '0 3px 12px #000', marginLeft: 18 }}>{l}</span>
              </div>
            );
          })}
        </div>
      )}
      <Clip T0={-1.5} t={v} t0={clip02.t0} t1={clip02.t1} src="alexander/veo/V02.mp4" from={3.0} enter="dive" exit="dive" />
      <AiTag o={on(clip02) || on(clip03) ? 1 : 0} />
      {on(clip02) && <Tape t={v} at={clip02.t0 + 0.2} out={clip02.t1} x={70} y={96} hi="नंद साम्राज्य की सेना" en="THE NANDA ARMY · MAGADHA" size={52} />}
      {cmp && (<>
        <Tape t={v} at={C('हिसाब')} out={950.1} x={W / 2} y={H * 0.1} anchor="c" hi="मक़दूनी सैनिकों का हिसाब" en="THE SOLDIERS DO THE SUM · 1 ICON = 50 ELEPHANTS" size={56} />
        {v >= C('दो', 2) - 0.1 && (<>
          <div style={{ position: 'absolute', left: 160, top: H * 0.27, opacity: fr(C('दो', 2) - 0.1, 0.2) }}>
            <div style={{ fontFamily: NUM, fontSize: 120, color: COL.porus, lineHeight: 1, textShadow: '0 6px 24px #000' }}>200</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', textShadow: '0 3px 12px #000' }}>Porus के हाथी</div>
          </div>
          <EleGrid n={4} cols={2} x={170} y={H * 0.56} size={90} at={C('हाथियों', 2) - 0.1} v={v} dur={0.3} />
          {v >= C('हुआ') && <div style={{ position: 'absolute', left: 120, top: H * 0.82, opacity: fr(C('हुआ'), 0.2) }}><Heavy parts={[['ये हाल', 'red']]} size={70} /></div>}
        </>)}
        {v >= C('छह', 2) - 0.1 && (<>
          <div style={{ position: 'absolute', left: 640, top: H * 0.2, opacity: fr(C('छह', 2) - 0.1, 0.2) }}>
            <span style={{ fontFamily: NUM, fontSize: 120, color: COL.gold, lineHeight: 1, textShadow: '0 6px 24px #000' }}>6,000</span>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', textShadow: '0 3px 12px #000', marginLeft: 16 }}>नंद के हाथी</span>
          </div>
          <EleGrid n={120} cols={15} x={650} y={H * 0.38} size={70} at={C('छह', 2) - 0.05} v={v} dur={1.2} />
        </>)}
        {v >= C('क्या', 2) - 0.05 && <Slam t={v} at={C('क्या', 2)} out={951.45} x={W * 0.62} y={H * 0.86} rot={-2}><Heavy parts={['तो ', ['क्या होगा?', 'red']]} size={100} /></Slam>}
      </>)}

      {/* ===== S64: the Beas, 326 BC ===== */}
      {s64 && v < D('Beas') && <Slam t={v} at={951.6} out={D('Beas') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['326 ई.पू.', 'gold'], ' · बारिश का मौसम']} size={92} /></Slam>}
      {s64 && v >= D('Greeks') - 0.05 && v < D('सैनिक') && <Tape t={v} at={D('Greeks')} out={D('सैनिक') - 0.1} x={W / 2} y={H * 0.15} anchor="c" hi="Greeks के लिए: Hyphasis" en="ARRIAN, ANABASIS 5.24" size={56} />}
      {s64 && v >= D('आठ') - 0.05 && v < D('Diodorus') && <Slam t={v} at={D('आठ')} out={D('Diodorus') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['~8 साल से ', ['घर से दूर', 'gold']]} size={100} /></Slam>}
      {s64 && v >= D('Diodorus') - 0.05 && v < clip03.t0 + 0.2 && <MiniCard x={W * 0.25} y={H * 0.28} t={v} at={D('Diodorus')} out={clip03.t0 + 0.1} hi="Diodorus" en="DIODORUS, LIBRARY 17.94" rot={-4} />}
      {s64 && <Count v={v} at={D('सत्तर')} to={70} hi="दिन लगातार बारिश" x={W * 0.64} y={H * 0.4} out={clip03.t0 - 0.05} />}
      <Clip T0={-1.5} t={v} t0={clip03.t0} t1={clip03.t1} src="alexander/veo/V03.mp4" from={2.5} enter="dive" exit="dive" />
      {on(clip03) && <Tape t={v} at={clip03.t0 + 0.2} out={clip03.t1} x={70} y={96} hi="70 दिन की बारिश" en="SEVENTY DAYS OF RAIN" size={52} />}
      {v >= props.t0 && v < props.t1 + 0.3 && (
        <AbsoluteFill style={{ opacity: 1 - fr(props.t1, 0.3) }}>
          {([
            [[1, 1, 1473, 1468], W * 0.2, D('कपड़े'), D('फट'), 'कपड़े फटे', undefined, 460],
            [[1500, 238, 3699, 1783], W * 0.53, D('घोड़ों'), D('घिस'), 'खुर घिसे', 'polygon(0 0, 100% 0, 100% 100%, 13% 100%, 13% 84%, 0 84%)', 520],
            [[28, 1540, 1775, 1838], W * 0.83, D('हथियार'), D('कुंद'), 'हथियार कुंद', undefined, 150],
          ] as [[number, number, number, number], number, number, number, string, string | undefined, number][]).map(([r, x, at, g, l, clip, h], i) => (
            <React.Fragment key={i}>
              <Crop r={r} x={x} y={H * 0.74} h={h} grey={fr(g, 0.4)} pop={fr(at - 0.1, 0.3)} clip={clip} />
              {v >= g - 0.05 && <div style={{ position: 'absolute', left: x, top: H * 0.78, transform: 'translateX(-50%)', opacity: fr(g - 0.05, 0.15) }}><Heavy parts={[[l, 'red']]} size={60} /></div>}
            </React.Fragment>
          ))}
          <AiTag text="ILLUSTRATION" />
        </AbsoluteFill>
      )}

      {/* ===== S65: the speech, the silence, Coenus ===== */}
      <Shot t={v} t0={speech.t0} t1={speech.t1} enter="popup" exit="fold" ax={P(CAMP).x} ay={P(CAMP).y} push={0.07} truck={1.2} fx="rain" fxAmt={1.1}
        layers={[
          { src: SCN('B01a'), x: -60, y: -40, w: 2040, depth: 8, filter: 'brightness(0.85)' },
          { src: CUT('B01c'), x: 860, y: 150, w: 250, depth: 22 },
          { src: CUT('B01b'), x: -60, y: 420, w: 2040, depth: 60, filter: 'brightness(0.78)' },
        ]} />
      <AiTag o={on(speech) || on(coenus) || on(tent) || on(omen) ? 1 : 0} text="ILLUSTRATION" />
      {on(speech) && v < E('कोई') && <Tape t={v} at={E('भाषण')} out={E('कोई') - 0.1} x={W / 2} y={H * 0.12} anchor="c" hi="आगे चलने के लिए भाषण" en="A SPEECH: MARCH ON" size={58} />}
      {on(speech) && v >= E('कोई') - 0.05 && <KWords t={v} words={[['कोई', E('कोई')], ['कुछ', E('कुछ')], ['नहीं', E('नहीं')], ['बोलता', E('बोलता')]]} y={H * 0.14} size={120} hl={[2]} hlCol={COL.red} out={speech.t1 - 0.1} />}
      {s65 && v >= E('फिर') - 0.05 && v < coenus.t0 && <Tape t={v} at={E('फिर')} out={coenus.t0 - 0.05} x={W / 2} y={H * 0.15} anchor="c" hi="फिर उसका पुराना जनरल..." en="THEN HIS OLD GENERAL" size={60} />}
      <Shot t={v} t0={coenus.t0} t1={coenus.t1} enter="popup" exit="fold" ax={P(CAMP).x} ay={P(CAMP).y} push={0.1} truck={0.6} fx="rain" fxAmt={1.0}
        title={{ hi: 'Coenus', en: 'HIS OLD GENERAL · ARRIAN, ANABASIS 5.27', x: 80, y: H - 200, at: E('Coenus'), size: 84 }}
        layers={[
          { src: SCN('B01a'), x: -60, y: -40, w: 2040, depth: 6, blur: 3, filter: 'brightness(0.7)' },
          { src: CUT('B01b'), x: -200, y: 480, w: 1600, depth: 24, blur: 1.5, filter: 'brightness(0.6)' },
          { src: CUT('60'), x: 1000, y: H - 1000 + 60, w: 1000 * ASPX('60'), depth: 60 },
        ]} />
      {on(coenus) && v >= E('महाराज') - 0.1 && v < E('हर') && (
        <div style={{ position: 'absolute', left: -W * 0.2, right: 0, top: 0 }}>
          <Words t={v} y={H * 0.09} size={66} words={sw(65, 979.9, 982.9)} out={E('हर') - 0.1} />
          <Words t={v} y={H * 0.22} size={86} words={sw(65, 983.2, 984.6)} hl={[2, 3]} hlCol={COL.red} out={E('हर') - 0.1} en="VERY FEW ARE LEFT" enAt={E('बचे')} />
        </div>
      )}
      {on(coenus) && v >= E('हर') - 0.05 && (
        <div style={{ position: 'absolute', left: -W * 0.2, right: 0, top: 0 }}>
          <Words t={v} y={H * 0.09} size={66} words={sw(65, 984.9, 986.8)} />
          <Words t={v} y={H * 0.22} size={90} words={sw(65, 987.0, 989.3)} hl={[0, 1]} hlCol={COL.gold} en="EVERY SOLDIER JUST WANTS TO SEE HIS FAMILY ONCE" enAt={E('देखना')} />
        </div>
      )}

      {/* ===== S66: three days in the tent, the omens, "वापस!" ===== */}
      <Shot t={v} t0={tent.t0} t1={tent.t1} enter="popup" exit="fold" ax={P(CAMP).x} ay={P(CAMP).y} push={0.02} truck={0.1} fx="rain" fxAmt={1.2}
        layers={[{ src: SCN('61'), x: -60, y: -30, w: W + 120, depth: 4 }]} />
      {on(tent) && (() => {
        const d = v < F('दिन') + 0.9 ? 1 : v < F('दिन') + 1.9 ? 2 : 3;
        const k = v < F('दिन') + 0.9 ? fr(F('तीन') - 0.05, 0.2) : 1;
        return (
          <div style={{ position: 'absolute', left: 90, top: 80, opacity: k }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 3px 12px #000' }}>तंबू में बंद</div>
            <div key={d} style={{ fontFamily: NUM, fontSize: 170, color: COL.gold, lineHeight: 1, textShadow: '0 6px 26px #000', transform: `scale(${back(fr(d === 1 ? F('तीन') : F('दिन') + (d - 1) * 0.95 - 0.05, 0.2))})`, transformOrigin: '0 50%' }}>दिन {d}</div>
          </div>
        );
      })()}
      {on(tent) && v >= F('उम्मीद') - 0.05 && <Tape t={v} at={F('उम्मीद')} out={tent.t1} x={W / 2} y={H * 0.84} anchor="c" hi="इस उम्मीद में कि सेना फ़ैसला बदलेगी" en="WAITING FOR THE ARMY TO CHANGE ITS MIND" size={56} />}
      {s66 && v >= F('पर') - 0.05 && v < omen.t0 && <Slam t={v} at={F('नहीं')} out={omen.t0 - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['पर सेना ', ['नहीं बदलती', 'red']]} size={100} /></Slam>}
      <Shot t={v} t0={omen.t0} t1={omen.t1} enter="dive" exit="dive" ax={P(CAMP).x} ay={P(CAMP).y} push={0.08} truck={0.6} fx="rain" fxAmt={1.0}
        layers={[{ src: SCN('62'), x: -60, y: -30, w: W + 120, depth: 8 }]} />
      {on(omen) && v < F('संकेत') && <Tape t={v} at={F('देवताओं')} out={F('संकेत') - 0.1} x={W / 2} y={H * 0.14} anchor="c" hi="देवताओं को बलि" en="A SACRIFICE (ARRIAN 5.28)" size={56} />}
      {on(omen) && v >= F('संकेत') - 0.05 && <Slam t={v} at={F('बुरे')} out={omen.t1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['संकेत: ', ['बुरे', 'red']]} size={110} /></Slam>}
      {s66 && v >= F('इज़्ज़त') - 0.05 && v < F('हुक्म') && <Tape t={v} at={F('इज़्ज़त')} out={F('हुक्म') - 0.1} x={W / 2} y={H * 0.15} anchor="c" hi="इज़्ज़त बचाने का बहाना" en="A WAY TO SAVE FACE" size={60} />}
      {s66 && v >= F('हुक्म') - 0.05 && v < F('वापस') && <Tape t={v} at={F('हुक्म')} out={F('वापस') - 0.05} x={W / 2} y={H * 0.15} anchor="c" hi="और वो हुक्म देता है:" en="AND HE GIVES THE ORDER" size={60} />}
      {s66 && v >= F('वापस') - 0.05 && <Slam t={v} at={F('वापस')} out={1007.9} x={W / 2} y={H * 0.42} from={1.7}><Heavy parts={[['वापस!', 'gold']]} size={300} /></Slam>}

      <Kick t={v} hits={[A('दम'), A('Bucephala'), B('असली'), B('बीस'), B('धकेलने'), C('Ganga'), C('दो'), C('अस्सी'), C('आठ'), C('छह'), C('छह', 2), C('क्या', 2), D('तीन'), D('आठ'), D('सत्तर'), D('फट'), D('घिस'), D('कुंद'), E('नहीं'), E('कम'), F('नहीं'), F('बुरे'), F('वापस')]} amt={0.3} />
    </AbsoluteFill>
  );
};
