import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

/** Russian Empire long-form kit (1920x1080 design px): fonts, colours, easing, the year tag, labels, credits. */
export const HI = "'RUBaloo', 'Baloo 2', sans-serif";
export const EN = "'RUMont', 'Montserrat', sans-serif";
export const NUM = "'RUAnton', 'Anton', Impact, sans-serif";
export const SERIF = "'RUSerif', 'DM Serif Display', serif";
export const COL = { russia: '#D7263D', eic: '#FF5FA8', bi1914: '#C9764A', india: '#FF9933', gold: '#FFD23F', white: '#F4F5F6', ink: '#0B0D10', route: '#F4F5F6' };

let fontsP: Promise<unknown> | null = null;
export const useFonts = () => {
  const [h] = useState(() => delayRender('ru fonts'));
  useEffect(() => {
    fontsP ??= Promise.all(([['RUBaloo', 'Baloo2.ttf', '400 800'], ['RUMont', 'Montserrat.ttf', '100 900'], ['RUAnton', 'Anton.ttf', '400'], ['RUSerif', 'DMSerifDisplay.ttf', '400']] as const)
      .map(([n, f, w]) => new FontFace(n, `url(${staticFile(`russia/fonts/${f}`)})`, { weight: w }).load().then((x) => (document.fonts as unknown as { add: (y: FontFace) => void }).add(x))));
    fontsP.then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeIn = (x: number) => Math.pow(clamp01(x), 3);
export const inOut = (x: number) => { const v = clamp01(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
export const back = (x: number) => { const v = clamp01(x), c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
/** 0..1 in over [t0, t0+a], 1..0 out over [t1, t1+b] */
export const win = (t: number, t0: number, t1: number, a = 0.3, b = 0.3) => clamp01((t - t0) / a) * (1 - clamp01((t - t1) / b));
/** deterministic pseudo-random */
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** the year tag: a dark pill with gold numbers, bottom centre (the reference's always-on clock) */
export const YearTag: React.FC<{ t: number; year: string; t0?: number }> = ({ t, year, t0 = 0 }) => {
  const p = easeOut((t - t0) / 0.35);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
      <span style={{ display: 'inline-block', padding: '6px 26px 4px', borderRadius: 40, background: 'rgba(12,14,18,0.82)', border: '1.5px solid rgba(255,255,255,0.18)',
        fontFamily: NUM, fontSize: 40, letterSpacing: 2, color: COL.gold, boxShadow: '0 6px 24px rgba(0,0,0,0.5)' }}>{year}</span>
    </div>
  );
};

/** small disclosure / credit lines */
/** the AI disclosure badge; it sits over the corner where the video generator puts its own mark (about 1735–1810 x,
 * 880–950 y on a 1920x1080 frame at the 1.04 live-shot scale), so the disclosure stays on screen in our style */
export const AiTag: React.FC<{ o?: number; text?: string }> = ({ o = 1, text = 'VIDEO' }) => (
  <div style={{ position: 'absolute', left: 1716, top: 866, width: 112, height: 96, opacity: o, borderRadius: 14, background: 'rgba(12,14,18,0.9)', border: '1.5px solid rgba(255,255,255,0.16)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 34, lineHeight: 1, color: '#fff' }}>AI</div>
    <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.75)', marginTop: 6 }}>{text}</div>
  </div>
);
export const Credit: React.FC<{ o?: number; text: string }> = ({ o = 1, text }) => (
  <div style={{ position: 'absolute', left: 36, bottom: 26, opacity: o * 0.7, fontFamily: EN, fontWeight: 500, fontSize: 14, color: 'rgba(255,255,255,0.8)', textShadow: '0 1px 4px #000' }}>{text}</div>
);

/** a place/state label: Hindi on top, a small English line under it */
export const Label: React.FC<{ x: number; y: number; hi: string; en?: string; size?: number; o?: number; col?: string; anchor?: 'c' | 'l' }> = ({ x, y, hi, en, size = 44, o = 1, col = '#fff', anchor = 'c' }) => {
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${anchor === 'c' ? '-50%' : '0'}, -50%) scale(${0.92 + 0.08 * o})`, opacity: o, textAlign: anchor === 'c' ? 'center' : 'left', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, lineHeight: 1.05, color: col, textShadow: '0 2px 10px rgba(0,0,0,0.85), 0 0 2px #000' }}>{hi}</div>
      {en && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: size * 0.34, letterSpacing: size * 0.06, color: 'rgba(255,255,255,0.86)', textShadow: '0 1px 6px #000', marginTop: 2 }}>{en}</div>}
    </div>
  );
};
