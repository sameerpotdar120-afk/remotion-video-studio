import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, PLATE, PrevEnd, Shade, Words, YearTag, camKeys, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';
import { COL_ALLY } from './S21';
import { Face } from './S25';
import { CAT, Crown } from './S32';
import { Ring } from './geo';

/** Scene 37 (11:30.51–12:01.20): "Par Catherine ki nazar sirf samundar par nahi thi. Pashchim mein tha Poland-Lithuania. Poles
 * aur Lithuanians ka ek bada desh. Aur wo desh andar se kamzor ho chuka tha, apne hi raajaon aur zamindaaron ke jhagdon se.
 * Teen padosi, Russia, Prussia aur Austria, is kamzori ko dekhte hain, aur uski zameen aapas mein baant lete hain. Ek baar nahi,
 * teen baar. 1772, 1793 aur 1795. Aur teesri baar ke baad Poland naam ka desh nakshe se hi gaayab ho jaata hai."
 * Catherine's gaze swings from the Black Sea to the west → Poland-Lithuania fills green, Poles and Lithuanians → cracks run
 * through it as the crown and the lords fall out → Russia, Prussia and Austria light up round it and point in → seams cut it
 * like a jigsaw → three bites in three colours, one per year → an empty dashed outline holds, the name struck out. */
export const S37_T0 = 690.51, S37_T1 = 721.2;
export const S37_DUR = S37_T1 - S37_T0;
const NEVER = 1e9;
const T = {
  par: 690.51, catherine: 690.98, nazar: 691.58, sirf: 691.91, samundar: 692.35, nahi: 692.95, pashchim: 693.67, poland: 694.38,
  lith: 694.95, poles: 695.67, lithns: 696.53, bada: 697.62, desh: 697.96, aur: 698.25, andar: 699.31, kamzor: 700.0,
  apne: 701.15, rajaon: 701.8, zamindaron: 702.49, jhagdon: 703.22, teen: 703.8, padosi: 704.38, russia: 704.84, prussia: 705.87,
  austria: 706.49, is: 707.02, kamzori: 707.38, dekhte: 707.98, aur2: 708.8, zameen: 709.29, aapas: 709.69, baant: 710.31,
  ek: 711.24, baar: 711.58, nahi2: 711.76, teen2: 712.13, y1772: 713.08, y1793: 714.16, y1795: 715.54, aur3: 716.72,
  teesri: 717.12, baad: 717.9, poland2: 718.18, naam: 718.74, naqshe: 719.54, gayab: 720.5, hai: 721.18,
};
export const COL_PR = '#5B8DEF', COL_AU = '#E4E4EC';

// prettier-ignore
const KEYS: CK[] = [
  K(690.51, 35.5, 49.0, 5200, 30),    // where scene 36 ended
  K(692.9, 31.0, 48.0, 4200, 31),     // the Black Sea, under Catherine's eye
  K(694.4, 25.0, 52.0, 2600, 32),     // west: Poland-Lithuania
  K(698.0, 24.4, 52.6, 2200, 33),
  K(701.5, 23.6, 52.6, 1900, 34),     // cracks from the inside
  K(703.6, 23.4, 52.4, 2000, 34),
  K(706.8, 22.8, 51.6, 3000, 32),     // three neighbours round it
  K(710.9, 23.4, 52.3, 2500, 33),
  K(713.0, 23.6, 52.4, 2300, 33),     // the three bites
  K(716.6, 23.4, 52.4, 2200, 34),
  K(721.2, 23.2, 52.6, 1950, 35),     // the empty outline
];

