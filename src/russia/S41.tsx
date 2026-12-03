import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { Face } from './S25';
import { ShipIcon } from './S28';
import { NameBox } from './S32';
import { NAPO } from './S39';
import { ALEX } from './S40';

/** Scene 41 (13:02.65–13:36.96): "Aur kuch hi saalon mein sab ulta ho jaata hai. Jo Napoleon kabhi Russia ka dost tha, wahi ab
 * lagbhag poore Europe par raaj kar raha tha. Aur Alexander uske khilaaf khada tha. Napoleon ki ladaai Britain se thi. Aur
 * Britain ko todne ke liye usne poore Europe ko uske saath vyapaar karne se rok diya. Russia ko bhi ye maanna pada. Par isse
 * sabse zyada nuksaan Russia ke apne vyapaar ko ho raha tha. To Alexander ne ye paabandi maanna band kar diya. Aur Napoleon ke
 * liye ye ek khuli chunauti thi. Yahi Russia par uske hamle ki badi wajahon mein se ek bani. 1812."
 * The old friendship line flips red → Napoleon's Europe spreads in violet from Paris → Alexander faces him from St Petersburg
 * → British ships are turned away as padlocks close Europe's ports one by one (the Continental System) → Russia's ports lock
 * too, its own trade sinks → Alexander breaks the Russian locks and ships sail in again (1810) → a red challenge between the
 * two capitals → violet arrows turn on Russia: 1812. */
export const S41_T0 = 782.65, S41_T1 = 816.96;
export const S41_DUR = S41_T1 - S41_T0;
const NEVER = 1e9;
const T = {
  aur: 782.65, saalon: 783.22, sab: 783.91, ulta: 784.05, jo: 784.8, napoleon: 785.29, kabhi: 785.78, dost: 786.6, wahi: 787.29,
  lagbhag: 788.16, poore: 788.71, europe: 789.05, raaj: 789.71, aur2: 790.55, alex: 790.96, khilaaf: 792.09, khada: 792.47,
  napoleon2: 792.95, ladaai: 793.8, britain: 794.07, aur3: 795.04, britain2: 795.25, todne: 795.75, usne: 796.45,
  europe2: 797.4, vyapaar: 798.62, rok: 799.51, diya: 799.82, russia: 800.07, maanna: 801.07, pada: 801.4, par: 801.62,
  sabse: 802.44, nuksaan: 803.33, russia2: 803.78, vyapaar2: 804.91, to: 805.93, alex2: 806.27, paabandi: 807.31, band: 808.18,
  aur4: 808.89, napoleon3: 809.38, khuli: 810.98, chunauti: 811.36, yahi: 811.95, russia3: 812.64, hamle: 813.56,
  wajahon: 814.49, bani: 815.4, y1812: 815.65,
};
const VIOLET = '#7A4FE0', LILAC = '#B9A2F2';
const SPB: [number, number] = [30.32, 59.94], PAR: [number, number] = [2.35, 48.86], LON: [number, number] = [-0.13, 51.51];
const PORTS: [string, string, number, number][] = [
  ['लिस्बन', 'LISBON', -9.14, 38.72], ['बोर्दो', 'BORDEAUX', -0.58, 44.84], ['एम्स्टर्डम', 'AMSTERDAM', 4.9, 52.37],
  ['हैम्बर्ग', 'HAMBURG', 9.99, 53.55], ['जेनोआ', 'GENOA', 8.93, 44.41], ['ट्रिएस्ट', 'TRIESTE', 13.77, 45.65], ['डान्ज़िग', 'DANZIG', 18.65, 54.35],
];
const RU_PORTS: [string, string, number, number][] = [['रीगा', 'RIGA', 24.1, 56.95], ['सेंट पीटर्सबर्ग', 'ST PETERSBURG', 30.32, 59.94]];
const SHIPS: [number, number, number, number][] = [   // British ships: from, toward (lon/lat)
  [-6.0, 49.5, -9.6, 40.0], [-4.0, 48.6, -1.6, 45.6], [2.0, 52.6, 4.4, 52.5], [5.0, 54.6, 8.6, 54.1], [11.0, 56.6, 17.6, 55.0], [16.0, 57.6, 22.8, 57.4],
];

