import React from 'react';
import { AbsoluteFill } from 'remotion';
import { H, W } from './geo';
import { EN, HEAVY, back, clamp01, easeOut, inOut, rnd } from './Kit';

/** Nitish-level on-screen type, cards and transitions (spec: docs/refs/nitish_text_motion.md). Design px at 1920x1080,
 * times in seconds, frame counts at 30 fps. */

// ---------------------------------------------------------------- heavy 3D type
export const FACES: Record<string, string> = {
  white: 'linear-gradient(180deg, #ffffff 0%, #f6f6f6 45%, #cfcfcf 100%)',
  gold: 'linear-gradient(180deg, #fff3c8 0%, #f4c650 44%, #b57a16 100%)',
  red: 'linear-gradient(180deg, #ff9a9a 0%, #ea3a46 46%, #a3121e 100%)',
  saffron: 'linear-gradient(180deg, #ffe6c4 0%, #ffa246 46%, #c45c00 100%)',
  green: 'linear-gradient(180deg, #c4f7d8 0%, #33c977 46%, #11733b 100%)',
  steel: 'linear-gradient(180deg, #ffffff 0%, #d3d7dc 38%, #7b8188 51%, #eef0f2 60%, #6c7279 100%)',
  goldMetal: 'linear-gradient(180deg, #fff7da 0%, #f5d47a 34%, #93600f 51%, #f8dc92 61%, #8a5a12 100%)',
  saffronMetal: 'linear-gradient(180deg, #fff1de 0%, #ffb35c 34%, #9c4800 51%, #ffc785 61%, #8a3c00 100%)',
  dark: 'linear-gradient(180deg, #3a3a3a 0%, #111 100%)',
};
/** a run of text: plain, or [text, face] (a FACES key) */
export type Part = string | [string, string];
const asPart = (p: Part): [string, string] => (typeof p === 'string' ? [p, 'white'] : p);