const WARSAW: [number, number] = [21.01, 52.23];
const CRACKS = [
  [[21.0, 52.2], [22.4, 52.9], [23.6, 53.4], [25.0, 54.1], [26.4, 54.5]],
  [[21.0, 52.2], [21.6, 51.4], [22.9, 50.9], [24.4, 50.4], [25.6, 49.8]],
  [[21.0, 52.2], [19.7, 52.9], [18.8, 53.6]],
  [[23.6, 53.4], [24.6, 52.5], [26.2, 52.1], [28.0, 52.4], [29.4, 53.0]],
  [[22.9, 50.9], [24.2, 51.6], [26.2, 52.1]],
  [[25.0, 54.1], [26.0, 55.2], [26.8, 55.7]],
] as [number, number][][];
const LORDS: [number, number][] = [[18.9, 52.6], [23.6, 53.9], [25.4, 50.6], [27.6, 53.4]];
const BITES: { k: string; col: string; at: number; w: [number, number] }[] = [
  { k: 'part72ru', col: COL.russia, at: T.y1772, w: [29.0, 55.0] },
  { k: 'part72pr', col: COL_PR, at: T.y1772 + 0.15, w: [18.6, 54.0] },
  { k: 'part72au', col: COL_AU, at: T.y1772 + 0.3, w: [23.0, 49.6] },
  { k: 'part93ru', col: COL.russia, at: T.y1793, w: [29.0, 52.0] },
  { k: 'part93pr', col: COL_PR, at: T.y1793 + 0.15, w: [17.5, 52.3] },
  { k: 'part95ru', col: COL.russia, at: T.y1795, w: [26.0, 54.0] },
  { k: 'part95pr', col: COL_PR, at: T.y1795 + 0.15, w: [21.0, 53.0] },
  { k: 'part95au', col: COL_AU, at: T.y1795 + 0.3, w: [21.8, 51.0] },
];

