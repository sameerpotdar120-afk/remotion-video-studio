import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Cam, H, W, mx, my } from './geo';
import { COL, EN, HEAVY, HI, NUM, OLD, back, clamp01, easeOut, inOut, rnd, whipE } from './Kit';
import { Heavy, Mark, Motes, Paper, Roll, Tape, slam } from './FX';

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
  // one strip: both pictures ride the same pan, smeared along it, with a hot streak on the seam (HyperFrames whip-pan)
  const e = whipE(p), v = Math.sin(Math.PI * clamp01(p)) ** 0.8 * 75;
  const seam = dir < 0 ? W - e * W : e * W;
  const id = `wp${Math.round(at * 30)}`;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <MBlur id={id} sx={v} sy={v * 0.04}>
        <AbsoluteFill style={{ transform: `translateX(${dir * e * W}px)` }}>{from}</AbsoluteFill>
        <AbsoluteFill style={{ transform: `translateX(${-dir * (1 - e) * W}px)` }}>{to}</AbsoluteFill>
      </MBlur>
      <div style={{ position: 'absolute', left: seam - 160, top: 0, width: 320, height: H, background: 'linear-gradient(90deg, transparent, rgba(255,246,226,0.9) 50%, transparent)',
        opacity: Math.sin(Math.PI * clamp01(p)), mixBlendMode: 'screen', filter: 'blur(18px)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 44%, rgba(255,255,255,0.35) 50%, transparent 56%)', opacity: Math.sin(Math.PI * clamp01(p)) * 0.8, mixBlendMode: 'screen' }} />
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
export const KWords: React.FC<{ t: number; words: [string, number][]; y?: number; size?: number; font?: string; col?: string; hl?: number[]; hlCol?: string; out?: number; crack?: number; perWord?: number; x?: number; face?: string; hlFace?: string }> = ({
  t, words, y = H / 2, size = 130, hl = [], hlCol = COL.gold, out = 1e9, crack = 1e9, x = W / 2, face = 'white', hlFace }) => {
  const e = (t - out) * 30 / 4;
  if (e >= 1 || t < words[0][1] - 0.02) return null;
  const cr = clamp01((t - crack) / 0.75);
  const hf = hlFace ?? (hlCol === COL.red ? 'red' : hlCol === COL.maurya ? 'saffron' : hlCol === COL.porus ? 'green' : 'gold');
  // heavy 3D words slamming in on their VO times (1.55x → 1 in 5 f, blur 14 → 0); `crack` shatters them into shards
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.06 * clamp01(e)})`, opacity: 1 - clamp01(e), display: 'flex', gap: size * 0.24, alignItems: 'baseline', whiteSpace: 'nowrap' }}>
      {words.map(([w, at], i) => {
        const m = slam(t, at, 1e9, 1.55);
        const word = <Heavy parts={[[w, hl.includes(i) ? hf : face]]} size={size} />;
        if (cr <= 0) return <span key={i} style={{ display: 'inline-block', opacity: m ? m.o : 0, transform: `scale(${m ? m.s : 1})`, filter: m && m.b > 0.3 ? `blur(${m.b.toFixed(1)}px)` : undefined }}>{word}</span>;
        // five jagged vertical shards, each falling and turning on its own
        const cuts = [0, 19, 41, 58, 79, 100].map((c, k) => (k === 0 || k === 5 ? c : c + (rnd(i * 9 + k) - 0.5) * 8));
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ visibility: 'hidden' }}>{word}</span>
            {cuts.slice(0, 5).map((c0, k) => {
              const c1 = cuts[k + 1], j0 = (rnd(i * 5 + k) - 0.5) * 10, j1 = (rnd(i * 5 + k + 1) - 0.5) * 10;
              const sx = (rnd(i * 7 + k) - 0.5) * 220 * cr, sy = (60 + 380 * rnd(i * 3 + k)) * cr * cr, rot = (rnd(i * 11 + k) - 0.5) * 80 * cr;
              return (
                <span key={k} style={{ position: 'absolute', left: 0, top: 0, clipPath: `polygon(${c0 + j0}% -10%, ${c1 + j1}% -10%, ${c1 - j1}% 110%, ${c0 - j0}% 110%)`,
                  transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg)`, transformOrigin: `${(c0 + c1) / 2}% 50%`, opacity: 1 - clamp01((cr - 0.55) / 0.45) }}>{word}</span>
              );
            })}
          </span>
        );
      })}
    </div>
  );
};
/** a number punching through the frame (28 f): it comes at the lens from deep behind, slams to full frame, holds, then
 * shrinks away to (tx, ty) where its picture takes over */
