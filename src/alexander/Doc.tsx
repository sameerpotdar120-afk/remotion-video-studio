import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { CH, CW, Cam, GEO, H, Ring, W, B, mx, my, pathOf, proj, projLL } from './geo';
import { COL, EN, HEAVY, HI, NUM, back, clamp01, easeOut, inOut, rnd } from './Kit';
import { Board, Plates } from './Map';
import META from './cutmeta.json';

/** The shared documentary-map kit (from the Russian Empire long-form). Times are seconds on the edit timeline
 * (30 fps); a clip passes its own start (T0) where it needs a <Sequence>. Design frame 1920x1080. */

// ---------------------------------------------------------------- camera
export type CK = [number, Cam];
export const K = (t: number, lon: number, lat: number, mpp: number, tilt: number): CK => [t, { x: mx(lon), y: my(lat), mpp, tilt }];
const ease = (x: number) => { const v = clamp01(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
/** keyed camera; big zooms keep their target in view (zooming in, the end point drifts to the centre as the scale
 * closes in on it; zooming out, the start stays put until the wide view takes over) */
export const camKeys = (keys: CK[], t: number): Cam => {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const [ta, a] = keys[i - 1], [tb, b] = keys[i];
  const p = ease((t - ta) / Math.max(1e-6, tb - ta));
  const m = Math.exp(Math.log(a.mpp) + (Math.log(b.mpp) - Math.log(a.mpp)) * p);
  const r = b.mpp / a.mpp;
  let k = p;
  if (r < 1 / 2.5) k = 1 - (m / a.mpp) * (1 - p);
  else if (r > 2.5) k = (m / b.mpp) * p;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, mpp: m, tilt: a.tilt + (b.tilt - a.tilt) * p };
};
/** a slow living drift added to a camera (the board never sits dead still) */
export const drift = (c: Cam, t: number, amt = 1): Cam => ({ ...c, x: c.x + Math.sin(t * 0.37) * c.mpp * 6 * amt, y: c.y + Math.cos(t * 0.29) * c.mpp * 4 * amt });

// ---------------------------------------------------------------- geometry helpers
/** lon/lat point lists → merc rings */
export const LL = (...rings: [number, number][][]): Ring[] => rings.map((r) => r.map(([a, b]) => [mx(a), my(b)]));
export const LL1 = (r: [number, number][]): Ring => r.map(([a, b]) => [mx(a), my(b)]);
export const cumOf = (r: Ring) => { const d = [0]; for (let i = 1; i < r.length; i++) d.push(d[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); return d; };
export const alongR = (r: Ring, f: number, d = cumOf(r)): [number, number] => {
  const L = d[d.length - 1] * clamp01(f);
  let i = 1;
  while (i < d.length - 1 && d[i] < L) i++;
  const q = (L - d[i - 1]) / Math.max(1, d[i] - d[i - 1]);
  return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * q, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * q];
};
const partPts = (r: Ring, f: number) => {
  const d = cumOf(r), L = d[d.length - 1] * clamp01(f);
  const pts: number[][] = [];
  for (let i = 0; i < r.length && d[i] <= L; i++) pts.push(r[i]);
  pts.push(alongR(r, f, d));
  return pts;
};
/** a smooth curve through lon/lat points (Catmull-Rom), for arrows and routes */
export const curve = (pts: [number, number][], n = 16): Ring => {
  const P = pts.map(([a, b]) => [mx(a), my(b)]);
  const out: number[][] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const s = k / n, s2 = s * s, s3 = s2 * s;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s3)));
    }
  }
  out.push(P[P.length - 1]);
  return out;
};

// ---------------------------------------------------------------- the board
export type FillSpec = { rings: Ring[]; col: string; o: number; wipe?: { lon: number; lat: number; g: number; R?: number }; line?: number; lw?: number; hatch?: boolean; grp?: string };
export type LineSpec = { ring: Ring; f: number; col: string; w?: number; dash?: string; head?: boolean; o?: number; glow?: boolean };
/** the black-and-white satellite board with flat hard-light fills (relief shows through), white outlines, routes and
 * arrows drawn in board px; children are extra board-space layers */
