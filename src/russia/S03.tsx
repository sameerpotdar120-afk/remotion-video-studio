import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CH, CW, Cam, GEO, H, W, B, BL, Ring, mx, my, pathOf, proj, projLL } from './geo';
import { AiTag, COL, Credit, EN, HI, Label, NUM, back, clamp01, easeOut, inOut, rnd, useFonts, win } from './Kit';
import { Board, Plates } from './Map';

/** Scene 3 (0:20.6–0:29.05): "Kareeb sau saal baad, isi Russia ke adtees jahaaz aadhi duniya ka chakkar lagaakar ek
 * ladaai ladne gaye. Waapas pahunche sirf teen."
 * Burning Moscow (scene 2's clip) → its smoke carries us back up out of the city onto the board, the year rolls
 * 1812 → 1904 → Russia of 1904 spreads east → 38 ship tokens stand up in the Baltic off Libau → the board pulls out to
 * half the world and the route draws round Africa with a km counter → dive into the Tsushima Strait, gun flashes, the
 * gun smoke dissolves into the Veo battle (V01) → black smoke back out onto the board → 35 tokens sink, 3 sail on to
 * Vladivostok, the counter lands on 3. Every move into or out of footage goes through the map (creator, Dec 2). */
export const S03_T0 = 20.6, S03_T1 = 29.05;
export const S03_DUR = S03_T1 - S03_T0;
const T = { sau: 20.75, baad: 21.38, isi: 21.71, russia: 22.31, adtees: 22.84, jahaz: 23.33, aadhi: 23.8, duniya: 24.4, chakkar: 24.78, lagakar: 25.18, ek: 25.65, ladai: 25.96, gaye: 26.31, wapas: 26.75, pahunche: 27.64, sirf: 28.0, teen: 28.64 };
const CLIP0 = 26.12, CLIP1 = 27.6;          // the battle clip on screen

