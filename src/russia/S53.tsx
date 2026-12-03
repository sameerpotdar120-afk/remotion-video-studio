import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Stat, Tok, Words, YearTag, camKeys, drift, projLL } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { Face } from './S25';
import { NameBox } from './S32';
import { Cart, Factory } from './S48';
import { A2 } from './S52';

/** Scene 53 (17:59.51–18:23.53): "[Alexander the Second] ko ab saaf dikh raha tha: desh peeche chhoot gaya hai. Aur sabse
 * badi bedi thi serfdom, wahi kaanoon jo 1649 mein bana tha. Alexander the Second zamindaron se kehta hai: serfdom ko upar se
 * khatam kar dena behtar hai, bajaay iske ki kisaan use neeche se khatam kar dein. Aur 1861 mein serfdom khatam ho jaata hai.
 * 2 crore 30 lakh se zyada kisaan ek hi kaanoon se aazaad."
 * St Petersburg, the medallion → out to Europe: factories smoke in Britain, Belgium, France, the Rhine; carts in Russia →
 * a chain runs across Russia → the 1649 scroll stands up out of Moscow again → Alexander at Moscow, the manors of the
 * landowners pop up → his words on a parchment card, "upar" pressing down from the crown, "neeche" pushing up from the
 * village → the manifesto read in a village (pop-up), the chain snaps on "khatam" → one dot per lakh of serfs fills
 * Russia from Moscow outward and turns gold on "aazaad". */
export const S53_T0 = 1079.51, S53_T1 = 1103.53;
export const S53_DUR = S53_T1 - S53_T0;
const T = {
  ab: 1079.71, desh: 1081.24, peeche: 1081.55, aur: 1082.62, badi: 1083.49, bedi: 1083.82, serf: 1084.33, wahi: 1084.96,
  kanoon: 1085.53, y1649: 1086.2, alex: 1087.69, zamindar: 1089.02, kehta: 1089.69, serf2: 1090.13, upar: 1091.02, behtar: 1092.25,
  bajaay: 1092.78, kisaan: 1093.84, neeche: 1094.82, aur2: 1095.91, y1861: 1096.33, serf3: 1097.55, khatam: 1098.15, do: 1099.05,
  crore: 1099.64, kisaan2: 1101.38, ek: 1101.8, aazaad: 1102.93,
};
const G = GEO as unknown as Record<string, Ring[]>;
const SPB: [number, number] = [30.32, 59.94], MOS: [number, number] = [37.62, 55.75], VIL: [number, number] = [38.6, 55.2];
const PAPER = '#efe6cf';
const NEVER = 99999;
const POP0 = 1095.75, POP1 = 1099.25;
const FACTORIES: [number, number][] = [[-2.24, 53.48], [-1.9, 52.48], [-1.55, 53.8], [3.06, 50.63], [5.57, 50.63], [7.0, 51.45], [2.35, 48.86], [4.83, 45.76]];
const CARTS: [number, number, boolean][] = [[36.0, 54.6, false], [43.0, 55.2, true], [45.0, 56.6, false]];
const CHAIN: [number, number][] = [[24.0, 53.6], [30.5, 55.6], [37.6, 55.75], [45.0, 56.3], [53.0, 57.2]];
const MANORS: [number, number][] = [[-250, -150], [230, -170], [-300, 110], [300, 90], [0, 210]];

// one dot per lakh (100,000) of serfs: 230 dots over European Russia, spread from Moscow outward
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const DOTS = (() => {
  const out: [number, number, number][] = [];
  for (let i = 0; out.length < 230 && i < 4000; i++) {
    const lo = 26 + 30 * rnd(i), la = 49.5 + 11 * rnd(i + 999);
    if (lo > 44 && la < 51.5) continue;            // keep off the steppe south of the Volga bend
    if (lo < 30 && la < 50.5) continue;
    out.push([lo, la, Math.hypot((lo - MOS[0]) * 0.56, la - MOS[1])]);
  }
  return out.sort((a, b) => a[2] - b[2]);
})();

