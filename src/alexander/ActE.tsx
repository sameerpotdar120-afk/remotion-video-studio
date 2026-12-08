import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GEO, H, W, proj, projLL } from './geo';
import { AiTag, COL, HAND, back, clamp01, easeOut, inOut } from './Kit';
import { CamKey, Medal, MedalImg, Phalanx, camAt, live } from './Nitish';
import { Heavy, Kick, Slam, Tape, slam } from './FX';
import { ASPX, Board2, CUT, Crown, RegionLabel, SCN, cracks, indiaLine, wipeFill } from './Shared';

/** Act E, VO 67.5 → 104.08 (shots 31–39; the edit runs 1.5 s behind the VO here): the school notebook, "सिकंदर =
 * जीत", the pull-out onto the map, India in white, the three questions and their medallions, and who gained. */
const KEYS: CamKey[] = [
  [76.3, 78.0, 21.0, 2700, 34],
  [77.9, 80.0, 23.0, 3300, 16, 'io'],           // over the notebook's edge onto the map: India
  [84.4, 80.0, 23.2, 3200, 16, 'lin'],
  [85.4, 37.5, 36.0, 2150, 22, 'io'],           // Q1: tiny Macedonia against Persia (1 s move)
  [91.9, 38.5, 35.8, 2000, 22, 'lin'],
  [92.32, 74.9, 31.55, 235, 40, 'whip'],         // Q2: whip to the Beas
  [97.7, 74.9, 31.55, 205, 42, 'lin'],
  [98.6, 52.0, 32.5, 3500, 18, 'io'],            // Q3: the whole empire
  [101.38, 52.5, 32.3, 3350, 18, 'lin'],
  [102.3, 80.5, 25.2, 1350, 28, 'io'],           // who gained: India, Pataliputra
  [105.5, 80.6, 25.3, 1250, 30, 'lin'],
];
const SHAKES = [89.86, 96.7, 100.55];
const BLOCKS: [number, number][] = [[74.86, 31.62], [74.9, 31.5], [74.94, 31.38], [74.8, 31.44]];
// the three question slots, docked bottom left
const SLOT = (i: number) => ({ x: 104 + i * 138, y: H - 112 });