// ---------------------------------------------------------------- the board camera
type CK = [number, Cam];
const K = (t: number, lon: number, lat: number, mpp: number, tilt: number): CK => [t, { x: mx(lon), y: my(lat), mpp, tilt }];
// prettier-ignore
const KEYS: CK[] = [
  K(20.6, 37.62, 55.73, 60, 64),       // where scene 2 dived into Moscow
  K(21.0, 37.6, 55.75, 150, 60),       // (under the smoke) rising out of the city
  K(21.95, 28.0, 56.0, 2600, 42),      // western Russia
  K(22.7, 19.6, 56.3, 1500, 46),       // the Baltic, Libau
  K(23.8, 19.1, 56.2, 1380, 46),
  K(24.75, 63.0, 10.0, 13600, 20),     // half the world
  K(25.55, 66.0, 11.0, 13000, 20),
  K(26.2, 130.3, 35.3, 520, 58),       // dive into the Tsushima Strait
  K(26.6, 130.35, 35.4, 470, 60),
  K(27.42, 131.0, 38.6, 1560, 40),     // (behind the clip) the Sea of Japan, Tsushima to Vladivostok
  K(29.05, 131.1, 38.9, 1480, 40),
];
const ease = (x: number) => { const v = clamp01(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
/** zoom moves keep their target in view: zooming in, the end point drifts to the centre as the scale closes in on it;
 * zooming out, the start stays put until the wide view takes over (a linear pan would throw the target off screen) */
const camAt = (t: number): Cam => {
  let i = 1;
  while (i < KEYS.length - 1 && t > KEYS[i][0]) i++;
  const [ta, a] = KEYS[i - 1], [tb, b] = KEYS[i];
  const p = ease((t - ta) / (tb - ta));
  const m = Math.exp(Math.log(a.mpp) + (Math.log(b.mpp) - Math.log(a.mpp)) * p);
  const r = b.mpp / a.mpp;
  let k = p;
  if (r < 1 / 2.5) k = 1 - (m / a.mpp) * (1 - p);
  else if (r > 2.5) k = (m / b.mpp) * p;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, mpp: m, tilt: a.tilt + (b.tilt - a.tilt) * p };
};

// ---------------------------------------------------------------- routes
const cumOf = (r: Ring) => { const d = [0]; for (let i = 1; i < r.length; i++) d.push(d[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); return d; };
const FLEET = GEO.route_fleet, FCUM = cumOf(FLEET);
const SURV_R = GEO.route_survivors, SCUM = cumOf(SURV_R);
const alongR = (r: Ring, d: number[], f: number): [number, number] => {
  const L = d[d.length - 1] * clamp01(f);
  let i = 1;
  while (i < d.length - 1 && d[i] < L) i++;
  const q = (L - d[i - 1]) / Math.max(1, d[i] - d[i - 1]);
  return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * q, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * q];
};
const partPath = (c: Cam, r: Ring, d: number[], f: number) => {
  if (f <= 0) return '';
  const L = d[d.length - 1] * clamp01(f);
  const pts: number[][] = [];
  for (let i = 0; i < r.length && d[i] <= L; i++) pts.push(r[i]);
  pts.push(alongR(r, d, f));
  return pts.map(([x, y], i) => { const [bx, by] = B(c, x, y); return `${i ? 'L' : 'M'}${bx.toFixed(1)},${by.toFixed(1)}`; }).join('');
};
const routeF = (t: number) => inOut((t - 23.85) / (25.6 - 23.85));
const survF = (t: number) => inOut((t - 28.05) / (29.3 - 28.05));

// ---------------------------------------------------------------- the board
const BoardLayer: React.FC<{ c: Cam; t: number }> = ({ c, t }) => {
  const night = 1 - clamp01((t - 20.9) / 0.7);
  const [mxp, myp] = BL(c, 37.62, 55.75);
  const wipe = easeOut((t - (T.isi + 0.02)) / 0.95);
  const wr = wipe * (14e6 / c.mpp);
  const ruO = 0.12 + 0.5 * clamp01((c.mpp - 160) / 500);
  const jpO = win(t, 25.0, 40, 0.5, 0.1);
  const fire = 1 - clamp01((t - 21.0) / 0.9);
  const fr = 260 * (110 / c.mpp) * (0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3));
  const fF = routeF(t), sF = survF(t);
  const sw = (px: number) => px;  // board px ≈ screen px at these tilts
  return (
    <Board c={c}>
      <div style={{ position: 'absolute', inset: 0, filter: `brightness(${1 - 0.3 * night}) saturate(${1 - 0.35 * night})` }}>
        <Plates c={c} />
        <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0, mixBlendMode: 'hard-light' }}>
          <defs><clipPath id="ru05wipe"><circle cx={mxp} cy={myp} r={wr} /></clipPath></defs>
          {/* one group, one opacity: where 1812 and 1904 overlap the red does not double */}
          <g opacity={ruO}>
            <path d={pathOf(c, GEO.russia1812)} fill={COL.russia} />
            <g clipPath="url(#ru05wipe)"><path d={pathOf(c, GEO.russia1905)} fill={COL.russia} /></g>
          </g>
          {jpO > 0 && <path d={pathOf(c, GEO.japan1905)} fill="#F4F5F6" opacity={0.45 * jpO} />}
        </svg>
        <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0 }}>
          <path d={pathOf(c, GEO.russia1812)} fill="none" stroke="#fff" strokeOpacity={0.85 * (1 - wipe)} strokeWidth={3} />
          <g clipPath="url(#ru05wipe)"><path d={pathOf(c, GEO.russia1905)} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={3} /></g>
          {jpO > 0 && <path d={pathOf(c, GEO.japan1905)} fill="none" stroke="#fff" strokeOpacity={0.9 * jpO} strokeWidth={2.5} />}
          {fF > 0 && (
            <>
              <path d={partPath(c, FLEET, FCUM, fF)} fill="none" stroke={COL.ink} strokeOpacity={0.7} strokeWidth={sw(13)} strokeLinecap="round" strokeLinejoin="round" />
              <path d={partPath(c, FLEET, FCUM, fF)} fill="none" stroke={COL.russia} strokeWidth={sw(7)} strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 6px rgba(215,38,61,0.9))' }} />
            </>
          )}
          {sF > 0 && <path d={partPath(c, SURV_R, SCUM, sF)} fill="none" stroke={COL.gold} strokeWidth={sw(5)} strokeDasharray="14 10" strokeLinecap="round" />}
        </svg>
      </div>
      <div style={{ position: 'absolute', inset: 0, background: '#1b2c58', opacity: 0.38 * night, mixBlendMode: 'multiply' }} />
      {fire > 0 && (
        <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          <defs>
            <radialGradient id="fireg3"><stop offset="0" stopColor="#ffd27a" stopOpacity={0.95} /><stop offset="0.35" stopColor="#ff7a1a" stopOpacity={0.8} /><stop offset="1" stopColor="#ff3a00" stopOpacity={0} /></radialGradient>
          </defs>
          <circle cx={mxp} cy={myp} r={fr} fill="url(#fireg3)" opacity={fire} />
        </svg>
      )}
    </Board>
  );
};

