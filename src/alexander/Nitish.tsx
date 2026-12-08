import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Cam, H, W, mx, my } from './geo';
import { COL, EN, HI, HBODY, HSERIF, NUM, OLD, back, clamp01, easeOut, inOut, rnd, whipE } from './Kit';

/** Nitish Rajput's edit grammar (docs/refs/nitish_rajput_edit_timing.md), built for our documentary map. All times
 * are seconds; frame counts are at 30 fps (whip 12 f, dissolve 13 f, dip 8 f, flash 11 f, tear 25 f, punch 28 f,
 * strobe 3 pages in 150 ms, pop 20 f, dive 10 f in / 11 f out, card 10 f, arrow 12 f, grey-out 12 f). */

// ---------------------------------------------------------------- the camera
export type E = 'io' | 'whip' | 'out' | 'lin' | 'hold';
/** keys: [t, lon, lat, mpp, tilt, ease of the segment ending here] */
export type CamKey = [number, number, number, number, number, E?];
const ez = (e: E | undefined, x: number) => (e === 'whip' ? whipE(x) : e === 'out' ? easeOut(x) : e === 'lin' ? clamp01(x) : e === 'hold' ? (x >= 1 ? 1 : 0) : inOut(x));
/** keyed camera; log zoom; a big zoom keeps its target in view (zooming in, the end point drifts to the centre as the
 * scale closes in; zooming out, the start stays put until the wide view takes over) */
export const camAt = (keys: CamKey[], t: number): Cam => {
  if (t <= keys[0][0]) { const k = keys[0]; return { x: mx(k[1]), y: my(k[2]), mpp: k[3], tilt: k[4] }; }
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const a = keys[i - 1], b = keys[i];
  const p = ez(b[5], (t - a[0]) / Math.max(1e-6, b[0] - a[0]));
  const m = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * p);
  const r = b[3] / a[3];
  let k = p;
  if (r < 1 / 2.5) k = 1 - (m / a[3]) * (1 - p);
  else if (r > 2.5) k = (m / b[3]) * p;
  return { x: mx(a[1]) + (mx(b[1]) - mx(a[1])) * k, y: my(a[2]) + (my(b[2]) - my(a[2])) * k, mpp: m, tilt: a[4] + (b[4] - a[4]) * p };
};
/** the board never sits dead still: a slow drift, plus an impact shake that decays */
export const live = (c: Cam, t: number, shakes: number[] = [], amt = 1): Cam => {
  let sx = Math.sin(t * 0.37) * 5 * amt, sy = Math.cos(t * 0.29) * 3.5 * amt;
  for (const s of shakes) {
    const d = t - s;
    if (d >= 0 && d < 0.45) { const g = 14 * Math.exp(-d * 9); sx += Math.sin(d * 95) * g; sy += Math.cos(d * 83) * g; }
  }
  return { ...c, x: c.x + sx * c.mpp, y: c.y + sy * c.mpp };
};
/** screen-space speed of the camera (px per frame) and zoom speed, for motion blur on whips */
export const camSpeed = (keys: CamKey[], t: number) => {
  const a = camAt(keys, t - 1 / 30), b = camAt(keys, t);
  const dx = (b.x - a.x) / b.mpp, dy = (b.y - a.y) / b.mpp, dz = Math.abs(Math.log(b.mpp / a.mpp));
  return { dx, dy, dz };
};