export const MapBoard: React.FC<{ c: Cam; fills?: FillSpec[]; lines?: LineSpec[]; night?: number; tone?: string; children?: React.ReactNode; over?: React.ReactNode }> = ({ c, fills = [], lines = [], night = 0, tone, children, over }) => {
  const clipOf = (f: FillSpec, i: number) => {
    if (!f.wipe) return undefined;
    const [x, y] = B(c, mx(f.wipe.lon), my(f.wipe.lat));
    return <clipPath id={`fw${i}`}><circle cx={x} cy={y} r={easeOut(f.wipe.g) * ((f.wipe.R ?? 6e6) / c.mpp)} /></clipPath>;
  };
  return (
    <Board c={c}>
      <div style={{ position: 'absolute', inset: 0, filter: night ? `brightness(${1 - 0.32 * night}) saturate(${1 - 0.35 * night})` : undefined }}>
        <Plates c={c} tone={tone} />
        <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0, mixBlendMode: 'hard-light' }}>
          <defs>
            {fills.map(clipOf)}
            <pattern id="hatch" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" fill="none" /><line x1="0" y1="0" x2="0" y2="22" stroke="#fff" strokeWidth="7" /></pattern>
          </defs>
          {segs(fills).map((sg, k) => {
            const one = (f: FillSpec, i: number, o: number) => f.o > 0.001 && (
              <g key={i} clipPath={f.wipe ? `url(#fw${i})` : undefined} opacity={o}>
                <path d={pathOf(c, f.rings)} fill={f.col} />
                {f.hatch && <path d={pathOf(c, f.rings)} fill="url(#hatch)" opacity={0.35} />}
              </g>
            );
            if (!sg.grp) return sg.items.map(([f, i]) => one(f, i, f.o));
            // a group (e.g. one empire across eras): drawn solid, then faded as one, so overlaps never double up
            return <g key={`g${k}`} opacity={Math.max(...sg.items.map(([f]) => f.o))}>{sg.items.map(([f, i]) => one(f, i, 1))}</g>;
          })}
        </svg>
        <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0 }}>
          {fills.map((f, i) => f.o > 0.001 && (f.line ?? 0.85) > 0 && (
            <g key={i} clipPath={f.wipe ? `url(#fw${i})` : undefined}>
              <path d={pathOf(c, f.rings)} fill="none" stroke="#fff" strokeOpacity={(f.line ?? 0.85) * Math.min(1, f.o * 1.6)} strokeWidth={f.lw ?? 3} strokeLinejoin="round" />
            </g>
          ))}
          {lines.map((l, i) => l.f > 0 && <RouteLine key={i} c={c} l={l} />)}
        </svg>
      </div>
      {night > 0 && <div style={{ position: 'absolute', inset: 0, background: '#1b2c58', opacity: 0.38 * night, mixBlendMode: 'multiply' }} />}
      {children}
      {over}
    </Board>
  );
};
/** consecutive fills sharing a grp are drawn as one layer */
const segs = (fills: FillSpec[]) => {
  const out: { grp?: string; items: [FillSpec, number][] }[] = [];
  fills.forEach((f, i) => {
    const last = out[out.length - 1];
    if (f.grp && last && last.grp === f.grp) last.items.push([f, i]);
    else out.push({ grp: f.grp, items: [[f, i]] });
  });
  return out;
};
const RouteLine: React.FC<{ c: Cam; l: LineSpec }> = ({ c, l }) => {
  const pts = partPts(l.ring, l.f).map(([x, y]) => B(c, x, y));
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const w = l.w ?? 7;
  let head = null;
  if (l.head && pts.length > 1) {
    const [x1, y1] = pts[pts.length - 1];
    let j = pts.length - 2;
    while (j > 0 && Math.hypot(pts[j][0] - x1, pts[j][1] - y1) < w * 2) j--;
    const [x0, y0] = pts[j];
    const a = Math.atan2(y1 - y0, x1 - x0), s = w * 3.4;
    const P = (da: number, r: number) => `${(x1 + Math.cos(a + da) * r).toFixed(1)},${(y1 + Math.sin(a + da) * r).toFixed(1)}`;
    head = <path d={`M${P(0, s * 0.55)}L${P(2.5, s)}L${P(-2.5, s)}Z`} fill={l.col} stroke={COL.ink} strokeOpacity={0.5} strokeWidth={2} />;
  }
  return (
    <g opacity={l.o ?? 1}>
      <path d={d} fill="none" stroke={COL.ink} strokeOpacity={0.6} strokeWidth={w + 6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={l.dash} />
      <path d={d} fill="none" stroke={l.col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={l.dash} style={l.glow ? { filter: `drop-shadow(0 0 6px ${l.col})` } : undefined} />
      {head}
    </g>
  );
};

/** the dark band at the top of a tilted board (the far edge) and the vignette */
export const Shade: React.FC<{ c?: Cam; v?: number }> = ({ c, v = 0.55 }) => (
  <>
    {c && <AbsoluteFill style={{ opacity: clamp01((c.tilt - 32) / 22), background: 'linear-gradient(180deg, rgba(14,18,24,0.96) 0%, rgba(14,18,24,0.55) 16%, rgba(14,18,24,0) 34%)' }} />}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,${v}) 100%)`, pointerEvents: 'none' }} />
  </>
);

// ---------------------------------------------------------------- places, labels, pins
export const Pin: React.FC<{ c: Cam; lon: number; lat: number; o: number; hi?: string; en?: string; size?: number; side?: 'r' | 'l' | 'c'; col?: string }> = ({ c, lon, lat, o, hi, en, size = 40, side = 'r', col = '#fff' }) => {
  if (o <= 0.001) return null;
  const p = projLL(c, lon, lat);
  const pop = back(clamp01(o * 1.2));
  return (
    <>
      <div style={{ position: 'absolute', left: p.x - 9, top: p.y - 9, width: 18, height: 18, borderRadius: 9, background: col, border: `3px solid ${COL.ink}`, opacity: o, transform: `scale(${pop})` }} />
      {hi && <PlaceLabel x={side === 'r' ? p.x + 22 : side === 'l' ? p.x - 22 : p.x} y={side === 'c' ? p.y - size * 1.1 : p.y - size * 0.75} hi={hi} en={en} size={size} o={o} anchor={side} />}
    </>
  );
};
export const PlaceLabel: React.FC<{ x: number; y: number; hi: string; en?: string; size?: number; o?: number; col?: string; anchor?: 'c' | 'l' | 'r' }> = ({ x, y, hi, en, size = 44, o = 1, col = '#fff', anchor = 'c' }) => {
  if (o <= 0.001) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'l' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%) scale(${0.92 + 0.08 * clamp01(o)})`, opacity: clamp01(o), textAlign: anchor === 'c' ? 'center' : anchor === 'l' ? 'right' : 'left', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, lineHeight: 1.05, color: col, textShadow: '0 2px 10px rgba(0,0,0,0.85), 0 0 2px #000' }}>{hi}</div>
      {en && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: size * 0.34, letterSpacing: size * 0.06, color: 'rgba(255,255,255,0.86)', textShadow: '0 1px 6px #000', marginTop: 2 }}>{en}</div>}
    </div>
  );
};
/** a label standing at a board point */
export const MapLabel: React.FC<{ c: Cam; lon: number; lat: number; hi: string; en?: string; size?: number; o: number; col?: string }> = ({ c, lon, lat, ...r }) => {
  const p = projLL(c, lon, lat);
  return <PlaceLabel x={p.x} y={p.y} {...r} />;
};