/** heavy display type: a gradient face over a 3D extrude, a deep soft shadow, an optional light sweep (0..1 across) */
export const Heavy: React.FC<{ parts: Part[]; size: number; depth?: number; weight?: number; track?: number; lh?: number; font?: string; sweep?: number; glow?: string; extCol?: [number, number, number] }> = ({
  parts, size, depth, weight = 900, track = 0, lh = 1.12, font = HEAVY, sweep, glow, extCol = [44, 44, 46] }) => {
  const d = depth ?? Math.max(2, Math.round(size * 0.045));
  const ext: string[] = [];
  for (let i = 1; i <= d; i++) {
    const g = 1 - (i / d) * 0.55;
    ext.push(`${(i * 0.55).toFixed(2)}px ${i}px 0 rgb(${Math.round(extCol[0] * g)},${Math.round(extCol[1] * g)},${Math.round(extCol[2] * g)})`);
  }
  ext.push(`0 ${d + size * 0.06}px ${size * 0.22}px rgba(0,0,0,0.85)`, `0 ${d * 0.5}px ${size * 0.05}px rgba(0,0,0,0.7)`);
  if (glow) ext.push(`0 0 ${size * 0.35}px ${glow}`);
  const base: React.CSSProperties = { fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: lh, letterSpacing: track, whiteSpace: 'pre' };
  const ps = parts.map(asPart);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span style={{ ...base, color: '#141416', textShadow: ext.join(', ') }}>{ps.map(([s], i) => <span key={i}>{s}</span>)}</span>
      <span style={{ ...base, position: 'absolute', left: 0, top: 0 }}>
        {ps.map(([s, f], i) => <span key={i} style={{ backgroundImage: FACES[f] ?? f, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{s}</span>)}
      </span>
      {sweep !== undefined && sweep > -0.2 && sweep < 1.2 && (
        <span style={{ ...base, position: 'absolute', left: 0, top: 0, mixBlendMode: 'screen' }}>
          {ps.map(([s], i) => <span key={i} style={{ backgroundImage: `linear-gradient(105deg, transparent ${sweep * 140 - 34}%, rgba(255,255,255,0.9) ${sweep * 140 - 22}%, transparent ${sweep * 140 - 10}%)`,
            WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{s}</span>)}
        </span>
      )}
    </span>
  );
};

// ---------------------------------------------------------------- how type arrives
type Anchor = 'c' | 'l' | 'r';
const tr = (a: Anchor) => (a === 'c' ? '-50%' : a === 'r' ? '-100%' : '0');
/** slam: lands in 5 f from 1.4x with a blur, a 1 f overshoot, a slow grow while it holds; leaves in 4 f */
export const slam = (t: number, at: number, out = 1e9, from = 1.4) => {
  const k = (t - at) * 30 / 5;
  if (k < 0) return null;
  const e = (t - out) * 30 / 4;
  if (e >= 1) return null;
  let s = k < 1 ? from - (from - 1) * easeOut(k) : k < 2.4 ? 1 - 0.03 * Math.sin(((k - 1) / 1.4) * Math.PI) : 1;
  s *= 1 + 0.02 * Math.min(3, t - at);
  let o = clamp01(k * 2.5), b = (1 - clamp01(k)) * 14;
  if (e > 0) { o *= 1 - e; s *= 1 + 0.08 * e; b += 10 * e; }
  return { o, s, b };
};
export const Slam: React.FC<{ t: number; at: number; out?: number; x: number; y: number; anchor?: Anchor; rot?: number; from?: number; children: React.ReactNode }> = ({ t, at, out, x, y, anchor = 'c', rot = 0, from, children }) => {
  const m = slam(t, at, out, from);
  if (!m) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tr(anchor)}, -50%) rotate(${rot}deg) scale(${m.s})`, transformOrigin: anchor === 'l' ? '0 50%' : anchor === 'r' ? '100% 50%' : '50% 50%',
      opacity: m.o, filter: m.b > 0.3 ? `blur(${m.b.toFixed(1)}px)` : undefined, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
/** a line of words, each landing on its VO time: 'rise' (y, rotateX and blur settle in 7 f) or 'slam' (5 f); one word
 * can carry its own face; `out` takes the whole line away in 4 f */
export const Line: React.FC<{ t: number; words: [string, number, string?][]; x?: number; y: number; size: number; mode?: 'rise' | 'slam'; out?: number; anchor?: Anchor; gap?: number; depth?: number }> = ({
  t, words, x = W / 2, y, size, mode = 'rise', out = 1e9, anchor = 'c', gap }) => {
  if (t < words[0][1] - 0.02) return null;
  const e = (t - out) * 30 / 4;
  if (e >= 1) return null;
  const lo = 1 - clamp01(e);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tr(anchor)}, -50%) scale(${1 + 0.06 * clamp01(e)})`, display: 'flex', gap: gap ?? size * 0.26, alignItems: 'baseline', opacity: lo, perspective: 900, whiteSpace: 'nowrap' }}>
      {words.map(([w, at, f], i) => {
        if (mode === 'slam') {
          const m = slam(t, at, 1e9, 1.55);
          return <span key={i} style={{ display: 'inline-block', opacity: m ? m.o : 0, transform: `scale(${m ? m.s : 1})`, filter: m && m.b > 0.3 ? `blur(${m.b.toFixed(1)}px)` : undefined }}><Heavy parts={[[w, f ?? 'white']]} size={size} /></span>;
        }
        const k = clamp01((t - at) * 30 / 7), q = easeOut(k);
        return <span key={i} style={{ display: 'inline-block', opacity: clamp01(k * 2), transform: `translateY(${(1 - q) * size * 0.4}px) rotateX(${(1 - q) * 42}deg)`, transformOrigin: '50% 100%',
          filter: k < 1 ? `blur(${((1 - q) * 10).toFixed(1)}px)` : undefined }}><Heavy parts={[[w, f ?? 'white']]} size={size} /></span>;
      })}
    </div>
  );
};

