import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

/** "सिकंदर और भारत" kit (1920x1080 design px, rendered at --scale=2): fonts, colours, easing, small helpers.
 * Nitish Rajput's grammar on our documentary map: Hindi display type in a serif, numbers in a condensed bold. */
export const HI = "'AXBaloo', 'Baloo 2', sans-serif";          // Hindi labels and name boxes
export const HSERIF = "'AXRozha', 'Rozha One', serif";           // Hindi display type (the proverb, the title, the questions)
export const HBODY = "'AXNotoSerif', 'Noto Serif Devanagari', serif"; // Hindi quotes on the source cards
export const HAND = "'AXKalam', 'Kalam', cursive";               // a schoolchild's pencil hand (the notebook)
export const EN = "'AXMont', 'Montserrat', sans-serif";
export const NUM = "'AXAnton', 'Anton', Impact, sans-serif";
export const OLD = "'AXFell', 'IM Fell English', serif";         // the source cards' English lines
export const CAPS = "'AXCinzel', 'Cinzel', serif";               // Greek-world captions
/** Nitish-level display type (docs/refs/nitish_text_motion.md): Poppins, heavy geometric, Latin + Devanagari (OFL) */
export const HEAVY = "'AXPoppins', 'Poppins', sans-serif";
export const COL = {
  gold: '#E8B43A',      // Alexander / Macedon
  persia: '#B3122E',    // the Achaemenid Empire, Darius
  porus: '#1FA05A',     // Porus's kingdom
  nanda: '#B5561D',     // the Nanda Empire (deep saffron-brown)
  maurya: '#FF9933',    // the Maurya Empire (saffron)
  seleucus: '#7B55D6', ptolemy: '#1FA3A3', cassander: '#3B6FD8', lysimachus: '#D0508C',
  red: '#E23B3B', white: '#F4F5F6', ink: '#0B0D10', river: '#5BB8F0', paper: '#EFE3C6',
};

let fontsP: Promise<unknown> | null = null;
export const useFonts = () => {
  const [h] = useState(() => delayRender('alx fonts'));
  useEffect(() => {
    fontsP ??= Promise.all(([
      ['AXBaloo', 'Baloo2.ttf', '400 800'], ['AXMont', 'Montserrat.ttf', '100 900'], ['AXAnton', 'Anton.ttf', '400'],
      ['AXRozha', 'RozhaOne-Regular.ttf', '400'], ['AXNotoSerif', 'NotoSerifDevanagari.ttf', '100 900'], ['AXKalam', 'Kalam.ttf', '400'],
      ['AXFell', 'IMFeENrm28P.ttf', '400'], ['AXCinzel', 'Cinzel.ttf', '400 900'],
      ['AXPoppins', 'Poppins-SemiBold.ttf', '600'], ['AXPoppins', 'Poppins-Bold.ttf', '700'],
      ['AXPoppins', 'Poppins-ExtraBold.ttf', '800'], ['AXPoppins', 'Poppins-Black.ttf', '900'],
    ] as const).map(([n, f, w]) => new FontFace(n, `url(${staticFile(`alexander/fonts/${f}`)})`, { weight: w }).load()
      .then((x) => (document.fonts as unknown as { add: (y: FontFace) => void }).add(x))));
    fontsP.then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeIn = (x: number) => Math.pow(clamp01(x), 3);
export const inOut = (x: number) => { const v = clamp01(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
export const back = (x: number) => { const v = clamp01(x), c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
/** Nitish's whip: Easing.bezier(0.35, 0, 0.25, 1) */
export const whipE = (x: number) => {
  const v = clamp01(x);
  // solve the cubic bezier for t by Newton steps, then return y
  const bx = (s: number) => 3 * (1 - s) * (1 - s) * s * 0.35 + 3 * (1 - s) * s * s * 0.25 + s * s * s;
  const by = (s: number) => 3 * (1 - s) * s * s * 1 + s * s * s;
  let s = v;
  for (let i = 0; i < 6; i++) { const d = (bx(s + 1e-4) - bx(s)) / 1e-4; s -= (bx(s) - v) / (d || 1); s = clamp01(s); }
  return by(s);
};
/** 0..1 in over [t0, t0+a], 1..0 out over [t1, t1+b] */
export const win = (t: number, t0: number, t1: number, a = 0.3, b = 0.3) => clamp01((t - t0) / a) * (1 - clamp01((t - t1) / b));
/** deterministic pseudo-random */
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const F = (f: number) => f / 30;   // frames → seconds

/** the AI disclosure badge, bottom right (over the corner where Veo puts its own mark) */
export const AiTag: React.FC<{ o?: number; text?: 'VIDEO' | 'ILLUSTRATION' }> = ({ o = 1, text = 'VIDEO' }) => (
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', right: 40, bottom: 36, opacity: o, padding: '8px 14px 7px', borderRadius: 12, background: 'rgba(12,14,18,0.86)', border: '1.5px solid rgba(255,255,255,0.16)',
      display: 'flex', alignItems: 'baseline', gap: 8 }}>
      <span style={{ fontFamily: EN, fontWeight: 800, fontSize: 24, lineHeight: 1, color: '#fff' }}>AI</span>
      <span style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>{text}</span>
    </div>
  )
);
export const Credit: React.FC<{ o?: number; text: string }> = ({ o = 1, text }) => (
  <div style={{ position: 'absolute', left: 36, bottom: 22, opacity: o * 0.62, fontFamily: EN, fontWeight: 500, fontSize: 13, color: 'rgba(255,255,255,0.85)', textShadow: '0 1px 4px #000' }}>{text}</div>
);