// prettier-ignore
const KEYS: CK[] = [
  K(1079.51, 30.8, 57.6, 2900, 29),   // where scene 52 ended
  K(1080.9, 30.2, 57.2, 3100, 29),
  K(1081.9, 14.0, 53.0, 5400, 30),    // Europe: factories
  K(1082.8, 15.5, 52.6, 5200, 30),
  K(1083.6, 38.0, 55.8, 4400, 30),    // Russia: the chain
  K(1084.9, 38.2, 55.6, 4100, 30),
  K(1085.6, 37.8, 55.6, 1900, 32),    // Moscow: the 1649 scroll
  K(1089.9, 37.7, 55.6, 1750, 32),
  K(1095.5, 38.3, 55.4, 1500, 33),    // dive towards the village
  K(1099.3, 40.5, 54.6, 4000, 29),    // all of European Russia
  K(1103.53, 41.0, 54.8, 3700, 29),
];

const Manor: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (k <= 0 ? null : (
  <svg width={110} height={80} viewBox="0 0 110 80" style={{ position: 'absolute', left: x - 55, top: y - 72, transform: `scale(${back(k)})`, transformOrigin: '55px 72px', filter: 'drop-shadow(0 4px 5px rgba(0,0,0,0.75))' }}>
    <path d="M8 34 L55 8 L102 34 Z" fill="#7a2f2f" stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
    <rect x={14} y={34} width={82} height={40} fill="#e8dcc0" stroke="#fff" strokeWidth={2.5} />
    {[24, 40, 56, 72, 86].map((cx) => <rect key={cx} x={cx - 3} y={38} width={6} height={36} fill="#b8aa8c" />)}
    <rect x={49} y={52} width={12} height={22} fill="#5a3a2a" />
  </svg>
));

/** a chain along a screen-space path, revealed by f; brk > 0 pulls the two halves apart at the middle */
const ChainPath: React.FC<{ d: string; f: number; id: string; w?: number }> = ({ d, f, id, w = 1 }) => (f <= 0 ? null : (
  <>
    <defs><mask id={id}><path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={60} strokeDasharray="1 1" strokeDashoffset={1 - f} /></mask></defs>
    <g mask={`url(#${id})`} style={{ filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.7))' }}>
      <path d={d} fill="none" stroke="#3b3f45" strokeWidth={20 * w} strokeDasharray={`${26 * w} ${10 * w}`} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#b9c0c8" strokeWidth={13 * w} strokeDasharray={`${26 * w} ${10 * w}`} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#2a2d31" strokeWidth={5 * w} strokeDasharray={`${18 * w} ${18 * w}`} strokeDashoffset={-4 * w} strokeLinecap="round" />
    </g>
  </>
));

const Q1: [string, number][] = [['सर्फडम', T.serf2], ['ऊपर', T.upar], ['से', 1091.45], ['खत्म', 1091.6], ['कर', 1091.84], ['देना', 1092.0], ['बेहतर', T.behtar], ['है', 1092.65]];
const Q2: [string, number][] = [['बजाय', T.bajaay], ['इसके', 1093.4], ['कि', 1093.7], ['किसान', T.kisaan], ['उसे', 1094.53], ['नीचे', T.neeche], ['से', 1095.2], ['खत्म', 1095.35], ['कर', 1095.55], ['दें', 1095.73]];