/** an odometer number: each digit rolls up on its own strip with vertical motion blur, staggered 2 f, then holds */
export const Roll: React.FC<{ t: number; at: number; text: string; size: number; face?: string; dur?: number; stagger?: number; cycles?: number }> = ({ t, at, text, size, face = 'white', dur = 0.6, stagger = 2 / 30, cycles = 2 }) => {
  const cellH = size * 1.18;
  let di = 0;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
      {[...text].map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i} style={{ display: 'inline-block' }}><Heavy parts={[[ch, face]]} size={size} /></span>;
        const idx = di++;
        const target = +ch, p = clamp01((t - at - idx * stagger) / dur);
        const e = p < 1 ? 1 - Math.pow(1 - p, 4) : 1;
        const run = 10 * (cycles + idx);                 // whole turns of the strip before it lands
        const val = target - run * (1 - e);              // counts up into the target (glyphs climb from below)
        const fl = Math.floor(val), frac = val - fl;
        const speed = run * 4 * Math.pow(1 - p, 3) / dur / 30;   // digits per frame
        const blur = Math.min(10, speed * cellH * 0.12);
        const g = (n: number) => ((n % 10) + 10) % 10;
        const id = `rl${Math.round(at * 30)}_${i}`;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', width: size * 0.66, height: cellH, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%)' }}>
            {blur > 0.5 && <svg width={0} height={0} style={{ position: 'absolute' }}><filter id={id} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={`0 ${blur.toFixed(1)}`} /></filter></svg>}
            <span style={{ position: 'absolute', inset: 0, filter: blur > 0.5 ? `url(#${id})` : undefined }}>
              {[0, 1].map((j) => (
                <span key={j} style={{ position: 'absolute', left: '50%', top: (j - frac) * cellH + cellH * 0.04, transform: 'translateX(-50%)' }}>
                  <Heavy parts={[[String(g(fl + j)), face]]} size={size} lh={1} />
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};

/** a name on a tilted grey tape strip: the strip wipes in (8 f), the text rides with it; optional English line under */
export const Tape: React.FC<{ t: number; at: number; out?: number; x: number; y: number; hi: string; en?: string; size?: number; rot?: number; anchor?: Anchor; bg?: string; col?: string; seed?: number }> = ({
  t, at, out = 1e9, x, y, hi, en, size = 46, rot = -3, anchor = 'l', bg = 'rgba(58,58,62,0.94)', col = '#fff', seed = 3 }) => {
  const k = clamp01((t - at) * 30 / 8), e = clamp01((t - out) * 30 / 4);
  if (k <= 0 || e >= 1) return null;
  const q = easeOut(k);
  const n = 9, L: string[] = [], R: string[] = [];
  for (let i = 0; i <= n; i++) { L.push(`${(rnd(seed + i) * 2.2).toFixed(2)}% ${(i / n) * 100}%`); R.push(`${(100 - rnd(seed + 40 + i) * 2.2).toFixed(2)}% ${(1 - i / n) * 100}%`); }
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tr(anchor)}, -50%) rotate(${rot}deg)`, opacity: 1 - e, filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.6))' }}>
      <div style={{ clipPath: `inset(-20% ${(100 - 100 * q).toFixed(1)}% -20% -2%)` }}>
        <div style={{ clipPath: `polygon(${L.join(', ')}, ${R.join(', ')})`, background: `${bg}`, backgroundImage: 'repeating-linear-gradient(92deg, rgba(255,255,255,0.05) 0 2px, rgba(0,0,0,0.04) 2px 5px)',
          padding: `${size * 0.14}px ${size * 0.55}px ${size * 0.16}px` }}>
          <div style={{ transform: `translateX(${(1 - q) * -40}px)`, whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: col, letterSpacing: 0.5, textShadow: '0 2px 0 rgba(0,0,0,0.35)' }}>{hi}</div>
            {en && <div style={{ fontFamily: EN, fontWeight: 800, fontSize: size * 0.34, letterSpacing: size * 0.06, color: 'rgba(255,255,255,0.78)', marginTop: 1 }}>{en}</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- paper
/** a torn-edge polygon (px) for a w × h sheet: ragged top and bottom, rougher where `bite` */
export const tornPts = (w: number, h: number, seed: number, rough = 1) => {
  const pts: [number, number][] = [];
  const nX = Math.round(w / 22), nY = Math.round(h / 26);
  for (let i = 0; i <= nX; i++) pts.push([(i / nX) * w, (rnd(seed + i) * 14 + (rnd(seed + 300 + i) > 0.86 ? 10 : 0)) * rough]);
  for (let i = 1; i <= nY; i++) pts.push([w - rnd(seed + 100 + i) * 7 * rough, (i / nY) * h]);
  for (let i = nX - 1; i >= 0; i--) pts.push([(i / nX) * w, h - (rnd(seed + 200 + i) * 16 + (rnd(seed + 400 + i) > 0.84 ? 12 : 0)) * rough]);
  for (let i = nY - 1; i >= 1; i--) pts.push([rnd(seed + 500 + i) * 7 * rough, (i / nY) * h]);
  return pts;
};
/** a torn paper clipping: cream stock, stains, a burnt edge, fibre grain, lying tilted with a deep shadow */
export const Paper: React.FC<{ w: number; h: number; seed?: number; tone?: 'cream' | 'news' | 'parch'; burn?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, seed = 7, tone = 'cream', burn = 1, children, style }) => {
  const pts = tornPts(w, h, seed);
  const poly = pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ');
  const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L') + 'Z';
  const base = tone === 'news' ? ['#f1eee6', '#e3ddcf'] : tone === 'parch' ? ['#efdcb0', '#d9b97c'] : ['#f6efdf', '#e7dcc4'];
  const id = `pp${seed}`;
  return (
    <div style={{ position: 'relative', width: w, height: h, filter: 'drop-shadow(0 26px 34px rgba(0,0,0,0.7)) drop-shadow(0 4px 6px rgba(0,0,0,0.5))', ...style }}>
      <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(${poly})`, background: `radial-gradient(ellipse at 30% 25%, ${base[0]}, ${base[1]} 85%)` }}>
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <filter id={`${id}g`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.16  0 0 0 0.55 0" /></filter>
            <filter id={`${id}b`}><feGaussianBlur stdDeviation={10} /></filter>
            <radialGradient id={`${id}s`} cx="0.78" cy="0.2" r="0.35"><stop offset="0" stopColor="#a8783a" stopOpacity={0.22} /><stop offset="1" stopColor="#a8783a" stopOpacity={0} /></radialGradient>
          </defs>
          <rect width={w} height={h} filter={`url(#${id}g)`} opacity={0.32} />
          <rect width={w} height={h} fill={`url(#${id}s)`} />
          {burn > 0 && <path d={d} fill="none" stroke="#6b4318" strokeWidth={34} opacity={0.55 * burn} filter={`url(#${id}b)`} />}
          {burn > 0 && <path d={d} fill="none" stroke="#3a220b" strokeWidth={6} opacity={0.5 * burn} filter={`url(#${id}b)`} />}
        </svg>
        <div style={{ position: 'absolute', inset: 0 }}>{children}</div>
      </div>
    </div>
  );
};
/** a yellow marker swipe behind a word, drawn left → right by k (multiply, wobbly ends) */
export const Mark: React.FC<{ k: number; col?: string; children: React.ReactNode }> = ({ k, col = '#F7D70E', children }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    {k > 0 && <span style={{ position: 'absolute', left: -8, right: -8, top: '20%', bottom: '4%', background: col, opacity: 0.92, mixBlendMode: 'multiply', borderRadius: '6px 16px 8px 18px',
      transform: `skewX(-8deg) scaleX(${easeOut(k)})`, transformOrigin: '0 50%' }} />}
    <span style={{ position: 'relative' }}>{children}</span>
  </span>
);
/** a hand-drawn marker stroke (an SVG path in its own viewBox), drawn on by k */
export const Stroke: React.FC<{ d: string; vb: [number, number]; w: number; h: number; k: number; col?: string; sw?: number; style?: React.CSSProperties }> = ({ d, vb, w, h, k, col = '#E23B3B', sw = 14, style }) => (
  k <= 0 ? null : (
    <svg width={w} height={h} viewBox={`0 0 ${vb[0]} ${vb[1]}`} preserveAspectRatio="none" style={{ position: 'absolute', overflow: 'visible', ...style }}>
      <path d={d} pathLength={1} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - clamp01(k)} opacity={0.94} />
    </svg>
  )
);
export const STROKE = {
  circle: 'M 30 52 C 22 20, 150 6, 236 22 C 300 34, 300 96, 230 108 C 150 122, 30 112, 18 76 C 10 52, 60 30, 120 26',
  cross1: 'M 20 18 C 90 60, 170 110, 260 150',
  cross2: 'M 250 14 C 180 60, 100 110, 14 156',
  tick: 'M 20 90 C 40 110, 60 130, 84 152 C 130 90, 190 40, 260 8',
  under: 'M 6 20 C 70 8, 160 26, 240 12 C 270 8, 290 14, 296 18',
};

