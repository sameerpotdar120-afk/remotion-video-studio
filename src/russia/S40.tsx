import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { Face } from './S25';
import { Crown, NameBox } from './S32';
import { PAUL } from './S39';

/** Scene 40 (12:34.60–13:02.65): "To Paul ek hukm deta hai. Don ke Cossacks, Bharat ki taraf kooch karo. Aur kareeb 22,000
 * Cossacks, sardiyon mein, barf se dhake steppe ke raaste nikal padte hain. Par wo Bharat tak kabhi nahi pahunche. Kyunki
 * March 1801 mein, St. Petersburg ke apne mahal mein, Paul ki hatya ho jaati hai. Naya Emperor, uska beta Alexander, sabse
 * pehle jo kaam karta hai, unmein se ek hai Cossacks ko wapas bulana. Bharat par wo hamla kabhi hua hi nahi."
 * Paul's order flies from St Petersburg to the Don → the camera dives into the Cossacks (the Veo clip) → back on the board a
 * column of riders crosses the snowy steppe past the Volga, the planned way on to India drawn ahead of them → March 1801: the
 * castle corridor at night pops up, the conspirators walk in → Paul's medallion cracks; the crown passes to Alexander → a
 * rider brings the recall; the column halts and turns back → a red X on the way to India. */
export const S40_T0 = 754.6, S40_T1 = 782.65;
export const S40_DUR = S40_T1 - S40_T0;
const NEVER = 1e9;
const T = {
  to: 754.6, paul: 754.8, hukm: 755.4, don: 756.18, cossacks: 756.96, bharat: 757.4, kooch: 758.44, aur: 759.02, kareeb: 759.45,
  n22: 759.71, hazaar: 760.31, cossacks2: 760.82, sardi: 761.44, barf: 762.51, dhake: 763.05, steppe: 763.36, raaste: 763.85,
  nikal: 764.2, par: 764.89, wo: 765.38, bharat2: 765.58, kabhi: 766.29, nahi: 766.67, pahunche: 766.87, kyunki: 767.2,
  march: 767.76, y1801: 768.13, spb: 769.72, mahal: 770.74, paul2: 771.5, hatya: 771.94, naya: 773.0, emperor: 773.52,
  uska: 774.14, beta: 774.38, alex: 774.7, sabse: 775.58, pehle: 776.06, kaam: 776.54, unmein: 777.42, cossacks3: 778.36,
  wapas: 779.26, bulana: 779.68, bharat3: 780.22, hamla: 781.15, kabhi2: 781.49, hua: 781.76, nahi2: 782.2,
};
const CLIP0 = 758.95, CLIP1 = 764.35, POP0 = 769.35, POP1 = 772.95;
export const ALEX = { w: 580, l: -199, tp: 19 };          // IMG 49
const SPB: [number, number] = [30.32, 59.94], DON: [number, number] = [40.1, 47.42], INDIA: [number, number] = [74.5, 31.0];

// prettier-ignore
const KEYS: CK[] = [
  K(754.6, 80.0, 23.5, 6200, 31),     // where scene 39 ended
  K(756.6, 52.0, 45.0, 13500, 28),    // St Petersburg, the Don, India on one board
  K(758.9, 40.4, 47.6, 2400, 34),     // dive to the Don
  K(764.4, 42.6, 48.9, 2300, 34),     // the column on the snowy steppe
  K(765.5, 43.6, 49.4, 2700, 33),
  K(767.1, 57.0, 42.5, 11500, 28),    // the planned way to India
  K(768.9, 32.0, 58.6, 4400, 32),     // St Petersburg
  K(769.35, 30.45, 59.9, 1700, 35),
  K(772.95, 30.4, 59.92, 2000, 35),
  K(775.4, 33.0, 58.0, 4600, 32),
  K(777.8, 41.0, 54.5, 8200, 30),     // the recall rides south-east
  K(780.1, 46.5, 51.5, 5600, 31),     // the column turns back
  K(782.65, 58.0, 41.5, 12500, 28),   // the attack that never happened
];

