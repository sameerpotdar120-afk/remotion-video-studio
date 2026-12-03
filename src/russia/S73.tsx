import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapCard, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 73 (24:49.87–25:05.73): "[1916] mein General Brusilov Austria-Hungary ko karari haar deta hai. Par ek jeet poore
 * yuddh ka rukh nahin palat sakti thi. Morche par kareeb bees lakh log maare jaate hain. Pakki ginti aaj bhi kisi ke paas
 * nahin. Ghayal aur bandi, lakhon."
 * South to the Galician front: Brusilov rises at Lutsk, the front bulges west into Austria-Hungary (the Brusilov
 * Offensive, June 1916) → out to the whole front: one gain, a long war → the map darkens and a grid of 200 figures
 * (each one 10,000 people) turns red: about 20 lakh dead, the exact count still unknown (estimates 17–23 lakh) → wounded
 * and prisoners: lakhs more. */
export const S73_T0 = 1489.87, S73_T1 = 1505.73;
export const S73_DUR = S73_T1 - S73_T0;
const T = {
  mein: 1489.87, general: 1490.4, brusilov: 1490.71, austria: 1491.31, karari: 1492.47, haar: 1492.93, par: 1493.6,
  jeet: 1494.42, yuddh: 1495.25, nahin: 1496.0, morche: 1496.98, bees: 1498.46, lakh: 1498.78, maare: 1499.44,
  pakki: 1500.36, ginti: 1500.72, nahin2: 1502.3, ghayal: 1502.8, bandi: 1503.64, lakhon: 1504.56,
};
const NEVER = 99999;
const LUTSK: [number, number] = [25.33, 50.75];
// the southern front before and after the Brusilov Offensive (June-Sept 1916), north to south, point for point
const PRE: [number, number][] = [[26.1, 52.11], [25.9, 51.3], [25.73, 50.42], [25.6, 49.55], [26.2, 48.2]];
const POST: [number, number][] = [[26.1, 52.11], [24.9, 51.4], [24.7, 50.5], [24.4, 49.4], [24.6, 47.9]];
const NORTH: [number, number][] = [[24.0, 57.4], [24.1, 56.95], [25.86, 56.5], [26.53, 55.87], [26.8, 54.85], [26.0, 53.13]];
const PUSH = [[[25.9, 51.0], [24.8, 51.0]], [[25.7, 50.0], [24.5, 49.9]], [[26.1, 48.6], [24.9, 48.3]]] as [number, number][][];
const GAIN = curve([...PRE, ...[...POST].reverse()], 6);

// prettier-ignore
const KEYS: CK[] = [
  K(1489.87, 27.0, 53.4, 1550, 29),    // where scene 72 ended
  K(1491.2, 25.6, 50.2, 900, 32),      // Galicia, Volhynia
  K(1493.5, 25.3, 50.1, 950, 32),
  K(1495.4, 25.8, 52.4, 2100, 26),     // the whole front
  K(1497.2, 26.6, 52.8, 2300, 24),
  K(1505.73, 29.5, 53.6, 2100, 26),    // on towards home
];

