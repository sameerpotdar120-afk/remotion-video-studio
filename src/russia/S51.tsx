import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, Atmos, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, LL1, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT } from './S17';
import { ShipIcon } from './S28';
import { Medal, S as STROKE } from './S50';

/** Scene 51 (17:19.56–17:40.65): "Dushman ke jahaaz khaadi mein na ghus paayein, isliye Russians ko apne hi paal wale jahaaz
 * khaadi ke munh par dubone pade. Gherabandi mein Admiral Kornilov aur Nakhimov dono maare jaate hain. Aur September 1855 mein
 * Russians ko Sevastopol ka dakshini hissa chhodna padta hai. Is yuddh mein marne walon mein zyadatar goli se nahi, bimari se
 * mare. Paris..."
 * Allied ships wait outside the harbour → the Russian sailing ships line up across its mouth and sink (map), then the Veo
 * shot of the blockships going down → two admirals' name cards turn grey → September 1855: the south side is given up, the
 * army crosses the bay to the north side → bullet vs disease medallions → the camera leaves for Paris. */
export const S51_T0 = 1039.56, S51_T1 = 1060.65;
export const S51_DUR = S51_T1 - S51_T0;
const T = {
  dushman: 1039.56, jahaz: 1040.36, khaadi: 1040.78, ghus: 1041.4, isliye: 1042.2, russians: 1042.48, apne: 1043.2, paal: 1043.7,
  jahaz2: 1044.12, munh: 1045.26, dubone: 1045.68, pade: 1046.0, ghera: 1046.2, admiral: 1047.35, kornilov: 1047.76, aur: 1048.35,
  nakhimov: 1048.62, dono: 1049.2, maare: 1049.78, aur2: 1050.67, sept: 1050.85, y1855: 1051.33, russians2: 1052.6, sev: 1053.24,
  dakshini: 1054.11, hissa: 1054.58, chhodna: 1054.89, padta: 1055.33, is: 1055.75, yuddh: 1056.24, marne: 1056.75, zyadatar: 1057.58,
  goli: 1058.07, nahi: 1058.6, bimari: 1058.95, mare: 1059.75, paris: 1060.22,
};
const G = GEO as unknown as Record<string, Ring[]>;
const COL_UK = '#FF6FA8', COL_FR = '#7A4FE0', ALLY = '#C77DFF';
const CLIP0 = 1043.75, CLIP1 = 1046.4;
// the blockships across the harbour mouth, north to south
const BLOCK: [number, number][] = [[33.5165, 44.6255], [33.516, 44.6235], [33.5155, 44.6215], [33.515, 44.6195], [33.5145, 44.6175], [33.514, 44.6155], [33.5135, 44.6135]];
const ALLIED: [number, number][] = [[33.452, 44.632], [33.462, 44.618], [33.447, 44.608], [33.468, 44.636], [33.458, 44.598], [33.474, 44.624]];
const SOUTH: Ring = LL1([[33.47, 44.6], [33.49, 44.612], [33.512, 44.612], [33.53, 44.616], [33.55, 44.616], [33.57, 44.615], [33.59, 44.612], [33.6, 44.6], [33.585, 44.584], [33.55, 44.578], [33.52, 44.577], [33.49, 44.582]]);
const BRIDGE = curve([[33.523, 44.615], [33.524, 44.621], [33.525, 44.628]], 12);
const ESCAPE = curve([[33.53, 44.6], [33.524, 44.612], [33.525, 44.628], [33.53, 44.64]], 20);

// prettier-ignore
const KEYS: CK[] = [
  K(1039.56, 34.6, 50.4, 4500, 28),   // where scene 50 ended
  K(1041.0, 33.6, 44.9, 320, 32),
  K(1042.2, 33.5, 44.628, 9, 36),     // the harbour mouth
  K(1043.75, 33.505, 44.629, 8, 37),
  K(1047.05, 33.52, 44.616, 11, 35),
  K(1050.6, 33.525, 44.61, 13, 33),
  K(1055.6, 33.535, 44.606, 15, 32),
  K(1057.4, 33.9, 45.3, 1000, 30),
  K(1060.65, 22.0, 47.4, 5400, 28),   // towards Paris
];

