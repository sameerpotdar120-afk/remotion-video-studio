import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, Atmos, Burst, CK, CREDIT_MAP, Credit, GEO, IMG, K, MapBoard, MapCard, PLATE, Pin, Shade, Shot, Smoke, camKeys, drift, frameT, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, easeOut, inOut, useFonts, win } from './Kit';

/** Scene 7 (1:05.31–1:17.76): "...ki sardiyaan. Moscow mein Tsar Feodor ki maut ho jaati hai. Uska koi beta nahin hai.
 * Aur uske saath hi sadiyon se chala aa raha raajvansh khatm ho jaata hai. Russia ke paas ab koi Tsar nahin."
 * The throne folds back down into Moscow; snow starts on the board → Feodor rises out of Moscow and greys on "maut" →
 * dive through the snow into the Kremlin at dusk, the funeral bell over the procession on the ice → "कोई बेटा नहीं" →
 * the Rurik bar 862 → 1598 snaps on "khatm" → back out through the snow: at Moscow an empty frame, "no Tsar". */
export const S07_T0 = 65.31, S07_T1 = 77.76;
export const S07_DUR = S07_T1 - S07_T0;
const T = { sardiyaan: 65.55, moscow: 66.4, tsar: 67.27, maut: 68.27, uska: 69.05, koi: 69.76, aur: 71.02, sadiyon: 71.91, raajvansh: 73.31, khatm: 74.04, russia: 75.42, ab: 76.22, koi2: 76.51, nahin: 77.13 };
const DIVE = 68.7, OUT = 74.35;

// prettier-ignore
const KEYS: CK[] = [
  K(65.31, 37.62, 55.75, 1150, 50),    // where scene 6's throne stood up
  K(66.5, 39.5, 55.2, 2700, 40),
  K(68.4, 39.0, 55.5, 2300, 42),
  K(69.0, 37.62, 55.75, 700, 55),      // the dive
  K(74.35, 37.62, 55.75, 700, 55),
  K(75.3, 47.0, 57.0, 5400, 30),       // the Tsardom, no Tsar
  K(77.76, 47.5, 57.0, 5100, 29),
];

/** the Rurik bar: 862 → 1598, then it snaps */
const RurikBar: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, T.aur - 0.05, OUT + 0.1, 0.3, 0.3);
  if (o <= 0) return null;
  const x0 = 430, x1 = 1490, y = 920, f = inOut((t - T.aur - 0.1) / 1.6);
  const snap = clamp01((t - T.khatm) / 0.35);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: x0 - 30, top: y - 120, width: x1 - x0 + 60, height: 200, background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0.6), transparent 70%)' }} />
      <div style={{ position: 'absolute', left: x0, top: y - 74, fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 2px 10px #000' }}>रुरिक राजवंश</div>
      <div style={{ position: 'absolute', left: x0, top: y - 34, fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.8)' }}>THE RURIK DYNASTY</div>
      <div style={{ position: 'absolute', left: x0, top: y, width: x1 - x0, height: 22, borderRadius: 11, background: 'rgba(12,14,18,0.85)', border: '2px solid rgba(255,255,255,0.35)', overflow: 'hidden' }}>
        <div style={{ width: `${f * 100}%`, height: '100%', background: `linear-gradient(90deg, #8a5a2b, ${COL.gold})`, filter: `grayscale(${snap})`, opacity: 1 - 0.55 * snap }} />
      </div>
      {/* the break at the end */}
      {snap > 0 && (
        <svg width={80} height={80} style={{ position: 'absolute', left: x1 - 40, top: y - 29, transform: `scale(${back(snap)})` }}>
          <path d="M40 6 L30 30 L46 40 L32 74" fill="none" stroke={COL.russia} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {([[x0, '862', 1], [x1, '1598', clamp01((f - 0.9) * 10)]] as const).map(([x, y0, oo], i) => (
        <div key={i} style={{ position: 'absolute', left: x - 70, width: 140, top: y + 30, textAlign: 'center', fontFamily: NUM, fontSize: 34, color: i && snap > 0 ? COL.russia : COL.gold, opacity: oo }}>{y0}</div>
      ))}
      <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 200, width: 400, top: y - 66, textAlign: 'center', fontFamily: NUM, fontSize: 54, color: '#fff', textShadow: '0 3px 14px #000', opacity: clamp01((t - T.sadiyon) / 0.25), transform: `scale(${0.8 + 0.2 * easeOut((t - T.sadiyon) / 0.3)})` }}>
        700+ <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 40 }}>साल</span>
      </div>
    </div>
  );
};

