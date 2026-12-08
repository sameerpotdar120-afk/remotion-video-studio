import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Cam, GEO, H, Ring, W, mx, my, projLL } from './geo';
import { COL, Credit, EN, HEAVY, back, clamp01, easeOut, rnd } from './Kit';
import { Paper, STROKE, Stroke } from './FX';
import { FillSpec, LineSpec, MapBoard, Shade } from './Doc';
import { CamKey, MBlur, camSpeed } from './Nitish';
import META from './cutmeta.json';

/** pieces every act of the intro shares */
export const CUT = (code: string) => `alexander/cut/c/${code}.png`;
export const SCN = (code: string) => `alexander/cut/${code}.jpg`;
export const ASPX = (code: string) => { const m = (META as Record<string, number[]>)[code]; return m ? m[0] / m[1] : 1; };
export const CREDIT_MAP = 'Map: Sentinel-2 cloudless 2024 by EOX (CC BY 4.0) · Terrain: AWS/SRTM · Borders: Natural Earth (India POV) · Ancient borders: illustration';

/** a river as route lines, drawn on by f */
export const river = (n: string, f: number, o = 0.85, w = 4, col = COL.river): LineSpec[] =>
  (GEO.rivers[n] ?? []).map((ring) => ({ ring, f, col, w, o }));
/** India's official boundary (Natural Earth, India point of view) as a line: on every frame of the subcontinent */
export const indiaLine = (o = 0.6, w = 2.5, dash?: string): LineSpec[] =>
  GEO.india.filter((r) => r.length > 30).map((r) => ({ ring: [...r, r[0]], f: 1, col: '#ffffff', w, o, dash }));
/** jagged crack lines radiating from a point (lon, lat), drawn on by f (for an empire breaking) */
export const cracks = (lon: number, lat: number, n: number, len: number, seed: number, f: number, col = '#ffffff', w = 4): LineSpec[] => {
  const out: LineSpec[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 + rnd(seed + i) * 0.8;
    const pts: number[][] = [];
    let x = lon, y = lat, a = a0;
    const steps = 7;
    for (let k = 0; k <= steps; k++) {
      pts.push([mx(x), my(y)]);
      a += (rnd(seed * 7 + i * 13 + k) - 0.5) * 0.9;
      const st = (len / steps) * (0.6 + 0.8 * rnd(seed + i * 3 + k));
      x += Math.cos(a) * st; y += Math.sin(a) * st * 0.8;
    }
    out.push({ ring: pts, f: clamp01(f * (1.2 - 0.3 * rnd(seed + i))), col, w, o: 1 });
  }
  return out;
};
/** the documentary fill: pale → outline → solid in 11 / 20 / 23 frames from `at` (Nitish's conquest fill) */
export const conquest = (v: number, at: number) => {
  const f = (v - at) * 30;
  if (f <= 0) return { o: 0, line: 0 };
  const o = f < 11 ? 0.38 * f / 11 : f < 20 ? 0.38 : 0.38 + 0.47 * clamp01((f - 20) / 3);
  return { o, line: clamp01((f - 11) / 9) };
};
/** a fill that wipes in from a centre (lon, lat) */
export const wipeFill = (rings: Ring[], col: string, v: number, at: number, lon: number, lat: number, dur = 0.7, o = 0.85, R = 4e6): FillSpec => ({
  rings, col, o: v < at ? 0 : o, wipe: { lon, lat, g: clamp01((v - at) / dur), R }, line: 0.9,
});

