import React from 'react';
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import DIS from '../../public/russia/fx/dissolve.json';
import { CH, CW, Cam, FKey, GEO, H, W, BL, camFollow, pathOf, projLL } from './geo';
import { AiTag, COL, Credit, EN, HI, Label, NUM, YearTag, back, clamp01, easeOut, inOut, rnd, useFonts, win } from './Kit';
import { Board, Plates } from './Map';

/** Scene 1 (0:00–0:10.6): "Tumhe kisi ne nahi bataya ki Russia ne Bharat par hamle ke liye 22,000 Cossacks bheje the.
 * Barf se dhake steppe ke raaste, hazaaron kilometer door, Bharat ki taraf."
 * Live Veo shot → the picture blows apart into snow on "Bharat" → the same riders (green-screen Veo, keyed) stand on a
 * tilted board map → pull back like a game board → the route, the distance, and British India as it was in 1801 (the
 * East India Company's territories only; no modern border is drawn anywhere in this scene). */
export const S01_DUR = 11.0;
// word times on the 1.10x VO (from the word-timed transcript)
const T = { russia: 1.45, bharat: 2.16, hamle: 2.69, baais: 3.36, cossacks: 4.67, barf: 5.36, steppe: 6.55, door: 7.38, bharat2: 9.04, freeze: 10.1, end: 10.6 };

// the board camera
// the board camera follows the riders: [t, metres per board px, tilt, riders' screen x, y]
// prettier-ignore
const KEYS: FKey[] = [
  [2.0, 84, 64, 880, 900],
  [2.7, 92, 64, 870, 890],
  [4.5, 300, 60, 800, 760],
  [6.5, 900, 50, 660, 520],
  [8.7, 2600, 38, 540, 250],
  [10.6, 6500, 30, 470, 150],
  [11.0, 6580, 30, 468, 149],
];
/** the riders' ground point: from beyond the Volga toward Orenburg, then frozen */
const rider = (t: number) => {
  const p = clamp01((Math.min(t, T.freeze) - 2.0) / (T.freeze - 2.0));
  return [51.55 + 1.25 * p, 51.45 - 0.6 * p] as const;
};
const spriteH = (mpp: number) => Math.max(84, 780 * Math.pow(92 / mpp, 0.6));