export const Punch: React.FC<{ t: number; at: number; text: string; sub?: string; tx?: number; ty?: number; col?: string; dur?: number; face?: string; size?: number }> = ({ t, at, text, sub, tx = W / 2, ty = H / 2, dur = 28 / 30, face = 'white', size = 300 }) => {
  const d = t - at;
  if (d < 0 || d > dur + 0.25) return null;
  // the number slams in and its digits roll like an odometer, the word under it lands a beat later; then the whole
  // thing flies down to (tx, ty) where its picture takes over
  const a = clamp01(d * 30 / 5), c = clamp01((d - dur + 0.3) / 0.3);
  const s = (a < 1 ? 1.3 - 0.3 * easeOut(a) : 1 + 0.03 * d) * (1 - 0.8 * inOut(c));
  const x = W / 2 + (tx - W / 2) * inOut(c), y = H / 2 + (ty - H / 2) * inOut(c);
  const sm = sub ? slam(t, at + 0.32) : null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.45), rgba(0,0,0,0.78))', opacity: (1 - c) * clamp01(d / 0.08) }} />
      <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, textAlign: 'center', opacity: 1 - clamp01((c - 0.8) / 0.2), filter: a < 1 ? `blur(${((1 - a) * 12).toFixed(1)}px)` : undefined }}>
        <Roll t={t} at={at} text={text} size={size} face={face} dur={0.55} />
        {sub && sm && <div style={{ marginTop: -size * 0.12, opacity: sm.o, transform: `scale(${sm.s})`, filter: sm.b > 0.3 ? `blur(${sm.b.toFixed(1)}px)` : undefined }}><Heavy parts={[[sub, 'gold']]} size={size * 0.36} /></div>}
      </div>
    </AbsoluteFill>
  );
};
/** a chip (e.g. "×2") slamming on its word: heavy red type on a tilted dark tape */
export const Chip: React.FC<{ t: number; at: number; x: number; y: number; text: string; col?: string; size?: number; out?: number }> = ({ t, at, x, y, text, size = 64, out = 1e9 }) => {
  const m = slam(t, at, out, 1.7);
  if (!m) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(-7deg) scale(${m.s})`, opacity: m.o, filter: m.b > 0.3 ? `blur(${m.b.toFixed(1)}px)` : undefined }}>
      <Heavy parts={[[text, 'red']]} size={size * 2.1} glow="rgba(226,40,50,0.55)" />
    </div>
  );
};
// ---------------------------------------------------------------- cards
/** a white name box (Hindi name, English line), as in MapCard, for use on cards */
export const NameBox: React.FC<{ hi: string; en: string; bar: string; size?: number; o?: number; k?: number }> = ({ hi, en, bar, size = 52, o = 1, k = 1 }) => (
  <div style={{ display: 'inline-block', opacity: o, clipPath: `inset(-30% ${(100 - 100 * clamp01(k)).toFixed(1)}% -30% -2%)`, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.6))' }}>
    <div style={{ background: '#F7F7F2', borderTop: `${Math.max(6, size * 0.12)}px solid ${bar}`, padding: `${size * 0.08}px ${size * 0.45}px ${size * 0.12}px`, textAlign: 'center' }}>
      <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: size, lineHeight: 1.16, color: '#0A0A0A', whiteSpace: 'nowrap', transform: `translateX(${(1 - clamp01(k)) * -30}px)` }}>{hi}</div>
      <div style={{ fontFamily: EN, fontWeight: 800, fontSize: size * 0.32, letterSpacing: 3, color: '#3a3a3a', whiteSpace: 'nowrap' }}>{en}</div>
    </div>
  </div>
);
/** the versus card (10 f in): the frame splits on a slanted seam, a person each side, a verdict under each */
export type Side = { src: string; asp: number; hi: string; en: string; col: string; verdict?: string; verdictCol?: string; silhouette?: boolean; vAt: number; flip?: boolean };
const faceOf = (c?: string) => (c === COL.red || c === COL.persia ? 'red' : c === COL.porus ? 'green' : c === COL.gold ? 'gold' : c === COL.maurya ? 'saffron' : 'white');
/** the versus card: the halves crash in on a slanted seam of light (10 f), the VS lands in steel with a kick, names on
 * white boxes, verdicts slam in heavy type; it leaves with a whip (8 f) */
export const Versus: React.FC<{ t: number; at: number; out: number; l: Side; r: Side; mid?: React.ReactNode; date?: string; vsOut?: number }> = ({ t, at, out, l, r, mid, date, vsOut = 1e9 }) => {
  const k = whipE((t - at) * 3), x = clamp01((t - out) * 30 / 8);
  if (k <= 0 || x >= 1) return null;
  const xe = x * x * (3 - 2 * x), xv = Math.sin(Math.PI * x) * 70;
  const half = (s: Side, left: boolean) => {
    const shift = (1 - k) * (left ? -W * 0.6 : W * 0.6);
    const vk = clamp01((t - s.vAt) * 30 / 5);
    const ih = H * 0.88, iw = ih * s.asp;
    const clip = left ? 'polygon(0 0, 54% 0, 46% 100%, 0 100%)' : 'polygon(54% 0, 100% 0, 100% 100%, 46% 100%)';
    const vm = s.verdict ? slam(t, s.vAt, 1e9, 1.6) : null;
    const nk = clamp01((t - at - 0.18) * 30 / 8);
    void vk;
    return (
      <AbsoluteFill style={{ clipPath: clip, transform: `translateX(${shift}px)` }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 80% at ${left ? 26 : 74}% 42%, ${s.col}, ${s.col}88 38%, #0a0b0d 82%)` }} />
        {/* texture: diagonal brushed light and a fine grain-free noise of fibres */}
        <AbsoluteFill style={{ background: `repeating-linear-gradient(${left ? 62 : 118}deg, rgba(255,255,255,0.045) 0 3px, transparent 3px 11px)`, mixBlendMode: 'overlay' }} />
        <AbsoluteFill style={{ background: `linear-gradient(${left ? 100 : 80}deg, transparent 30%, rgba(255,255,255,0.12) ${42 + 30 * clamp01((t - at) / 1.6)}%, transparent 60%)` }} />
        <div style={{ position: 'absolute', left: left ? W * 0.25 - iw / 2 : W * 0.75 - iw / 2, bottom: 0, width: iw, height: ih, transform: `scale(${1.03 + 0.05 * clamp01((t - at) / 2)})`, transformOrigin: '50% 100%' }}>
          <Img src={staticFile(s.src)} style={{ width: iw, height: ih, transform: s.flip ? 'scaleX(-1)' : undefined,
            filter: s.silhouette ? 'brightness(0) drop-shadow(0 0 3px rgba(255,255,255,0.75)) drop-shadow(0 0 22px rgba(255,255,255,0.25))' : 'contrast(1.08) drop-shadow(0 0 26px rgba(0,0,0,0.8))',
            WebkitMaskImage: 'linear-gradient(180deg, #000 68%, transparent 100%)' }} />
        </div>
        <div style={{ position: 'absolute', left: left ? W * 0.115 : W * 0.885, top: 300, transform: 'translateX(-50%) rotate(-3deg)' }}>
          {!s.silhouette && <NameBox hi={s.hi} en={s.en} bar={s.col} size={58} k={nk} />}
          {s.silhouette && <div style={{ opacity: nk }}><Heavy parts={[['?', 'white']]} size={170} /></div>}
        </div>
        {s.verdict && vm && <div style={{ position: 'absolute', left: left ? W * 0.25 : W * 0.75, bottom: 150, transform: `translate(-50%, 50%) rotate(-3deg) scale(${vm.s})`, opacity: vm.o, whiteSpace: 'nowrap',
          filter: vm.b > 0.3 ? `blur(${vm.b.toFixed(1)}px)` : undefined }}><Heavy parts={[[s.verdict, faceOf(s.verdictCol)]]} size={124} /></div>}
      </AbsoluteFill>
    );
  };
  const vsm = slam(t, at + 0.15, vsOut, 1.9);
  const kick = (t - at - 0.15) * 30;
  return (
    <AbsoluteFill style={{ transform: `translateX(${-xe * W}px)`, filter: xv > 1 ? `blur(${(xv * 0.35).toFixed(1)}px)` : undefined }}>
      <AbsoluteFill style={{ background: '#08090b' }} />
      {half(l, true)}
      {half(r, false)}
      {/* the seam: a hot white line with a glow */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs><filter id={`vsg${Math.round(at * 30)}`}><feGaussianBlur stdDeviation={14} /></filter></defs>
        <line x1={W * 0.54} y1={-10} x2={W * 0.46} y2={H + 10} stroke="#fff6dc" strokeWidth={30} opacity={0.6 * k} filter={`url(#vsg${Math.round(at * 30)})`} />
        <line x1={W * 0.54} y1={-10} x2={W * 0.46} y2={H + 10} stroke="#fff" strokeWidth={6} opacity={k} />
      </svg>
      {vsm && <div style={{ position: 'absolute', left: W / 2, top: H / 2, transform: `translate(-50%, -50%) rotate(-4deg) scale(${vsm.s})`, opacity: vsm.o, filter: vsm.b > 0.3 ? `blur(${vsm.b.toFixed(1)}px)` : undefined }}>
        <Heavy parts={[['VS', 'steel']]} size={190} glow="rgba(255,255,255,0.35)" sweep={clamp01((t - at - 0.35) / 0.6)} />
      </div>}
      {kick >= 0 && kick < 8 && <AbsoluteFill style={{ background: '#fff8ea', opacity: kick < 1 ? 0.5 : 0.3 * Math.exp(-(kick - 1) / 2), mixBlendMode: 'screen' }} />}
      {mid}
      {date && <div style={{ position: 'absolute', left: W / 2, top: 40, transform: 'translateX(-50%)' }}><Tape t={t} at={at + 0.25} x={0} y={30} hi={date} size={44} anchor="c" rot={-2} /></div>}
    </AbsoluteFill>
  );
};
/** our typeset source card on the G01 papyrus: the writer, the work, when it was written, and the line, which is marked
 * word by word on its VO times */