// prettier-ignore
const KEYS: CK[] = [
  K(782.65, 58.0, 41.5, 12500, 28),   // where scene 40 ended
  K(784.6, 15.0, 53.0, 7400, 30),     // Europe: the old friendship line
  K(789.8, 11.0, 50.0, 7800, 30),     // Napoleon's Europe
  K(792.8, 14.0, 52.0, 7600, 30),
  K(795.0, 6.0, 49.5, 7000, 30),      // London and the ports
  K(799.9, 8.0, 50.0, 6600, 30),
  K(801.6, 25.5, 58.0, 2900, 31),     // Russia's ports
  K(805.8, 26.5, 58.3, 2600, 31),
  K(808.8, 25.0, 58.0, 2900, 31),
  K(811.9, 15.0, 53.0, 7600, 30),     // an open challenge
  K(816.96, 25.0, 54.0, 5600, 31),    // toward Russia, 1812
];

const FRIEND = curve([SPB, [17.0, 57.6], PAR], 16);
const ARROWS = [curve([[12.0, 52.4], [18.0, 53.6], [23.4, 54.8]], 8), curve([[10.0, 50.0], [17.0, 51.6], [23.8, 53.6]], 8), curve([[14.0, 55.4], [19.5, 56.0], [23.6, 55.6]], 8)];

const Lock: React.FC<{ x: number; y: number; k: number; open: number; col: string; o: number }> = ({ x, y, k, open, col, o }) => (k <= 0 || o <= 0 ? null : (
  <svg width={64} height={74} viewBox="0 0 64 74" style={{ position: 'absolute', left: x - 32, top: y - 86, opacity: o * clamp01(k * 2), transform: `scale(${0.5 + 0.5 * back(k)})`, transformOrigin: '32px 74px', filter: 'drop-shadow(0 5px 6px rgba(0,0,0,0.7))' }}>
    <path d={`M18 34 L18 22 Q18 8 32 8 Q46 8 46 22 L46 ${34 - 14 * open}`} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" transform={`rotate(${-28 * open} 18 34)`} />
    <rect x={8} y={32} width={48} height={36} rx={7} fill={col} stroke="#1b1d21" strokeWidth={3} />
    <circle cx={32} cy={47} r={5} fill="#1b1d21" /><rect x={30} y={49} width={4} height={10} fill="#1b1d21" />
  </svg>
));