// ---------------------------------------------------------------- tokens on the board
/** a cut-out prop standing on the board, with a contact shadow; it can sink below its waterline (ships) */
export const Tok: React.FC<{ src: string; asp: number; x: number; y: number; h: number; flip?: boolean; o: number; pop?: number; sink?: number; glow?: number; i?: number; rim?: boolean }> = ({ src, asp, x, y, h, flip, o, pop = 1, sink = 0, glow = 0, i = 0, rim = true }) => {
  if (o <= 0.01 || pop <= 0.01) return null;
  const hh = h * back(pop), w = hh * asp;
  const roll = (rnd(i + 70) > 0.5 ? 1 : -1) * 12 * sink;
  return (
    <>
      <div style={{ position: 'absolute', left: x - w * 0.42, top: y - hh * 0.08, width: w * 0.84, height: hh * 0.16, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.6), transparent)', opacity: o * (1 - sink) }} />
      {sink > 0 && sink < 1 && <div style={{ position: 'absolute', left: x - w * (0.3 + 0.5 * sink), top: y - hh * (0.06 + 0.1 * sink), width: w * (0.6 + sink), height: hh * (0.12 + 0.2 * sink), borderRadius: '50%', border: '2px solid rgba(255,255,255,0.8)', opacity: o * (1 - sink) }} />}
      <div style={{ position: 'absolute', left: x - w / 2, top: y - hh, width: w, height: hh, overflow: 'hidden', opacity: o }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: w, height: hh, transform: `translateY(${sink * hh * 0.95}px) rotate(${roll}deg) scaleX(${flip ? -1 : 1})`, transformOrigin: '50% 100%',
          filter: `brightness(${1.1 - 0.6 * sink})${rim ? ' drop-shadow(0 0 1.4px rgba(255,255,255,0.95))' : ''}${glow > 0 ? ` drop-shadow(0 0 ${3 + 6 * glow}px rgba(255,210,63,${0.95 * glow}))` : ''}` }} />
      </div>
    </>
  );
};
/** a token that travels a route (merc ring) */
export const RouteTok: React.FC<{ c: Cam; ring: Ring; f: number; src: string; asp: number; h: number; o: number; badge?: string; badgeCol?: string }> = ({ c, ring, f, src, asp, h, o, badge, badgeCol = COL.red }) => {
  if (o <= 0.01) return null;
  const p = proj(c, ...alongR(ring, f)), p2 = proj(c, ...alongR(ring, Math.min(1, f + 0.01)));
  return (
    <>
      <Tok src={src} asp={asp} x={p.x} y={p.y} h={h} flip={p2.x < p.x - 0.5} o={o} />
      {badge && <div style={{ position: 'absolute', left: p.x + h * 0.6, top: p.y - h * 1.9, padding: '2px 10px 0', borderRadius: 10, background: badgeCol, border: '2px solid #fff', fontFamily: NUM, fontSize: 26, color: '#fff', opacity: o }}>{badge}</div>}
    </>
  );
};

// ---------------------------------------------------------------- the GPT images
/** a cut-out (cropped to its content) and its aspect ratio */
export const IMG = (code: string) => `alexander/cut/c/${code}.png`;
export const ASP = (code: string) => { const m = (META as Record<string, number[]>)[code]; return m ? m[0] / m[1] : 1; };
export const PLATE = (code: string) => `alexander/img/${code}.png`;

/** a person rising out of their place on the map (documentary style): head and shoulders, bottom fading into the
 * map, a dark halo, a white name box (Hindi name, small English line), "AI illustration". */
