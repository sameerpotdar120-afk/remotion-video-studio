import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, GEO, IMG, K, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, camKeys, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, easeOut, useFonts, win } from './Kit';

/** Scene 6 (0:58.42–1:05.31): "Par is empire ki kahani kisi jeet se shuru nahin hoti. Ye shuru hoti hai ek khaali
 * gaddi se. 1598..."
 * From the Cossack road the board swings up to Moscow; "jeet" (victory) is struck out → the throne room stands up out
 * of Moscow like a pop-up page, the camera pushes in on the empty throne, dust in the light → "एक खाली गद्दी" → 1598. */
export const S06_T0 = 58.42, S06_T1 = 65.31;
export const S06_DUR = S06_T1 - S06_T0;
const COL_DIM = '#23262c';
const T = { jeet: 59.93, nahin: 60.75, ye: 61.55, ek: 62.56, khaali: 63.0, gaddi: 63.38, year: 64.69 };
const POP = 61.45;

// prettier-ignore
const KEYS: CK[] = [
  K(58.42, 67.0, 37.5, 5700, 33),     // where scene 5 ended
  K(59.6, 50.0, 51.0, 4200, 36),
  K(60.95, 37.62, 55.75, 1500, 46),   // Moscow
  K(61.8, 37.62, 55.75, 1150, 50),
];

export const S06: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S06_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.5);
  const mos = projLL(c, 37.62, 55.75);
  const out = clamp01((t - 58.5) / 0.8);
  const fills = [
    { rings: GEO.russia1914, col: COL_DIM, o: 0.32 * (1 - out), line: 0.3 * (1 - out) },
    { rings: GEO.india, col: COL.india, o: 0.62 * (1 - out), line: 0.9 * (1 - out) },
    { rings: GEO.era['1613'], col: COL.russia, o: 0.55 * win(t, 59.1, 99, 0.4, 0.1), wipe: { lon: 37.62, lat: 55.75, g: (t - 59.1) / 0.9, R: 7e6 }, line: 0.85 },
  ];
  // "jeet": the word stands up, then a red line strikes it out on "nahin"
  const jo = win(t, T.jeet - 0.1, POP + 0.1, 0.2, 0.3);
  const strike = easeOut((t - T.nahin) / 0.25);
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} />
      <Shade c={c} />
      <Pin c={c} lon={37.62} lat={55.75} o={win(t, 59.3, POP + 0.2, 0.3, 0.2)} hi="मॉस्को" en="MOSCOW" size={42} />
      {jo > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: jo }}>
          <span style={{ position: 'relative', display: 'inline-block', transform: `scale(${back(clamp01((t - T.jeet + 0.1) / 0.3))})` }}>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 150, color: strike > 0 ? `rgba(255,210,63,${1 - 0.45 * strike})` : COL.gold, textShadow: '0 6px 30px rgba(0,0,0,0.8)' }}>जीत</span>
            <span style={{ position: 'absolute', left: -20, right: -20, top: '52%', height: 12, background: COL.russia, transformOrigin: '0 50%', transform: `scaleX(${strike}) rotate(-4deg)`, boxShadow: '0 0 16px rgba(215,38,61,0.7)' }} />
          </span>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: 'rgba(255,255,255,0.8)', marginTop: 4, opacity: strike }}>NOT A VICTORY</div>
        </div>
      )}

      {/* the empty throne stands up out of Moscow */}
      <Shot t={t} t0={POP} t1={99} enter="popup" exit="cut" ax={mos.x} ay={mos.y} tilt={50} push={0.11} truck={1} fx="dust" fxAmt={0.8}
        grade="contrast(1.05) saturate(0.85) brightness(0.95)"
        layers={[
          { src: PLATE('01'), x: -110, y: -70, w: 2140, depth: 30 },
          { src: IMG('02'), x: 600, y: 640, w: 1300, depth: 150, blur: 3.5, flip: true, filter: 'brightness(0.62) saturate(0.9)' },
        ]}
        title={{ hi: 'एक खाली गद्दी', en: 'AN EMPTY THRONE', x: 110, y: 120, at: T.ek, size: 112 }}
      />
      {t > T.year - 0.1 && (
        <div style={{ position: 'absolute', left: 116, top: 330, fontFamily: NUM, fontSize: 170, lineHeight: 1, color: COL.gold, textShadow: '0 6px 30px rgba(0,0,0,0.7)',
          opacity: clamp01((t - T.year + 0.1) / 0.2), transform: `translateY(${(1 - easeOut((t - T.year + 0.1) / 0.35)) * 40}px)` }}>1598</div>
      )}

      <PrevEnd src="russia/fx/s05_end.jpg" t={t} t0={S06_T0} dur={0.4} />
      <AiTag o={win(t, POP + 0.2, 99, 0.3, 0.1)} text="IMAGE" />
      <Credit text={`${CREDIT_MAP} · Throne room: AI illustration`} />
    </AbsoluteFill>
  );
};