/** directional motion blur (SVG filter) on a layer: sx, sy in px */
export const MBlur: React.FC<{ id: string; sx: number; sy: number; children: React.ReactNode }> = ({ id, sx, sy, children }) => {
  const x = Math.min(60, Math.abs(sx)), y = Math.min(60, Math.abs(sy));
  if (x < 0.6 && y < 0.6) return <>{children}</>;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <filter id={id} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} /></filter>
      </svg>
      <AbsoluteFill style={{ filter: `url(#${id})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- frame transitions
/** white flash, 11 f: up in 2 f, down in 9 f */
export const Flash: React.FC<{ t: number; at: number; peak?: number }> = ({ t, at, peak = 0.9 }) => {
  const d = (t - at) * 30;
  if (d < -2 || d > 9) return null;
  const o = d < 0 ? (d + 2) / 2 : 1 - d / 9;
  return <AbsoluteFill style={{ background: '#fff', opacity: peak * clamp01(o) }} />;
};
/** dip to black, 8 f each way around `at` */
export const Dip: React.FC<{ t: number; at: number; f?: number }> = ({ t, at, f = 8 }) => {
  const d = (t - at) * 30;
  if (d < -f || d > f) return null;
  return <AbsoluteFill style={{ background: '#000', opacity: 1 - Math.abs(d) / f }} />;
};
/** a hard whip pan between two full-frame pictures: the old one leaves with motion blur, the new one arrives (12 f) */
export const Whip: React.FC<{ t: number; at: number; dir?: 1 | -1; from: React.ReactNode; to: React.ReactNode; f?: number }> = ({ t, at, dir = -1, from, to, f = 12 }) => {
  const p = (t - at) * 30 / f;
  if (p < 0) return <>{from}</>;
  if (p >= 1) return <>{to}</>;
  const e = whipE(p), v = Math.sin(Math.PI * clamp01(p)) * 55;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <MBlur id={`wf${Math.round(at * 30)}`} sx={v} sy={0}><AbsoluteFill style={{ transform: `translateX(${dir * e * W}px)` }}>{from}</AbsoluteFill></MBlur>
      <MBlur id={`wt${Math.round(at * 30)}`} sx={v} sy={0}><AbsoluteFill style={{ transform: `translateX(${-dir * (1 - e) * W}px)` }}>{to}</AbsoluteFill></MBlur>
    </AbsoluteFill>
  );
};
/** a jagged paper tear across the frame (25 f): the new picture is revealed behind a torn edge sweeping left → right */
export const Tear: React.FC<{ t: number; at: number; under: React.ReactNode; over: React.ReactNode; f?: number }> = ({ t, at, under, over, f = 25 }) => {
  const p = (t - at) * 30 / f;
  if (p <= 0) return <>{under}</>;
  if (p >= 1) return <>{over}</>;
  const e = inOut(p);
  const edge = (W + 300) * e - 150;
  const pts: string[] = [];
  for (let i = 0; i <= 36; i++) {
    const y = (i / 36) * H;
    const j = (rnd(i + 17) - 0.5) * 70 + Math.sin(i * 1.7) * 18 + (y - H / 2) * 0.12;
    pts.push(`${(edge + j).toFixed(1)}px ${y.toFixed(1)}px`);
  }
  const clip = `polygon(0px 0px, ${pts.join(', ')}, 0px ${H}px)`;
  return (
    <AbsoluteFill>
      {under}
      <AbsoluteFill style={{ clipPath: clip }}>{over}</AbsoluteFill>
      {/* the torn fibres: a pale ragged strip along the edge */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M${pts.map((s) => s.replace(/px/g, '').replace(' ', ',')).join(' L')}`} fill="none" stroke="#f3e7cc" strokeWidth={14} strokeOpacity={0.9} strokeLinejoin="round" style={{ filter: 'drop-shadow(6px 0 8px rgba(0,0,0,0.6))' }} />
      </svg>
    </AbsoluteFill>
  );
};
/** strobe: pages flash past (each `step` s), landing on the last */
export const Strobe: React.FC<{ t: number; at: number; pages: React.ReactNode[]; step?: number }> = ({ t, at, pages, step = 0.05 }) => {
  if (t < at) return null;
  const i = Math.min(pages.length - 1, Math.floor((t - at) / step));
  return <AbsoluteFill>{pages[i]}</AbsoluteFill>;
};