export const SourceCard: React.FC<{ t: number; at: number; author: string; work: string; note: string; line: [string, number][]; hl?: number[]; bg?: React.ReactNode }> = ({ t, at, author, work, note, line, hl = [], bg }) => {
  // a torn, burnt-edged clipping lying tilted on a dark desk, pushing in; the key words get a yellow marker on the VO
  const u = clamp01((t - at) / 3);
  const pw = 1500, ph = 620;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 42%, #2b2620, #0a0908 78%)' }}>
      {bg}
      <Motes t={t} n={34} o={0.5} />
      <div style={{ position: 'absolute', left: W / 2 - pw / 2, top: H / 2 - ph / 2 - 10, transform: `translateY(${(1 - easeOut(clamp01((t - at - 0.1) * 30 / 9))) * -80}px) scale(${(1.12 - 0.12 * easeOut(clamp01((t - at - 0.1) * 30 / 9))) * (1 + 0.05 * u)}) rotate(${-2.6 + 0.8 * u}deg)` }}>
        <Paper w={pw} h={ph} seed={23} tone="cream">
          <div style={{ position: 'absolute', left: 90, right: 90, top: 64, color: '#1d1611' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
              <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 76, lineHeight: 1 }}>{author}</div>
              <div style={{ fontFamily: OLD, fontStyle: 'italic', fontSize: 42, color: '#4a331a' }}>{work}</div>
            </div>
            <div style={{ fontFamily: HEAVY, fontWeight: 600, fontSize: 28, marginTop: 10, color: '#7a5a34' }}>{note}</div>
            <div style={{ width: 300, height: 4, background: '#1d1611', opacity: 0.7, margin: '22px 0 18px' }} />
            <div style={{ fontFamily: HEAVY, fontWeight: 700, fontSize: 70, lineHeight: 1.38 }}>
              “{line.map(([w, a], i) => {
                const k = clamp01((t - a) / 0.16);
                const mk = clamp01((t - a - 0.04) / 0.22);
                return (
                  <span key={i} style={{ display: 'inline-block', marginRight: 16, opacity: 0.5 + 0.5 * k }}>
                    {hl.includes(i) ? <Mark k={mk}>{w}</Mark> : w}
                  </span>
                );
              })}”
            </div>
          </div>
        </Paper>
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