const Admiral: React.FC<{ x: number; y: number; k: number; o: number; dead: number; hi: string; en: string; yr: string }> = ({ x, y, k, o, dead, hi, en, yr }) => (o <= 0 || k <= 0 ? null : (
  <div style={{ position: 'absolute', left: x - 190, top: y - 120, width: 380, height: 240, opacity: o, transform: `scale(${0.7 + 0.3 * back(k)})`, filter: `grayscale(${dead})` }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(160deg, #1c222c, #0b0e13)', border: `4px solid ${COL.russia}`, boxShadow: '0 16px 40px rgba(0,0,0,0.7)', overflow: 'hidden' }}>
      <svg viewBox="0 0 100 100" width={130} height={130} style={{ position: 'absolute', left: 125, top: 14 }}>
        <g {...STROKE}><path d="M18 58 Q50 30 82 58 Z" /><path d="M14 58 L86 58 L82 66 L18 66 Z" /><path d="M30 66 L24 74 L76 74 L70 66" /><circle cx={50} cy={48} r={5} /></g>
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center' }}>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff', lineHeight: 1.1 }}>{hi}</div>
        <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 4, color: COL.russia }}>{en}</div>
      </div>
      {dead > 0 && <div style={{ position: 'absolute', right: -40, top: 22, width: 200, height: 26, background: '#111', transform: 'rotate(35deg)', opacity: dead, boxShadow: '0 2px 8px #000' }} />}
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: -44, textAlign: 'center', fontFamily: EN, fontWeight: 800, fontSize: 20, letterSpacing: 5, color: '#fff', opacity: dead }}>KILLED · {yr}</div>
  </div>
));
const BULLET = <g {...STROKE}><path d="M30 66 L30 42 Q30 22 44 18 Q58 22 58 42 L58 66 Z" transform="translate(6 4)" /><path d="M30 58 L64 58" transform="translate(0 4)" /></g>;
const SICK = <g {...STROKE}><path d="M42 18 L58 18 L58 42 L82 42 L82 58 L58 58 L58 82 L42 82 L42 58 L18 58 L18 42 L42 42 Z" /></g>;

