import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Tok, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, easeOut, inOut, useFonts, win } from './Kit';

/** Scene 14 (3:00.00–3:19.96): "Par jis waqt Empire baahar phail raha tha, andar kuch aur ho raha tha. 1649 ke ek kaanoon
 * ne kisaan ko hamesha ke liye uske zamindaar se baandh diya. Na wo zameen chhod sakta tha, na kahin aur jaa sakta tha.
 * Yahi hai Serfdom. Is kaanoon ko yaad rakhna. Ye kahaani mein 200 saal baad laut kar aayega. 1700..."
 * The empire pushes outward (arrows past its edges) → the camera turns inward to Moscow, the board darkens → 1649: the
 * law scroll stands up out of Moscow → the village pops up out of the board; a chain runs from the peasants to the
 * manor on the hill on "baandh diya" → "सर्फ़डम" → folds back down; the scroll stays pinned on Moscow, "याद रखना" →
 * a timeline runs 200 years ahead to a "?". */
export const S14_T0 = 180.0, S14_T1 = 199.96;
export const S14_DUR = S14_T1 - S14_T0;
const NEVER = 1e9;
// 188–193 s was not transcribed; times from the voice's energy envelope
const T = { par: 180.0, empire: 180.64, baahar: 181.16, andar: 182.64, kuch: 182.96, y1649: 184.73, kanoon: 185.78, kisan: 186.64, hamesha: 187.09, zamindar: 188.35, baandh: 189.2, na1: 190.2, zameen: 190.55, chhod: 190.9, na2: 191.8, jaa: 192.4, yahi: 193.15, serfdom: 193.96, is: 194.87, kanoon2: 195.07, yaad: 195.6, rakhna: 195.91, ye: 196.53, s200: 197.38, saal: 197.6, baad: 198.07, laut: 198.42, y1700: 199.4 };
const MOS: [number, number] = [37.62, 55.75];
const POP0 = 186.4, POP1 = 194.65;

// prettier-ignore
const KEYS: CK[] = [
  K(180.0, 118.0, 57.3, 5600, 25),     // where scene 13 ended
  K(181.6, 82.0, 55.5, 10000, 21),     // the whole empire, pushing outward
  K(183.7, 39.0, 55.9, 2700, 38),      // inward: Moscow
  K(186.2, 37.62, 55.75, 1500, 46),
  K(POP1, 37.62, 55.75, 1450, 47),
  K(196.0, 38.4, 55.6, 2300, 40),
  K(199.96, 39.5, 55.8, 2900, 37),
];
/** the empire pushing past its edges */
const OUTS = [
  curve([[37.62, 55.75], [34.5, 52.6], [31.5, 50.0]]),
  curve([[68.25, 58.2], [69.0, 53.0], [68.5, 48.5]]),
  curve([[129.7, 62.03], [128.0, 56.0], [127.0, 51.0]]),
  curve([[129.7, 62.03], [146.0, 66.5], [164.0, 66.5]]),
  curve([[92.15, 58.45], [99.0, 53.5], [106.0, 51.0]]),
];

/** the chain from the peasants to the manor (shot coordinates) */
const Chain: React.FC<{ t: number }> = ({ t }) => {
  const f = inOut((t - T.baandh + 0.25) / 0.6);
  if (f <= 0) return null;
  const d = 'M 640 990 Q 1180 860 1690 330';
  const shake = Math.max(0, 1 - Math.abs(t - T.baandh - 0.4) / 0.25) * 4 * Math.sin(t * 90);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, transform: `translateY(${shake}px)` }}>
      <defs>
        <mask id="chainreveal"><path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={40} strokeDasharray="1 1" strokeDashoffset={1 - f} /></mask>
      </defs>
      <g mask="url(#chainreveal)" style={{ filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.65))' }}>
        <path d={d} fill="none" stroke="#3b3f45" strokeWidth={20} strokeDasharray="26 10" strokeLinecap="round" />
        <path d={d} fill="none" stroke="#b9c0c8" strokeWidth={13} strokeDasharray="26 10" strokeLinecap="round" />
        <path d={d} fill="none" stroke="#2a2d31" strokeWidth={5} strokeDasharray="18 18" strokeDashoffset={-4} strokeLinecap="round" />
      </g>
      {/* the lock at the peasants' end */}
      <g transform={`translate(640 990) scale(${back(clamp01((t - T.baandh - 0.25) / 0.3))})`}>
        <path d="M -14 -6 L -14 -20 A 14 14 0 0 1 14 -20 L 14 -6" fill="none" stroke="#c9ced4" strokeWidth={6} />
        <rect x={-22} y={-8} width={44} height={36} rx={6} fill={COL.gold} stroke="#6b4a10" strokeWidth={2} />
        <circle cx={0} cy={8} r={5} fill="#3a2a08" />
      </g>
    </svg>
  );
};