export const ActE: React.FC<{ v: number }> = ({ v }) => {
  const c = live(camAt(KEYS, v), v, SHAKES);
  const q1 = v >= 84.4 && v < 92.0, q2 = v >= 92.0 && v < 97.9, q3 = v >= 97.9 && v < 101.38;
  const brk = clamp01((v - 100.52) / 0.45);
  const S = GEO.successors;
  const fills = [
    { rings: GEO.india, col: '#ffffff', o: v < 78.22 ? 0 : v < 84.4 ? 0.3 * clamp01((v - 78.22) / 0.3) : v >= 101.38 ? 0.18 : 0, line: 0 },
    { ...wipeFill(GEO.macedon, COL.gold, v, 85.24, 22.5, 40.8, 0.4, 0.75, 6e5), o: q1 ? 0.75 : 0 },
    { ...wipeFill(GEO.persia, COL.persia, v, 87.96, 52.9, 29.9, 0.8, 0.5, 3.4e6), o: q1 && v >= 87.96 ? 0.5 * (1 - 0.6 * clamp01((v - 89.84) / 0.5)) : 0 },
    { rings: GEO.empire, col: COL.gold, o: q3 ? 0.5 * clamp01((v - 98.3) / 0.4) * (1 - brk) : 0, line: 0.85 },
    { rings: S.cassander, col: COL.cassander, o: q3 ? 0.5 * brk : 0, line: 0.9 },
    { rings: S.lysimachus, col: COL.cassander, o: q3 ? 0.5 * brk : 0, line: 0.9 },
    { rings: S.ptolemy, col: COL.ptolemy, o: q3 ? 0.5 * brk : 0, line: 0.9 },
    { rings: S.seleucus, col: COL.seleucus, o: q3 ? 0.5 * brk : 0, line: 0.9 },
  ];
  const lines = [
    ...indiaLine(v >= 78.22 && v < 84.4 ? 1 : 0.6, v >= 78.22 && v < 84.4 ? 4.5 : 2.5, q2 ? '12 8' : undefined),
    ...(q1 ? cracks(44.0, 33.0, 8, 10, 5, (v - 89.84) / 0.35, '#ffffff', 5) : []),
    ...(q3 ? cracks(43.0, 33.0, 7, 9, 9, (v - 100.52) / 0.35, '#ffffff', 5) : []),
  ];
  // the notebook: full frame, then it lies down on the map (25 f from 76.32) and slides away over its edge
  const pull = inOut((v - 76.32) / (25 / 30)), away = inOut((v - 77.15) / 0.65);
  const nbOn = v < 77.85;
  const dimRest = clamp01((v - 79.52) / 0.4) * (1 - clamp01((v - 84.3) / 0.3));
  // the medallions
  const slotIn = (i: number) => clamp01((v - 83.55 - i * 0.08) / (8 / 30));
  const fillAt = [84.4, 91.62, 97.88];
  const pat = projLL(c, 85.14, 25.6);
  const CARD = 0.68;
  const cardI = fillAt.findIndex((a) => v >= a && v < a + CARD);
  const focus = v >= 82.4 && v < 83.6 ? clamp01((v - 82.4) / 0.12) : cardI >= 0 ? clamp01((v - fillAt[cardI]) / 0.1) : 0;
  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="E" focus={focus}>
        {q1 && (<>
          <RegionLabel c={c} lon={22.4} lat={42.6} o={clamp01((v - 85.4) / 0.3)} hi="मक़दूनिया" en="MACEDON · A SMALL KINGDOM" size={40} col="#ffe7a6" />
          <RegionLabel c={c} lon={50.0} lat={33.0} o={clamp01((v - 88.1) / 0.3)} hi="दुनिया की सबसे बड़ी सल्तनत" en="THE ACHAEMENID EMPIRE" size={48} />
        </>)}
        {q2 && (<>
          <RegionLabel c={c} lon={75.4} lat={31.95} o={clamp01((v - 92.5) / 0.3)} hi="ब्यास, 326 ई.पू." en="THE BEAS · 326 BC" size={40} col="#cfeaff" />
          {BLOCKS.map(([lo, la], i) => { const p = projLL(c, lo, la); return <Phalanx key={i} x={p.x} y={p.y} s={0.9 * p.s * (200 / c.mpp) ** 0.55} lower={easeOut((v - 96.66) / 0.3)} dir={-1} seed={i + 1} />; })}
        </>)}
        {v >= 101.38 && (<>
          <RegionLabel c={c} lon={80.0} lat={22.0} o={clamp01((v - 102.44) / 0.3)} hi="भारत" en="INDIA" size={60} />
          {/* who gained? a dark figure rises at Pataliputra */}
          {(() => {
            const k = easeOut((v - 102.15) / (16 / 30)), h = 380, w = h * ASPX('C01');
            if (k <= 0) return null;
            return (
              <div style={{ position: 'absolute', left: pat.x - w / 2, top: pat.y - h * k, width: w, height: h * k, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(180deg, #000 48%, transparent 86%)' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, background: 'radial-gradient(closest-side at 50% 42%, rgba(255,153,51,0.42), transparent)' }} />
                <Img src={staticFile(CUT('C01'))} style={{ position: 'absolute', left: 0, top: 0, height: h, filter: 'grayscale(1) brightness(0.16) contrast(1.3) drop-shadow(0 0 2px rgba(255,200,140,1)) drop-shadow(0 0 14px rgba(255,153,51,0.8))' }} />
              </div>
            );
          })()}
          <Slam t={v} at={103.16} x={pat.x} y={pat.y - 400} from={1.9}><Heavy parts={[['?', 'saffron']]} size={230} glow="rgba(255,153,51,0.45)" /></Slam>
        </>)}
      </Board2>
      {/* India lifts; everything else dims to 35% */}
      {dimRest > 0 && (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <mask id="indiaMask">
              <rect width={W} height={H} fill="#fff" />
              <path d={GEO.india.map((r) => r.map(([x, y], i) => { const p = proj(c, x, y); return `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join('') + 'Z').join('')} fill="#000" />
            </mask>
          </defs>
          <rect width={W} height={H} fill="#050607" opacity={0.65 * dimRest} mask="url(#indiaMask)" />
        </svg>
      )}
      {/* the notebook (K01): "जो जीता वही सिकंदर" in a schoolchild's pencil, then "सिकंदर = जीत", then it lies on the map */}
      {nbOn && (
        <AbsoluteFill style={{ perspective: 1700 }}>
          <AbsoluteFill style={{ transform: `translate(${-560 * pull}px, ${260 * pull + 900 * away}px) rotateX(${46 * pull}deg) scale(${1 - 0.66 * pull})`, opacity: 1 - clamp01((away - 0.7) / 0.3), transformOrigin: '50% 50%' }}>
            <AbsoluteFill style={{ opacity: clamp01((v - 67.5) / 0.3), overflow: 'hidden', boxShadow: pull > 0 ? '0 40px 80px rgba(0,0,0,0.7)' : undefined }}>
              <Img src={staticFile(SCN('K01'))} style={{ position: 'absolute', left: -40, top: -22, width: 2000, transform: `scale(${1 + 0.04 * clamp01((v - 67.5) / 8.8)})` }} />
              <div style={{ position: 'absolute', left: 1035, top: 330, transform: 'rotate(-2deg)', fontFamily: HAND, fontSize: 86, lineHeight: 1.45, color: '#3a3a40', mixBlendMode: 'multiply' }}>
                {[['जो', 70.28], ['जीता', 70.68], ['वही', 71.34], ['सिकंदर', 71.6]].map(([w, a], i) => (
                  <React.Fragment key={i}>
                    <span style={{ display: 'inline-block', marginRight: 22, clipPath: `inset(-20% ${100 - 100 * clamp01(((v - (a as number)) / 0.32))}% -20% 0)` }}>{w}</span>
                    {i === 1 && <br />}
                  </React.Fragment>
                ))}
              </div>
              <AbsoluteFill style={{ background: '#000', opacity: 0.55 * clamp01((v - 72.46) / 0.3) * (1 - clamp01((v - 76.1) / 0.25)) }} />
              {/* सिकंदर = जीत */}
              {v >= 72.8 && v < 76.3 && (() => {
                const one = (txt: string, face: string, at: number, size = 200) => { const m = slam(v, at, 76.05, 1.6); return <span style={{ display: 'inline-block', opacity: m ? m.o : 0, transform: `scale(${m ? m.s : 1})`, filter: m && m.b > 0.3 ? `blur(${m.b.toFixed(1)}px)` : undefined }}><Heavy parts={[[txt, face]]} size={size} /></span>; };
                return <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.5, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 46 }}>
                  {one('सिकंदर', 'gold', 72.86)}{one('=', 'steel', 74.98, 180)}{one('जीत', 'white', 74.38)}
                </div>;
              })()}
            </AbsoluteFill>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {v >= 67.5 && v < 76.3 && <AiTag text="ILLUSTRATION" />}
      {/* the three question slots, docked bottom left from "तीन" (82.44) for the rest of the video */}
      {[0, 1, 2].map((i) => {
        const s = SLOT(i), k = slotIn(i);
        if (k <= 0) return null;
        const fk = clamp01((v - fillAt[i] - CARD + 0.12) / 0.25);   // fills as its card collapses into it
        const big = fk > 0 ? Math.sin(Math.PI * clamp01((v - fillAt[i] - CARD + 0.12) / 0.6)) * 0.3 : 0;
        const fill = i === 0 ? <MedalImg src={CUT('G03')} asp={ASPX('G03')} zoom={0.8} />
          : i === 1 ? <MedalImg src={CUT('E02')} asp={ASPX('E02')} zoom={0.95} dy={4} />
          : <Crown />;
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - easeOut(k)) * 200}px)` }}>
            <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + big})`, transformOrigin: `${s.x}px ${s.y}px` }}>
              <Medal x={s.x} y={s.y} r={58} fill={fill} fillK={fk} num={String(i + 1)} split={i === 2 ? brk : 0} ring={i === 2 && brk > 0 ? '#9a9a9a' : COL.gold} />
            </div>
          </div>
        );
      })}
      {/* "3 सवाल" lands on "तीन", then collapses into the three medallions docking bottom left */}
      <Slam t={v} at={82.44} out={83.5} x={W / 2} y={H * 0.48} from={1.8}><Heavy parts={[['3', 'gold'], [' सवाल', 'white']]} size={230} /></Slam>
      {/* each question opens full frame on its number word ("पहला", "दूसरा", "तीसरा"), then docks as a tag */}
      {cardI >= 0 && (() => {
        const a = fillAt[cardI], pk = clamp01((v - a) * 30 / 7);
        const fill = cardI === 0 ? <MedalImg src={CUT('G03')} asp={ASPX('G03')} zoom={0.8} /> : cardI === 1 ? <MedalImg src={CUT('E02')} asp={ASPX('E02')} zoom={0.95} dy={4} /> : <Crown />;
        const ex = clamp01((v - a - CARD + 0.14) / 0.14);
        return <>
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - ex, transform: `scale(${1 - 0.3 * ex})` }}>
            <Medal x={W / 2} y={H * 0.3} r={150} pop={pk} fill={fill} fillK={1} />
          </div>
          <Slam t={v} at={a + 0.04} out={a + CARD - 0.12} x={W / 2} y={H * 0.66} from={1.6}><Heavy parts={[[['पहला', 'दूसरा', 'तीसरा'][cardI], 'gold'], [' सवाल', 'white']]} size={170} /></Slam>
        </>;
      })()}
      {(q1 || q2 || q3) && cardI < 0 && (() => {
        const i = q1 ? 0 : q2 ? 1 : 2, a = fillAt[i] + CARD;
        const txt = ['Persia कैसे हारा?', 'सेना ने मना क्यों किया?', 'सल्तनत बिखरी क्यों?'][i];
        return <Tape t={v} at={a} x={SLOT(2).x + 92} y={H - 112} hi={txt} en={`QUESTION ${i + 1}`} size={50} rot={-2} />;
      })()}
      <Kick t={v} hits={[72.86, 74.38, 82.44, 84.4, 91.62, 97.88, 103.16]} amt={0.33} />
    </AbsoluteFill>
  );
};