// ---------------------------------------------------------------- type and numbers
/** kinetic words landing one by one on their VO times; `hl` picks gold words; `crack` breaks the line apart */
export const KWords: React.FC<{ t: number; words: [string, number][]; y?: number; size?: number; font?: string; col?: string; hl?: number[]; hlCol?: string; out?: number; crack?: number; perWord?: number; x?: number }> = ({
  t, words, y = H / 2, size = 130, font = HSERIF, col = '#fff', hl = [], hlCol = COL.gold, out = 1e9, crack = 1e9, perWord = 6 / 30, x = W / 2 }) => {
  const o = 1 - clamp01((t - out) / 0.15);
  if (o <= 0 || t < words[0][1] - 0.02) return null;
  const cr = clamp01((t - crack) / 0.7);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o * (1 - clamp01((cr - 0.6) / 0.4)), whiteSpace: 'nowrap', textAlign: 'center' }}>
      {words.map(([w, at], i) => {
        const k = clamp01((t - at) / perWord);
        if (k <= 0) return <span key={i} style={{ display: 'inline-block', margin: `0 ${size * 0.11}px`, opacity: 0, fontFamily: font, fontSize: size }}>{w}</span>;
        const s = 1.6 - 0.6 * easeOut(k);
        const fall = cr > 0 ? { tx: (rnd(i + 3) - 0.5) * 260 * cr, ty: 420 * cr * cr * (0.7 + rnd(i + 9)), r: (rnd(i + 5) - 0.5) * 70 * cr } : { tx: 0, ty: 0, r: 0 };
        return (
          <span key={i} style={{ display: 'inline-block', margin: `0 ${size * 0.11}px`, fontFamily: font, fontSize: size, lineHeight: 1.15, color: hl.includes(i) ? hlCol : col,
            opacity: clamp01(k * 2), transform: `translate(${fall.tx}px, ${fall.ty}px) rotate(${fall.r}deg) scale(${s})`, filter: `blur(${(1 - k) * 8}px)`,
            textShadow: '0 6px 30px rgba(0,0,0,0.85), 0 0 2px #000' }}>{w}</span>
        );
      })}
    </div>
  );
};
/** a number punching through the frame (28 f): it comes at the lens from deep behind, slams to full frame, holds, then
 * shrinks away to (tx, ty) where its picture takes over */