const ORDER = curve([SPB, [36.0, 54.0], DON], 10);
const MARCH = curve([DON, [43.6, 49.7], [46.0, 51.5], [48.6, 51.9]], 10);
const PLAN = curve([[48.6, 51.9], [55.1, 51.77], [60.36, 41.38], [64.42, 39.77], [72.23, 33.89], INDIA], 8);
const RECALL = curve([SPB, [38.0, 55.5], [44.5, 53.6], [48.0, 52.2]], 10);
const N = 16;
/** where the head of the column is along MARCH (0 Don → 1 past the Volga), and whether it is riding home */
const headAt = (t: number) => {
  if (t < CLIP1) return 0.04;
  if (t < T.kyunki) return 0.04 + 0.4 * inOut(clamp01((t - CLIP1) / (T.kyunki - CLIP1)));
  if (t < T.cossacks3) return 0.44 + 0.46 * clamp01((t - T.kyunki) / (T.cossacks3 - T.kyunki));
  return 0.9 - 0.3 * inOut(clamp01((t - T.wapas + 0.3) / 3.2));
};

/** a Cossack on horseback with a lance, facing right */
export const Rider: React.FC<{ x: number; y: number; s: number; o: number; flip: boolean; ph: number }> = ({ x, y, s, o, flip, ph }) => (
  <svg width={64} height={56} viewBox="0 0 64 56" style={{ position: 'absolute', left: x - 32 * s, top: y - 50 * s, width: 64 * s, height: 56 * s, opacity: o, transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.75))' }}>
    <g fill="#1b1d21" stroke="#f3e6c8" strokeWidth={1.6} strokeLinejoin="round">
      <path d={`M14 30 Q16 22 30 22 L42 22 Q48 16 52 12 L57 14 L54 22 Q52 26 48 30 L46 32 Q44 36 40 36 L22 36 Q16 36 14 30 Z`} />
      <path d={`M20 35 L${17 + 3 * Math.sin(ph)} 50 M26 36 L${27 - 3 * Math.sin(ph)} 50 M38 36 L${36 + 3 * Math.sin(ph)} 50 M44 34 L${47 - 3 * Math.sin(ph)} 50`} fill="none" strokeWidth={3} stroke="#f3e6c8" />
      <path d="M14 28 Q8 30 6 38" fill="none" strokeWidth={3} stroke="#f3e6c8" />
      <path d="M28 22 L30 10 Q32 6 36 8 L36 22 Z" />
      <circle cx={33} cy={6} r={3.6} />
    </g>
    <path d="M24 26 L50 -2" stroke={COL.russia} strokeWidth={2.4} />
  </svg>
);