/** the board with the house grade, motion blur from the camera's own speed (whips smear), vignette and the map credit */
export const Board2: React.FC<{ c: Cam; keys: CamKey[]; v: number; fills?: FillSpec[]; lines?: LineSpec[]; children?: React.ReactNode; dim?: number; credit?: boolean; id: string; blurMul?: number; focus?: number }> = ({
  c, keys, v, fills, lines, children, dim = 0, credit = true, id, blurMul = 1, focus = 0 }) => {
  const sp = camSpeed(keys, v);
  // the blur follows the move's direction (a whip smears along its path); a zoom adds only a little, so a dive reads
  // as speed, not as a soft frame
  const z = Math.min(9, sp.dz * 30);
  const fx = Math.max(0, Math.min(1, focus));
  return (
    <AbsoluteFill style={{ background: '#0a0c0f' }}>
      <AbsoluteFill style={{ filter: fx > 0.01 ? `blur(${(5 * fx).toFixed(2)}px)` : undefined }}>
        <MBlur id={`mb${id}`} sx={Math.min(40, (Math.abs(sp.dx) * 0.24 + z) * blurMul)} sy={Math.min(40, (Math.abs(sp.dy) * 0.24 + z) * blurMul)}>
          <MapBoard c={c} fills={fills} lines={lines} />
          <Shade c={c} v={0.62} />
          {children}
        </MBlur>
      </AbsoluteFill>
      {dim + 0.42 * fx > 0 && <AbsoluteFill style={{ background: '#050607', opacity: Math.min(0.9, dim + 0.42 * fx) }} />}
      {credit && <Credit text={CREDIT_MAP} />}
    </AbsoluteFill>
  );
};