// ---------------------------------------------------------------- live shot + dissolve
const DIS_N = (DIS as { frames: number }).frames;
const LiveShot: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.floor((t - T.bharat) * 30);
  if (k >= DIS_N) return null;
  const mask = k < 0 ? undefined : staticFile(`russia/fx/dissolve_${String(Math.min(DIS_N - 1, k)).padStart(2, '0')}.png`);
  return (
    <AbsoluteFill style={{ ...(mask ? { WebkitMaskImage: `url(${mask})`, WebkitMaskSize: '100% 100%', maskImage: `url(${mask})`, maskSize: '100% 100%' } : {}) }}>
      <AbsoluteFill style={{ transform: 'scale(1.04)', filter: 'contrast(1.07) saturate(0.82) brightness(0.93)' }}>
        <OffthreadVideo src={staticFile('russia/veo/cossacks_live.mp4')} muted style={{ width: W, height: H, objectFit: 'cover' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(120,150,190,0.10), rgba(10,20,40,0.12))', mixBlendMode: 'soft-light' }} />
    </AbsoluteFill>
  );
};
const Particles: React.FC<{ t: number }> = ({ t }) => {
  const f = (t - T.bharat) * 30;
  if (f < -1 || f > DIS_N + 40) return null;
  const P = (DIS as { particles: number[][] }).particles;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      {P.map(([x, y, fr, sz, vx, vy, j], i) => {
        const age = (f - fr) / 30;
        if (age < 0 || age > 1.3) return null;
        const px = x + vx * age + 60 * Math.sin(age * 6 + j * 9), py = y + vy * age + 120 * age * age;
        const o = (1 - age / 1.3) * (0.55 + 0.45 * j);
        return <ellipse key={i} cx={px} cy={py} rx={sz * (1.8 + age * 2)} ry={sz} fill="#eef4ff" opacity={o} />;
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- the board
const cut = (pts: number[][], f: number) => {
  // the first fraction f (by length) of a polyline
  if (f >= 1) return pts;
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let left = total * Math.max(0, f);
  const out = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (left >= seg[i]) { out.push(pts[i + 1]); left -= seg[i]; continue; }
    const q = left / seg[i];
    out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q]);
    break;
  }
  return out;
};
const toD = (c: Cam, pts: number[][]) => pts.map(([lon, lat], i) => { const [x, y] = BL(c, lon, lat); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join('');
/** where British India (the Company's 1801 territories) is aimed at: between Bengal and the districts ceded by Awadh */
const BI = [83.5, 25.6] as const;
const LL: Record<string, [number, number]> = { don: [40.1, 47.42], volga: [46.0, 51.5], orenburg: [55.1, 51.77], khiva: [60.36, 41.38], bukhara: [64.42, 39.77], indus: [72.23, 33.89] };

const BoardLayer: React.FC<{ c: Cam; t: number }> = ({ c, t }) => {
  const frost = clamp01((t - T.barf) / 1.2);
  // British India by 1914 (terracotta) first, then what the British held in 1801 (pink) lights up inside it
  const biP = easeOut((t - T.bharat2) / 0.6);
  const eicP = easeOut((t - T.bharat2 - 0.55) / 0.8);
  const ruP = clamp01((t - 2.3) / 0.6);
  const r = rider(t);
  const marchPts = [LL.don, LL.volga, [r[0], r[1]]];
  const plan = [LL.orenburg, LL.khiva, LL.bukhara, LL.indus];
  const mDraw = easeOut((t - T.steppe) / 0.9), pDraw = inOut((t - T.steppe - 0.4) / 1.6);
  // the Company's territory wipes in from Bengal's centre
  const [bx, by] = BL(c, 86.5, 24.0);
  const rad = eicP * 2600 * (3000 / c.mpp);
  return (
    <Board c={c}>
      <Plates c={c} />
      <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0, mixBlendMode: 'hard-light' }}>
        <defs><clipPath id="eicwipe"><circle cx={bx} cy={by} r={rad} /></clipPath></defs>
        <path d={pathOf(c, GEO.russia1801)} fill={COL.russia} opacity={0.78 * ruP} />
        <path d={pathOf(c, GEO.british_india1914)} fill={COL.bi1914} opacity={0.62 * biP} />
        <g clipPath="url(#eicwipe)">
          {Object.values(GEO.eic1801).map((rg, i) => <path key={i} d={pathOf(c, rg)} fill={COL.eic} opacity={0.92} />)}
        </g>
      </svg>
      <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0 }}>
        {Object.entries(GEO.rivers).map(([n, ls]) => <path key={n} d={pathOf(c, ls, false)} fill="none" stroke="rgba(190,214,240,0.32)" strokeWidth={2.4} />)}
        <path d={pathOf(c, GEO.russia1801)} fill="none" stroke="#fff" strokeOpacity={0.85 * ruP} strokeWidth={3} />
        <path d={pathOf(c, GEO.british_india1914)} fill="none" stroke="#F6D2B4" strokeOpacity={0.85 * biP} strokeWidth={3} />
        <g clipPath="url(#eicwipe)">
          {Object.values(GEO.eic1801).map((rg, i) => <path key={i} d={pathOf(c, rg)} fill="none" stroke="#fff" strokeWidth={3} style={{ filter: 'drop-shadow(0 0 7px rgba(230,111,160,0.95))' }} />)}
        </g>
        {mDraw > 0 && <path d={toD(c, cut(marchPts, mDraw))} fill="none" stroke={COL.russia} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />}
        {pDraw > 0 && <path d={toD(c, cut(plan, pDraw))} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="26 18" strokeLinecap="round" opacity={0.95} />}
        {pDraw > 0 && ['orenburg', 'khiva', 'bukhara'].map((k, i) => {
          const o = clamp01((pDraw - i * 0.3) / 0.1);
          const [x, y] = BL(c, LL[k][0], LL[k][1]);
          return <circle key={k} cx={x} cy={y} r={11} fill="#fff" stroke={COL.ink} strokeWidth={4} opacity={o} />;
        })}
      </svg>
      {/* frost on the board, then the fog of the far edge */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.1 + 0.26 * frost, backgroundImage: `url(${staticFile('russia/fx/frost.png')})`, backgroundSize: '1400px 1400px', mixBlendMode: 'screen' }} />
    </Board>
  );
};