export const Punch: React.FC<{ t: number; at: number; text: string; sub?: string; tx?: number; ty?: number; col?: string; dur?: number }> = ({ t, at, text, sub, tx = W / 2, ty = H / 2, col = '#fff', dur = 28 / 30 }) => {
  const d = t - at;
  if (d < 0 || d > dur + 0.25) return null;
  const a = clamp01(d / 0.2), c = clamp01((d - dur + 0.3) / 0.3);
  const s = (0.25 + 0.75 * back(a)) * (1 - 0.82 * inOut(c));
  const x = W / 2 + (tx - W / 2) * inOut(c), y = H / 2 + (ty - H / 2) * inOut(c);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: 'rgba(0,0,0,0.55)', opacity: (1 - c) * clamp01(d / 0.1) }} />
      <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, textAlign: 'center', opacity: 1 - clamp01((c - 0.8) / 0.2),
        filter: `blur(${(1 - a) * 14}px)` }}>
        <div style={{ fontFamily: NUM, fontSize: 420, lineHeight: 0.9, color: col, letterSpacing: 4, textShadow: '0 20px 60px rgba(0,0,0,0.8)' }}>{text}</div>
        {sub && <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 76, color: '#fff', marginTop: 4, textShadow: '0 6px 24px rgba(0,0,0,0.9)' }}>{sub}</div>}
      </div>
    </AbsoluteFill>
  );
};
/** a small chip (e.g. "×2") that pops on its word */
export const Chip: React.FC<{ t: number; at: number; x: number; y: number; text: string; col?: string; size?: number; out?: number }> = ({ t, at, x, y, text, col = COL.persia, size = 64, out = 1e9 }) => {
  const k = clamp01((t - at) / (8 / 30)), o = 1 - clamp01((t - out) / 0.2);
  if (k <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${back(k)}) rotate(${-6 + 6 * k}deg)`, opacity: o, padding: `${size * 0.08}px ${size * 0.3}px ${size * 0.02}px`,
      borderRadius: size * 0.2, background: col, border: '3px solid #fff', fontFamily: NUM, fontSize: size, color: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.6)' }}>{text}</div>
  );
};

// ---------------------------------------------------------------- cards
/** a white name box (Hindi name, English line), as in MapCard, for use on cards */
export const NameBox: React.FC<{ hi: string; en: string; bar: string; size?: number; o?: number }> = ({ hi, en, bar, size = 52, o = 1 }) => (
  <div style={{ display: 'inline-block', background: '#F7F7F2', borderTop: `6px solid ${bar}`, padding: `${size * 0.08}px ${size * 0.45}px ${size * 0.12}px`, boxShadow: '0 8px 22px rgba(0,0,0,0.55)', opacity: o, textAlign: 'center' }}>
    <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: '#0A0A0A', whiteSpace: 'nowrap' }}>{hi}</div>
    <div style={{ fontFamily: EN, fontWeight: 700, fontSize: size * 0.36, letterSpacing: 2, color: '#333', whiteSpace: 'nowrap' }}>{en}</div>
  </div>
);
/** the versus card (10 f in): the frame splits on a slanted seam, a person each side, a verdict under each */
export type Side = { src: string; asp: number; hi: string; en: string; col: string; verdict?: string; verdictCol?: string; silhouette?: boolean; vAt: number; flip?: boolean };
export const Versus: React.FC<{ t: number; at: number; out: number; l: Side; r: Side; mid?: React.ReactNode; date?: string; vsOut?: number }> = ({ t, at, out, l, r, mid, date, vsOut = 1e9 }) => {
  const k = whipE((t - at) * 3), o = 1 - clamp01((t - out) * 3);
  if (k <= 0 || o <= 0) return null;
  const half = (s: Side, left: boolean) => {
    const shift = (1 - k) * (left ? -W * 0.6 : W * 0.6);
    const vk = clamp01((t - s.vAt) / (8 / 30));
    const ih = H * 0.86, iw = ih * s.asp;
    const clip = left ? 'polygon(0 0, 53% 0, 47% 100%, 0 100%)' : 'polygon(53% 0, 100% 0, 100% 100%, 47% 100%)';
    return (
      <AbsoluteFill style={{ clipPath: clip, transform: `translateX(${shift}px)` }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${left ? 25 : 75}% 40%, ${s.col}cc, ${s.col}55 45%, #0b0d10 85%)` }} />
        <div style={{ position: 'absolute', left: left ? W * 0.25 - iw / 2 : W * 0.75 - iw / 2, bottom: 0, width: iw, height: ih, transform: `scale(${1.02 + 0.04 * clamp01((t - at) / 2)})`, transformOrigin: '50% 100%' }}>
          <Img src={staticFile(s.src)} style={{ width: iw, height: ih, transform: s.flip ? 'scaleX(-1)' : undefined, filter: s.silhouette ? 'brightness(0) drop-shadow(0 0 2px rgba(255,255,255,0.6))' : 'contrast(1.05)',
            WebkitMaskImage: 'linear-gradient(180deg, #000 70%, transparent 100%)' }} />
        </div>
        <div style={{ position: 'absolute', left: left ? W * 0.25 : W * 0.75, top: 120, transform: 'translateX(-50%)' }}>
          {!s.silhouette && <NameBox hi={s.hi} en={s.en} bar={s.col} size={46} />}
          {s.silhouette && <div style={{ fontFamily: NUM, fontSize: 120, color: '#fff', textAlign: 'center', textShadow: '0 6px 30px #000' }}>?</div>}
        </div>
        {s.verdict && <div style={{ position: 'absolute', left: left ? W * 0.25 : W * 0.75, bottom: 90, transform: `translateX(-50%) scale(${back(vk)})`, opacity: vk, whiteSpace: 'nowrap',
          fontFamily: HSERIF, fontSize: 92, color: s.verdictCol ?? '#fff', padding: '4px 30px 0', background: 'rgba(10,10,12,0.78)', borderBottom: `6px solid ${s.col}` }}>{s.verdict}</div>}
      </AbsoluteFill>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: '#08090b' }} />
      {half(l, true)}
      {half(r, false)}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <line x1={W * 0.53} y1={-10} x2={W * 0.47} y2={H + 10} stroke="#fff" strokeWidth={6} opacity={k} />
      </svg>
      {t < vsOut && <div style={{ position: 'absolute', left: W / 2, top: H / 2, transform: `translate(-50%, -50%) scale(${back(clamp01((t - at - 0.15) * 4))})`, width: 150, height: 150, borderRadius: 75, background: '#0b0d10', border: '5px solid #fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: 64, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.7)' }}>VS</div>}
      {mid}
      {date && <div style={{ position: 'absolute', left: W / 2, top: 36, transform: 'translateX(-50%)', fontFamily: NUM, fontSize: 44, color: COL.gold, padding: '4px 24px 0', borderRadius: 30, background: 'rgba(12,14,18,0.85)', border: '1.5px solid rgba(255,255,255,0.2)' }}>{date}</div>}
    </AbsoluteFill>
  );
};
/** our typeset source card on the G01 papyrus: the writer, the work, when it was written, and the line, which is marked
 * word by word on its VO times */