export const S37: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S37_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);

  const plG = clamp01((t - T.poland + 0.2) / 1.2);
  const nbr = (at: number) => win(t, at - 0.15, NEVER, 0.35, 0.1);
  const g = GEO as unknown as Record<string, Ring[]>;
  const plO = (from: number) => (0.5 + 0.12 * zf) * plG * (1 - clamp01((t - from) / 0.5));
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.16 + 0.3 * zf + 0.25 * win(t, T.russia - 0.1, T.is, 0.2, 0.5), line: 0.85 },
    { rings: GEO.baltic1710, col: COL.russia, o: 0.16 + 0.36 * zf, line: 0.9 },
    { rings: GEO.crimea1700, col: COL.russia, o: 0.16 + 0.36 * zf, line: 0.9 },
    { rings: AZOV_RING, col: COL.russia, o: 0.5, line: 0.9 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.1 + 0.15 * zf, line: 0.6 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.1 + 0.2 * zf, line: 0.8 },
    { rings: g.prussia1772, col: COL_PR, o: 0.12 + 0.4 * nbr(T.prussia), line: 0.9 * nbr(T.prussia) },
    { rings: g.austria1772, col: COL_AU, o: 0.1 + 0.35 * nbr(T.austria), line: 0.9 * nbr(T.austria) },
    // Poland-Lithuania, shrinking with each partition
    { rings: g.plc_whole, col: COL_ALLY, o: plO(T.y1772), wipe: { lon: WARSAW[0], lat: WARSAW[1], g: plG }, line: 0.9 * plG * (1 - clamp01((t - T.y1772) / 0.5)) },
    { rings: g.plc1772, col: COL_ALLY, o: (0.5 + 0.12 * zf) * win(t, T.y1772, T.y1793, 0.05, 0.5), line: 0.9 * win(t, T.y1772, T.y1793, 0.05, 0.5) },
    { rings: g.plc1793, col: COL_ALLY, o: (0.5 + 0.12 * zf) * win(t, T.y1793, T.y1795, 0.05, 0.5), line: 0.9 * win(t, T.y1793, T.y1795, 0.05, 0.5) },
    ...BITES.map((b) => {
      const k = clamp01((t - b.at) / 0.6);
      return { rings: g[b.k], col: b.col, o: 0.55 * (k > 0 ? 1 : 0), wipe: { lon: b.w[0], lat: b.w[1], g: k, R: 9e5 }, line: 0.9 * (k > 0 ? 1 : 0) } as FillSpec;
    }),
  ];

  const crackF = (i: number) => inOut(clamp01((t - T.andar - 0.25 * i) / 0.9));
  const crackO = win(t, T.andar - 0.1, T.y1772 + 0.2, 0.2, 0.4);
  const seam = win(t, T.aapas - 0.2, T.y1772 + 0.1, 0.3, 0.3);
  const ghost = win(t, T.y1795 + 0.5, NEVER, 0.5, 0.1);
  const lines: LineSpec[] = [
    ...['part72ru', 'part72pr', 'part72au', 'part93ru', 'part93pr', 'part95pr', 'part95au'].flatMap((k) =>
      g[k].map((ring) => ({ ring, f: inOut(clamp01((t - T.baant + 0.2) / 1.2)), col: '#fff', w: 4, dash: '10 9', o: seam }) as LineSpec)),
    ...g.plc_whole.map((ring) => ({ ring, f: 1, col: '#fff', w: 6, dash: '16 12', o: ghost * 0.95 }) as LineSpec),
  ];

  const year = t < T.y1772 - 0.3 ? 1794 : yearAt([[0, 1772], [T.y1793 - 0.3, 1793], [T.y1795 - 0.3, 1795]], t, 0.3);
  const yearO = t < T.y1772 - 0.3 ? 1 - clamp01((t - S37_T0) / 0.5) : clamp01((t - T.y1772 + 0.3) / 0.3);
  // Catherine looks south, then west
  const catO = win(t, T.catherine - 0.25, T.pashchim + 0.6, 0.25, 0.4);
  const turn = inOut(clamp01((t - T.nahi) / 0.7));
  const sea = projLL(c, 33.5, 44.0), pl = projLL(c, 22.5, 52.3);
  const gx = sea.x + (pl.x - sea.x) * turn, gy = sea.y + (pl.y - sea.y) * turn;
  const FX = 1580, FY = 380;
  const war = projLL(c, ...WARSAW);
  const fight = win(t, T.rajaon - 0.2, T.teen, 0.25, 0.4);
  const tally = (i: number) => clamp01((t - [T.ek, T.teen2 - 0.1, T.teen2 + 0.15][i]) / 0.3);
  const tallyO = win(t, T.ek - 0.1, T.aur3, 0.2, 0.4);
  const yearChip = (at: number, i: number) => ({ o: win(t, at - 0.1, T.aur3, 0.15, 0.4), k: clamp01((t - at + 0.1) / 0.3), i });

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* Catherine's gaze: the sea, and then the west */}
      {catO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: catO * clamp01((t - T.nazar + 0.2) / 0.4) }}>
          <defs>
            <linearGradient id="gz" gradientUnits="userSpaceOnUse" x1={FX} y1={FY} x2={gx} y2={gy}>
              <stop offset="0" stopColor={COL.gold} stopOpacity={0.9} />
              <stop offset="1" stopColor={COL.gold} stopOpacity={0.15} />
            </linearGradient>
          </defs>
          <path d={`M${FX} ${FY} L${gx} ${gy}`} stroke="url(#gz)" strokeWidth={8} strokeDasharray="20 14" strokeDashoffset={-t * 60} strokeLinecap="round" />
          <circle cx={gx} cy={gy} r={46 + 6 * Math.sin(t * 6)} fill="none" stroke={COL.gold} strokeWidth={6} />
          <circle cx={gx} cy={gy} r={10} fill={COL.gold} />
        </svg>
      )}
      <Face x={FX} y={FY} r={120} src={PLATE('R3')} w={CAT.w} l={CAT.l} tp={CAT.tp} ring={COL.gold} o={catO} k={clamp01((t - T.catherine + 0.25) / 0.4)} />
      <Words t={t} words={[['पर', T.par], ['कैथरीन', T.catherine], ['की', 691.42], ['नज़र', T.nazar], ['सिर्फ़', T.sirf], ['समुंदर', T.samundar], ['पर', 692.82], ['नहीं', T.nahi], ['थी', 693.18]]} y={70} size={96} hl={[1, 3, 7]} hlCol={COL.gold} out={T.pashchim - 0.05} en="BUT CATHERINE WASN'T ONLY LOOKING AT THE SEA" enAt={T.samundar} />

      {/* Poland-Lithuania: a big country of Poles and Lithuanians */}
      <MapLabel c={c} lon={24.2} lat={52.6} hi="पोलैंड-लिथुआनिया" en="THE POLISH-LITHUANIAN COMMONWEALTH" size={40} col="#d6ffd9" o={win(t, T.poland, T.andar, 0.3, 0.4)} />
      <MapLabel c={c} lon={19.6} lat={51.6} hi="पोल्स" en="POLES" size={30} o={win(t, T.poles - 0.1, T.andar, 0.3, 0.4)} />
      <MapLabel c={c} lon={25.6} lat={54.7} hi="लिथुआनियन्स" en="LITHUANIANS" size={30} o={win(t, T.lithns - 0.1, T.andar, 0.3, 0.4)} />
      <Words t={t} words={[['पश्चिम', T.pashchim], ['में', 694.04], ['था', 694.18], ['पोलैंड-लिथुआनिया', T.poland]]} y={70} size={104} hl={[3]} hlCol={COL_ALLY} out={T.poles - 0.05} en="TO THE WEST LAY POLAND-LITHUANIA" enAt={T.poland} />
      <Words t={t} words={[['पोल्स', T.poles], ['और', 696.33], ['लिथुआनियन्स', T.lithns], ['का', 697.16], ['एक', 697.38], ['बड़ा', T.bada], ['देश', T.desh]]} y={70} size={96} hl={[5, 6]} hlCol={COL_ALLY} out={T.aur - 0.05} en="ONE BIG COUNTRY OF POLES AND LITHUANIANS" enAt={T.bada} />

      {/* weak from inside: the crown and the lords fall out */}
      {crackO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: crackO }}>
          {CRACKS.map((r, i) => {
            const pts = r.map(([lo, la]) => projLL(c, lo, la));
            const n = pts.length - 1, u = crackF(i) * n;
            const d: string[] = [];
            for (let j = 0; j <= Math.min(n, Math.ceil(u)); j++) {
              const a = pts[Math.max(0, j - 1)], b = pts[j], k = j === 0 ? 0 : Math.min(1, u - (j - 1));
              const x = a.x + (b.x - a.x) * k + (j > 0 && j < n ? (rnd(i * 9 + j) - 0.5) * 18 : 0), y = a.y + (b.y - a.y) * k;
              d.push(`${j === 0 ? 'M' : 'L'}${x} ${y}`);
            }
            return (
              <g key={i}>
                <path d={d.join(' ')} stroke="rgba(0,0,0,0.75)" strokeWidth={9} fill="none" strokeLinejoin="bevel" />
                <path d={d.join(' ')} stroke="#f3e6c8" strokeWidth={3} fill="none" strokeLinejoin="bevel" />
              </g>
            );
          })}
        </svg>
      )}
      {fight > 0 && (
        <>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: fight }}>
            {LORDS.map(([lo, la], i) => {
              const p = projLL(c, lo, la), q = war;
              const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, flick = 0.6 + 0.4 * Math.sin(t * 14 + i * 2);
              return (
                <g key={i} opacity={clamp01((t - T.zamindaron + 0.3 - 0.12 * i) / 0.3)}>
                  <path d={`M${p.x} ${p.y} L${q.x} ${q.y}`} stroke={COL.russia} strokeWidth={4} strokeDasharray="8 8" opacity={0.7} />
                  <path d={`M${mx - 16} ${my - 26} L${mx + 6} ${my - 4} L${mx - 6} ${my + 2} L${mx + 16} ${my + 26}`} stroke={COL.russia} strokeWidth={7} fill="none" strokeLinejoin="round" opacity={flick} />
                </g>
              );
            })}
          </svg>
          {LORDS.map(([lo, la], i) => {
            const p = projLL(c, lo, la), k = clamp01((t - T.zamindaron + 0.3 - 0.12 * i) / 0.35);
            return (
              <svg key={i} width={70} height={70} viewBox="0 0 70 70" style={{ position: 'absolute', left: p.x - 35, top: p.y - 35, opacity: fight * clamp01(k * 2), transform: `scale(${back(k)})`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.7))' }}>
                <circle cx={35} cy={35} r={31} fill="#1b1d21" stroke="#f3e6c8" strokeWidth={4} />
                <path d="M17 44 L17 30 L35 18 L53 30 L53 44 Z" fill="#f3e6c8" />
                <rect x={30} y={34} width={10} height={10} fill="#1b1d21" />
              </svg>
            );
          })}
          <Crown x={war.x} y={war.y - 20} s={0.55} o={fight * clamp01((t - T.rajaon + 0.2) / 0.3)} />
        </>
      )}
      <Words t={t} words={[['और', T.aur], ['वो', 698.75], ['देश', 698.98], ['अंदर', T.andar], ['से', 699.8], ['कमज़ोर', T.kamzor], ['हो', 700.56], ['चुका', 700.69], ['था', 700.93]]} y={70} size={96} hl={[3, 5]} hlCol={COL.russia} out={T.apne - 0.05} en="AND IT WAS ROTTING FROM THE INSIDE" enAt={T.kamzor} />
      <Words t={t} words={[['अपने', T.apne], ['ही', 701.67], ['राजाओं', T.rajaon], ['और', 702.31], ['ज़मींदारों', T.zamindaron], ['के', 703.11], ['झगड़ों', T.jhagdon], ['से', 703.62]]} y={70} size={96} hl={[2, 4, 6]} hlCol={COL.russia} out={T.teen - 0.05} en="KINGS AND LORDS FIGHTING EACH OTHER" enAt={T.jhagdon} />

      {/* three neighbours */}
      <MapLabel c={c} lon={30.8} lat={54.6} hi="रूस" en="RUSSIA" size={40} col="#ffd0d5" o={win(t, T.russia - 0.1, T.aapas, 0.3, 0.4)} />
      <MapLabel c={c} lon={14.4} lat={52.9} hi="प्रशिया" en="PRUSSIA" size={40} col="#d3e2ff" o={win(t, T.prussia - 0.1, T.aapas, 0.3, 0.4)} />
      <MapLabel c={c} lon={19.2} lat={48.4} hi="ऑस्ट्रिया" en="AUSTRIA" size={40} col="#ffffff" o={win(t, T.austria - 0.1, T.aapas, 0.3, 0.4)} />
      {t > T.kamzori - 0.2 && t < T.baant + 0.4 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: win(t, T.kamzori - 0.2, T.baant + 0.4, 0.3, 0.4) }}>
          {([[31.0, 52.2, COL.russia], [15.4, 52.6, COL_PR], [20.6, 48.6, COL_AU]] as const).map(([lo, la, col], i) => {
            const a = projLL(c, lo, la), b = projLL(c, 23.2, 52.3);
            const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
            const pulse = 30 * Math.sin(t * 5 + i), s = { x: a.x + ux * (40 + pulse), y: a.y + uy * (40 + pulse) }, e = { x: s.x + ux * 150, y: s.y + uy * 150 };
            return (
              <g key={i}>
                <path d={`M${s.x} ${s.y} L${e.x} ${e.y}`} stroke={col} strokeWidth={14} strokeLinecap="round" />
                <path d={`M${e.x + ux * 26} ${e.y + uy * 26} L${e.x - uy * 22} ${e.y + ux * 22} L${e.x + uy * 22} ${e.y - ux * 22} Z`} fill={col} />
              </g>
            );
          })}
        </svg>
      )}
      <Words t={t} words={[['तीन', T.teen], ['पड़ोसी', T.padosi], ['रूस', T.russia], ['प्रशिया', T.prussia], ['और', 706.25], ['ऑस्ट्रिया', T.austria]]} y={70} size={100} hl={[2, 3, 5]} hlCol={COL.gold} out={T.is - 0.05} en="THREE NEIGHBOURS: RUSSIA, PRUSSIA AND AUSTRIA" enAt={T.padosi} />
      <Words t={t} words={[['इस', T.is], ['कमज़ोरी', T.kamzori], ['को', 707.85], ['देखते', T.dekhte], ['हैं', 708.4]]} y={70} size={110} hl={[1]} hlCol={COL.russia} out={T.aur2 - 0.05} en="SEE THAT WEAKNESS" enAt={T.kamzori} />
      <Words t={t} words={[['और', T.aur2], ['उसकी', 708.95], ['ज़मीन', T.zameen], ['आपस', T.aapas], ['में', 710.13], ['बाँट', T.baant], ['लेते', 710.6], ['हैं', 710.89]]} y={70} size={100} hl={[2, 5]} hlCol={COL.gold} out={T.ek - 0.05} en="AND CARVE UP ITS LAND BETWEEN THEM" enAt={T.baant} />

      {/* once, twice, three times */}
      {tallyO > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', gap: 26, opacity: tallyO }}>
          {[yearChip(T.y1772, 0), yearChip(T.y1793, 1), yearChip(T.y1795, 2)].map(({ o, k, i }) => {
            const on = tally(i);
            const col = i === 0 ? COL.russia : i === 1 ? COL_PR : COL_AU;
            return (
              <div key={i} style={{ width: 210, height: 96, borderRadius: 16, background: 'rgba(12,14,18,0.86)', border: `3px solid ${o > 0 ? COL.gold : 'rgba(255,255,255,0.3)'}`, transform: `scale(${0.5 + 0.5 * back(on)})`, opacity: clamp01(on * 2), display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', boxShadow: '0 10px 26px rgba(0,0,0,0.6)' }}>
                <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 44, color: '#fff', opacity: 1 - clamp01(k * 2) }}>{i + 1}</div>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'RUAnton', fontSize: 58, color: COL.gold, opacity: o, transform: `scale(${0.6 + 0.4 * back(k)})` }}>{[1772, 1793, 1795][i]}</div>
                <div style={{ position: 'absolute', left: 14, right: 14, bottom: 8, height: 6, borderRadius: 3, background: col, opacity: 0.4 + 0.6 * o }} />
              </div>
            );
          })}
        </div>
      )}
      <Words t={t} words={[['एक', T.ek], ['बार', T.baar], ['नहीं', T.nahi2], ['तीन', T.teen2], ['बार', 712.5]]} y={70} size={120} hl={[3, 4]} hlCol={COL.gold} out={T.y1772 - 0.05} en="NOT ONCE, BUT THREE TIMES" enAt={T.teen2} />
      <Words t={t} words={[['1772', T.y1772], ['1793', T.y1793], ['और', 714.84], ['1795', T.y1795]]} y={70} size={120} hl={[0, 1, 3]} hlCol={COL.gold} out={T.aur3 - 0.05} en="1772, 1793 AND 1795" enAt={T.y1772 + 0.1} />

      {/* gone from the map */}
      {ghost > 0 && (
        <div style={{ position: 'absolute', left: war.x + 60, top: war.y - 40, opacity: win(t, T.poland2 - 0.2, NEVER, 0.3, 0.1), transform: `rotate(-4deg)` }}>
          <div style={{ position: 'relative', padding: '6px 22px 2px', borderRadius: 10, background: 'rgba(12,14,18,0.82)', border: '2px solid rgba(255,255,255,0.5)' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, color: '#fff', lineHeight: 1.1 }}>पोलैंड</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 4, color: 'rgba(255,255,255,0.7)' }}>POLAND · 1795</div>
            <div style={{ position: 'absolute', left: -10, top: '48%', height: 8, borderRadius: 4, background: COL.russia, width: `${110 * inOut(clamp01((t - T.gayab + 0.1) / 0.45))}%` }} />
          </div>
        </div>
      )}
      <Words t={t} words={[['और', T.aur3], ['तीसरी', T.teesri], ['बार', 717.52], ['के', 717.74], ['बाद', T.baad]]} y={70} size={104} hl={[1]} hlCol={COL.gold} out={T.poland2 - 0.05} en="AND AFTER THE THIRD TIME" enAt={T.teesri} />
      <Words t={t} words={[['पोलैंड', T.poland2], ['नाम', T.naam], ['का', 719.04], ['देश', 719.22], ['नक़्शे', T.naqshe], ['से', 720.2], ['ही', 720.36], ['ग़ायब', T.gayab], ['हो', 720.76], ['जाता', 720.88], ['है', T.hai]]} y={70} size={92} hl={[0, 7]} hlCol={COL.russia} en="A COUNTRY CALLED POLAND VANISHES FROM THE MAP" enAt={T.gayab} />

      <YearTag v={year} o={yearO} />
      <PrevEnd src="russia/fx/s36_end.jpg" t={t} t0={S37_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified`} />
    </AbsoluteFill>
  );
};