export const S73: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S73_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const lutsk = projLL(c, ...LUTSK);
  const kPush = inOut(clamp01((t - T.austria) / 1.8));
  const south = PRE.map(([a, b], i) => [a + (POST[i][0] - a) * kPush, b + (POST[i][1] - b) * kPush] as [number, number]);
  const front = curve([...NORTH, ...south.slice(1)], 10);
  const dark = win(t, T.morche - 0.2, NEVER, 0.5, 0.1);

  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.3, line: 1.2 },
    { rings: GEO.germany1914, col: '#8C939D', o: 0.3, line: 1, hatch: true },
    { rings: GEO.austria1914, col: '#8C939D', o: 0.3 + 0.25 * win(t, T.austria, T.par, 0.3, 0.5), line: 1.4, hatch: true },
    { rings: GEO.retreat1915, col: '#C9CED6', o: 0.4, line: 1.2, hatch: true },
    { rings: [GAIN], col: COL.gold, o: 0.55 * win(t, T.austria + 0.3, NEVER, 0.4, 0.1) * (1 - 0.5 * win(t, T.yuddh, NEVER, 0.6, 0.1)), line: 1.6 },
  ];
  const lines: LineSpec[] = [
    { ring: front, f: 1, col: '#FF4B4B', w: 6, dash: '16 9', glow: true, o: 1 },
    ...PUSH.map((a, i): LineSpec => ({ ring: curve(a, 6), f: inOut(clamp01((t - T.austria - i * 0.15) / 1.0)), col: COL.gold, w: 9, head: true, glow: true, o: win(t, T.austria - 0.1, T.par + 0.3, 0.2, 0.4) })),
  ];
  const figs = Array.from({ length: 200 });
  const kRed = clamp01((t - T.bees) / 1.6);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* Brusilov */}
      <MapCard src={IMG('78')} asp={ASP('78')} t={t} t0={T.general - 0.15} t1={T.par + 0.3} x={lutsk.x + 330} bottom={lutsk.y + 160} h={330} hi="जनरल ब्रुसिलोव" en="GENERAL BRUSILOV · LUTSK, JUNE 1916" />
      {(() => { const o = win(t, T.karari - 0.05, T.yuddh, 0.15, 0.4), k = clamp01((t - T.karari + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 520, top: 840, transform: `translate(-50%, -50%) rotate(-4deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 22px 2px', border: `6px solid ${COL.gold}`, borderRadius: 10, background: 'rgba(8,10,14,0.75)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, lineHeight: 1.1, color: '#fff' }}>ब्रुसिलोव <span style={{ color: COL.gold }}>आक्रमण</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: COL.gold }}>BRUSILOV OFFENSIVE · 1916</div>
        </div>) : null; })()}
      {(() => { const p = projLL(c, 22.6, 49.3), o = win(t, T.austria - 0.05, T.par + 0.3, 0.25, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, -50%)', opacity: o, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}>ऑस्ट्रिया-हंगरी</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.8)', textShadow: '0 2px 6px rgba(0,0,0,0.9)' }}>AUSTRIA-HUNGARY</div>
        </div>) : null; })()}
      <Words t={t} words={[['1916', T.mein - 1.1], ['में', T.mein], ['जनरल', T.general], ['ब्रुसिलोव', T.brusilov]]} y={70} size={110} hl={[0, 3]} hlCol={COL.gold} out={T.austria - 0.06} en="IN 1916, GENERAL BRUSILOV..." enAt={T.brusilov} />
      <Words t={t} words={[['ऑस्ट्रिया-हंगरी', T.austria], ['को', 1492.31], ['करारी', T.karari], ['हार', T.haar], ['देता', 1493.15], ['है', 1493.44]]} y={70} size={104} hl={[0, 2, 3]} hlCol={COL.gold} out={T.par - 0.06} en="...CRUSHES AUSTRIA-HUNGARY" enAt={T.karari} />

      {/* one win, a long war */}
      {(() => { const p = projLL(c, 24.9, 50.0), o = win(t, T.jeet - 0.1, T.morche, 0.2, 0.4), k = clamp01((t - T.jeet + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x - 30, top: p.y, transform: `translate(-100%, -50%) scale(${0.7 + 0.3 * back(k)})`, transformOrigin: 'right center', opacity: o, padding: '6px 16px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: COL.gold }}>एक जीत</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.7)' }}>ONE WIN</div>
        </div>) : null; })()}
      {(() => { const p = projLL(c, 27.4, 55.2), o = win(t, T.yuddh - 0.1, T.morche, 0.2, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x + 30, top: p.y, transform: 'translate(0, -50%)', opacity: o, padding: '6px 16px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.88)', border: '2px solid #FF4B4B', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>पूरा मोर्चा</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: '#FF8A8A' }}>THE WHOLE EASTERN FRONT</div>
        </div>) : null; })()}
      <Words t={t} words={[['पर', T.par], ['एक', 1494.09], ['जीत', T.jeet], ['पूरे', 1494.75], ['युद्ध', T.yuddh], ['का', 1495.6], ['रुख', 1495.75], ['नहीं', T.nahin], ['पलट', 1496.25], ['सकती', 1496.45], ['थी', 1496.78]]} y={70} size={92} hl={[2, 4, 6]} hlCol={COL.gold} out={T.morche - 0.06} en="BUT ONE WIN COULD NOT TURN THE WHOLE WAR" enAt={T.yuddh} />

      {/* the dead */}
      <AbsoluteFill style={{ background: `rgba(4,5,8,${0.72 * dark})` }} />
      {(() => { if (dark <= 0) return null; const cols = 20, s = 34, gx = 960 - (cols * s) / 2, gy = 400;
        return (
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: dark }}>
            <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
              {figs.map((_, i) => { const x = gx + (i % cols) * s + s / 2, y = gy + Math.floor(i / cols) * (s + 4) + s / 2, on = i < kRed * 200, blur = t > T.pakki && i >= 170 ? clamp01((t - T.pakki) / 0.8) : 0;
                return (
                  <g key={i} opacity={1 - 0.6 * blur}>
                    <circle cx={x} cy={y - 8} r={5} fill={on ? COL.russia : 'rgba(255,255,255,0.22)'} />
                    <path d={`M${x - 8} ${y + 12} Q${x} ${y - 6} ${x + 8} ${y + 12} Z`} fill={on ? COL.russia : 'rgba(255,255,255,0.22)'} />
                  </g>);
              })}
            </svg>
            <div style={{ position: 'absolute', left: 960, top: 335, transform: 'translate(-50%, -50%)', textAlign: 'center', whiteSpace: 'nowrap' }}>
              <span style={{ fontFamily: NUM, fontSize: 96, color: '#fff' }}>≈ {Math.round(20 * inOut(kRed))} </span>
              <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 64, color: COL.russia }}>लाख</span>
              <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#fff' }}> मारे गए</span>
            </div>
            <div style={{ position: 'absolute', left: 960, top: 790, transform: 'translate(-50%, 0)', fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>EACH FIGURE ≈ 10,000 RUSSIAN SOLDIERS KILLED, 1914–1917</div>
            {(() => { const o = clamp01((t - T.ginti + 0.1) / 0.3); return o > 0 ? (
              <div style={{ position: 'absolute', left: 960, top: 822, transform: 'translate(-50%, 0)', opacity: o * (1 - win(t, T.ghayal - 0.1, NEVER, 0.3, 0.1) * 0.6), textAlign: 'center' }}>
                <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff' }}>पक्की गिनती? </span>
                <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: COL.gold }}>आज भी नहीं</span>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>NO EXACT COUNT · ESTIMATES RUN FROM ABOUT 17 TO 23 LAKH</div>
              </div>) : null; })()}
            {[{ hi: 'घायल', en: 'WOUNDED', at: T.ghayal - 0.05, x: 700 }, { hi: 'बंदी', en: 'TAKEN PRISONER', at: T.bandi - 0.05, x: 1220 }].map((r) => { const o = clamp01((t - r.at) / 0.25), k = clamp01((t - r.at) / 0.35), lk = clamp01((t - T.lakhon + 0.05) / 0.3); return o > 0 ? (
              <div key={r.en} style={{ position: 'absolute', left: r.x, top: 965, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * back(k)})`, opacity: o, padding: '8px 26px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: '2px solid rgba(255,255,255,0.3)', textAlign: 'center', minWidth: 260 }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>{r.hi} <span style={{ color: COL.gold, opacity: lk }}>· लाखों</span></div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.65)' }}>{r.en}{lk > 0.5 ? ' · MILLIONS' : ''}</div>
              </div>) : null; })}
          </div>);
      })()}
      <Words t={t} words={[['मोर्चे', T.morche], ['पर', 1497.78], ['करीब', 1497.98], ['बीस', T.bees], ['लाख', T.lakh], ['लोग', 1499.16], ['मारे', T.maare], ['जाते', 1499.7], ['हैं', 1499.96]]} y={70} size={100} hl={[3, 4, 6]} hlCol={COL.russia} out={T.pakki - 0.06} en="ABOUT TWO MILLION ARE KILLED AT THE FRONT" enAt={T.lakh} />
      <Words t={t} words={[['पक्की', T.pakki], ['गिनती', T.ginti], ['आज', 1501.1], ['भी', 1501.48], ['किसी', 1501.7], ['के', 1502.0], ['पास', 1502.1], ['नहीं', T.nahin2]]} y={70} size={100} hl={[0, 1]} hlCol={COL.gold} out={T.ghayal - 0.06} en="NO ONE HAS AN EXACT COUNT EVEN TODAY" enAt={T.ginti} />
      <Words t={t} words={[['घायल', T.ghayal], ['और', 1503.32], ['बंदी,', T.bandi], ['लाखों', T.lakhon]]} y={70} size={120} hl={[0, 2, 3]} hlCol={COL.gold} en="WOUNDED AND CAPTURED: MILLIONS" enAt={T.lakhon} />

      <YearTag v={1916} o={1 - dark} />
      <PrevEnd src="russia/fx/s72_end.jpg" t={t} t0={S73_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders and front lines simplified (1916); India's boundary as per the Government of India · Brusilov: AI illustration · deaths: published estimates vary`} />
    </AbsoluteFill>
  );
};