export const S53: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S53_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const europe = win(t, T.desh - 0.3, T.aur + 0.5, 0.4, 0.5);

  const fills: FillSpec[] = [
    { rings: GEO.era['1856'] ?? GEO.era['1815'], col: COL.russia, o: 0.12 + 0.4 * zf, line: 0.8 },
    { rings: G.uk1853, col: COL.gold, o: 0.42 * europe, line: 0.8 },
    { rings: G.france1853, col: COL.gold, o: 0.42 * europe, line: 0.8 },
  ];
  const spb = projLL(c, ...SPB), mos = projLL(c, ...MOS), vil = projLL(c, ...VIL);
  const chainPts = CHAIN.map(([lo, la]) => projLL(c, lo, la));
  const chainD = `M ${chainPts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')}`;
  const chainF = inOut(clamp01((t - T.bedi + 0.2) / 0.9)) * win(t, 0, POP0 + 0.1, 0.01, 0.3);
  const card = win(t, T.kehta - 0.1, POP0 + 0.05, 0.35, 0.3), cardK = clamp01((t - T.kehta + 0.1) / 0.5);
  const dotsO = win(t, POP1 - 0.2, NEVER, 0.3, 0.1), free = clamp01((t - T.aazaad + 0.1) / 0.5);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} />
      <Shade c={c} v={0.12 * card} />

      {/* St Petersburg: the medallion carried over from scene 52 */}
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, 0, T.desh, 0.01, 0.3)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={26} side="l" />
      {(() => { const o = win(t, 0, T.desh - 0.2, 0.01, 0.35); return o > 0 ? (
        <>
          <Face x={spb.x + 220} y={spb.y + 60} r={116} src={IMG('61')} w={A2.w} l={A2.l} tp={A2.tp} ring={COL.gold} o={o} k={1} />
          <NameBox x={spb.x + 220} y={spb.y + 184} hi="अलेक्ज़ेंडर II" en="ALEXANDER II · EMPEROR FROM 1855" o={o} />
        </>) : null; })()}
      <Words t={t} words={[['अब', T.ab], ['साफ़', 1079.91], ['दिख', 1080.27], ['रहा', 1080.47], ['था', 1080.67]]} y={70} size={120} hl={[1]} out={T.desh - 0.12} en="NOW HE COULD SEE IT CLEARLY" enAt={1080.27} />

      {/* Europe pulls ahead: factories smoke in the west, carts in Russia */}
      {FACTORIES.map(([lo, la], i) => { const p = projLL(c, lo, la); return <Factory key={i} x={p.x} y={p.y} k={clamp01((t - T.desh - 0.08 * i) / 0.3) * europe} t={t} i={i} />; })}
      {CARTS.map(([lo, la, fl], i) => { const p = projLL(c, lo, la); return <Cart key={i} x={p.x + (fl ? -1 : 1) * 18 * (t - T.desh)} y={p.y} o={win(t, T.peeche - 0.1 + 0.1 * i, T.aur + 0.5, 0.3, 0.4)} flip={fl} ph={t * 9 + i} />; })}
      {(() => { const o = win(t, T.peeche - 0.05, T.aur + 0.4, 0.25, 0.3), p = projLL(c, 40.5, 51.6); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * back(clamp01((t - T.peeche + 0.05) / 0.35))}) rotate(-3deg)`, opacity: o, padding: '6px 20px 4px', borderRadius: 10, background: COL.russia, border: '3px solid #fff', boxShadow: '0 8px 20px rgba(0,0,0,0.6)', whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', lineHeight: 1.1 }}>पीछे छूटा</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: '#fff' }}>FALLING BEHIND EUROPE</div>
        </div>) : null; })()}
      <Words t={t} words={[['देश', T.desh], ['पीछे', T.peeche], ['छूट', 1081.96], ['गया', 1082.18], ['है', 1082.44]]} y={70} size={120} hl={[1]} hlCol={COL.russia} out={T.aur - 0.12} en="THE COUNTRY HAD FALLEN BEHIND" enAt={T.peeche} />

      {/* the chain across Russia */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <ChainPath d={chainD} f={chainF} id="ruchain" w={1.5} />
      </svg>
      <Words t={t} words={[['और', T.aur], ['सबसे', 1083.07], ['बड़ी', T.badi], ['बेड़ी', T.bedi], ['थी', 1084.07], ['सर्फडम', T.serf]]} y={70} size={110} hl={[3, 5]} hlCol={COL.russia} out={T.wahi - 0.12} en="AND THE HEAVIEST CHAIN OF ALL: SERFDOM" enAt={T.bedi} />

      {/* the 1649 law stands up out of Moscow again */}
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, T.wahi - 0.2, POP0 - 0.3, 0.3, 0.3)} hi="मॉस्को" en="MOSCOW" size={30} side="l" />
      {(() => { const o = win(t, T.kanoon - 0.25, T.alex + 0.1, 0.3, 0.35); return o > 0 ? (
        <>
          <Tok src={IMG('14')} asp={ASP('14')} x={mos.x + 40} y={mos.y} h={250} o={o} pop={(t - T.kanoon + 0.25) / 0.35} />
          <div style={{ position: 'absolute', left: mos.x + 210, top: mos.y - 250, opacity: clamp01((t - T.y1649 + 0.1) / 0.25) * o, transform: `scale(${back(clamp01((t - T.y1649 + 0.1) / 0.3))}) rotate(-3deg)`, transformOrigin: '0% 100%' }}>
            <div style={{ padding: '6px 18px 2px', background: COL.russia, borderRadius: 8, border: '2px solid #fff', boxShadow: '0 6px 18px rgba(0,0,0,0.5)' }}>
              <div style={{ fontFamily: NUM, fontSize: 56, color: '#fff', lineHeight: 1 }}>1649</div>
              <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.9)' }}>THE SAME LAW · REMEMBER?</div>
            </div>
          </div>
        </>) : null; })()}
      <Words t={t} words={[['वही', T.wahi], ['कानून', T.kanoon], ['जो', 1085.95], ['1649', T.y1649], ['में', 1087.18], ['बना', 1087.35], ['था', 1087.47]]} y={70} size={110} hl={[1, 3]} out={T.alex - 0.12} en="THE SAME LAW MADE IN 1649" enAt={T.y1649} />

      {/* Alexander at Moscow, the landowners' manors around him */}
      {MANORS.map(([dx, dy], i) => <Manor key={i} x={mos.x + dx} y={mos.y + dy} k={clamp01((t - T.zamindar + 0.1 - 0.07 * i) / 0.3) * win(t, T.zamindar - 0.2, POP0, 0.01, 0.3)} />)}
      {(() => { const o = win(t, T.alex - 0.15, T.kehta + 0.3, 0.3, 0.35), k = clamp01((t - T.alex + 0.15) / 0.6); return o > 0 ? (
        <>
          <Face x={mos.x} y={mos.y - 20} r={110} src={IMG('61')} w={A2.w} l={A2.l} tp={A2.tp} ring={COL.gold} o={o} k={k} />
          <NameBox x={mos.x} y={mos.y + 100} hi="अलेक्ज़ेंडर II" en="MOSCOW, MARCH 1856 · TO THE NOBILITY" o={o * clamp01((t - T.alex - 0.2) / 0.3)} />
        </>) : null; })()}
      <Words t={t} words={[['अलेक्ज़ेंडर', T.alex], ['द', 1088.53], ['सेकंड', 1088.65], ['ज़मींदारों', T.zamindar], ['से', 1089.58], ['कहता', T.kehta], ['है', 1089.98]]} y={70} size={110} hl={[0, 3]} out={T.serf2 - 0.1} en="ALEXANDER II TELLS THE LANDOWNERS" enAt={T.zamindar} />

      <Pin c={c} lon={VIL[0]} lat={VIL[1]} o={win(t, POP0 - 0.5, POP0 + 0.1, 0.3, 0.1) + win(t, POP1 + 0.1, POP1 + 0.9, 0.2, 0.4)} hi="गाँव" en="A VILLAGE" size={26} side="r" />
      {/* his words: from above, before it comes from below */}
      {card > 0 && (
        <div style={{ position: 'absolute', left: 960, top: 560, width: 1740, transform: `translate(-50%, -50%) translateY(${(1 - back(cardK)) * 380}px) rotate(${-1.5 + 1.5 * cardK}deg)`, opacity: card, background: PAPER, borderRadius: 8, padding: '34px 60px 30px 230px', boxShadow: '0 30px 70px rgba(0,0,0,0.8)', color: '#1d1a14' }}>
          <Face x={115} y={115} r={75} src={IMG('61')} w={A2.w} l={A2.l} tp={A2.tp} ring={COL.gold} o={1} k={1} />
          <div style={{ position: 'absolute', left: 30, top: 200, width: 170, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 2, color: '#1d1a14aa' }}>ALEXANDER II<br />MOSCOW · 1856</div>
          {[Q1, Q2].map((q, li) => (
            <div key={li} style={{ display: 'flex', alignItems: 'center', gap: 22, margin: li ? '26px 0 0' : 0 }}>
              <svg width={64} height={96} viewBox="0 0 64 96" style={{ flex: 'none', opacity: clamp01((t - (li ? T.neeche : T.upar) + 0.1) / 0.25) }}>
                {li === 0 ? (
                  <g transform={`translate(0 ${10 * Math.sin(Math.min(1, (t - T.upar) / 0.4) * Math.PI)})`}>
                    <path d="M10 22 L14 4 L24 14 L32 2 L40 14 L50 4 L54 22 Z" fill={COL.gold} stroke="#6b4a10" strokeWidth={2} />
                    <path d="M32 30 L32 82 M18 68 L32 86 L46 68" fill="none" stroke={COL.gold} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                ) : (
                  <g transform={`translate(0 ${-10 * Math.sin(Math.min(1, (t - T.neeche) / 0.4) * Math.PI)})`}>
                    <path d="M32 66 L32 14 M18 28 L32 10 L46 28" fill="none" stroke={COL.russia} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx={20} cy={80} r={7} fill={COL.russia} /><circle cx={44} cy={80} r={7} fill={COL.russia} /><circle cx={32} cy={84} r={8} fill={COL.russia} />
                  </g>
                )}
              </svg>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 66, lineHeight: 1.25 }}>
                {q.map(([w, at], i) => { const k = clamp01((t - at + 0.06) / 0.18); const hot = (li === 0 && (w === 'ऊपर' || w === 'बेहतर')) || (li === 1 && (w === 'नीचे' || w === 'किसान'));
                  return <span key={i} style={{ display: 'inline-block', marginRight: 14, opacity: 0.12 + 0.88 * k, transform: `translateY(${(1 - k) * 14}px)`, color: hot && k > 0.5 ? (li ? '#b0182c' : '#9a6a00') : '#1d1a14' }}>{w}</span>; })}
              </div>
            </div>
          ))}
          <div style={{ marginTop: 22, fontFamily: EN, fontWeight: 700, fontSize: 15, letterSpacing: 3, color: '#1d1a14aa', opacity: clamp01((t - T.bajaay) / 0.4) }}>
            "BETTER TO ABOLISH SERFDOM FROM ABOVE THAN TO WAIT FOR IT TO ABOLISH ITSELF FROM BELOW"
          </div>
        </div>
      )}

      {/* 1861: the manifesto read in a village; the chain snaps */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={vil.x} ay={vil.y} tilt={c.tilt} push={0.07} truck={0.9} fx="snow" fxAmt={0.35}
        grade="contrast(1.05) saturate(0.85) brightness(0.95)"
        layers={[{ src: PLATE('62'), x: -110, y: -70, w: 2140, depth: 50 }]}
        title={{ hi: '1861 · मुक्ति का घोषणापत्र', en: 'THE EMANCIPATION MANIFESTO IS READ OUT', x: 110, y: 110, at: T.y1861, size: 70 }}>
        {(() => { const brk = clamp01((t - T.khatam + 0.05) / 0.5), fl = Math.max(0, 1 - Math.abs(t - T.khatam - 0.02) / 0.18), sh = 5 * fl * Math.sin(t * 90);
          return (
            <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, transform: `translateY(${sh}px)` }}>
              <g transform={`translate(${-120 * brk} ${80 * brk * brk}) rotate(${-8 * brk} 960 900)`} opacity={1 - 0.6 * brk}>
                <ChainPath d="M 120 930 L 960 900" f={clamp01((t - POP0 - 0.3) / 0.5)} id="vchainl" w={1.3} />
              </g>
              <g transform={`translate(${120 * brk} ${80 * brk * brk}) rotate(${8 * brk} 960 900)`} opacity={1 - 0.6 * brk}>
                <ChainPath d="M 960 900 L 1800 930" f={clamp01((t - POP0 - 0.3) / 0.5)} id="vchainr" w={1.3} />
              </g>
              {fl > 0 && <circle cx={960} cy={900} r={40 + 120 * (1 - fl)} fill="#fff6d0" opacity={fl * 0.8} />}
            </svg>
          ); })()}
      </Shot>
      <AiTag o={win(t, POP0 + 0.3, POP1 - 0.1, 0.3, 0.3)} text="IMAGE" />
      {t > POP0 - 0.2 && t < POP1 + 0.2 && (
        <Words t={t} words={[['और', T.aur2], ['1861', T.y1861], ['में', 1097.13], ['सर्फडम', T.serf3], ['खत्म', T.khatam], ['हो', 1098.55], ['जाता', 1098.67], ['है', 1098.95]]} y={830} size={84} hl={[1, 4]} out={T.do - 0.1} en="AND IN 1861, SERFDOM ENDS" enAt={T.khatam} />
      )}

      {/* one dot per lakh of serfs, from Moscow outward; gold on "aazaad" */}
      {dotsO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: dotsO }}>
          {DOTS.map(([lo, la], i) => { const p = projLL(c, lo, la), at = POP1 - 0.1 + 2.3 * i / DOTS.length, k = clamp01((t - at) / 0.25), up = free * clamp01((t - T.aazaad + 0.05 - 0.0018 * i) / 0.3);
            return k > 0 ? <circle key={i} cx={p.x} cy={p.y - 6 * up} r={(7 + 2 * up) * back(k)} fill={up > 0.5 ? COL.gold : '#f3ead8'} stroke="rgba(0,0,0,0.55)" strokeWidth={1.2} /> : null; })}
        </svg>
      )}
      {(() => { const o = win(t, T.crore - 0.1, NEVER, 0.3, 0.1); return o > 0 ? (
        <div style={{ position: 'absolute', left: 70, top: 800, opacity: o, padding: '8px 22px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.84)', border: '2px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <svg width={22} height={22}><circle cx={11} cy={11} r={8} fill={free > 0.5 ? COL.gold : '#f3ead8'} stroke="rgba(0,0,0,0.55)" strokeWidth={1.2} /></svg>
          <div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff', lineHeight: 1.1 }}>= 1 लाख किसान</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>EACH DOT · 100,000 SERFS</div>
          </div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.crore - 0.15, NEVER, 0.3, 0.1); const n = Math.round(230 * inOut(clamp01((t - T.do) / 2.2))) * 100000;
        return <Stat value={`${n >= 23000000 ? '2,30,00,000+' : n.toLocaleString('en-IN')}`} hi={free > 0.5 ? 'किसान आज़ाद' : 'किसान'} en="SERFS FREED BY ONE LAW, 1861" o={o} pop={(t - T.crore + 0.15) / 0.35} gold={free > 0.5} x={70} y={220} anchor="l" size={92} />; })()}
      <Words t={t} words={[['2', T.do], ['करोड़', T.crore], ['30', 1100.09], ['लाख', 1100.36], ['से', 1100.82], ['ज़्यादा', 1101.0], ['किसान', T.kisaan2]]} y={70} size={110} hl={[0, 1, 2, 3]} out={T.ek - 0.1} en="MORE THAN 23 MILLION SERFS" enAt={T.crore} />
      <Words t={t} words={[['एक', T.ek], ['ही', 1102.24], ['कानून', 1102.33], ['से', 1102.73], ['आज़ाद', T.aazaad]]} y={70} size={120} hl={[4]} en="FREED BY A SINGLE LAW" enAt={T.aazaad} />

      <YearTag v={t < T.y1861 ? 1856 : 1861} />
      <PrevEnd src="russia/fx/s52_end.jpg" t={t} t0={S53_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · Alexander II, village: AI illustration`} />
    </AbsoluteFill>
  );
};