export const MapCard: React.FC<{ src: string; asp: number; t: number; t0: number; t1?: number; x: number; bottom: number; h: number; hi: string; en: string; bar?: string; crop?: number; o?: number; imgFilter?: string; wmul?: number }> = ({ src, asp, t, t0, t1 = 1e9, x, bottom, h, hi, en, bar = COL.red, crop = 1, o = 1, imgFilter = 'contrast(1.06) saturate(0.92)', wmul = 1 }) => {
  const out = clamp01((t - t1) / 0.4);
  if (t < t0 - 0.05 || out >= 1 || o <= 0) return null;
  const q = easeOut((t - t0) / 0.7) * (1 - easeOut(out));
  const lq = easeOut((t - t0 - 0.3) / 0.5) * (1 - out);
  const push = 1 + 0.05 * clamp01((t - t0) / 6);
  const w = h * 0.92 * wmul;
  // a short (wide) bust sits low so its cut bottom always falls inside the mask's fade, never a hard edge
  const imgW = w * 1.04 * crop, imgH = imgW / asp;
  // a card standing low would put its small "AI illustration" line on the map credit: then it sits above the name box
  const low = bottom > H * 0.9;
  const aiLine = <div style={{ margin: low ? '0 0 4px' : '4px 0 0', fontFamily: EN, fontSize: Math.max(12, h * 0.02), color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 6px #000' }}>AI illustration</div>;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: bottom - h, width: w, height: h * 1.26, opacity: o * clamp01(q * 1.6) }}>
      {/* closest-side: the halo reaches 0 inside its box (a farthest-corner ellipse left a hard top edge on bright plates) */}
      <div style={{ position: 'absolute', left: -w * 0.2, top: -h * 0.05, width: w * 1.4, height: h * 1.1, background: 'radial-gradient(closest-side at 50% 50%, rgba(0,0,0,0.75), rgba(0,0,0,0.35) 64%, rgba(0,0,0,0) 100%)', opacity: q }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 64%, rgba(0,0,0,0) 97%)' }}>
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - q) * h * 0.38}px) scale(${(1.08 - 0.08 * q) * push})`, transformOrigin: '50% 30%' }}>
          <Img src={staticFile(src)} style={{ position: 'absolute', width: imgW, height: imgH, left: (w - imgW) / 2, top: Math.max(-h * 0.02, h * 0.92 - imgH), filter: imgFilter }} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: -w * 0.3, right: -w * 0.3, top: h * 0.84, textAlign: 'center', opacity: clamp01(lq * 4) }}>
        {low && aiLine}
        {/* the white name box wipes open left → right (8 f) with the name riding in, heavy type (Nitish's label weight) */}
        <div style={{ display: 'inline-block', clipPath: `inset(-30% ${(100 - 100 * clamp01(lq * 1.6)).toFixed(1)}% -30% -2%)`, filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.65))' }}>
          <div style={{ background: '#F7F7F2', borderTop: `${Math.max(6, h * 0.014)}px solid ${bar}`, padding: `${h * 0.01}px ${h * 0.05}px ${h * 0.014}px` }}>
            <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: Math.max(40, h * 0.11), lineHeight: 1.16, color: '#0A0A0A', whiteSpace: 'nowrap', transform: `translateX(${(1 - clamp01(lq * 1.4)) * -30}px)` }}>{hi}</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: Math.max(15, h * 0.034), letterSpacing: 3, color: '#3a3a3a', whiteSpace: 'nowrap' }}>{en}</div>
          </div>
        </div>
        {!low && aiLine}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- 2.5D shots and clips, entering and leaving through the map
export type Layer = { src: string; x: number; y: number; w: number; depth: number; blur?: number; filter?: string; flip?: boolean; o?: number };
export type Way = 'popup' | 'fold' | 'dive' | 'cut';
/** how a full-frame picture stands in the frame at time t: entering (popup = stands up out of the board at the anchor
 * like a pop-up book page; dive = dissolves in under the scene's element) and leaving (fold = lies back down into the
 * board at the anchor; dive = dissolves out) */
export const frameT = (t: number, t0: number, t1: number, enter: Way, exit: Way, ax: number, ay: number, tilt = 50, dIn = 0.5, dOut = 0.45) => {
  const pin = enter === 'cut' ? 1 : inOut((t - t0) / dIn);
  const pout = exit === 'cut' ? (t >= t1 ? 1 : 0) : inOut((t - t1) / dOut);
  let o = 1, tr = '';
  if (enter === 'popup' && pin < 1) {
    const sc = 0.1 + 0.9 * pin;
    tr = `translate(${(ax - W / 2) * (1 - pin)}px, ${(ay - H / 2) * (1 - pin)}px) perspective(1700px) rotateX(${(1 - pin) * 88}deg) scale(${sc})`;
    o = clamp01(pin * 4);
  } else if (enter === 'dive' && pin < 1) {
    o = pin;
    tr = `scale(${1.12 - 0.12 * pin})`;
  }
  if (exit === 'fold' && pout > 0) {
    const sc = 1 - 0.9 * pout;
    tr = `translate(${(ax - W / 2) * pout}px, ${(ay - H / 2) * pout}px) perspective(1700px) rotateX(${tilt * pout + 30 * pout}deg) scale(${sc})`;
    o = 1 - clamp01((pout - 0.75) * 4);
  } else if (exit === 'dive' && pout > 0) {
    o *= 1 - pout;
  } else if (exit === 'cut' && pout >= 1) o = 0;
  return { o, tr, on: t >= t0 - 0.01 && (exit === 'cut' ? t < t1 : pout < 1) };
};

export type FxKind = 'snow' | 'dust' | 'smoke' | 'embers' | 'rain' | 'none';
/** a layered 2.5D shot from the creator's GPT images: a plate and cut-out layers with parallax, a push-in, depth of
 * field (blur on near/far layers), atmosphere on top, and words that fade in in the world */
export const Shot: React.FC<{ t: number; t0: number; t1: number; layers: Layer[]; push?: number; truck?: number; rise?: number; fx?: FxKind; fxAmt?: number; grade?: string; tint?: string;
  enter?: Way; exit?: Way; ax?: number; ay?: number; tilt?: number; children?: React.ReactNode; title?: { hi: string; en?: string; sub?: string; x: number; y: number; at: number; size?: number } }> = ({
  t, t0, t1, layers, push = 0.06, truck = 1, rise = 0, fx = 'none', fxAmt = 1, grade, tint, enter = 'popup', exit = 'fold', ax = W / 2, ay = H / 2, tilt = 50, children, title }) => {
  const fr = frameT(t, t0, t1, enter, exit, ax, ay, tilt);
  if (!fr.on) return null;
  const u = clamp01((t - t0) / Math.max(0.5, t1 - t0 + 0.4));
  const mv = (k: number) => -k * truck * (u + 0.35 * easeOut(u * 3));
  return (
    <AbsoluteFill style={{ opacity: fr.o, transform: fr.tr, transformOrigin: '50% 50%' }}>
      <AbsoluteFill style={{ overflow: 'hidden', background: '#0b0d10' }}>
        <AbsoluteFill style={{ transform: `scale(${1 + push * u}) translateY(${-rise * u}px)`, filter: grade }}>
          {layers.map((l, i) => (
            <Img key={i} src={staticFile(l.src)} style={{ position: 'absolute', left: l.x + mv(l.depth), top: l.y, width: l.w, opacity: l.o ?? 1, transform: l.flip ? 'scaleX(-1)' : undefined,
              filter: [l.blur ? `blur(${l.blur}px)` : '', l.filter ?? ''].join(' ').trim() || undefined }} />
          ))}
          {tint && <AbsoluteFill style={{ background: tint, mixBlendMode: 'soft-light' }} />}
          {children}
        </AbsoluteFill>
        {fx !== 'none' && <Atmos kind={fx} t={t} t0={t0} amt={fxAmt} />}
        {title && <WorldTitle t={t} {...title} x={title.x + mv(60)} />}
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 52%, rgba(10,6,2,0.6) 100%)' }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
/** words that fade in, word by word, standing in the shot */
export const WorldTitle: React.FC<{ t: number; hi: string; en?: string; sub?: string; x: number; y: number; at: number; size?: number; anchor?: 'l' | 'c' }> = ({ t, hi, en, sub, x, y, at, size = 104, anchor = 'l' }) => {
  const word = (t0: number) => ({ opacity: clamp01((t - t0) / 0.22), filter: `blur(${(1 - clamp01((t - t0) / 0.22)) * 10}px)` });
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: anchor === 'c' ? 'translateX(-50%)' : undefined, textAlign: anchor === 'c' ? 'center' : 'left' }}>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, lineHeight: 1, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.65)' }}>
        {hi.split(' ').map((w, i) => <span key={i} style={{ ...word(at + i * 0.12), display: 'inline-block', marginRight: size * 0.22 }}>{w}</span>)}
      </div>
      {en && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: size * 0.22, letterSpacing: size * 0.08, color: 'rgba(255,255,255,0.92)', marginTop: 8, ...word(at + 0.25) }}>{en}</div>}
      {sub && <div style={{ fontFamily: HI, fontWeight: 700, fontSize: size * 0.32, color: '#ffd9a8', marginTop: 6, ...word(at + 0.5) }}>{sub}</div>}
    </div>
  );
};

/** a Veo clip, full frame, entering and leaving through the map like a shot */
export const Clip: React.FC<{ T0: number; t: number; t0: number; t1: number; src: string; from?: number; rate?: number; enter?: Way; exit?: Way; ax?: number; ay?: number; tilt?: number; grade?: string; scale?: number }> = ({
  T0, t, t0, t1, src, from = 0, rate = 1, enter = 'dive', exit = 'dive', ax = W / 2, ay = H / 2, tilt = 50, grade, scale = 1.04 }) => {
  const fr = frameT(t, t0, t1, enter, exit, ax, ay, tilt, enter === 'dive' ? 0.3 : 0.5, exit === 'dive' ? 0.3 : 0.45);
  if (!fr.on) return null;
  const u = clamp01((t - t0) / Math.max(0.5, t1 - t0));
  return (
    <Sequence from={Math.round((t0 - T0) * 30)} layout="none">
      <AbsoluteFill style={{ opacity: fr.o, transform: fr.tr }}>
        <AbsoluteFill style={{ overflow: 'hidden' }}>
          <AbsoluteFill style={{ transform: `scale(${scale + 0.03 * u})`, filter: grade }}>
            <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(from * 30)} playbackRate={rate} style={{ width: W, height: H }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,0.5) 100%)' }} />
        </AbsoluteFill>
      </AbsoluteFill>
    </Sequence>
  );
};

// ---------------------------------------------------------------- atmosphere
export const Atmos: React.FC<{ kind: FxKind; t: number; t0?: number; amt?: number }> = ({ kind, t, t0 = 0, amt = 1 }) => {
  const dt = t - t0;
  if (kind === 'snow' || kind === 'rain') {
    const rain = kind === 'rain';
    return (
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: Math.round(160 * amt) }, (_, i) => {
          const z = rnd(i * 5 + 2), sp = rain ? 1500 + 900 * z : 60 + 180 * z;
          const x = ((rnd(i) * 2200 + dt * (rain ? 120 : 40 + 90 * z) + 25 * Math.sin(dt * 1.3 + i)) % 2200) - 140;
          const y = ((rnd(i * 3 + 1) * 1200 + dt * sp) % 1200) - 60;
          return rain
            ? <line key={i} x1={x} y1={y} x2={x - 6} y2={y - 30 - 30 * z} stroke="#cfd8e3" strokeWidth={0.8 + z} opacity={0.18 + 0.3 * z} />
            : <circle key={i} cx={x} cy={y} r={0.8 + 4 * z * z} fill="#fff" opacity={0.35 + 0.5 * z} style={z > 0.85 ? { filter: 'blur(2px)' } : undefined} />;
        })}
      </svg>
    );
  }
  if (kind === 'dust' || kind === 'embers') {
    const em = kind === 'embers';
    return (
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
        {Array.from({ length: Math.round(100 * amt) }, (_, i) => {
          const z = rnd(i * 5 + 2);
          if (em) {
            const life = 1.6 + rnd(i) * 1.4, ph = ((dt + rnd(i + 4) * life) % life) / life;
            const x = rnd(i + 1) * W + 60 * Math.sin(dt * 1.3 + i) + ph * 120, y = H - ph * (H * 0.9) * (0.6 + 0.6 * rnd(i + 2));
            return <circle key={i} cx={x} cy={y} r={1.2 + 2.6 * z} fill={rnd(i + 6) > 0.5 ? '#ffb347' : '#ff7a1a'} opacity={(1 - ph) * 0.9} />;
          }
          const x = ((rnd(i) * 2200 - dt * (40 + 220 * z)) % 2200 + 2200) % 2200 - 140;
          const y = rnd(i * 3 + 1) * 1080 - dt * 18 * z + 10 * Math.sin(dt * 2 + i);
          return <circle key={i} cx={x} cy={y} r={0.8 + 3.5 * z * z} fill="#ffd9a0" opacity={0.18 + 0.4 * z} style={z > 0.85 ? { filter: 'blur(2px)' } : undefined} />;
        })}
      </svg>
    );
  }
  if (kind === 'smoke') {
    return (
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs><radialGradient id="atsm"><stop offset="0" stopColor="#3b3530" stopOpacity={0.8} /><stop offset="1" stopColor="#3b3530" stopOpacity={0} /></radialGradient></defs>
        {Array.from({ length: Math.round(16 * amt) }, (_, i) => {
          const ph = (dt * 0.12 + rnd(i)) % 1;
          return <circle key={i} cx={rnd(i + 3) * W + ph * 260} cy={H * (0.9 - 0.7 * ph)} r={180 + ph * 320} fill="url(#atsm)" opacity={0.5 * Math.sin(ph * Math.PI)} />;
        })}
      </svg>
    );
  }
  return null;
};

/** rolling smoke (or snow, dust, steam) that fills the frame and clears: the element a dive-and-dissolve goes through */
export const Smoke: React.FC<{ t: number; t0: number; peak: number; t1: number; col: string; seed: number; rise?: number; max?: number }> = ({ t, t0, peak, t1, col, seed, rise = 1, max = 1 }) => {
  if (t < t0 || t > t1) return null;
  const cover = max * (t < peak ? inOut((t - t0) / (peak - t0)) : 1 - inOut((t - peak) / (t1 - peak)));
  const age = (t - t0) / (t1 - t0);
  const id = `smk${seed}`;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id={id}><stop offset="0" stopColor={col} stopOpacity={1} /><stop offset="0.55" stopColor={col} stopOpacity={0.75} /><stop offset="1" stopColor={col} stopOpacity={0} /></radialGradient>
        </defs>
        {Array.from({ length: 44 }, (_, i) => {
          const x = rnd(i + seed) * (W + 400) - 200, y0 = H * (0.2 + 1.0 * rnd(i + seed + 5)) + (1 - cover) * 380 * rise;
          const y = y0 - age * 420 * rise * (0.5 + rnd(i + seed + 9));
          const r = (180 + 300 * rnd(i + seed + 2)) * (0.45 + 0.9 * cover) * (1 + 0.3 * age);
          return <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={clamp01(cover * 1.6 - rnd(i + seed + 4) * 0.5)} style={{ filter: `brightness(${0.75 + 0.45 * rnd(i + seed + 6)})` }} />;
        })}
      </svg>
      <AbsoluteFill style={{ background: col, opacity: 0.92 * clamp01((cover - 0.8) / 0.2) }} />
    </AbsoluteFill>
  );
};
/** a burst of fine particles off the map as the camera dives in (dust, snow) */
export const Burst: React.FC<{ t: number; t0: number; col?: string; col2?: string; n?: number; dur?: number }> = ({ t, t0, col = '#f3d2a2', col2 = '#d9a86a', n = 320, dur = 0.6 }) => {
  const k = (t - t0) / dur;
  if (k < 0 || k > 1.25) return null;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i) * Math.PI * 2, sp = 250 + 1400 * Math.pow(rnd(i + 7), 1.5);
        const age = k - rnd(i + 3) * 0.35;
        if (age < 0) return null;
        const x = W / 2 + Math.cos(a) * sp * age * 1.3, y = H * 0.55 + Math.sin(a) * sp * age * 0.75 - age * 120;
        const r = 1.5 + 9 * Math.pow(rnd(i + 11), 2) * (0.6 + age);
        return <circle key={i} cx={x} cy={y} r={r} fill={rnd(i + 5) > 0.5 ? col : col2} opacity={0.75 * (1 - clamp01((age - 0.45) / 0.6)) * clamp01(age * 8)} />;
      })}
      <circle cx={W / 2} cy={H * 0.55} r={200 + 900 * k} fill={col} opacity={0.22 * (1 - clamp01(k))} style={{ filter: 'blur(60px)' }} />
    </svg>
  );
};

// ---------------------------------------------------------------- numbers and words on screen
/** the year tag (always on, bottom centre); v may be fractional while it rolls */
export const YearTag: React.FC<{ v: number; o?: number; suffix?: string }> = ({ v, o = 1, suffix }) => {
  const shown = Math.floor(v + 1e-6), frac = v - shown;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center', opacity: o }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 26px 4px', borderRadius: 40, background: 'rgba(12,14,18,0.82)', border: '1.5px solid rgba(255,255,255,0.18)', fontFamily: NUM, fontSize: 40, letterSpacing: 2, color: COL.gold, boxShadow: '0 6px 24px rgba(0,0,0,0.5)' }}>
        <span style={{ display: 'inline-block', height: 48, overflow: 'hidden', position: 'relative', width: 92 }}>
          <span style={{ position: 'absolute', left: 0, right: 0, top: -frac * 48 }}>
            <div style={{ height: 48, lineHeight: '48px' }}>{shown}</div>
            <div style={{ height: 48, lineHeight: '48px' }}>{shown + 1}</div>
          </span>
        </span>
        {suffix && <span style={{ fontFamily: HI, fontWeight: 700, fontSize: 28, marginLeft: 10, color: '#fff' }}>{suffix}</span>}
      </span>
    </div>
  );
};
/** roll a year between keys: [[t, year], ...] */
export const yearAt = (keys: [number, number][], t: number, dur = 0.7) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t > keys[i][0]) v = keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * easeOut((t - keys[i][0]) / dur);
  return v;
};
/** a stat box (top right by default): a big number with a Hindi label and a small English line */
export const Stat: React.FC<{ value: string; hi: string; en?: string; o: number; pop?: number; gold?: boolean; strike?: string; x?: number; y?: number; anchor?: 'r' | 'l' | 'c'; size?: number }> = ({ value, hi, en, o, pop = 1, gold, strike, x = 56, y = 54, anchor = 'r', size = 104 }) => {
  if (o <= 0.001) return null;
  const pos: React.CSSProperties = anchor === 'r' ? { right: x, top: y } : anchor === 'l' ? { left: x, top: y } : { left: '50%', top: y };
  return (
    <div style={{ position: 'absolute', ...pos, opacity: Math.min(1, o), transform: `${anchor === 'c' ? 'translateX(-50%) ' : ''}scale(${back(clamp01(pop))})`, transformOrigin: anchor === 'r' ? '100% 0%' : anchor === 'l' ? '0% 0%' : '50% 0%' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', padding: '10px 26px 6px', borderRadius: 18, background: 'rgba(12,14,18,0.86)', border: `2px solid ${gold ? COL.gold : 'rgba(255,255,255,0.18)'}`, boxShadow: gold ? '0 0 30px rgba(255,210,63,0.45)' : '0 8px 30px rgba(0,0,0,0.5)' }}>
        {strike && <span style={{ fontFamily: NUM, fontSize: size * 0.52, color: 'rgba(255,255,255,0.45)', textDecoration: 'line-through', textDecorationColor: COL.red, textDecorationThickness: 6, marginRight: 20 }}>{strike}</span>}
        <span style={{ fontFamily: NUM, fontSize: size, lineHeight: 1, color: gold ? COL.gold : '#fff' }}>{value}</span>
        <span style={{ marginLeft: 16, textAlign: 'left' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size * 0.37, lineHeight: 1, color: '#fff' }}>{hi}</div>
          {en && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>{en}</div>}
        </span>
      </div>
    </div>
  );
};
/** kinetic words: big Hindi words that land one by one on their VO times (centre of frame by default) */
export const Words: React.FC<{ t: number; words: [string, number][]; y?: number; size?: number; col?: string; hl?: number[]; hlCol?: string; out?: number; en?: string; enAt?: number }> = ({ t, words, y = 470, size = 120, col = '#fff', hl = [], hlCol = COL.gold, out = 1e9, en, enAt = 0 }) => {
  const o = 1 - clamp01((t - out) / 0.15);             // a short fade, so the old line is gone before the next line's first word
  if (o <= 0 || t < words[0][1] - 0.05) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: o }}>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
        {words.map(([w, at], i) => {
          const k = clamp01((t - at) / 0.2);
          return <span key={i} style={{ display: 'inline-block', margin: `0 ${size * 0.12}px`, opacity: k, transform: `translateY(${(1 - easeOut(k)) * 30}px) scale(${0.9 + 0.1 * back(k)})`, color: hl.includes(i) ? hlCol : col, textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>{w}</span>;
        })}
      </div>
      {en && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: size * 0.2, letterSpacing: size * 0.06, color: 'rgba(255,255,255,0.8)', marginTop: 10, opacity: clamp01((t - enAt) / 0.3) }}>{en}</div>}
    </div>
  );
};

/** the AI badge: on while a GPT image or a Veo clip is on screen */
export { AiTag, Credit } from './Kit';
export const CREDIT_MAP = 'Map: Sentinel-2 cloudless 2024 by EOX (CC BY 4.0) · Terrain: AWS/SRTM · Borders: Natural Earth';
export { GEO, W, H, mx, my, proj, projLL };

/** a flip clock card: v is the value (fractional while it flips to the next number); the top half of the old number
 * folds down over the new one, then the new bottom half drops into place */
export const FlipClock: React.FC<{ v: number; x: number; y: number; h?: number; o?: number; label?: string; en?: string; pop?: number; gold?: boolean }> = ({ v, x, y, h = 260, o = 1, label, en, pop = 1, gold }) => {
  if (o <= 0.001) return null;
  const n = Math.floor(v + 1e-6), k = v - n;
  const w = h * 0.78, num = (val: number) => (
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: h * 0.78, color: gold ? COL.gold : '#F4F1EA', lineHeight: 1 }}>{val}</div>
  );
  const card = '#16181c';
  const half = (val: number, top: boolean, rot: number, z: number) => (
    <div style={{ position: 'absolute', left: 0, top: top ? 0 : h / 2, width: w, height: h / 2, overflow: 'hidden', background: card, borderRadius: top ? '14px 14px 0 0' : '0 0 14px 14px',
      transform: `perspective(${h * 4}px) rotateX(${rot}deg)`, transformOrigin: top ? '50% 100%' : '50% 0%', zIndex: z, backfaceVisibility: 'hidden',
      boxShadow: top ? 'inset 0 -10px 18px rgba(0,0,0,0.35)' : 'inset 0 10px 18px rgba(0,0,0,0.25)' }}>
      <div style={{ position: 'absolute', left: 0, top: top ? 0 : -h / 2, width: w, height: h }}>{num(val)}</div>
    </div>
  );
  const a = clamp01(k * 2), b = clamp01(k * 2 - 1);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, opacity: o, transform: `scale(${back(clamp01(pop))})` }}>
      <div style={{ position: 'relative', width: w, height: h, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.6))' }}>
        {half(n + 1, true, 0, 1)}
        {half(n, false, 0, 1)}
        {k > 0 && a < 1 && half(n, true, -90 * a, 3)}
        {k > 0 && b > 0 && half(n + 1, false, 90 * (1 - b), 3)}
        {k === 0 && half(n, true, 0, 2)}
        <div style={{ position: 'absolute', left: 0, right: 0, top: h / 2 - 2, height: 4, background: '#050607', zIndex: 5 }} />
      </div>
      {label && <div style={{ position: 'absolute', left: w + h * 0.1, top: h * 0.2, fontFamily: HI, fontWeight: 800, fontSize: h * 0.42, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,0.8)', whiteSpace: 'nowrap' }}>{label}</div>}
      {en && <div style={{ position: 'absolute', left: w + h * 0.12, top: h * 0.78, fontFamily: EN, fontWeight: 700, fontSize: h * 0.075, letterSpacing: 3, color: 'rgba(255,255,255,0.8)', whiteSpace: 'nowrap' }}>{en}</div>}
    </div>
  );
};

/** the previous scene's last frame, leaving as this scene's board takes over (whip, fade or blur) */
export const PrevEnd: React.FC<{ src: string; t: number; t0: number; dur?: number; whip?: number }> = ({ src, t, t0, dur = 0.35, whip = 0 }) => {
  const k = clamp01((t - t0) / dur);
  if (k >= 1) return null;
  return (
    <AbsoluteFill style={{ opacity: 1 - easeOut(k), transform: whip ? `translateX(${easeOut(k) * whip}px)` : undefined, filter: whip ? `blur(${k * 18}px)` : undefined }}>
      <Img src={staticFile(src)} style={{ width: W, height: H }} />
    </AbsoluteFill>
  );
};