// ---------------------------------------------------------------- ship tokens
const SHIP = { ru: { src: 'russia/img/ship_ru.png', asp: 1400 / 688 }, jp: { src: 'russia/img/ship_jp.png', asp: 1400 / 722 } };
const N = 38, SURV = [7, 21, 30];

/** one token standing on the board: a cut-out ship with a soft contact shadow; it can sink below its waterline */
const ShipTok: React.FC<{ x: number; y: number; h: number; kind: 'ru' | 'jp'; flip: boolean; o: number; pop?: number; sink?: number; glow?: number; i: number }> = ({ x, y, h, kind, flip, o, pop = 1, sink = 0, glow = 0, i }) => {
  if (o <= 0.01 || pop <= 0.01) return null;
  const s = SHIP[kind], hh = h * back(pop), w = hh * s.asp;
  const roll = (rnd(i + 70) > 0.5 ? 1 : -1) * 12 * sink;
  return (
    <>
      <div style={{ position: 'absolute', left: x - w * 0.42, top: y - hh * 0.08, width: w * 0.84, height: hh * 0.16, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.6), transparent)', opacity: o * (1 - sink) }} />
      {sink > 0 && sink < 1 && (
        <div style={{ position: 'absolute', left: x - w * (0.3 + 0.5 * sink), top: y - hh * (0.06 + 0.1 * sink), width: w * (0.6 + sink), height: hh * (0.12 + 0.2 * sink), borderRadius: '50%', border: '2px solid rgba(255,255,255,0.8)', opacity: o * (1 - sink) }} />
      )}
      {/* the waterline is the box's bottom edge: a sinking ship slides down out of it */}
      <div style={{ position: 'absolute', left: x - w / 2, top: y - hh, width: w, height: hh, overflow: 'hidden', opacity: o }}>
        <Img src={staticFile(s.src)} style={{ position: 'absolute', left: 0, top: 0, width: w, height: hh, transform: `translateY(${sink * hh * 0.95}px) rotate(${roll}deg) scaleX(${flip ? -1 : 1})`, transformOrigin: '50% 100%',
          filter: `brightness(${1 + 0.15 - 0.6 * sink}) drop-shadow(0 0 1.4px rgba(255,255,255,0.95))${glow > 0 ? ` drop-shadow(0 0 ${3 + 6 * glow}px rgba(255,210,63,${0.95 * glow}))` : ''}` }} />
      </div>
    </>
  );
};