export const S41: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S41_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);

  const frG = clamp01((t - T.wahi) / 2.0);
  const fills: FillSpec[] = [
    { rings: GEO.era['1796'], col: COL.russia, o: 0.24 + 0.3 * zf, line: 0.9 },
    { rings: GEO.sweden1700, col: COL_SE, o: (0.08 + 0.12 * zf) * (1 - frG), line: 0.5 * (1 - frG) },
    { rings: GEO.ottoman1700, col: COL_OT, o: (0.08 + 0.16 * zf) * (1 - frG), line: 0.6 * (1 - frG) },
    { rings: GEO.fr_allies1812, col: LILAC, o: 0.45 * frG, wipe: { lon: PAR[0], lat: PAR[1], g: frG, R: 3.2e6 }, line: 0.7 * frG },
    { rings: GEO.fr_empire1812, col: VIOLET, o: 0.6 * frG, wipe: { lon: PAR[0], lat: PAR[1], g: frG, R: 3.2e6 }, line: 0.9 * frG },
  ];
  const flip = clamp01((t - T.ulta) / 0.5);
  const lines: LineSpec[] = [
    { ring: FRIEND, f: 1, col: flip > 0.5 ? COL.russia : COL.gold, w: 9, dash: '16 10', glow: true, o: win(t, T.aur, T.wahi, 0.3, 0.5) },
    ...ARROWS.map((ring, i) => ({ ring, f: inOut(clamp01((t - T.hamle + 0.3 - 0.15 * i) / 1.2)), col: VIOLET, w: 18, head: true, glow: true, o: win(t, T.hamle - 0.4, NEVER, 0.2, 0.1) }) as LineSpec),
  ];

  const year = yearAt([[0, 1801], [T.wahi - 0.3, 1807], [T.alex2 - 0.3, 1810], [T.y1812 - 0.3, 1812]], t, 0.8);
  const spb = projLL(c, ...SPB), par = projLL(c, ...PAR), mid = projLL(c, 17.0, 57.0);
  const R = 82;
  const napO = Math.max(win(t, T.napoleon - 0.3, T.russia + 0.4, 0.25, 0.4), win(t, T.aur4 - 0.4, NEVER, 0.4, 0.1)), napK = clamp01((t - T.napoleon + 0.3) / 0.4);
  const alexO = win(t, T.alex - 0.3, NEVER, 0.25, 0.1), alexK = clamp01((t - T.alex + 0.3) / 0.4);
  const lockAt = (i: number) => T.rok - 0.9 + 0.17 * i;
  const ruLockK = (i: number) => clamp01((t - T.maanna + 0.4 - 0.2 * i) / 0.35);
  const ruOpen = inOut(clamp01((t - T.band + 0.1) / 0.5));
  const chal = win(t, T.khuli - 0.2, T.yahi + 0.4, 0.2, 0.4);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the friendship flips */}
      {t < T.wahi + 0.3 && (
        <svg width={120} height={90} viewBox="0 0 120 90" style={{ position: 'absolute', left: mid.x - 60, top: mid.y - 45, opacity: win(t, T.aur, T.wahi, 0.3, 0.4), transform: `rotate(${180 * inOut(flip)}deg)`, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.7))' }}>
          <circle cx={60} cy={45} r={42} fill="rgba(12,14,18,0.9)" stroke={flip > 0.5 ? COL.russia : COL.gold} strokeWidth={4} />
          <path d="M24 50 L44 36 L60 42 L76 34 L96 48 M44 36 L58 54 L70 50 M60 42 L72 56 L82 50" stroke={flip > 0.5 ? COL.russia : COL.gold} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Words t={t} words={[['और', T.aur], ['कुछ', 782.85], ['ही', 783.05], ['सालों', T.saalon], ['में', 783.55], ['सब', T.sab], ['उल्टा', T.ulta], ['हो', 784.33], ['जाता', 784.45], ['है', 784.73]]} y={70} size={96} hl={[6]} hlCol={COL.russia} out={T.jo - 0.2} en="AND WITHIN A FEW YEARS, EVERYTHING TURNS AROUND" enAt={T.ulta} />

      {/* Napoleon's Europe; Alexander against him */}
      <Face x={par.x - 10} y={par.y + 150} r={R} src={NAPO.src} w={NAPO.w} l={NAPO.l} tp={NAPO.tp} ring={t > T.chunauti ? COL.russia : VIOLET} o={napO} k={napK} />
      <NameBox x={par.x - 10} y={par.y + 150 + R + 8} hi="नेपोलियन" en={t < T.wahi ? 'ONCE A FRIEND' : 'EMPEROR OF THE FRENCH'} o={napO * clamp01((t - T.napoleon) / 0.3)} />
      <MapLabel c={c} lon={13.0} lat={49.8} hi="नेपोलियन का यूरोप" en="NAPOLEON'S EUROPE, ABOUT 1810" size={38} col="#e6dcff" o={win(t, T.europe - 0.2, T.vyapaar - 0.6, 0.4, 0.4)} />
      <Face x={spb.x + 120} y={spb.y + 120} r={R} src={IMG('49')} w={ALEX.w} l={ALEX.l} tp={ALEX.tp} ring={COL.russia} o={alexO} k={alexK} />
      <NameBox x={spb.x + 120} y={spb.y + 120 + R + 8} hi="अलेक्ज़ेंडर I" en="ALEXANDER I" o={alexO * clamp01((t - T.alex) / 0.3)} />
      <Words t={t} words={[['जो', T.jo], ['नेपोलियन', T.napoleon], ['कभी', T.kabhi], ['रूस', 786.07], ['का', 786.47], ['दोस्त', T.dost], ['था', 787.04]]} y={70} size={100} hl={[1, 5]} hlCol={COL.gold} out={T.wahi - 0.2} en="THE NAPOLEON WHO WAS ONCE RUSSIA'S FRIEND" enAt={T.dost} />
      <Words t={t} words={[['वही', T.wahi], ['अब', 787.95], ['लगभग', T.lagbhag], ['पूरे', T.poore], ['यूरोप', T.europe], ['पर', 789.51], ['राज', T.raaj], ['कर', 789.98], ['रहा', 790.13], ['था', 790.36]]} y={70} size={92} hl={[3, 4, 6]} hlCol={LILAC} out={T.aur2 - 0.2} en="NOW RULED ALMOST ALL OF EUROPE" enAt={T.europe} />
      <Words t={t} words={[['और', T.aur2], ['अलेक्ज़ेंडर', T.alex], ['उसके', 791.69], ['ख़िलाफ़', T.khilaaf], ['खड़ा', T.khada], ['था', 792.75]]} y={70} size={104} hl={[1, 3]} hlCol={COL.russia} out={T.napoleon2 - 0.2} en="AND ALEXANDER STOOD AGAINST HIM" enAt={T.khilaaf} />

      {/* Britain; the ports of Europe shut */}
      <Pin c={c} lon={LON[0]} lat={LON[1]} o={win(t, T.britain - 0.2, T.russia + 0.5, 0.3, 0.4)} hi="ब्रिटेन" en="BRITAIN" size={30} side="l" col={COL.eic} />
      {SHIPS.map(([lo0, la0, lo1, la1], i) => {
        const go = inOut(clamp01((t - T.vyapaar + 1.6 - 0.12 * i) / 1.6));
        const back_ = inOut(clamp01((t - lockAt(i) - 0.15) / 0.8));
        const u = go * 0.85 - back_ * 0.45;
        const p = projLL(c, lo0 + (lo1 - lo0) * u, la0 + (la1 - la0) * u);
        const o = win(t, T.vyapaar - 1.6, T.russia + 0.3, 0.3, 0.4);
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: 0, transform: (back_ > 0.05) === (lo1 > lo0) ? 'scaleX(-1)' : undefined, transformOrigin: `${p.x}px ${p.y}px` }}>
            <ShipIcon x={p.x} y={p.y} col="#ffc0de" o={o} s={1.5} />
          </div>
        );
      })}
      {PORTS.map(([hi, en, lo, la], i) => {
        const p = projLL(c, lo, la), k = clamp01((t - lockAt(i)) / 0.3);
        return <Lock key={en} x={p.x} y={p.y} k={k} open={0} col={VIOLET} o={win(t, lockAt(i), T.russia + 0.4, 0.05, 0.5)} />;
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: win(t, T.rok - 0.6, T.russia, 0.3, 0.3) }}>
        <div style={{ padding: '8px 26px 4px', borderRadius: 12, background: 'rgba(12,14,18,0.86)', border: `2px solid ${LILAC}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>ब्रिटेन से व्यापार बंद</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 4, color: LILAC }}>THE CONTINENTAL SYSTEM · FROM 1806</div>
        </div>
      </div>
      <Words t={t} words={[['नेपोलियन', T.napoleon2], ['की', 793.65], ['लड़ाई', T.ladaai], ['ब्रिटेन', T.britain], ['से', 794.49], ['थी', 794.67]]} y={70} size={104} hl={[3]} hlCol={COL.eic} out={T.aur3 - 0.2} en="NAPOLEON'S WAR WAS WITH BRITAIN" enAt={T.britain} />
      <Words t={t} words={[['और', T.aur3], ['ब्रिटेन', T.britain2], ['को', 795.6], ['तोड़ने', T.todne], ['के', 796.11], ['लिए', 796.27]]} y={70} size={104} hl={[1, 3]} hlCol={COL.eic} out={T.usne - 0.2} en="AND TO BREAK BRITAIN" enAt={T.todne} />
      <Words t={t} words={[['उसने', T.usne], ['पूरे', 796.98], ['यूरोप', T.europe2], ['को', 797.84], ['उसके', 798.05], ['साथ', 798.38], ['व्यापार', T.vyapaar], ['करने', 799.05], ['से', 799.36], ['रोक', T.rok], ['दिया', T.diya]]} y={70} size={86} hl={[6, 9, 10]} hlCol={LILAC} out={T.russia - 0.2} en="HE BARRED ALL OF EUROPE FROM TRADING WITH IT" enAt={T.rok} />

      {/* Russia's ports lock too; its own trade suffers; Alexander breaks the locks */}
      {RU_PORTS.map(([hi, en, lo, la], i) => {
        const p = projLL(c, lo, la);
        return <Lock key={en} x={p.x} y={p.y} k={ruLockK(i)} open={ruOpen} col={ruOpen > 0.5 ? COL.gold : VIOLET} o={win(t, T.maanna - 0.4, T.khuli, 0.05, 0.4)} />;
      })}
      {RU_PORTS.map(([hi, en, lo, la]) => <Pin key={en} c={c} lon={lo} lat={la} o={win(t, T.russia, T.khuli, 0.3, 0.4)} hi={hi} en={en} size={22} side="l" col="#fff" />)}
      {[0, 1, 2].map((i) => {
        const k = inOut(clamp01((t - T.band - 0.2 - 0.3 * i) / 2.2));
        const [a, b, c2, d] = [[20.6, 59.3, 28.6, 59.95], [21.0, 58.7, 28.0, 59.85], [21.0, 57.3, 23.7, 57.15]][i];
        const p = projLL(c, a + (c2 - a) * k, b + (d - b) * k);
        return <ShipIcon key={i} x={p.x} y={p.y} col="#f3e6c8" o={win(t, T.band - 0.1, T.chunauti, 0.3, 0.4)} s={1.6} />;
      })}
      {(() => {
        const p = projLL(c, 20.2, 56.0), k = clamp01((t - T.nuksaan + 0.2) / 0.35);
        return k > 0 && t < T.to + 0.3 ? (
          <div style={{ position: 'absolute', left: p.x - 40, top: p.y, opacity: win(t, T.nuksaan - 0.2, T.to + 0.2, 0.2, 0.3), transform: `scale(${back(k)})`, display: 'flex', alignItems: 'center', gap: 14, padding: '8px 20px 6px', borderRadius: 12, background: 'rgba(12,14,18,0.9)', border: `3px solid ${COL.russia}` }}>
            <svg width={50} height={60} viewBox="0 0 50 60"><path d="M25 4 L25 44 M8 30 L25 52 L42 30" stroke={COL.russia} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff', lineHeight: 1.1 }}>रूस का व्यापार</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: 'rgba(255,255,255,0.65)' }}>RUSSIA'S OWN TRADE HURT</div>
            </div>
          </div>
        ) : null;
      })()}
      <Words t={t} words={[['रूस', T.russia], ['को', 800.71], ['भी', 800.84], ['ये', 800.98], ['मानना', T.maanna], ['पड़ा', T.pada]]} y={70} size={110} hl={[0, 4]} hlCol={LILAC} out={T.par - 0.2} en="RUSSIA HAD TO GO ALONG TOO" enAt={T.maanna} />
      <Words t={t} words={[['पर', T.par], ['इससे', 802.09], ['सबसे', T.sabse], ['ज़्यादा', 802.93], ['नुक़सान', T.nuksaan], ['रूस', T.russia2], ['के', 804.33], ['अपने', 804.51], ['व्यापार', T.vyapaar2], ['को', 805.27], ['हो', 805.42], ['रहा', 805.56], ['था', 805.73]]} y={70} size={84} hl={[4, 8]} hlCol={COL.russia} out={T.to - 0.2} en="BUT IT HURT RUSSIA'S OWN TRADE MOST OF ALL" enAt={T.nuksaan} />
      <Words t={t} words={[['तो', T.to], ['अलेक्ज़ेंडर', T.alex2], ['ने', 806.89], ['ये', 807.16], ['पाबंदी', T.paabandi], ['मानना', 807.78], ['बंद', T.band], ['कर', 808.53], ['दिया', 808.67]]} y={70} size={96} hl={[1, 6]} hlCol={COL.gold} out={T.aur4 - 0.2} en="SO ALEXANDER STOPPED OBEYING THE BAN" enAt={T.band} />

      {/* an open challenge, and the road to 1812 */}
      {chal > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: chal }}>
          {[0, 1, 2].map((i) => {
            const u = ((t * 0.9 + i / 3) % 1);
            return <circle key={i} cx={spb.x} cy={spb.y} r={30 + 260 * u} fill="none" stroke={COL.russia} strokeWidth={6 * (1 - u)} opacity={1 - u} />;
          })}
          <path d={`M${par.x} ${par.y} L${spb.x} ${spb.y}`} stroke={COL.russia} strokeWidth={9} strokeDasharray="18 12" strokeDashoffset={t * 80} opacity={0.85} />
        </svg>
      )}
      <Words t={t} words={[['और', T.aur4], ['नेपोलियन', T.napoleon3], ['के', 809.85], ['लिए', 810.05], ['ये', 810.29], ['एक', 810.73], ['खुली', T.khuli], ['चुनौती', T.chunauti], ['थी', 811.76]]} y={70} size={96} hl={[6, 7]} hlCol={COL.russia} out={T.yahi - 0.2} en="AND FOR NAPOLEON, THAT WAS AN OPEN CHALLENGE" enAt={T.chunauti} />
      <Words t={t} words={[['यही', T.yahi], ['रूस', T.russia3], ['पर', 813.04], ['उसके', 813.27], ['हमले', T.hamle], ['की', 813.93], ['बड़ी', 814.11], ['वजहों', T.wajahon], ['में', 814.84], ['से', 814.98], ['एक', 815.16], ['बनी', T.bani]]} y={70} size={84} hl={[4, 7]} hlCol={LILAC} out={T.y1812 - 0.15} en="IT BECAME ONE OF THE MAIN REASONS HE INVADED RUSSIA" enAt={T.hamle} />
      <Words t={t} words={[['1812', T.y1812]]} y={70} size={160} hl={[0]} hlCol={COL.russia} />

      <YearTag v={year} />
      <PrevEnd src="russia/fx/s40_end.jpg" t={t} t0={S41_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · Napoleon, Alexander I: AI illustration`} />
    </AbsoluteFill>
  );
};