// ---------------------------------------------------------------- the riders standing on the board
const Riders: React.FC<{ c: Cam; t: number }> = ({ c, t }) => {
  const r = rider(t);
  const p = projLL(c, r[0], r[1]);
  const hpx = spriteH(c.mpp) * p.s;
  const wpx = hpx * (16 / 9);
  const fade = clamp01((t - 3.55) / 0.25);          // close group → long column (a quick change, no double exposure)
  const frozen = t >= T.freeze;
  const grey = clamp01((t - T.freeze) / 0.35);
  const fFreeze = Math.round((T.freeze - 2.0) * 30);
  const vid = (src: string, ax: number, ay: number, o: number) => {
    if (o <= 0.001) return null;
    const v = <OffthreadVideo src={staticFile(src)} transparent muted style={{ width: '100%', height: '100%' }} />;
    return (
      <div style={{ position: 'absolute', left: p.x - ax * wpx, top: p.y - ay * hpx, width: wpx, height: hpx, opacity: o, filter: `grayscale(${grey}) brightness(${1 - 0.25 * grey}) contrast(1.05)` }}>
        {frozen ? <Freeze frame={fFreeze}>{v}</Freeze> : v}
      </div>
    );
  };
  return (
    <AbsoluteFill>
      {/* contact shadow */}
      <div style={{ position: 'absolute', left: p.x - wpx * 0.34, top: p.y - hpx * 0.05, width: wpx * 0.68, height: hpx * 0.12, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.55), transparent)', filter: 'blur(6px)' }} />
      <Sequence from={Math.round(2.0 * 30)} layout="none">{vid('russia/veo/cossacks_close.webm', 0.46, 0.86, 1 - fade)}</Sequence>
      <Sequence from={Math.round(2.0 * 30)} layout="none">{vid('russia/veo/cossacks_column.webm', 0.52, 0.84, fade)}</Sequence>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- screen overlays
const edgePoint = (fx: number, fy: number, tx: number, ty: number, inset = 110, dir?: [number, number]) => {
  // where the line from (fx,fy) toward (tx,ty) leaves the inset screen box (dir: use this direction instead, for
  // targets behind the virtual camera where the projection flips)
  if (!dir && tx > inset && tx < W - inset && ty > inset && ty < H - inset) return { x: tx, y: ty, on: true };
  const dx = dir ? dir[0] : tx - fx, dy = dir ? dir[1] : ty - fy;
  if (dir) { tx = fx + dx * 1e4; ty = fy + dy * 1e4; }
  let k = 1;
  const R_ = W - 300, B_ = H - 200;
  if (tx > R_) k = Math.min(k, (R_ - fx) / dx);
  if (tx < inset) k = Math.min(k, (inset - fx) / dx);
  if (ty > B_) k = Math.min(k, (B_ - fy) / dy);
  if (ty < inset) k = Math.min(k, (inset - fy) / dy);
  return { x: fx + dx * k, y: fy + dy * k, on: false };
};

const Overlays: React.FC<{ c: Cam; t: number }> = ({ c, t }) => {
  const r = rider(t);
  const rp = projLL(c, r[0], r[1]);
  const head = { x: rp.x, y: rp.y - spriteH(c.mpp) * rp.s * 0.62 };
  const ip = projLL(c, BI[0], BI[1]);
  // British India's direction on the flat board (robust even when it is behind the virtual camera)
  const [rbx, rby] = BL(c, r[0], r[1]), [ibx, iby] = BL(c, BI[0], BI[1]);
  const flatDir: [number, number] = [ibx - rbx, (iby - rby) * Math.cos((c.tilt * Math.PI) / 180)];
  const visible = ip.s > 0 && ip.s < 6 && ip.x > 110 && ip.x < W - 110 && ip.y > 110 && ip.y < H - 110;
  const ep = visible ? { x: ip.x, y: ip.y, on: true } : edgePoint(rp.x, rp.y, ip.x, ip.y, 110, flatDir);
  // the marker hands over to the planned route once the route line reaches the screen edge
  const mk = win(t, T.bharat + 0.2, T.steppe + 1.0, 0.35, 0.4);
  // the strike arrow
  const aP = easeOut((t - T.hamle) / 0.45), aO = win(t, T.hamle, 5.6, 0.05, 0.6);
  const ax0 = rp.x + 40, ay0 = rp.y - 20, cxp = (ax0 + ep.x) / 2 + 120, cyp = Math.min(ax0, ep.y) - 60;
  const bez = (u: number) => [(1 - u) ** 2 * ax0 + 2 * (1 - u) * u * cxp + u * u * ep.x, (1 - u) ** 2 * ay0 + 2 * (1 - u) * u * cyp + u * u * ep.y];
  const N = 40, arrowPts = Array.from({ length: N + 1 }, (_, i) => bez((i / N) * aP));
  const tip = arrowPts[arrowPts.length - 1], pre = arrowPts[Math.max(0, arrowPts.length - 3)];
  const ang = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]);
  const hit = clamp01((t - T.hamle - 0.45) / 0.5);
  // counter + label
  const cP = clamp01((t - T.baais) / 0.85);
  const num = Math.round(22000 * easeOut(cP) / 100) * 100;
  const cO = win(t, T.baais, 6.4, 0.15, 0.5);
  const kO = win(t, T.cossacks, 6.4, 0.25, 0.5);
  const smallO = clamp01((t - 6.3) / 0.5);
  // ruler
  const ruO = win(t, T.door, T.bharat2 + 0.6, 0.3, 0.5), ruP = easeOut((t - T.door) / 0.8);
  const rx1 = rp.x + (ep.x - rp.x) * ruP, ry1 = rp.y + (ep.y - rp.y) * ruP;
  // British India's labels
  const biO = easeOut((t - T.bharat2 - 0.25) / 0.5);
  const legO = easeOut((t - T.bharat2 - 0.75) / 0.4);
  const cityO = easeOut((t - T.bharat2 - 0.8) / 0.5);
  const bil = projLL(c, 81.5, 29.6);
  const towns: [string, string, number, number][] = [['कलकत्ता', 'CALCUTTA', 88.36, 22.57], ['मद्रास', 'MADRAS', 80.27, 13.08], ['बंबई', 'BOMBAY', 72.88, 19.08]];
  const ruL = projLL(c, 47.0, 55.2);
  const q = clamp01((t - T.freeze - 0.15) / 0.3);
  const cities: [string, string, number, number, number][] = [['ओरेनबर्ग', 'ORENBURG', 55.1, 51.77, 0], ['ख़ीवा', 'KHIVA', 60.36, 41.38, 0.3], ['बुख़ारा', 'BUKHARA', 64.42, 39.77, 0.6]];
  const pDraw = inOut((t - T.steppe - 0.4) / 1.6);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {aO > 0 && aP > 0 && (
          <g opacity={aO}>
            <path d={arrowPts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('')} fill="none" stroke={COL.russia} strokeWidth={16} strokeLinecap="round" style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.6))' }} />
            <polygon points="0,-24 40,0 0,24" fill={COL.russia} transform={`translate(${tip[0]},${tip[1]}) rotate(${(ang * 180) / Math.PI})`} />
          </g>
        )}
        {hit > 0 && hit < 1 && <circle cx={ep.x} cy={ep.y} r={30 + 140 * hit} fill="none" stroke={COL.russia} strokeWidth={10 * (1 - hit)} opacity={1 - hit} />}
        {ruO > 0 && (
          <g opacity={ruO}>
            <line x1={rp.x} y1={rp.y} x2={rx1} y2={ry1} stroke="#fff" strokeWidth={3} strokeDasharray="2 12" strokeLinecap="round" />
            {[0, 1].map((e) => { const x = e ? rx1 : rp.x, y = e ? ry1 : rp.y; const a = Math.atan2(ep.y - rp.y, ep.x - rp.x) + Math.PI / 2; return <line key={e} x1={x - 16 * Math.cos(a)} y1={y - 16 * Math.sin(a)} x2={x + 16 * Math.cos(a)} y2={y + 16 * Math.sin(a)} stroke="#fff" strokeWidth={4} />; })}
          </g>
        )}
      </svg>
      {/* Russia's name on the board */}
      <Label x={ruL.x} y={ruL.y} hi="रूसी साम्राज्य" en="RUSSIAN EMPIRE" size={50} o={win(t, 2.55, 6.6, 0.4, 0.5)} />
      {/* the target marker, a game-style pointer to British India while it is off screen */}
      {mk > 0 && !ep.on && (
        <div style={{ position: 'absolute', left: ep.x, top: ep.y, transform: `translate(-50%,-50%) scale(${back(clamp01((t - T.bharat - 0.2) / 0.35))})`, opacity: mk }}>
          <div style={{ padding: '10px 24px 8px', borderRadius: 14, background: 'rgba(12,14,18,0.86)', border: `3px solid ${COL.eic}`, textAlign: 'center', boxShadow: `0 0 24px ${COL.eic}88` }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, lineHeight: 1, color: '#fff' }}>ब्रिटिश इंडिया ➜</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: COL.eic, marginTop: 4 }}>BRITISH INDIA · 1801</div>
          </div>
        </div>
      )}
      {/* 22,000 and the riders' name */}
      {cO > 0 && (
        <div style={{ position: 'absolute', left: head.x + 40, top: head.y - 40, opacity: cO, transform: `scale(${0.9 + 0.1 * back(clamp01((t - T.baais) / 0.3))})`, transformOrigin: '0 50%' }}>
          <div style={{ fontFamily: NUM, fontSize: 96, lineHeight: 1, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,0.8)' }}>{num.toLocaleString('en-IN')}</div>
          <div style={{ opacity: kO, fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 2px 10px #000', marginTop: 2 }}>डॉन कोसैक्स <span style={{ fontFamily: EN, fontSize: 16, letterSpacing: 3, opacity: 0.85 }}>DON COSSACKS</span></div>
        </div>
      )}
      {smallO > 0 && (
        <div style={{ position: 'absolute', left: head.x, top: head.y - 22, transform: 'translate(-50%,-100%)', opacity: smallO * (1 - q * 0.2), padding: '6px 14px 4px', borderRadius: 10, background: 'rgba(12,14,18,0.82)', border: `2px solid ${COL.russia}`, whiteSpace: 'nowrap' }}>
          <span style={{ fontFamily: NUM, fontSize: 30, color: '#fff' }}>22,000</span>
          <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 24, color: '#fff', marginLeft: 10 }}>कोसैक्स</span>
        </div>
      )}
      {/* the planned route's stops */}
      {cities.map(([hi, en, lon, lat, d]) => { const p = projLL(c, lon, lat); return <Label key={en} x={p.x + 18} y={p.y - 34} hi={hi} en={en} size={30} anchor="l" o={clamp01((pDraw - d) / 0.12) * win(t, 0, 10.9, 0.1, 0.3)} />; })}
      <Label x={(projLL(c, 55.5, 44.2)).x} y={(projLL(c, 55.5, 44.2)).y} hi="योजना का रास्ता" en="THE PLANNED ROUTE, 1801" size={28} o={win(t, T.steppe + 1.0, 10.9, 0.4, 0.3) * 0.95} />
      {ruO > 0 && <Label x={(rp.x + rx1) / 2 + 30} y={(rp.y + ry1) / 2 - 40} hi="हज़ारों km" size={44} o={ruO * clamp01((t - T.door - 0.3) / 0.3)} />}
      {/* British India, 1801 (the Company's territories) */}
      <Label x={bil.x} y={bil.y} hi="ब्रिटिश इंडिया" en="BRITISH INDIA" size={54} col="#fff" o={biO} />
      {/* the legend: the two colours */}
      {legO > 0 && (
        <div style={{ position: 'absolute', left: 36, bottom: 62, opacity: legO, transform: `translateY(${(1 - legO) * 12}px)`, padding: '14px 20px 12px', borderRadius: 14, background: 'rgba(12,14,18,0.86)', border: '1.5px solid rgba(255,255,255,0.14)' }}>
          {([[COL.eic, '1801 में अंग्रेज़ों के पास', 'HELD BY THE EAST INDIA COMPANY, 1801'], [COL.bi1914, 'बाद का पूरा ब्रिटिश इंडिया', 'BRITISH INDIA AS IT LATER BECAME (BY 1914)']] as const).map(([col, hi, en], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', marginTop: i ? 10 : 0 }}>
              <div style={{ width: 34, height: 22, borderRadius: 5, background: col, border: '2px solid rgba(255,255,255,0.85)', marginRight: 14 }} />
              <div>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, lineHeight: 1.05, color: '#fff' }}>{hi}</div>
                <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 1.6, color: 'rgba(255,255,255,0.75)' }}>{en}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      {towns.map(([hi, en, lon, lat]) => { const p = projLL(c, lon, lat); return (
        <React.Fragment key={en}>
          <div style={{ position: 'absolute', left: p.x - 7, top: p.y - 7, width: 14, height: 14, borderRadius: 7, background: '#fff', border: `3px solid ${COL.ink}`, opacity: cityO }} />
          <Label x={p.x + 16} y={p.y} hi={hi} en={en} size={26} anchor="l" o={cityO} />
        </React.Fragment>
      ); })}
      {/* the freeze: a question pin over the riders */}
      {q > 0 && (
        <div style={{ position: 'absolute', left: rp.x - 120, top: rp.y - 10, transform: `translate(-50%,-50%) scale(${back(q)})` }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: '#fff', color: COL.ink, fontFamily: NUM, fontSize: 48, lineHeight: '70px', textAlign: 'center', boxShadow: '0 6px 24px rgba(0,0,0,0.6)' }}>?</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Snow: React.FC<{ t: number; amt: number }> = ({ t, amt }) => {
  if (amt <= 0) return null;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 260 }, (_, i) => {
        const z = rnd(i * 3 + 1), sp = 160 + 520 * z;
        const x = ((rnd(i) * (W + 400) + t * sp * 1.6) % (W + 400)) - 200;
        const y = ((rnd(i * 7 + 2) * (H + 200) + t * sp * 0.55 + 40 * Math.sin(t * 2 + i)) % (H + 200)) - 100;
        const s = 1 + 4.5 * z * z;
        return <ellipse key={i} cx={x} cy={y} rx={s * 1.9} ry={s} fill="#f2f6ff" opacity={amt * (0.25 + 0.6 * z)} style={z > 0.85 ? { filter: 'blur(2px)' } : undefined} />;
      })}
    </svg>
  );
};