export const S51: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S51_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const zf = clamp01((c.mpp - 200) / 3000), far = clamp01((c.mpp - 120) / 400), near = 1 - clamp01((c.mpp - 60) / 200);
  const NEVER = 99999;

  const fills: FillSpec[] = [
    { rings: GEO.era['1815'], col: COL.russia, o: (0.08 + 0.44 * zf) * far, line: 0.8 },
    { rings: G.ottoman1853, col: COL_OT, o: (0.05 + 0.45 * zf) * far, line: 0.6 },
    { rings: [SOUTH], col: ALLY, o: 0.36 * win(t, T.chhodna - 0.1, NEVER, 0.5, 0.1) * near, wipe: { lon: 33.54, lat: 44.575, g: (t - T.chhodna + 0.1) / 0.9, R: 6000 }, line: 0.9 },
    { rings: [SOUTH], col: COL.russia, o: 0.45 * win(t, T.dakshini - 0.2, T.chhodna + 0.6, 0.3, 0.5) * near, line: 0.9 },
  ];
  const lines: LineSpec[] = [
    { ring: BRIDGE, f: inOut(clamp01((t - T.russians2 + 0.1) / 0.6)), col: '#c9a46a', w: 9, o: win(t, T.russians2 - 0.2, T.is + 0.3, 0.2, 0.4) * near } as LineSpec,
    { ring: ESCAPE, f: inOut(clamp01((t - T.chhodna + 0.2) / 1.0)), col: COL.russia, w: 12, head: true, glow: true, o: win(t, T.chhodna - 0.3, T.is + 0.3, 0.2, 0.4) * near } as LineSpec,
  ];
  const year = yearAt([[0, 1854], [T.nakhimov, 1855]], t, 0.6);
  const inClip = t > CLIP0 + 0.25 && t < CLIP1 - 0.25;
  const sinkK = (i: number) => clamp01((t - T.dubone + 0.1 - 0.09 * i) / 0.9);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the harbour mouth */}
      <Pin c={c} lon={33.522} lat={44.603} o={win(t, T.jahaz, T.dakshini - 0.3, 0.3, 0.3) * near} hi="सेवस्तोपोल" en="SEVASTOPOL" size={30} side="r" col={COL.gold} />
      <MapLabel c={c} lon={33.548} lat={44.624} hi="खाड़ी" en="THE HARBOUR" size={26} col="#cfe6ff" o={win(t, T.khaadi, CLIP0, 0.3, 0.3) * near} />
      {ALLIED.map(([lo, la], i) => { const p = projLL(c, lo + 0.006 * clamp01((t - T.dushman) / 3), la); return (
        <ShipIcon key={i} x={p.x} y={p.y} col={i % 2 ? COL_FR : COL_UK} o={win(t, T.dushman + 0.6 + 0.07 * i, T.ghera, 0.3, 0.4) * near} s={1.25} />); })}
      {(() => { const p = projLL(c, 33.49, 44.64), o = win(t, T.ghus - 0.1, CLIP0, 0.3, 0.3) * near; return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x - 260, top: p.y + 60, opacity: o, padding: '6px 18px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.84)', border: `3px solid ${ALLY}`, whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}>दुश्मन का बेड़ा</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 4, color: ALLY }}>ALLIED STEAM FLEET</div>
        </div>) : null; })()}
      {BLOCK.map(([lo, la], i) => {
        const p = projLL(c, lo, la), k = sinkK(i), o = win(t, T.apne - 0.1 + 0.06 * i, T.ghera + 0.6, 0.25, 0.4) * near * (1 - 0.85 * k);
        return o > 0 ? (
          <div key={i} style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${16 * k}px) rotate(${(i % 2 ? 1 : -1) * 14 * k}deg)`, transformOrigin: `${p.x}px ${p.y}px` }}>
            <ShipIcon x={p.x} y={p.y} col={COL.russia} o={o} s={1.15} />
            {k > 0 && k < 1 && <div style={{ position: 'absolute', left: p.x - 34, top: p.y - 8, width: 68, height: 16, borderRadius: '50%', border: '2px solid rgba(220,240,255,0.8)', opacity: 1 - k, transform: `scale(${1 + 1.4 * k})` }} />}
          </div>) : null;
      })}
      {(() => { const p = projLL(c, 33.52, 44.632), o = win(t, T.munh - 0.1, CLIP0 + 0.2, 0.3, 0.2) * near; return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x + 30, top: p.y - 110, opacity: o, padding: '6px 18px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.84)', border: `3px solid ${COL.russia}`, whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}>अपने ही जहाज़ डुबोए</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 4, color: COL.russia }}>BLOCKSHIPS ACROSS THE MOUTH · 1854</div>
        </div>) : null; })()}
      <Words t={t} words={[['दुश्मन', T.dushman], ['के', 1040.22], ['जहाज़', T.jahaz], ['खाड़ी', T.khaadi], ['में', 1041.16], ['न', 1041.27], ['घुस', T.ghus], ['पाएँ', 1041.8]]} y={70} size={100} hl={[0, 3]} hlCol={ALLY} out={T.isliye - 0.12} en="SO THE ENEMY SHIPS COULDN'T GET INTO THE HARBOUR" enAt={T.ghus} />
      <Words t={t} words={[['इसलिए', T.isliye], ['रशियन्स', T.russians], ['को', 1043.0], ['अपने', T.apne], ['ही', 1043.56], ['पाल', T.paal], ['वाले', 1043.9], ['जहाज़', T.jahaz2]]} y={70} size={100} hl={[3, 5, 7]} hlCol={COL.russia} out={CLIP0 + 0.25} en="THE RUSSIANS HAD TO TAKE THEIR OWN SAILING SHIPS" enAt={T.apne} />

      <Clip T0={S51_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V17.mp4" from={0.6} rate={1} enter="dive" exit="dive" ax={960} ay={560} tilt={c.tilt} grade="contrast(1.05) saturate(0.85)" />
      {inClip && (
        <>
          <Words t={t} words={[['खाड़ी', 1044.68], ['के', 1045.1], ['मुँह', T.munh], ['पर', 1045.54], ['डुबोने', T.dubone], ['पड़े', T.pade]]} y={840} size={110} hl={[2, 4]} hlCol={COL.russia} out={CLIP1 - 0.3} en="AND SINK THEM ACROSS THE HARBOUR MOUTH" enAt={T.dubone} />
          <AiTag o={win(t, CLIP0 + 0.4, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
        </>
      )}

      {/* two admirals */}
      <Admiral x={640} y={560} k={clamp01((t - T.kornilov + 0.2) / 0.4)} o={win(t, T.kornilov - 0.2, T.aur2 + 0.2, 0.3, 0.4)} dead={clamp01((t - T.maare) / 0.5)} hi="कोर्निलोव" en="ADMIRAL KORNILOV" yr="1854" />
      <Admiral x={1280} y={560} k={clamp01((t - T.nakhimov + 0.2) / 0.4)} o={win(t, T.nakhimov - 0.2, T.aur2 + 0.2, 0.3, 0.4)} dead={clamp01((t - T.maare - 0.15) / 0.5)} hi="नख़ीमोव" en="ADMIRAL NAKHIMOV" yr="1855" />
      <Words t={t} words={[['घेराबंदी', T.ghera], ['में', 1047.07], ['एडमिरल', T.admiral], ['कोर्निलोव', T.kornilov], ['और', T.aur], ['नख़ीमोव', T.nakhimov]]} y={70} size={104} hl={[3, 5]} hlCol={COL.gold} out={T.dono - 0.12} en="IN THE SIEGE, ADMIRALS KORNILOV AND NAKHIMOV" enAt={T.kornilov} />
      <Words t={t} words={[['दोनों', T.dono], ['मारे', T.maare], ['जाते', 1050.02], ['हैं', 1050.29]]} y={70} size={130} hl={[1]} hlCol={COL.russia} out={T.aur2 - 0.12} en="ARE BOTH KILLED" enAt={T.maare} />

      {/* September 1855: the south side is given up */}
      {(() => { const o = win(t, T.sept - 0.1, T.is, 0.3, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', right: 80, top: 300, opacity: o, transform: `scale(${0.85 + 0.15 * back(clamp01((t - T.sept + 0.1) / 0.4))})`, padding: '10px 26px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.84)', border: `3px solid ${COL.gold}`, textAlign: 'right' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff' }}>सितंबर 1855</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 4, color: COL.gold }}>THE SOUTH SIDE FALLS</div>
        </div>) : null; })()}
      <MapLabel c={c} lon={33.53} lat={44.592} hi="दक्षिणी हिस्सा" en="SOUTH SIDE" size={36} col="#fff" o={win(t, T.dakshini, T.is, 0.3, 0.3) * near} />
      <MapLabel c={c} lon={33.545} lat={44.636} hi="उत्तरी हिस्सा" en="NORTH SIDE · STILL RUSSIAN" size={28} col="#ffd0d6" o={win(t, T.chhodna + 0.3, T.is, 0.3, 0.3) * near} />
      {(() => { const p = projLL(c, 33.56, 44.6), k = clamp01((t - T.padta + 0.05) / 0.35), o = k * win(t, T.padta - 0.1, T.is + 0.2, 0.01, 0.4) * near; return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) rotate(-8deg) scale(${1 + 1.2 * (1 - k)})`, opacity: o, border: `6px solid ${COL.russia}`, borderRadius: 10, padding: '4px 22px 2px', background: 'rgba(10,10,12,0.55)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 58, color: COL.russia, lineHeight: 1.1 }}>छोड़ना पड़ा</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 16, letterSpacing: 6, color: COL.russia }}>ABANDONED</div>
        </div>) : null; })()}
      <Atmos kind="smoke" t={t} t0={T.dakshini} amt={0.4 * win(t, T.dakshini, T.is + 0.5, 0.6, 0.6)} />
      <Words t={t} words={[['और', T.aur2], ['सितंबर', T.sept], ['1855', T.y1855], ['में', 1052.18]]} y={70} size={120} hl={[1, 2]} hlCol={COL.gold} out={T.russians2 - 0.12} en="AND IN SEPTEMBER 1855" enAt={T.sept} />
      <Words t={t} words={[['रशियन्स', T.russians2], ['को', 1053.07], ['सेवस्तोपोल', T.sev], ['का', 1053.95], ['दक्षिणी', T.dakshini], ['हिस्सा', T.hissa], ['छोड़ना', T.chhodna], ['पड़ता', T.padta], ['है', 1055.62]]} y={70} size={88} hl={[4, 6]} hlCol={COL.russia} out={T.is - 0.12} en="THE RUSSIANS HAVE TO GIVE UP SEVASTOPOL'S SOUTH SIDE" enAt={T.chhodna} />

      {/* bullets vs disease */}
      {(() => { const o = win(t, T.goli - 0.1, T.paris - 0.1, 0.3, 0.3); const strike = clamp01((t - T.nahi) / 0.3); return o > 0 ? (
        <>
          <div style={{ position: 'absolute', left: 700, top: 540, transform: 'translate(-50%, -50%) scale(1.35)' }}>
            <Medal x={0} y={0} k={clamp01((t - T.goli + 0.15) / 0.4)} o={o * (1 - 0.5 * strike)} col="#9aa0a8" hi="गोली" en="BULLETS" icon={BULLET} />
            {strike > 0 && <svg width={180} height={180} style={{ position: 'absolute', left: -90, top: -90, opacity: o }}><path d={`M20 20 L${20 + 140 * strike} ${20 + 140 * strike}`} stroke={COL.russia} strokeWidth={12} strokeLinecap="round" /></svg>}
          </div>
          <div style={{ position: 'absolute', left: 1180, top: 540, transform: 'translate(-50%, -50%) scale(1.6)' }}>
            <Medal x={0} y={0} k={clamp01((t - T.bimari + 0.15) / 0.4)} o={o} col={COL.gold} hi="बीमारी" en="DISEASE KILLED MOST" icon={SICK} side="r" />
          </div>
        </>) : null; })()}
      <Words t={t} words={[['इस', T.is], ['युद्ध', T.yuddh], ['में', 1056.55], ['मरने', T.marne], ['वालों', 1057.04], ['में', 1057.27], ['ज़्यादातर', T.zyadatar]]} y={70} size={104} hl={[3, 6]} hlCol={COL.gold} out={T.goli - 0.12} en="MOST OF THOSE WHO DIED IN THIS WAR" enAt={T.zyadatar} />
      <Words t={t} words={[['गोली', T.goli], ['से', 1058.45], ['नहीं', T.nahi], ['बीमारी', T.bimari], ['से', 1059.6], ['मरे', T.mare]]} y={70} size={120} hl={[3]} hlCol={COL.gold} out={T.paris - 0.12} en="DIED OF DISEASE, NOT BULLETS" enAt={T.bimari} />

      {/* towards Paris */}
      <Pin c={c} lon={2.35} lat={48.86} o={win(t, T.paris - 0.2, NEVER, 0.3, 0.1)} hi="पेरिस" en="PARIS" size={34} side="r" col={COL.gold} />
      <Words t={t} words={[['पेरिस', T.paris]]} y={70} size={130} hl={[0]} hlCol={COL.gold} />

      <YearTag v={year} o={inClip ? 0 : 1} />
      <PrevEnd src="russia/fx/s50_end.jpg" t={t} t0={S51_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · blockships: AI video`} />
    </AbsoluteFill>
  );
};