/** a pin with a label at a place (screen space) */
export const PlacePin: React.FC<{ c: Cam; lon: number; lat: number; o: number; hi?: string; en?: string; size?: number; side?: 'r' | 'l' | 'c'; col?: string; year?: string }> = ({ c, lon, lat, o, hi, en, size = 36, side = 'r', col = '#fff', year }) => {
  if (o <= 0.001) return null;
  const p = projLL(c, lon, lat);
  const pop = back(clamp01(o * 1.2));
  const tx = side === 'r' ? p.x + 20 : side === 'l' ? p.x - 20 : p.x;
  return (
    <>
      <div style={{ position: 'absolute', left: p.x - 9, top: p.y - 9, width: 18, height: 18, borderRadius: 9, background: col, border: `3px solid ${COL.ink}`, opacity: o, transform: `scale(${pop})` }} />
      {hi && (
        <div style={{ position: 'absolute', left: tx, top: side === 'c' ? p.y - size * 1.25 : p.y, opacity: clamp01(o), whiteSpace: 'nowrap', textAlign: side === 'l' ? 'right' : side === 'c' ? 'center' : 'left',
          transform: `translate(${side === 'l' ? '-100%' : side === 'c' ? '-50%' : '0'}, -50%)` }}>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: '#fff', textShadow: `0 ${size * 0.05}px 0 #1a1a1c, 0 ${size * 0.1}px ${size * 0.3}px rgba(0,0,0,0.95), 0 0 2px #000` }}>{hi}</div>
          {en && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: size * 0.36, letterSpacing: 2, color: 'rgba(255,255,255,0.85)', textShadow: '0 1px 6px #000' }}>{en}</div>}
          {year && <div style={{ display: 'inline-block', marginTop: 4, fontFamily: EN, fontWeight: 800, fontSize: size * 0.4, color: '#0b0d10', background: COL.gold, padding: '1px 8px', borderRadius: 6 }}>{year}</div>}
        </div>
      )}
    </>
  );
};
/** a region label lying on the map (no pin) */
export const RegionLabel: React.FC<{ c: Cam; lon: number; lat: number; o: number; hi: string; en?: string; size?: number; col?: string }> = ({ c, lon, lat, o, hi, en, size = 48, col = '#fff' }) => {
  if (o <= 0.001) return null;
  const p = projLL(c, lon, lat);
  const k = easeOut(o);
  return (
    <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * k})`, opacity: clamp01(o), textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: col, textShadow: `0 ${size * 0.05}px 0 #1a1a1c, 0 ${size * 0.1}px ${size * 0.3}px rgba(0,0,0,0.95), 0 0 3px #000` }}>{hi}</div>
      {en && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: size * 0.32, letterSpacing: size * 0.05, color: 'rgba(255,255,255,0.88)', textShadow: '0 1px 6px #000', marginTop: 2 }}>{en}</div>}
    </div>
  );
};
/** a stamp (a GPT prop) slamming onto a point: 6 f scale-in from 2.2x */
export const Stamp: React.FC<{ x: number; y: number; h: number; src: string; asp: number; t: number; at: number; out?: number; rot?: number }> = ({ x, y, h, src, asp, t, at, out = 1e9, rot = 0 }) => {
  const k = clamp01((t - at) / (6 / 30)), o = 1 - clamp01((t - out) / 0.2);
  if (k <= 0 || o <= 0) return null;
  const s = 2.2 - 1.2 * easeOut(k);
  return (
    <div style={{ position: 'absolute', left: x - (h * asp) / 2, top: y - h / 2, width: h * asp, height: h, opacity: o * clamp01(k * 3), transform: `scale(${s}) rotate(${rot}deg)` }}>
      <Img src={staticFile(src)} style={{ width: h * asp, height: h, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.75))' }} />
    </div>
  );
};
/** a small paper card sliding in (used for "भारतीय लेखक" / "Greek लेखक") */
export const MiniCard: React.FC<{ x: number; y: number; t: number; at: number; hi: string; en: string; cross?: number; tick?: number; out?: number; glow?: number; seed?: number; rot?: number }> = ({ x, y, t, at, hi, en, cross = 1e9, tick = 1e9, out = 1e9, glow = 0, seed = 31, rot = -4 }) => {
  // a torn clipping dropped onto the frame (8 f, lands with a 1 f overshoot); a red marker X crosses it out, or a red
  // marker ring circles it
  const k = clamp01((t - at) * 30 / 8), e = clamp01((t - out) * 30 / 4);
  if (k <= 0 || e >= 1) return null;
  const q = easeOut(k);
  const cx = clamp01((t - cross) * 30 / 7), tk = clamp01((t - tick) * 30 / 9);
  const w = 620, h = 300;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: 1 - e,
      transform: `translate(-50%, -50%) translateY(${(1 - q) * -120}px) scale(${(1.25 - 0.25 * q) * (1 + 0.15 * e)}) rotate(${rot + (1 - q) * 8}deg)` }}>
      {glow > 0 && <div style={{ position: 'absolute', inset: -30, borderRadius: 40, boxShadow: `0 0 ${70 * glow}px ${20 * glow}px rgba(247,215,14,${0.45 * glow})` }} />}
      <Paper w={w} h={h} seed={seed} tone="news" burn={0.6}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#15120f' }}>
          <div style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: 82, lineHeight: 1.12 }}>{hi}</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 24, letterSpacing: 5, color: '#5a4a38' }}>{en}</div>
        </div>
      </Paper>
      <Stroke d={STROKE.cross1} vb={[280, 170]} w={w - 60} h={h - 50} k={clamp01(cx * 2)} sw={22} style={{ left: 30, top: 25 }} />
      <Stroke d={STROKE.cross2} vb={[280, 170]} w={w - 60} h={h - 50} k={clamp01(cx * 2 - 1)} sw={22} style={{ left: 30, top: 25 }} />
      <Stroke d={STROKE.circle} vb={[300, 130]} w={w + 60} h={h + 30} k={tk} sw={14} style={{ left: -30, top: -15 }} />
    </div>
  );
};
/** a code-drawn crown (the third question's medallion) */
export const Crown: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: '18%', width: '64%', height: '64%' }}>
    <path d="M12 70 L18 32 L36 52 L50 22 L64 52 L82 32 L88 70 Z" fill={COL.gold} stroke="#5a3d06" strokeWidth={3 * s} strokeLinejoin="round" />
    <rect x={12} y={70} width={76} height={12} rx={2} fill="#c99522" stroke="#5a3d06" strokeWidth={3 * s} />
    {[18, 50, 82].map((x, i) => <circle key={i} cx={x} cy={i === 1 ? 20 : 30} r={5} fill="#fff3c4" stroke="#5a3d06" strokeWidth={2} />)}
    <circle cx={50} cy={60} r={6} fill={COL.red} />
  </svg>
);

/** a field of small icons over an area (the elephant counts); icons pop in sequence from `at` over `dur` */
export const IconField: React.FC<{ pts: [number, number][]; src: string; h: number; t: number; at: number; dur?: number; o?: number }> = ({ pts, src, h, t, at, dur = 0.6, o = 1 }) => {
  if (t < at || o <= 0) return null;
  const n = pts.length;
  return (
    <>
      {pts.map(([x, y], i) => {
        const k = clamp01((t - at - (i / n) * dur) / 0.12);
        if (k <= 0) return null;
        return <Img key={i} src={staticFile(src)} style={{ position: 'absolute', left: x - h * 0.7, top: y - h, height: h * back(k), opacity: o, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.8))' }} />;
      })}
    </>
  );
};
export { W, H };