/** the fleet in two columns; positions are laid out on screen around a board point, so it reads at any zoom */
const fleetPos = (c: Cam, lon: number, lat: number, head: number, sp: number, i: number) => {
  const p = projLL(c, lon, lat);
  const a = (head * Math.PI) / 180, ux = Math.cos(a), uy = -Math.sin(a);
  const row = i % 4, col = Math.floor(i / 4);
  const along = (col - 4.5 + (row % 2) * 0.5) * sp * (1 + 0.08 * (rnd(i + 11) - 0.5)), across = (row - 1.5) * sp * 0.5;
  return { x: p.x + along * ux - across * uy, y: p.y + along * uy + across * ux * 0.62, s: p.s };
};
/** the Japanese line, one column to the east of the Russian fleet */
const jpPos = (c: Cam, i: number) => {
  const p = projLL(c, 130.95, 35.05);
  const a = (40 * Math.PI) / 180;
  return { x: p.x + (i - 3) * 64 * Math.cos(a) + 90, y: p.y - (i - 3) * 64 * Math.sin(a) + 80 };
};

const Fleets: React.FC<{ c: Cam; t: number }> = ({ c, t }) => {
  const out: React.ReactNode[] = [];
  // (1) off Libau, heading out west; at "aadhi duniya" they close up into one flotilla
  const libO = clamp01((t - T.adtees + 0.05) / 0.1) * (1 - clamp01((t - 24.25) / 0.12));
  if (libO > 0) {
    const g = inOut((t - 23.85) / 0.4);
    const head = proj(c, ...alongR(FLEET, FCUM, routeF(t)));
    for (let i = 0; i < N; i++) {
      const q = fleetPos(c, 19.2, 56.05, 180, 80, i);
      const pop = clamp01((t - (T.adtees + rnd(i + 3) * 0.6)) / 0.22);
      out.push(<ShipTok key={`l${i}`} i={i} kind="ru" flip x={q.x + (head.x - q.x) * g} y={q.y + (head.y - q.y) * g} h={38 + 8 * g * (i === 0 ? 1 : 0)} o={libO * (i === 0 ? 1 : 1 - g)} pop={pop} />);
    }
  }
  // (2) the flotilla on the long route: one token with the count on it
  const fo = win(t, 24.15, 25.62, 0.12, 0.12);
  if (fo > 0) {
    const p = proj(c, ...alongR(FLEET, FCUM, routeF(t)));
    const p2 = proj(c, ...alongR(FLEET, FCUM, Math.min(1, routeF(t) + 0.01)));
    out.push(<ShipTok key="flot" i={0} kind="ru" flip={p2.x < p.x - 0.5} x={p.x} y={p.y} h={46} o={fo} />);
    out.push(
      <div key="flotn" style={{ position: 'absolute', left: p.x + 30, top: p.y - 86, padding: '2px 10px 0', borderRadius: 10, background: COL.russia, border: '2px solid #fff', fontFamily: NUM, fontSize: 26, color: '#fff', opacity: fo }}>38</div>,
    );
  }
  // (3) the Tsushima Strait: the fleet opens out into its columns, the Japanese line waits to the east
  const tsO = clamp01((t - 25.55) / 0.12);
  if (tsO > 0 && (t < CLIP0 + 0.15 || t > CLIP1 - 0.3)) {
    const un = inOut((t - 25.55) / 0.45);
    const late = t > CLIP1 - 0.3;
    const sp = late ? 54 : 58;
    const ctr = projLL(c, 130.3, 35.35);
    for (let i = 0; i < 7; i++) {
      const q = jpPos(c, i);
      out.push(<ShipTok key={`j${i}`} i={i + 90} kind="jp" flip x={q.x} y={q.y} h={late ? 26 : 30} o={tsO * (late ? 0.7 : 1)} pop={clamp01((t - 25.7 - i * 0.04) / 0.2)} />);
    }
    for (let i = 0; i < N; i++) {
      const q = fleetPos(c, 130.3, 35.35, 40, sp, i);
      const surv = SURV.indexOf(i);
      const s0 = 27.62 + rnd(i + 40) * 0.36;
      const sink = surv >= 0 ? 0 : clamp01((t - s0) / 0.34);
      let x = ctr.x + (q.x - ctr.x) * un, y = ctr.y + (q.y - ctr.y) * un;
      let glow = 0;
      if (surv >= 0) {
        glow = clamp01((t - 27.95) / 0.25);
        // the three close up and steam north on the survivors' line
        const f = survF(t);
        const a = proj(c, ...alongR(SURV_R, SCUM, f));
        const gx = a.x + (surv - 1) * 46, gy = a.y + (surv - 1) * 20;
        const k = clamp01((t - 28.0) / 0.4);
        x = x + (gx - x) * inOut(k); y = y + (gy - y) * inOut(k);
      }
      out.push(<ShipTok key={`r${i}`} i={i} kind="ru" flip={false} x={x} y={y} h={(late ? 28 : 30) + (surv >= 0 ? 10 * glow : 0)} o={tsO} sink={sink} glow={glow} />);
    }
  }
  return <>{out}</>;
};