export const SourceCard: React.FC<{ t: number; at: number; author: string; work: string; note: string; line: [string, number][]; hl?: number[] }> = ({ t, at, author, work, note, line, hl = [] }) => {
  const u = clamp01((t - at) / 3);
  const pw = 1560, ph = pw / (3543 / 1962);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #2a2621, #0b0a09 80%)' }}>
      <div style={{ position: 'absolute', left: W / 2 - pw / 2, top: H / 2 - ph / 2, width: pw, height: ph, transform: `scale(${1 + 0.035 * u}) rotate(${-0.6 + 0.6 * u}deg)` }}>
        <Img src={staticFile('alexander/cut/c/G01.png')} style={{ position: 'absolute', inset: 0, width: pw, height: ph, filter: 'drop-shadow(0 30px 50px rgba(0,0,0,0.7))' }} />
        <div style={{ position: 'absolute', left: pw * 0.13, right: pw * 0.13, top: ph * 0.15, textAlign: 'center', color: '#2b1d0e' }}>
          <div style={{ fontFamily: OLD, fontSize: 64, lineHeight: 1.05 }}>{author}</div>
          <div style={{ fontFamily: OLD, fontStyle: 'italic', fontSize: 40, marginTop: 6, color: '#4a331a' }}>{work}</div>
          <div style={{ fontFamily: HI, fontWeight: 600, fontSize: 28, marginTop: 6, color: '#6b4a24' }}>{note}</div>
          <div style={{ width: pw * 0.4, height: 2, background: '#6b4a24', opacity: 0.5, margin: '26px auto 22px' }} />
          <div style={{ fontFamily: HBODY, fontWeight: 700, fontSize: 60, lineHeight: 1.5 }}>
            “{line.map(([w, a], i) => {
              const k = clamp01((t - a) / 0.18);
              const mark = hl.includes(i);
              return (
                <span key={i} style={{ position: 'relative', display: 'inline-block', margin: '0 9px' }}>
                  {mark && <span style={{ position: 'absolute', left: -6, right: -6, top: '22%', bottom: '8%', background: COL.red, opacity: 0.85, transform: `scaleX(${k})`, transformOrigin: '0 50%' }} />}
                  <span style={{ position: 'relative', color: mark && k > 0.5 ? '#fff' : '#2b1d0e', opacity: 0.35 + 0.65 * k }}>{w}</span>
                </span>
              );
            })}”
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the date scrubber and the question medallions
/** the timeline along the bottom (BC years count down): ticks every 5 years, the marker rolls to `v` */
export const Scrubber: React.FC<{ v: number; o: number; from?: number; to?: number; label?: string }> = ({ v, o, from = 340, to = 300, label }) => {
  if (o <= 0.001) return null;
  const x0 = 360, x1 = W - 360, X = (y: number) => x0 + ((from - y) / (from - to)) * (x1 - x0);
  const ticks = [];
  for (let y = from; y >= to; y -= 5) ticks.push(y);
  const mx_ = X(v);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, opacity: o }}>
      <div style={{ position: 'absolute', left: x0 - 40, right: W - x1 - 40, bottom: 26, height: 64, borderRadius: 32, background: 'rgba(10,12,15,0.78)', border: '1.5px solid rgba(255,255,255,0.14)' }} />
      <svg width={W} height={120} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={x0} y1={70} x2={x1} y2={70} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
        <line x1={x0} y1={70} x2={mx_} y2={70} stroke={COL.gold} strokeWidth={4} />
        {ticks.map((y) => <line key={y} x1={X(y)} y1={y % 10 === 0 ? 60 : 64} x2={X(y)} y2={76} stroke="rgba(255,255,255,0.55)" strokeWidth={2} />)}
        {ticks.filter((y) => y % 10 === 0).map((y) => <text key={y} x={X(y)} y={50} textAnchor="middle" fontFamily="AXAnton, Anton" fontSize={18} fill="rgba(255,255,255,0.55)">{y}</text>)}
        <circle cx={mx_} cy={70} r={11} fill={COL.gold} stroke="#0b0d10" strokeWidth={3} />
      </svg>
      <div style={{ position: 'absolute', left: mx_, bottom: 96, transform: 'translateX(-50%)', fontFamily: NUM, fontSize: 40, color: COL.gold, whiteSpace: 'nowrap', textShadow: '0 3px 12px #000' }}>
        {Math.round(v)} <span style={{ fontFamily: HI, fontWeight: 700, fontSize: 28, color: '#fff' }}>ई.पू.</span>{label && <span style={{ fontFamily: HI, fontWeight: 700, fontSize: 26, color: '#fff', marginLeft: 12 }}>{label}</span>}
      </div>
    </div>
  );
};
/** a round medallion (question slot / person badge); `fill` is its picture, `grey` greys it, `split` cracks it in two */
export const Medal: React.FC<{ x: number; y: number; r: number; o?: number; pop?: number; fill?: React.ReactNode; fillK?: number; grey?: number; split?: number; ring?: string; num?: string; pulse?: number }> = ({
  x, y, r, o = 1, pop = 1, fill, fillK = 0, grey = 0, split = 0, ring = COL.gold, num, pulse = 0 }) => {
  if (o <= 0.001 || pop <= 0.001) return null;
  const s = back(pop);
  const disc = (clip?: string, dx = 0, rot = 0) => (
    <div style={{ position: 'absolute', inset: 0, clipPath: clip, transform: `translateX(${dx}px) rotate(${rot}deg)` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #2a2d33, #0d0f12 75%)', border: `${Math.max(3, r * 0.07)}px solid ${ring}`, overflow: 'hidden',
        boxShadow: pulse > 0 ? `0 0 ${10 + 40 * pulse}px ${8 * pulse}px rgba(226,59,59,${0.9 * pulse}), 0 10px 30px rgba(0,0,0,0.6)` : '0 10px 30px rgba(0,0,0,0.6)', filter: grey > 0 ? `grayscale(${grey}) brightness(${1 - 0.35 * grey})` : undefined }}>
        <div style={{ position: 'absolute', inset: 0, opacity: fillK, transform: `scale(${0.6 + 0.4 * back(fillK)})` }}>{fill}</div>
        {num && fillK < 1 && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: r * 0.9, color: 'rgba(255,255,255,0.5)', opacity: 1 - fillK }}>{num}</div>}
      </div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o, transform: `scale(${s})` }}>
      {split <= 0 ? disc() : (<>
        {disc('polygon(0 0, 55% 0, 42% 45%, 52% 60%, 40% 100%, 0 100%)', -r * 0.35 * split, -14 * split)}
        {disc('polygon(55% 0, 100% 0, 100% 100%, 40% 100%, 52% 60%, 42% 45%)', r * 0.35 * split, 14 * split)}
      </>)}
    </div>
  );
};
/** a picture filling a medallion (cover) */
export const MedalImg: React.FC<{ src: string; asp: number; zoom?: number; dy?: number; filter?: string }> = ({ src, asp, zoom = 1, dy = 0, filter }) => (
  <Img src={staticFile(src)} style={{ position: 'absolute', left: '50%', top: `${50 + dy}%`, height: `${100 * zoom}%`, width: `${100 * zoom * asp}%`, transform: 'translate(-50%, -50%)', filter }} />
);