/** the board camera on scene 1's last frame (10.6 s), where scene 2 picks up */
export const S01_END_CAM = (): Cam => { const r = rider(10.6); return camFollow(KEYS, 10.6, r[0], r[1]); };

export const S01: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const rr = rider(t);
  const c = camFollow(KEYS, t, rr[0], rr[1]);
  const onBoard = t >= T.bharat - 0.05;
  const snow = clamp01((t - T.bharat) / 0.6) * 0.35 + clamp01((t - T.barf) / 0.8) * 0.65;
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      {onBoard && (
        <>
          <BoardLayer c={c} t={t} />
          {/* the board's far edge melts into cold fog */}
          <AbsoluteFill style={{ opacity: clamp01((c.tilt - 32) / 22), background: 'linear-gradient(180deg, rgba(14,18,24,0.96) 0%, rgba(14,18,24,0.55) 16%, rgba(14,18,24,0) 34%)' }} />
          <Riders c={c} t={t} />
          <Overlays c={c} t={t} />
        </>
      )}
      <Snow t={t} amt={snow * (onBoard ? 1 : 0)} />
      <LiveShot t={t} />
      <Particles t={t} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none' }} />
      <YearTag t={t} year="1801" t0={0.15} />
      <AiTag />
      <Credit o={clamp01((t - 2.8) / 0.5)} text="Map: Sentinel-2 cloudless 2024 by EOX (CC BY 4.0) · Terrain: AWS/SRTM · Borders: Natural Earth; 1801 borders simplified · Riders: AI video (Veo)" />
    </AbsoluteFill>
  );
};