/** gun flashes along the Japanese line, then the smoke that carries the map into the clip */
const Flashes: React.FC<{ c: Cam; t: number }> = ({ c, t }) => {
  if (t < 25.8 || t > 26.4) return null;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      {Array.from({ length: 7 }, (_, i) => {
        const q = jpPos(c, i);
        const ph = (t * 9 + rnd(i) * 3) % 1;
        return <circle key={i} cx={q.x - 14} cy={q.y - 10} r={6 + 22 * (1 - ph)} fill="#fff2c4" opacity={(1 - ph) * 0.9} style={{ filter: 'blur(3px)' }} />;
      })}
    </svg>
  );
};

/** rolling smoke that fills the frame and clears (the in/out of every clip in this scene) */
const Smoke: React.FC<{ t: number; t0: number; peak: number; t1: number; col: string; seed: number; rise?: number; max?: number }> = ({ t, t0, peak, t1, col, seed, rise = 1, max = 1 }) => {
  if (t < t0 || t > t1) return null;
  const cover = max * (t < peak ? inOut((t - t0) / (peak - t0)) : 1 - inOut((t - peak) / (t1 - peak)));
  const age = (t - t0) / (t1 - t0);
  const id = `smk${seed}`;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          {[0, 1, 2].map((k) => (
            <radialGradient key={k} id={`${id}${k}`}>
              <stop offset="0" stopColor={col} stopOpacity={1} />
              <stop offset="0.55" stopColor={col} stopOpacity={0.75} />
              <stop offset="1" stopColor={col} stopOpacity={0} />
            </radialGradient>
          ))}
        </defs>
        {Array.from({ length: 44 }, (_, i) => {
          const x = rnd(i + seed) * (W + 400) - 200, y0 = H * (0.2 + 1.0 * rnd(i + seed + 5)) + (1 - cover) * 380 * rise;
          const y = y0 - age * 420 * rise * (0.5 + rnd(i + seed + 9));
          const r = (180 + 300 * rnd(i + seed + 2)) * (0.45 + 0.9 * cover) * (1 + 0.3 * age);
          const tone = 0.75 + 0.45 * rnd(i + seed + 6);
          return <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}${i % 3})`} opacity={clamp01(cover * 1.6 - rnd(i + seed + 4) * 0.5)} style={{ filter: `brightness(${tone})` }} />;
        })}
      </svg>
      <AbsoluteFill style={{ background: col, opacity: 0.92 * clamp01((cover - 0.8) / 0.2) }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the counter (38 → 3) and the km line
const Counter: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, T.adtees + 0.05, CLIP0 - 0.05, 0.2, 0.15) + win(t, CLIP1 - 0.05, 40, 0.2, 0.1);
  if (o <= 0) return null;
  const sunk = Array.from({ length: N }, (_, i) => (SURV.includes(i) ? 0 : t > 27.62 + rnd(i + 40) * 0.36 + 0.17 ? 1 : 0)).reduce((a: number, b: number) => a + b, 0);
  const n = N - sunk;
  const three = n === 3;
  const pulse = three ? 1 + 0.12 * Math.max(0, 1 - Math.abs(t - T.teen - 0.1) / 0.25) : 1;
  const pop = back(clamp01((t - T.adtees) / 0.3));
  const km = Math.round((33000 * routeF(t)) / 100) * 100;
  const kmO = win(t, 23.85, 25.7, 0.2, 0.25);
  return (
    <div style={{ position: 'absolute', right: 56, top: 54, opacity: Math.min(1, o), transform: `scale(${(t < 24 ? pop : 1) * pulse})`, transformOrigin: '100% 0%', textAlign: 'right' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', padding: '10px 26px 6px', borderRadius: 18, background: 'rgba(12,14,18,0.86)', border: `2px solid ${three ? COL.gold : 'rgba(255,255,255,0.18)'}`, boxShadow: three ? '0 0 30px rgba(255,210,63,0.45)' : '0 8px 30px rgba(0,0,0,0.5)' }}>
        {three && <span style={{ fontFamily: NUM, fontSize: 54, color: 'rgba(255,255,255,0.45)', textDecoration: 'line-through', textDecorationColor: COL.russia, textDecorationThickness: 6, marginRight: 20 }}>38</span>}
        <span style={{ fontFamily: NUM, fontSize: 104, lineHeight: 1, color: three ? COL.gold : '#fff' }}>{n}</span>
        <span style={{ marginLeft: 16, textAlign: 'left' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, lineHeight: 1, color: '#fff' }}>जहाज़</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>{three ? 'REACHED VLADIVOSTOK' : 'SHIPS'}</div>
        </span>
      </div>
      {kmO > 0 && (
        <div style={{ marginTop: 12, opacity: kmO, fontFamily: NUM, fontSize: 40, color: '#fff', textShadow: '0 2px 10px #000' }}>
          ≈ {km.toLocaleString('en-US')} <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 32 }}>किमी</span>
        </div>
      )}
    </div>
  );
};

/** the year tag rolling 1812 → 1904, then 1904 → 1905 at the battle */
const Year: React.FC<{ t: number }> = ({ t }) => {
  const v = t < 25.6 ? 1812 + (1904 - 1812) * easeOut((t - 20.8) / 0.8) : 1904 + easeOut((t - 25.7) / 0.3);
  const shown = Math.floor(v + 1e-6), frac = v - shown;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 26px 4px', borderRadius: 40, background: 'rgba(12,14,18,0.82)', border: '1.5px solid rgba(255,255,255,0.18)', fontFamily: NUM, fontSize: 40, letterSpacing: 2, color: COL.gold, boxShadow: '0 6px 24px rgba(0,0,0,0.5)' }}>
        <span style={{ display: 'inline-block', height: 48, overflow: 'hidden', position: 'relative', width: 92 }}>
          <span style={{ position: 'absolute', left: 0, right: 0, top: -frac * 48 }}>
            <div style={{ height: 48, lineHeight: '48px' }}>{shown}</div>
            <div style={{ height: 48, lineHeight: '48px' }}>{shown + 1}</div>
          </span>
        </span>
      </span>
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (o > 0 ? <div style={{ position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: 9, background: '#fff', border: `3px solid ${COL.ink}`, opacity: o }} /> : null);

export const S03: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S03_T0 + f / fps;
  const c = camAt(t);
  const clipFull = t > CLIP0 + 0.15 && t < CLIP1 - 0.3;
  const P = (lon: number, lat: number) => projLL(c, lon, lat);
  const ru = P(44, 60.5), lib = P(21.01, 56.51), cape = P(20, -38.5), jp = P(140, 38.5), ts = P(128.2, 35.6), vl = P(131.89, 43.12);
  const libO = win(t, 22.35, 23.95, 0.25, 0.3), vlO = win(t, 27.7, 40, 0.3, 0.1);
  const aiO = Math.max(win(t, 0, 21.15, 0.01, 0.25), win(t, T.adtees, 40, 0.25, 0.1));
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      {!clipFull && (
        <AbsoluteFill>
          <BoardLayer c={c} t={t} />
          <AbsoluteFill style={{ opacity: clamp01((c.tilt - 32) / 22), background: 'linear-gradient(180deg, rgba(14,18,24,0.96) 0%, rgba(14,18,24,0.55) 16%, rgba(14,18,24,0) 34%)' }} />
          <Fleets c={c} t={t} />
          <Flashes c={c} t={t} />
          <Label x={ru.x} y={ru.y} hi="रूसी साम्राज्य" en="RUSSIAN EMPIRE, 1904" size={50} o={win(t, 21.9, 23.75, 0.35, 0.35)} />
          <Dot x={lib.x} y={lib.y} o={libO} />
          <Label x={lib.x + 22} y={lib.y - 34} hi="लिबाउ" en="LIBAU · OCTOBER 1904" size={40} anchor="l" o={libO} />
          <Label x={cape.x} y={cape.y} hi="केप ऑफ़ गुड होप" en="CAPE OF GOOD HOPE" size={30} o={win(t, 24.75, 25.5, 0.25, 0.25)} />
          <Label x={jp.x} y={jp.y} hi="जापान" en="JAPAN" size={40} o={win(t, 25.05, 25.75, 0.3, 0.2)} />
          <Label x={ts.x - 40} y={ts.y + 70} hi="त्सुशिमा" en="TSUSHIMA STRAIT · 27 MAY 1905" size={44} o={win(t, 25.85, 26.3, 0.2, 0.15) + win(t, 27.55, 28.3, 0.2, 0.3)} />
          <Dot x={vl.x} y={vl.y} o={vlO} />
          <Label x={vl.x + 22} y={vl.y - 32} hi="व्लादिवोस्तोक" en="VLADIVOSTOK" size={40} anchor="l" o={vlO} />
        </AbsoluteFill>
      )}
      {/* burning Moscow (scene 2's last shot) until its smoke takes over */}
      {t < 21.2 && (
        <AbsoluteFill style={{ opacity: 1 - clamp01((t - 20.98) / 0.2) }}>
          <AbsoluteFill style={{ transform: 'scale(1.04)' }}>
            <OffthreadVideo src={staticFile('russia/veo/moscow_fire.mp4')} muted startFrom={13} style={{ width: W, height: H }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,0.5) 100%)' }} />
        </AbsoluteFill>
      )}
      <Smoke t={t} t0={20.68} peak={21.0} t1={21.5} col="#1d1813" seed={3} />
      {/* the battle */}
      {t > CLIP0 && t < CLIP1 && (
        <Sequence from={Math.round((CLIP0 - S03_T0) * 30)} layout="none">
          <AbsoluteFill style={{ opacity: clamp01((t - CLIP0) / 0.12) * (1 - clamp01((t - CLIP1 + 0.18) / 0.18)), transform: `scale(${1.04 + 0.03 * clamp01((t - CLIP0) / 1.5)})` }}>
            <OffthreadVideo src={staticFile('russia/veo/V01.mp4')} muted startFrom={120} style={{ width: W, height: H }} />
            <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,0.5) 100%)' }} />
          </AbsoluteFill>
        </Sequence>
      )}
      <Smoke t={t} t0={25.9} peak={26.14} t1={26.48} col="#b9b5ad" seed={41} rise={0.5} max={0.78} />
      <Smoke t={t} t0={27.18} peak={27.48} t1={27.9} col="#141313" seed={77} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none' }} />
      <Counter t={t} />
      <Year t={t} />
      <AiTag o={aiO} text={t < 21.2 || (t > CLIP0 && t < CLIP1 - 0.1) ? 'VIDEO' : 'IMAGE'} />
      <Credit text="Map: Sentinel-2 cloudless 2024 by EOX (CC BY 4.0) · Terrain: AWS/SRTM · Borders: Natural Earth; 1904–05 borders simplified · Ships: AI illustration · Moscow, Tsushima: AI video (Veo)" />
    </AbsoluteFill>
  );
};