export const S14: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S14_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.5);
  const mos = projLL(c, ...MOS);

  const inward = clamp01((t - T.andar) / 0.8);
  const fills: FillSpec[] = [{ rings: GEO.ru1640, col: COL.russia, o: 0.5 - 0.12 * inward, line: 0.85 }];
  const outO = win(t, T.baahar - 0.2, T.andar + 0.3, 0.1, 0.4);
  const lines: LineSpec[] = OUTS.map((r, i) => ({ ring: r, f: inOut((t - T.baahar + 0.2 - i * 0.08) / 0.7), col: '#fff', w: 8, head: true, o: outO }));

  // the scroll: stands up out of Moscow on "kaanoon", stays pinned there after the village folds back
  const scrollBig = win(t, T.kanoon - 0.1, POP0 + 0.15, 0.1, 0.2);
  const scrollPin = win(t, POP1 + 0.2, NEVER, 0.1, 0.1);
  const remember = win(t, T.yaad - 0.1, NEVER, 0.25, 0.1);
  const tl = inOut((t - T.s200 + 0.15) / 0.9);
  const tlO = win(t, T.ye - 0.1, NEVER, 0.3, 0.1);
  const year = t < T.y1700 ? 1649 : 1700;

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} night={0.45 * inward} />
      <Shade c={c} v={0.15 * inward} />
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, T.andar, POP0, 0.3, 0.2) + win(t, POP1 + 0.3, NEVER, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={34} side="l" />
      <Words t={t} words={[['बाहर', T.baahar]]} y={70} size={100} hl={[0]} hlCol="#ffffff" out={T.andar - 0.05} en="OUTSIDE, IT GREW" enAt={T.baahar + 0.2} />
      <Words t={t} words={[['अंदर', T.andar], ['कुछ', T.kuch], ['और', T.kuch + 0.28]]} y={70} size={100} hl={[0]} out={T.kanoon - 0.1} en="INSIDE, SOMETHING ELSE" enAt={T.kuch + 0.2} />

      <Tok src={IMG('14')} asp={ASP('14')} x={mos.x + 40} y={mos.y} h={230 * scrollBig + 0.001} o={scrollBig} pop={(t - T.kanoon + 0.1) / 0.35} />
      {scrollPin > 0 && (
        <>
          <Tok src={IMG('14')} asp={ASP('14')} x={mos.x + 30} y={mos.y - 6} h={110} o={scrollPin} pop={(t - POP1 - 0.2) / 0.35} />
          <div style={{ position: 'absolute', left: mos.x + 150, top: mos.y - 150, opacity: remember, transform: `scale(${back(clamp01((t - T.yaad + 0.1) / 0.3))}) rotate(-3deg)`, transformOrigin: '0% 100%' }}>
            <div style={{ padding: '6px 18px 2px', background: COL.russia, borderRadius: 8, border: '2px solid #fff', boxShadow: '0 6px 18px rgba(0,0,0,0.5)' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>याद रखना</div>
              <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.9)' }}>THE 1649 LAW · REMEMBER IT</div>
            </div>
          </div>
        </>
      )}

      {/* the village stands up out of Moscow's land: chained to the manor */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={mos.x} ay={mos.y} tilt={c.tilt} push={0.06} truck={1}
        grade="contrast(1.05) saturate(0.82) brightness(0.95)"
        layers={[
          { src: PLATE('15'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('16'), x: 230, y: 330, w: 560, depth: 140 },
        ]}
        title={{ hi: 'ज़मीन से बँधा किसान', en: 'BOUND TO THE LAND AND ITS LORD · 1649', x: 110, y: 110, at: T.baandh + 0.1, size: 90 }}>
        <Chain t={t} />
      </Shot>
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          <Words t={t} words={[['ना', T.na1], ['ज़मीन', T.zameen], ['छोड़', T.chhod], ['सकता', T.chhod + 0.25]]} y={840} size={76} hl={[1]} out={T.na2 - 0.08} en="COULD NOT LEAVE THE LAND" enAt={T.chhod + 0.1} />
          <Words t={t} words={[['ना', T.na2], ['कहीं', T.na2 + 0.18], ['और', T.na2 + 0.4], ['जा', T.jaa], ['सकता', T.jaa + 0.2]]} y={840} size={76} hl={[3]} out={T.serfdom - 0.1} en="COULD NOT GO ANYWHERE ELSE" enAt={T.jaa + 0.1} />
          <Words t={t} words={[['सर्फ़डम', T.serfdom]]} y={790} size={150} hl={[0]} hlCol={COL.russia} out={POP1 - 0.15} en="SERFDOM" enAt={T.serfdom + 0.15} />
        </>
      )}

      {/* 200 years ahead */}
      {tlO > 0 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: tlO }}>
          <div style={{ position: 'absolute', left: 520, top: 840, width: 880, height: 150, background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0.55), transparent 70%)' }} />
          <div style={{ position: 'absolute', left: 600, top: 912, width: 720 * tl, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${COL.gold}, rgba(255,255,255,0.85))` }} />
          <div style={{ position: 'absolute', left: 588, top: 900, width: 30, height: 30, borderRadius: 15, background: COL.gold, boxShadow: `0 0 16px ${COL.gold}` }} />
          <div style={{ position: 'absolute', left: 543, width: 120, top: 944, textAlign: 'center', fontFamily: NUM, fontSize: 34, color: COL.gold }}>1649</div>
          <div style={{ position: 'absolute', left: 760, width: 400, top: 842, textAlign: 'center', opacity: clamp01((t - T.s200) / 0.25), transform: `scale(${0.85 + 0.15 * easeOut((t - T.s200) / 0.3)})` }}>
            <span style={{ fontFamily: NUM, fontSize: 50, color: '#fff', textShadow: '0 3px 12px #000' }}>200</span>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff', marginLeft: 10, textShadow: '0 3px 12px #000' }}>साल बाद</span>
          </div>
          {tl > 0.95 && (
            <div style={{ position: 'absolute', left: 1300, top: 884, width: 62, height: 62, borderRadius: 31, border: `3px dashed ${COL.gold}`, background: 'rgba(12,14,18,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: NUM, fontSize: 40, color: COL.gold, transform: `scale(${back(clamp01((t - T.laut) / 0.3)) * (1 + 0.06 * Math.sin(t * 6))})` }}>?</div>
          )}
        </div>
      )}

      <YearTag v={year} o={win(t, T.y1649 - 0.1, T.ye - 0.1, 0.3, 0.3) * (1 - win(t, POP0, POP1, 0.2, 0.2)) + win(t, T.y1700 - 0.05, NEVER, 0.25, 0.1)} />
      <PrevEnd src="russia/fx/s13_end.jpg" t={t} t0={S14_T0} dur={0.3} />
      <AiTag o={win(t, T.kanoon - 0.1, POP1 + 0.3, 0.3, 0.3) + win(t, POP1 + 0.2, NEVER, 0.3, 0.1)} text="IMAGE" />
      <Credit text={`${CREDIT_MAP} · borders simplified · law scroll, village, peasants: AI illustration`} />
    </AbsoluteFill>
  );
};