// ---------------------------------------------------------------- army tokens (drawn in code)
/** a phalanx block seen from above at an angle: a gold slab of shields with a hedge of pikes; `lower` brings the pikes
 * down toward `dir`; `crack` breaks the gold into grey shards */
export const Phalanx: React.FC<{ x: number; y: number; s: number; o?: number; lower?: number; crack?: number; dir?: number; col?: string; seed?: number }> = ({ x, y, s, o = 1, lower = 0, crack = 0, dir = -1, col = COL.gold, seed = 1 }) => {
  if (o <= 0.01) return null;
  const rows = 4, cols = 7, w = 18 * s, gap = 3 * s;
  const items = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c + seed * 50;
    const cx = (c - (cols - 1) / 2) * (w + gap) + (r % 2) * w * 0.35, cy = (r - (rows - 1) / 2) * (w * 0.62 + gap);
    const sh = crack > 0 ? { dx: (rnd(i) - 0.5) * 60 * s * crack, dy: (20 + 60 * rnd(i + 1)) * s * crack * crack, rot: (rnd(i + 2) - 0.5) * 120 * crack } : { dx: 0, dy: 0, rot: 0 };
    const fill = crack > 0.15 ? '#8a8a8a' : col;
    const pa = (-90 + lower * 70 * dir) * Math.PI / 180, pl = 34 * s;
    items.push(
      <g key={i} transform={`translate(${cx + sh.dx},${cy + sh.dy}) rotate(${sh.rot})`} opacity={crack > 0 ? 1 - clamp01((crack - 0.6) / 0.4) * rnd(i + 3) : 1}>
        <line x1={0} y1={-w * 0.2} x2={Math.cos(pa) * pl} y2={-w * 0.2 + Math.sin(pa) * pl} stroke="#e9e1cc" strokeWidth={1.6 * s} strokeLinecap="round" />
        <ellipse cx={0} cy={0} rx={w / 2} ry={w * 0.36} fill={fill} stroke="#3a2a08" strokeWidth={1.4 * s} />
        <circle cx={0} cy={0} r={w * 0.12} fill="#fff3c4" opacity={crack > 0.15 ? 0.3 : 0.8} />
      </g>,
    );
  }
  const bw = cols * (w + gap) + 30 * s, bh = rows * (w * 0.62 + gap) + 70 * s;
  return (
    <svg width={bw * 2} height={bh * 2} style={{ position: 'absolute', left: x - bw, top: y - bh, opacity: o, overflow: 'visible' }}>
      <g transform={`translate(${bw},${bh})`}>
        <ellipse cx={0} cy={rows * w * 0.4} rx={cols * w * 0.62} ry={rows * w * 0.3} fill="rgba(0,0,0,0.45)" style={{ filter: 'blur(6px)' }} />
        {items}
      </g>
    </svg>
  );
};
export { mx, my };