export const S07: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S07_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.5);
  const mos = projLL(c, 37.62, 55.75);
  const fills = [{ rings: GEO.era['1613'], col: COL.russia, o: 0.42 + 0.12 * Math.max(0, 1 - Math.abs(t - T.russia - 0.2) / 0.4), line: 0.85 }];
  const fold = frameT(t, S07_T0 - 1, S07_T0 + 0.05, 'cut', 'fold', mos.x, mos.y, 50, 0.5, 0.5);
  const grey = clamp01((t - T.maut) / 0.5);
  const empty = win(t, T.koi2 - 0.15, 99, 0.3, 0.1);
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} night={0.55} />
      <Shade c={c} />
      <Atmos kind="snow" t={t} t0={S07_T0} amt={clamp01((t - S07_T0 - 0.1) / 0.6) * 0.8} />
      <Pin c={c} lon={37.62} lat={55.75} o={win(t, T.moscow - 0.1, DIVE, 0.3, 0.2) + win(t, OUT + 0.4, 99, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={40} side="l" />

      {/* Feodor rises out of Moscow and greys as he dies */}
      <AbsoluteFill style={{ filter: `grayscale(${grey}) brightness(${1 - 0.25 * grey})` }}>
        <MapCard src={IMG('04')} asp={ASP('04')} t={t} t0={T.tsar - 0.15} t1={DIVE - 0.1} x={mos.x + 250} bottom={mos.y + 10} h={420} hi="फ्योडोर प्रथम" en="FEODOR I · TSAR 1584–1598" />
      </AbsoluteFill>
      {grey > 0 && t < DIVE + 0.2 && (
        <div style={{ position: 'absolute', left: mos.x + 450, top: mos.y - 330, fontFamily: NUM, fontSize: 64, color: '#fff', opacity: grey * (1 - clamp01((t - DIVE) / 0.2)), textShadow: '0 3px 14px #000' }}>† 1598</div>
      )}

      {/* the Kremlin at dusk: the funeral procession on the ice, the bell over it */}
      <Burst t={t} t0={DIVE - 0.1} col="#f4f7fb" col2="#cfd9e6" />
      <Shot t={t} t0={DIVE + 0.2} t1={OUT} enter="dive" exit="dive" fx="snow" fxAmt={0.9} push={0.08} truck={1}
        grade="contrast(1.04) saturate(0.85)"
        layers={[
          { src: PLATE('05'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('06'), x: 1340, y: -330, w: 1200, depth: 170, blur: 4, flip: true, filter: 'brightness(0.72) saturate(0.9)' },
        ]}
        title={{ hi: 'कोई बेटा नहीं', en: 'NO SON · NO HEIR', x: 110, y: 110, at: T.koi, size: 104 }}
      />
      <RurikBar t={t} />
      <Smoke t={t} t0={DIVE - 0.2} peak={DIVE + 0.18} t1={DIVE + 0.65} col="#e9eef4" seed={7} rise={0.6} />
      <Smoke t={t} t0={OUT - 0.3} peak={OUT + 0.1} t1={OUT + 0.7} col="#e9eef4" seed={17} rise={0.6} />

      {/* no Tsar: an empty frame where he stood */}
      {empty > 0 && (
        <div style={{ position: 'absolute', left: mos.x + 30, top: mos.y - 300, width: 220, height: 270, opacity: empty, transform: `scale(${back(clamp01((t - T.koi2 + 0.15) / 0.35))})`, transformOrigin: '20% 100%' }}>
          <div style={{ position: 'absolute', inset: 0, border: '4px dashed rgba(255,255,255,0.85)', borderRadius: 14, background: 'rgba(12,14,18,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: 150, color: COL.gold }}>?</div>
          <div style={{ position: 'absolute', left: -40, right: -40, top: 284, textAlign: 'center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 2px 10px #000' }}>ज़ार: कोई नहीं</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: 'rgba(255,255,255,0.8)' }}>NO TSAR</div>
          </div>
        </div>
      )}

      {/* scene 6's throne folds back down into Moscow */}
      {fold.on && (
        <AbsoluteFill style={{ opacity: fold.o, transform: fold.tr }}>
          <Img src={staticFile('russia/fx/s06_end.jpg')} style={{ width: 1920, height: 1080 }} />
        </AbsoluteFill>
      )}
      <AiTag o={win(t, T.tsar - 0.1, OUT + 0.3, 0.3, 0.3) + win(t, S07_T0, S07_T0 + 0.5, 0, 0.2)} text="IMAGE" />
      <Credit text={`${CREDIT_MAP} · borders simplified · Feodor I, the Kremlin in 1598: AI illustration`} />
    </AbsoluteFill>
  );
};