// ---------------------------------------------------------------- transitions and life
/** the page rips down the middle: the two halves of `from` pull apart on torn edges with a paper rim and a shadow,
 * revealing `to` underneath (resists for 20%, then gives) */
export const Rip: React.FC<{ t: number; at: number; from: React.ReactNode; to: React.ReactNode; f?: number; seed?: number }> = ({ t, at, from, to, f = 20, seed = 11 }) => {
  const p = (t - at) * 30 / f;
  if (p <= 0) return <>{from}</>;
  if (p >= 1) return <>{to}</>;
  const e = p < 0.22 ? 0.05 * (p / 0.22) ** 2 : 0.05 + 0.95 * easeOut((p - 0.22) / 0.78);
  const pts: [number, number][] = [];
  const n = 44;
  for (let i = 0; i <= n; i++) {
    const y = (i / n) * H;
    pts.push([W * 0.5 + Math.sin(i * 0.7 + seed) * 46 + (rnd(seed + i) - 0.5) * 38 + (y - H / 2) * 0.08, y]);
  }
  const edge = pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ');
  const edgeD = 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L');
  const half = (left: boolean) => (
    <AbsoluteFill style={{ transform: `translateX(${(left ? -1 : 1) * W * 0.62 * e}px) translateY(${e * 30}px) rotate(${(left ? -1 : 1) * 5 * e}deg)`, transformOrigin: left ? '0% 100%' : '100% 100%',
      filter: `drop-shadow(${left ? -1 : 1}0px 0 ${10 + 30 * e}px rgba(0,0,0,${0.4 + 0.4 * e}))` }}>
      <AbsoluteFill style={{ clipPath: left ? `polygon(0px 0px, ${edge}, 0px ${H}px)` : `polygon(${W}px 0px, ${edge}, ${W}px ${H}px)` }}>
        {from}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <path d={edgeD} fill="none" stroke="#f1e8d3" strokeWidth={16} strokeLinejoin="round" />
          <path d={edgeD} fill="none" stroke="#d9ccb0" strokeWidth={5} strokeDasharray="3 5" transform={`translate(${left ? -5 : 5},0)`} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {to}
      {half(true)}
      {half(false)}
    </AbsoluteFill>
  );
};
/** a whole-frame shake on hits (decays in 0.4 s) */
export const shakeAt = (t: number, hits: number[], amp = 14) => {
  let x = 0, y = 0, r = 0;
  for (const h of hits) {
    const d = t - h;
    if (d >= 0 && d < 0.4) { const g = amp * Math.exp(-d * 10); x += Math.sin(d * 97) * g; y += Math.cos(d * 81) * g * 0.8; r += Math.sin(d * 61) * g * 0.02; }
  }
  return { x, y, r };
};
export const Shake: React.FC<{ t: number; hits: number[]; amp?: number; children: React.ReactNode }> = ({ t, hits, amp, children }) => {
  const s = shakeAt(t, hits, amp);
  if (!s.x && !s.y) return <>{children}</>;
  return <AbsoluteFill style={{ transform: `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px) rotate(${s.r.toFixed(3)}deg) scale(1.02)` }}>{children}</AbsoluteFill>;
};
/** an exposure kick on a hit: one hot frame, then a warm bloom decaying over 7 f */
export const Kick: React.FC<{ t: number; hits: number[]; amt?: number }> = ({ t, hits, amt = 0.55 }) => {
  let o = 0;
  for (const h of hits) { const d = (t - h) * 30; if (d >= 0 && d < 8) o = Math.max(o, d < 1 ? amt : amt * 0.55 * Math.exp(-(d - 1) / 2.2)); }
  if (o <= 0.01) return null;
  return <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(255,250,236,1), rgba(255,236,200,0.65) 60%, rgba(255,220,170,0.4))', opacity: o, mixBlendMode: 'screen' }} />;
};
/** an organic light leak (memory / grief only): warm blobs drifting across, screen blend */
export const Leak: React.FC<{ t: number; t0: number; t1: number; amt?: number; seed?: number }> = ({ t, t0, t1, amt = 0.85, seed = 1 }) => {
  if (t < t0 || t > t1) return null;
  const u = (t - t0) / (t1 - t0), env = Math.sin(Math.PI * u) ** 0.7;
  const x1 = -20 + 140 * u + 10 * Math.sin(seed), x2 = 120 - 130 * u;
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: amt * env, pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 70% at ${x1}% 40%, rgba(255,140,40,0.95), rgba(255,80,20,0.55) 35%, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 55% at ${x2}% 70%, rgba(255,210,120,0.8), rgba(255,120,60,0.3) 40%, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(${100 + 40 * u}deg, transparent 30%, rgba(255,240,200,${0.35 * env}) 50%, transparent 70%)` }} />
    </AbsoluteFill>
  );
};
/** fire light from below (a war title): a flickering orange glow */
export const FireGlow: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => {
  const f = 0.82 + 0.1 * Math.sin(t * 13.1) * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 23.7);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: o }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 38% at 50% 104%, rgba(255,120,30,${0.85 * f}), rgba(200,50,10,${0.45 * f}) 45%, transparent 80%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(0,0,0,0.75) 100%)' }} />
    </AbsoluteFill>
  );
};
/** embers drifting up (code-drawn sparks), denser toward the bottom */
export const Embers: React.FC<{ t: number; n?: number; o?: number; seed?: number }> = ({ t, n = 70, o = 1, seed = 5 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity: o, mixBlendMode: 'screen' }}>
    {Array.from({ length: n }, (_, i) => {
      const life = 2.2 + 2.6 * rnd(seed + i), ph = rnd(seed + 50 + i) * life;
      const u = ((t + ph) % life) / life;
      const x = rnd(seed + 100 + i) * W + Math.sin((t + i) * (0.8 + rnd(i) * 1.5)) * 40 + u * (rnd(seed + 7 * i) - 0.5) * 200;
      const y = H * (1.05 - u * (0.6 + 0.6 * rnd(seed + 200 + i)));
      const r = 1.5 + 3.5 * rnd(seed + 300 + i), a = Math.sin(Math.PI * u) * (0.5 + 0.5 * Math.sin(t * 9 + i));
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: '#ffb35a', boxShadow: `0 0 ${r * 4}px ${r}px rgba(255,120,30,0.8)`, opacity: a }} />;
    })}
  </AbsoluteFill>
);
/** dust motes floating in a dark room */
export const Motes: React.FC<{ t: number; n?: number; o?: number; seed?: number }> = ({ t, n = 40, o = 0.6, seed = 9 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity: o }}>
    {Array.from({ length: n }, (_, i) => {
      const x = (rnd(seed + i) * W + t * (6 + 10 * rnd(seed + 60 + i)) + Math.sin(t * 0.6 + i) * 30) % W;
      const y = (rnd(seed + 120 + i) * H - t * (4 + 8 * rnd(seed + 180 + i)) + H * 4) % H;
      const r = 1 + 2.2 * rnd(seed + 240 + i), bl = rnd(seed + 300 + i) * 2.5;
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: 'rgba(255,240,215,0.85)', filter: `blur(${bl.toFixed(1)}px)`, opacity: 0.4 + 0.6 * rnd(seed + 360 + i) }} />;
    })}
  </AbsoluteFill>
);
/** a whip in or out of an overlay (cards, versus): horizontal travel with a directional blur and a light streak */
export const Swipe: React.FC<{ t: number; at: number; out?: number; f?: number; dir?: 1 | -1; children: React.ReactNode; id: string }> = ({ t, at, out = 1e9, f = 9, dir = -1, children, id }) => {
  const a = (t - at) * 30 / f, b = (t - out) * 30 / f;
  if (a <= 0 || b >= 1) return null;
  let x = 0, v = 0;
  if (a < 1) { const e = inOut(a); x = -dir * (1 - e) * W; v = Math.sin(Math.PI * a) * 60; }
  if (b > 0) { const e = inOut(b); x = dir * e * W; v = Math.max(v, Math.sin(Math.PI * b) * 60); }
  return (
    <AbsoluteFill>
      {v > 0.5 && <svg width={0} height={0} style={{ position: 'absolute' }}><filter id={id} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${v.toFixed(1)} 0`} /></filter></svg>}
      <AbsoluteFill style={{ transform: `translateX(${x.toFixed(1)}px)`, filter: v > 0.5 ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      {v > 8 && <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 38%, rgba(255,255,255,0.5) 50%, transparent 62%)', opacity: v / 60, mixBlendMode: 'screen' }} />}
    </AbsoluteFill>
  );
};
/** a dark focus pool behind big type (the scene darkens around the words) */
export const Focus: React.FC<{ o: number; x?: number; y?: number }> = ({ o, x = 50, y = 50 }) => (
  o <= 0.01 ? null : <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at ${x}% ${y}%, rgba(0,0,0,0.55), rgba(0,0,0,0.25) 70%, rgba(0,0,0,0.5))`, opacity: o, pointerEvents: 'none' }} />
);
export { back };