export const S40: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S40_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);

  const fills: FillSpec[] = [
    { rings: GEO.era['1796'], col: COL.russia, o: 0.22 + 0.3 * zf, line: 0.9 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.08 + 0.12 * zf, line: 0.5 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.08 + 0.16 * zf, line: 0.6 },
    { rings: GEO.india, col: COL.india, o: 0.4, line: 0.9 },
    ...Object.values(GEO.eic1801).map((rings) => ({ rings, col: COL.eic, o: 0.8, line: 1 }) as FillSpec),
  ];
  const head = headAt(t);
  const planF = inOut(clamp01((t - T.wo) / 1.5));
  const lines: LineSpec[] = [
    { ring: ORDER, f: inOut(clamp01((t - T.hukm) / 1.1)), col: COL.gold, w: 8, dash: '14 10', head: true, glow: true, o: win(t, T.hukm - 0.1, CLIP0 + 0.3, 0.2, 0.4) },
    { ring: MARCH, f: Math.max(0.02, head), col: '#f3e6c8', w: 5, dash: '8 8', o: win(t, CLIP1, NEVER, 0.3, 0.1) * 0.8 },
    { ring: PLAN, f: planF, col: t > T.nahi ? COL.russia : COL.gold, w: 8, dash: '16 12', head: true, glow: true, o: win(t, T.wo - 0.1, NEVER, 0.3, 0.1) * (t > T.kyunki && t < T.cossacks3 ? 0.35 : 1) },
    { ring: RECALL, f: inOut(clamp01((t - T.kaam) / 1.8)), col: COL.gold, w: 7, dash: '12 9', head: true, glow: true, o: win(t, T.kaam - 0.1, T.bharat3, 0.2, 0.5) },
  ];

  const spb = projLL(c, ...SPB), don = projLL(c, ...DON);
  const orderK = clamp01((t - T.hukm + 0.15) / 0.4);
  const orderO = win(t, T.hukm - 0.15, CLIP0 - 0.1, 0.2, 0.3);
  const paulO = win(t, T.paul - 0.25, CLIP0, 0.25, 0.3);
  const snowO = win(t, CLIP1 - 0.1, T.kyunki + 0.4, 0.3, 0.5);
  const turned = t > T.wapas;
  const stopO = win(t, T.wapas - 0.1, T.bharat3 + 0.5, 0.2, 0.4);
  const xK = clamp01((t - T.hamla) / 0.35);
  const ind = projLL(c, ...INDIA);
  const crack = clamp01((t - POP1 + 0.05) / 0.4);
  const medO = win(t, POP1 - 0.1, T.kaam + 0.3, 0.2, 0.4);
  const alexO = win(t, T.alex - 0.3, T.kaam + 0.3, 0.25, 0.4), alexK = clamp01((t - T.alex + 0.3) / 0.4);
  const crownK = inOut(clamp01((t - T.alex + 0.1) / 0.6));
  const R = 92;
  const pM = { x: 760, y: 560 }, aM = { x: 1160, y: 560 };

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* Paul's order */}
      <Face x={spb.x + 140} y={spb.y - 150} r={78} src={IMG('46')} w={PAUL.w} l={PAUL.l} tp={PAUL.tp} ring={COL.gold} o={paulO} k={1} />
      {orderO > 0 && (
        <div style={{ position: 'absolute', left: 1180, top: 250, width: 560, opacity: orderO, transform: `translateY(${(1 - inOut(orderK)) * 80}px) rotate(${2 - 2 * inOut(orderK)}deg)` }}>
          <div style={{ padding: '18px 26px 16px', borderRadius: 6, background: 'linear-gradient(160deg, #f3e6c8, #e0cb98)', boxShadow: '0 16px 36px rgba(0,0,0,0.65)' }}>
            <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 15, letterSpacing: 5, color: '#8a3020' }}>ORDER OF EMPEROR PAUL · 1801</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#3a2a18', lineHeight: 1.25, marginTop: 6, opacity: clamp01((t - T.don + 0.1) / 0.3) }}>डॉन के कोसैक्स,</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 48, color: '#8a3020', lineHeight: 1.2, opacity: clamp01((t - T.bharat + 0.1) / 0.3) }}>भारत की तरफ़ कूच करो</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: '#6b5232', marginTop: 6, opacity: clamp01((t - T.kooch) / 0.3) }}>DON COSSACKS: MARCH ON INDIA</div>
          </div>
        </div>
      )}
      <Pin c={c} lon={DON[0]} lat={DON[1]} o={win(t, T.don - 0.1, NEVER, 0.3, 0.1)} hi="डॉन" en="THE DON COSSACKS" size={t < CLIP1 ? 28 : 22} side="l" col={COL.gold} />
      <MapLabel c={c} lon={78.5} lat={22.5} hi="भारत" en="INDIA" size={36} o={win(t, T.bharat - 0.1, NEVER, 0.3, 0.1)} />
      <Words t={t} words={[['तो', T.to], ['पॉल', T.paul], ['एक', 755.13], ['हुक्म', T.hukm], ['देता', 755.75], ['है', 756.05]]} y={70} size={110} hl={[3]} hlCol={COL.gold} out={T.don - 0.25} en="SO PAUL GIVES AN ORDER" enAt={T.hukm} />
      <Words t={t} words={[['डॉन', T.don], ['के', 756.82], ['कोसैक्स', T.cossacks], ['भारत', T.bharat], ['की', 758.05], ['तरफ़', 758.2], ['कूच', T.kooch], ['करो', 758.76]]} y={70} size={96} hl={[2, 3]} hlCol={COL.gold} out={CLIP0 + 0.05} en="DON COSSACKS, MARCH ON INDIA" enAt={T.bharat} />

      {/* the Cossacks */}
      <Clip T0={S40_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/cossacks_live.mp4" from={0.2} rate={1} enter="dive" exit="dive" ax={don.x} ay={don.y} tilt={c.tilt} grade="contrast(1.05) saturate(0.85)" />
      {t > CLIP0 && t < CLIP1 + 0.2 && (
        <>
          <Words t={t} words={[['और', T.aur], ['क़रीब', T.kareeb], ['22,000', T.n22], ['कोसैक्स', T.cossacks2]]} y={840} size={120} hl={[2]} hlCol={COL.gold} out={T.sardi - 0.25} en="AND ABOUT 22,000 COSSACKS" enAt={T.n22} />
          <Words t={t} words={[['सर्दियों', T.sardi], ['में', 762.05], ['बर्फ़', T.barf], ['से', 762.87], ['ढके', T.dhake], ['स्टेप', T.steppe], ['के', 763.71], ['रास्ते', T.raaste]]} y={870} size={88} hl={[2, 5]} hlCol="#cfe6ff" out={CLIP1 - 0.25} en="RIDE OUT IN WINTER, ACROSS THE SNOW-COVERED STEPPE" enAt={T.steppe} />
        </>
      )}
      <AiTag o={win(t, CLIP0 + 0.2, CLIP1, 0.3, 0.3)} text="VIDEO" />

      {/* the column on the snowy steppe */}
      {t > CLIP1 - 0.1 && Array.from({ length: N }, (_, i) => {
        const u = head - 0.03 * i;
        if (u < 0) return null;
        const p = proj(c, ...alongR(MARCH, u));
        const s = (clamp01(1400 / c.mpp) * 0.9 + 0.35) * 1.5;
        const halt = t > T.cossacks3 && t < T.wapas + 0.2;
        return <Rider key={i} x={p.x + (rnd(i * 5) - 0.5) * 16} y={p.y + (rnd(i * 5 + 1) - 0.5) * 12} s={s} o={win(t, CLIP1 - 0.1, NEVER, 0.3, 0.1)} flip={turned} ph={halt ? 0 : t * 14 + i} />;
      })}
      {snowO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: snowO }}>
          {Array.from({ length: 110 }, (_, i) => {
            const sp = 60 + 90 * rnd(i * 7 + 2), x = (rnd(i * 7) * 2100 + 60 * Math.sin(t * 0.8 + i) - (t * 40) % 2100 + 2100) % 2100 - 90;
            const y = (rnd(i * 7 + 1) * 1180 + t * sp) % 1180 - 50;
            return <circle key={i} cx={x} cy={y} r={1.5 + 2.5 * rnd(i * 7 + 3)} fill="#fff" opacity={0.45 + 0.4 * rnd(i * 7 + 4)} />;
          })}
        </svg>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: win(t, CLIP1, T.kyunki, 0.3, 0.4) }}>
        <div style={{ padding: '8px 26px 4px', borderRadius: 14, background: 'rgba(12,14,18,0.86)', border: '2px solid rgba(255,255,255,0.25)', textAlign: 'center' }}>
          <div style={{ fontFamily: 'RUAnton', fontSize: 64, color: COL.gold, lineHeight: 1 }}>≈ 22,000</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 4, color: 'rgba(255,255,255,0.7)' }}>DON COSSACKS · WINTER 1801</div>
        </div>
      </div>
      <MapLabel c={c} lon={46.6} lat={50.4} hi="वोल्गा" en="THE VOLGA" size={22} col="#cfe6ff" o={win(t, CLIP1, T.kyunki, 0.3, 0.3)} />
      <Words t={t} words={[['निकल', T.nikal], ['पड़ते', 764.49], ['हैं', 764.8]]} y={70} size={110} hl={[0]} hlCol={COL.gold} out={T.par - 0.25} en="THEY SET OUT" enAt={T.nikal} />
      <Words t={t} words={[['पर', T.par], ['वो', T.wo], ['भारत', T.bharat2], ['तक', 766.07], ['कभी', T.kabhi], ['नहीं', T.nahi], ['पहुँचे', T.pahunche]]} y={70} size={104} hl={[4, 5]} hlCol={COL.russia} out={T.kyunki - 0.25} en="BUT THEY NEVER REACHED INDIA" enAt={T.nahi} />

      {/* March 1801: the castle at night */}
      <Words t={t} words={[['क्योंकि', T.kyunki], ['मार्च', T.march], ['1801', T.y1801], ['में', 768.82]]} y={70} size={110} hl={[1, 2]} hlCol={COL.gold} out={POP0 + 0.05} en="BECAUSE IN MARCH 1801" enAt={T.march} />
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={spb.x} ay={spb.y} tilt={c.tilt} push={0.08} truck={1.1} fx="none"
        grade="contrast(1.08) saturate(0.8) brightness(0.92)"
        layers={[
          { src: PLATE('47'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('48'), x: 80, y: 360, w: 1250, depth: -160 },
        ]} />
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          <Words t={t} words={[['सेंट-पीटर्सबर्ग', T.spb], ['के', 770.22], ['अपने', 770.42], ['महल', T.mahal], ['में', 771.02]]} y={860} size={88} hl={[3]} hlCol={COL.gold} out={T.paul2 - 0.25} en="IN HIS OWN PALACE IN ST PETERSBURG" enAt={T.mahal} />
          <Words t={t} words={[['पॉल', T.paul2], ['की', 771.72], ['हत्या', T.hatya], ['हो', 772.34], ['जाती', 772.44], ['है', 772.72]]} y={840} size={120} hl={[2]} hlCol={COL.russia} out={POP1 - 0.25} en="PAUL IS MURDERED" enAt={T.hatya} />
        </>
      )}
      <AiTag o={win(t, POP0 + 0.2, POP1, 0.3, 0.3)} text="IMAGE" />

      {/* the medallion cracks; the crown passes to Alexander */}
      {medO > 0 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: medO }}>
          <div style={{ filter: `grayscale(${crack}) brightness(${1 - 0.35 * crack})` }}>
            <Face x={pM.x} y={pM.y} r={R} src={IMG('46')} w={PAUL.w} l={PAUL.l} tp={PAUL.tp} ring={COL.russia} o={1} k={1} />
          </div>
          <svg width={2 * R} height={2 * R} viewBox="-100 -100 200 200" style={{ position: 'absolute', left: pM.x - R, top: pM.y - R }}>
            <path d="M-12 -98 L4 -50 L-14 -18 L10 18 L-6 54 L8 98" stroke="#0b0d10" strokeWidth={7} fill="none" strokeDasharray="300" strokeDashoffset={300 * (1 - crack)} />
            <path d="M-12 -98 L4 -50 L-14 -18 L10 18 L-6 54 L8 98" stroke="#f3e6c8" strokeWidth={2.5} fill="none" strokeDasharray="300" strokeDashoffset={300 * (1 - crack)} />
          </svg>
          <NameBox x={pM.x} y={pM.y + R + 8} hi="पॉल I · 1801" en="PAUL I · MURDERED" o={1} />
        </div>
      )}
      <Face x={aM.x} y={aM.y} r={R} src={IMG('49')} w={ALEX.w} l={ALEX.l} tp={ALEX.tp} ring={COL.gold} o={alexO} k={alexK} />
      <NameBox x={aM.x} y={aM.y + R + 8} hi="अलेक्ज़ेंडर I" en="ALEXANDER I · EMPEROR" o={alexO * clamp01((t - T.alex) / 0.3)} />
      <Crown x={pM.x + (aM.x - pM.x) * crownK} y={pM.y - R - 30 - 60 * Math.sin(Math.PI * crownK)} s={0.5} o={win(t, T.naya - 0.2, T.kaam + 0.3, 0.25, 0.4)} />
      <Words t={t} words={[['नया', T.naya], ['एम्परर', T.emperor], ['उसका', T.uska], ['बेटा', T.beta], ['अलेक्ज़ेंडर', T.alex]]} y={70} size={104} hl={[1, 4]} hlCol={COL.gold} out={T.sabse - 0.25} en="THE NEW EMPEROR, HIS SON ALEXANDER" enAt={T.alex} />

      {/* the recall: the column halts and turns back */}
      {stopO > 0 && (() => {
        const p = proj(c, ...alongR(MARCH, 0.9));
        return (
          <div style={{ position: 'absolute', left: p.x + 40, top: p.y - 120, opacity: stopO, transform: `scale(${back(clamp01((t - T.wapas + 0.1) / 0.35))})`, padding: '6px 18px 2px', borderRadius: 10, background: COL.gold }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#1b1d21', lineHeight: 1.15 }}>वापस आओ</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: '#3a3010' }}>RECALLED · MARCH 1801</div>
          </div>
        );
      })()}
      <Words t={t} words={[['सबसे', T.sabse], ['पहले', T.pehle], ['जो', 776.38], ['काम', T.kaam], ['करता', 776.7], ['है', 777.04]]} y={70} size={104} hl={[0, 1]} hlCol={COL.gold} out={T.unmein - 0.25} en="ONE OF THE FIRST THINGS HE DOES" enAt={T.pehle} />
      <Words t={t} words={[['उनमें', T.unmein], ['से', 777.66], ['एक', 777.82], ['है', 778.1], ['कोसैक्स', T.cossacks3], ['को', 779.1], ['वापस', T.wapas], ['बुलाना', T.bulana]]} y={70} size={96} hl={[4, 6, 7]} hlCol={COL.gold} out={T.bharat3 - 0.25} en="IS TO CALL THE COSSACKS BACK" enAt={T.wapas} />

      {/* the attack that never happened */}
      {xK > 0 && (
        <svg width={220} height={220} viewBox="-110 -110 220 220" style={{ position: 'absolute', left: ind.x - 110, top: ind.y - 110, transform: `scale(${back(xK)})`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.7))' }}>
          <path d="M-70 -70 L70 70 M70 -70 L-70 70" stroke={COL.russia} strokeWidth={30} strokeLinecap="round" />
          <path d="M-70 -70 L70 70 M70 -70 L-70 70" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
        </svg>
      )}
      <Words t={t} words={[['भारत', T.bharat3], ['पर', 780.78], ['वो', 781.02], ['हमला', T.hamla], ['कभी', T.kabhi2], ['हुआ', T.hua], ['ही', 782.07], ['नहीं', T.nahi2]]} y={70} size={100} hl={[3, 7]} hlCol={COL.russia} en="THE ATTACK ON INDIA NEVER HAPPENED" enAt={T.kabhi2} />

      <YearTag v={1801} o={(t > CLIP0 - 0.1 && t < CLIP1 + 0.2) || (t > POP0 - 0.1 && t < POP1 + 0.2) ? 0 : 1} />
      <PrevEnd src="russia/fx/s39_end.jpg" t={t} t0={S40_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified; India's boundary as per the Government of India · routes simplified · Riders: AI video (Veo) · Paul I, Alexander I, the castle: AI illustration`} />
    </AbsoluteFill>
  );
};
