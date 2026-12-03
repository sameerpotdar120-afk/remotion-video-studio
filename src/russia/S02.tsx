import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CH, CW, Cam, GEO, H, W, BL, mx, my, pathOf, projLL } from './geo';
import { AiTag, COL, Credit, EN, HI, Label, NUM, back, clamp01, easeOut, inOut, rnd, useFonts, win } from './Kit';
import { Board, Plates } from './Map';
import { S01_END_CAM } from './S01';

/** Scene 2 (0:10.6–0:20.6): "Usi Russia me, Napoleon, jisse poora Europe kaanpta tha, Moscow tak pahuncha. Aur jis raat
 * wo Moscow me ghusa, usi raat se Moscow jalne laga."
 * Whip west off scene 1's board → dive into France → a 2.5D Napoleon shot built from the creator's GPT layers → it folds
 * back down into the board at Paris → Napoleon's 1812 Europe spreads in violet and the board trembles → the arrow and the
 * French column cross to Moscow → night falls on the board → fire on the map → the Veo morph → burning Moscow.
 * Every move into an image or a clip goes through the map (creator, Dec 2). Times are absolute (VO 1.10x). */
export const S02_T0 = 10.6, S02_T1 = 20.6;
export const S02_DUR = S02_T1 - S02_T0;
const T = { russia: 10.93, napoleon: 11.71, jisse: 12.27, kaanpta: 13.67, moscow: 14.2, aur: 15.4, raat: 16.05, ghusa: 17.16, usi: 17.51, moscow2: 18.71, jalne: 19.36 };

// ---------------------------------------------------------------- the board camera
type CK = [number, Cam];
const K = (t: number, lon: number, lat: number, mpp: number, tilt: number): CK => [t, { x: mx(lon), y: my(lat), mpp, tilt }];
const S1 = S01_END_CAM();
// prettier-ignore
const KEYS: CK[] = [
  [10.6, S1],
  K(11.25, 8.0, 49.0, 1400, 42),       // whip west to France
  K(11.8, 2.35, 48.55, 170, 60),       // dive into Paris (the Napoleon shot comes up through the dust)
  K(13.05, 14.0, 50.5, 2300, 36),      // (behind the shot) back out over Europe
  K(13.4, 14.0, 50.5, 2300, 36),
  K(14.2, 16.0, 51.5, 2500, 37),
  K(15.4, 29.0, 54.0, 1700, 42),       // east with the arrow
  K(17.2, 37.55, 55.62, 170, 58),      // dive onto Moscow as night falls
  K(18.7, 37.6, 55.70, 110, 60),
  K(19.6, 37.62, 55.73, 60, 64),
];
const ease = (x: number) => { const v = clamp01(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const camAt = (t: number): Cam => {
  let i = 1;
  while (i < KEYS.length - 1 && t > KEYS[i][0]) i++;
  const [ta, a] = KEYS[i - 1], [tb, b] = KEYS[i];
  const p = ease((t - ta) / (tb - ta));
  return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, mpp: Math.exp(Math.log(a.mpp) + (Math.log(b.mpp) - Math.log(a.mpp)) * p), tilt: a.tilt + (b.tilt - a.tilt) * p };
};

// ---------------------------------------------------------------- the route to Moscow
export const ROUTE: [number, number][] = [[23.9, 54.9], [27.6, 54.4], [32.05, 54.78], [35.82, 55.52], [37.62, 55.75]];
const along = (f: number): [number, number] => {
  const seg = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]));
  let left = seg.reduce((a, b) => a + b, 0) * clamp01(f);
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i]) { const q = left / seg[i]; return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * q, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * q]; }
    left -= seg[i];
  }
  return ROUTE[ROUTE.length - 1];
};
const routeCut = (f: number) => { const out: [number, number][] = [ROUTE[0]]; const n = 60; for (let i = 1; i <= n; i++) out.push(along((i / n) * f)); return out; };
const colPos = (t: number) => along(inOut((t - 14.4) / (T.ghusa - 14.4)));
export const spriteH = (mpp: number) => Math.min(330, Math.max(84, 780 * Math.pow(92 / mpp, 0.6)));

const VIOLET = '#7A4FE0', LILAC = '#B9A2F2';

const BoardLayer: React.FC<{ c: Cam; t: number }> = ({ c, t }) => {
  const [px, py] = BL(c, 2.35, 48.86);
  const spread = easeOut((t - 13.2) / 0.85);
  const rad = spread * 3600 * (2300 / c.mpp);
  const night = clamp01((t - T.aur) / 1.2);
  const aDraw = easeOut((t - T.moscow) / 1.1);
  const fire = clamp01((t - T.usi) / 1.2), fire2 = clamp01((t - T.moscow2) / 0.9);
  const [fx, fy] = BL(c, 37.62, 55.75);
  const fr = (35 + 160 * fire + 520 * fire2) * (110 / c.mpp);
  const flick = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3);
  const d = routeCut(aDraw).map(([lo, la], i) => { const [x, y] = BL(c, lo, la); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join('');
  return (
    <Board c={c}>
      <div style={{ position: 'absolute', inset: 0, filter: `brightness(${1 - 0.3 * night}) saturate(${1 - 0.35 * night})` }}>
        <Plates c={c} />
        <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0, mixBlendMode: 'hard-light' }}>
          <defs><clipPath id="napwipe"><circle cx={px} cy={py} r={rad} /></clipPath></defs>
          {/* up close over Moscow the red fades so the city's streets show under the fire */}
          <path d={pathOf(c, GEO.russia1812)} fill={COL.russia} opacity={0.12 + 0.66 * clamp01((c.mpp - 160) / 500)} />
          <g clipPath="url(#napwipe)">
            <path d={pathOf(c, GEO.fr_allies1812)} fill={LILAC} opacity={0.75} />
            <path d={pathOf(c, GEO.fr_empire1812)} fill={VIOLET} opacity={0.9} />
          </g>
        </svg>
        <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0 }}>
          <path d={pathOf(c, GEO.russia1812)} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={3} />
          <g clipPath="url(#napwipe)">
            <path d={pathOf(c, GEO.fr_allies1812)} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={2} />
            <path d={pathOf(c, GEO.fr_empire1812)} fill="none" stroke="#fff" strokeWidth={3} />
          </g>
          {aDraw > 0 && <path d={d} fill="none" stroke={VIOLET} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} style={{ filter: 'drop-shadow(0 0 8px rgba(122,79,224,0.9))' }} />}
        </svg>
      </div>
      {/* night: a cold blue wash over the whole board */}
      <div style={{ position: 'absolute', inset: 0, background: '#1b2c58', opacity: 0.38 * night, mixBlendMode: 'multiply' }} />
      {/* the fire on the map: glow on the board, flickering */}
      {fire > 0 && (
        <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          <defs>
            <radialGradient id="fireg"><stop offset="0" stopColor="#ffd27a" stopOpacity={0.95} /><stop offset="0.35" stopColor="#ff7a1a" stopOpacity={0.8} /><stop offset="1" stopColor="#ff3a00" stopOpacity={0} /></radialGradient>
          </defs>
          <circle cx={fx} cy={fy} r={fr * flick} fill="url(#fireg)" />
          {Array.from({ length: 26 }, (_, i) => {
            const a = rnd(i) * Math.PI * 2, rr = fr * (0.2 + 0.9 * rnd(i + 9)) * clamp01(fire * 1.2 + fire2 - rnd(i + 3) * 0.6);
            return <circle key={i} cx={fx + Math.cos(a) * rr} cy={fy + Math.sin(a) * rr * 0.8} r={fr * 0.22 * (0.6 + 0.4 * Math.sin(t * 17 + i))} fill="url(#fireg)" opacity={0.8} />;
          })}
        </svg>
      )}
    </Board>
  );
};

// ---------------------------------------------------------------- tokens standing on the board
export const Token: React.FC<{ c: Cam; lon: number; lat: number; src: string; video?: boolean; ax: number; ay: number; o: number; hpx: number; asp: number; startFrom?: number }> = ({ c, lon, lat, src, video, ax, ay, o, hpx, asp, startFrom = 0 }) => {
  if (o <= 0.001) return null;
  const p = projLL(c, lon, lat);
  if (p.s <= 0) return null;
  const h = hpx * p.s, w = h * asp;
  return (
    <>
      <div style={{ position: 'absolute', left: p.x - w * 0.3, top: p.y - h * 0.04, width: w * 0.6, height: h * 0.1, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.55), transparent)', filter: 'blur(5px)', opacity: o }} />
      <div style={{ position: 'absolute', left: p.x - ax * w, top: p.y - ay * h, width: w, height: h, opacity: o }}>
        {video ? <OffthreadVideo src={staticFile(src)} transparent muted startFrom={startFrom} style={{ width: '100%', height: '100%' }} /> : <Img src={staticFile(src)} style={{ width: '100%', height: '100%' }} />}
      </div>
    </>
  );
};

// ---------------------------------------------------------------- the 2.5D Napoleon shot (the creator's GPT layers)
const NAP0 = 11.62, NAP1 = 13.12;
const NapoleonShot: React.FC<{ t: number; cP: { x: number; y: number }; tilt: number }> = ({ t, cP, tilt }) => {
  if (t < NAP0 || t > NAP1 + 0.45) return null;
  const u = clamp01((t - NAP0) / (NAP1 - NAP0 + 0.45));
  const tr = (k: number) => -k * (u + 0.35 * easeOut(u * 3));              // a quick first move, then a steady truck
  const fin = clamp01((t - NAP0) / 0.28);
  // the way out: the picture folds down into the board at Paris
  const out = inOut((t - NAP1) / 0.42);
  const sc = 1 - 0.9 * out, rx = tilt * out;
  const ox = (cP.x - W / 2) * out, oy = (cP.y - H / 2) * out;
  const word = (t0: number) => ({ opacity: clamp01((t - t0) / 0.22), filter: `blur(${(1 - clamp01((t - t0) / 0.22)) * 10}px)` });
  return (
    <AbsoluteFill style={{ opacity: fin * (1 - clamp01((t - NAP1 - 0.3) / 0.15)), transform: `translate(${ox}px, ${oy}px) perspective(1700px) rotateX(${rx}deg) scale(${sc})`, transformOrigin: '50% 100%' }}>
      <AbsoluteFill style={{ overflow: 'hidden', transform: `scale(${1 + 0.05 * u})` }}>
        <Img src={staticFile('russia/img/NP04.jpg')} style={{ position: 'absolute', left: -160 + tr(110), top: -70, width: 1920 * 1.2, height: 1080 * 1.2 }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(255,190,120,0.10), rgba(120,60,20,0.18))', mixBlendMode: 'soft-light' }} />
        {/* the officers, behind and to the right, a little hazy */}
        <Img src={staticFile('russia/img/NP03.png')} style={{ position: 'absolute', left: 980 + tr(190), top: 352, width: 3846 * 0.252, height: 2164 * 0.252, filter: 'blur(1.1px) brightness(0.9) saturate(0.88)' }} />
        <AbsoluteFill style={{ background: 'linear-gradient(0deg, rgba(240,170,100,0.16), transparent 60%)' }} />
        {/* Napoleon */}
        <Img src={staticFile('russia/img/NP02.png')} style={{ position: 'absolute', left: -170 + tr(320), top: 120, width: 3846 * 0.4286, height: 2164 * 0.4286 }} />
        {/* the ridge, nearest and out of focus */}
        <Img src={staticFile('russia/img/NP05.png')} style={{ position: 'absolute', left: -180 + tr(560), top: 10, width: 3846 * 0.64, height: 2164 * 0.64, filter: 'blur(5px) brightness(0.8)' }} />
        {/* dust in the low sun */}
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          {Array.from({ length: 90 }, (_, i) => {
            const z = rnd(i * 5 + 2);
            const x = ((rnd(i) * 2200 - 140 - (t - NAP0) * (40 + 220 * z)) % 2200 + 2200) % 2200 - 140;
            const y = rnd(i * 3 + 1) * 1080 - (t - NAP0) * 18 * z + 10 * Math.sin(t * 2 + i);
            return <circle key={i} cx={x} cy={y} r={0.8 + 3.5 * z * z} fill="#ffd9a0" opacity={0.18 + 0.4 * z} style={z > 0.85 ? { filter: 'blur(2px)' } : undefined} />;
          })}
        </svg>
        {/* his name, standing in the world (it moves with the officers' layer) */}
        <div style={{ position: 'absolute', left: 1150 + tr(190), top: 150, whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 112, lineHeight: 1, color: '#fff', textShadow: '0 4px 24px rgba(60,20,0,0.65)', ...word(11.86) }}>नेपोलियन</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 24, letterSpacing: 9, color: 'rgba(255,255,255,0.92)', marginTop: 8, ...word(12.1) }}>NAPOLEON BONAPARTE</div>
          <div style={{ fontFamily: HI, fontWeight: 700, fontSize: 34, color: '#ffd9a8', marginTop: 6, ...word(12.38) }}>फ़्रांस का सम्राट</div>
        </div>
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 45% 55%, transparent 52%, rgba(20,8,0,0.6) 100%)' }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
/** fine warm dust kicked up from the map as the camera dives into France (the way into the Napoleon shot) */
const DustBurst: React.FC<{ t: number }> = ({ t }) => {
  const k = (t - 11.42) / 0.6;
  if (k < 0 || k > 1.25) return null;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      {Array.from({ length: 320 }, (_, i) => {
        const a = rnd(i) * Math.PI * 2, sp = 250 + 1400 * Math.pow(rnd(i + 7), 1.5);
        const age = k - rnd(i + 3) * 0.35;
        if (age < 0) return null;
        const x = W / 2 + Math.cos(a) * sp * age * 1.3, y = H * 0.55 + Math.sin(a) * sp * age * 0.75 - age * 120;
        const r = 1.5 + 9 * Math.pow(rnd(i + 11), 2) * (0.6 + age);
        return <circle key={i} cx={x} cy={y} r={r} fill={rnd(i + 5) > 0.5 ? '#f3d2a2' : '#d9a86a'} opacity={0.75 * (1 - clamp01((age - 0.45) / 0.6)) * clamp01(age * 8)} style={r > 7 ? { filter: 'blur(3px)' } : undefined} />;
      })}
      <circle cx={W / 2} cy={H * 0.55} r={200 + 900 * k} fill="#ffdcaa" opacity={0.22 * (1 - clamp01(k))} style={{ filter: 'blur(60px)' }} />
    </svg>
  );
};

// ---------------------------------------------------------------- year tag rolling 1801 → 1812
const RollYear: React.FC<{ t: number }> = ({ t }) => {
  const k = easeOut((t - T.napoleon) / 0.6);
  const tens = (n: number) => String(n);
  const from = 1, to = 12;
  const v = from + (to - from) * k;
  const shown = Math.floor(v);
  const frac = v - shown;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', padding: '6px 26px 4px', borderRadius: 40, background: 'rgba(12,14,18,0.82)', border: '1.5px solid rgba(255,255,255,0.18)', fontFamily: NUM, fontSize: 40, letterSpacing: 2, color: COL.gold, boxShadow: '0 6px 24px rgba(0,0,0,0.5)' }}>
        18
        <span style={{ display: 'inline-block', height: 48, overflow: 'hidden', position: 'relative', width: 44 }}>
          <span style={{ position: 'absolute', left: 0, right: 0, top: -frac * 48 }}>
            <div style={{ height: 48, lineHeight: '48px' }}>{tens(shown).padStart(2, '0')}</div>
            <div style={{ height: 48, lineHeight: '48px' }}>{tens(Math.min(to, shown + 1)).padStart(2, '0')}</div>
          </span>
        </span>
      </span>
    </div>
  );
};

// ---------------------------------------------------------------- the burning city: the morph, then the live shot
const MoscowClips: React.FC<{ t: number }> = ({ t }) => {
  const a = clamp01((t - 19.15) / 0.45);
  if (a <= 0) return null;
  const b = clamp01((t - 20.15) / 0.35);
  const from1 = Math.round((19.15 - S02_T0) * 30);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <Sequence from={from1} layout="none">
        <AbsoluteFill style={{ transform: 'scale(1.04)' }}>
          <OffthreadVideo src={staticFile('russia/veo/moscow_morph.mp4')} muted startFrom={30} playbackRate={1.5} style={{ width: W, height: H }} />
        </AbsoluteFill>
      </Sequence>
      {b > 0 && (
        <Sequence from={Math.round((20.15 - S02_T0) * 30)} layout="none">
          <AbsoluteFill style={{ opacity: b, transform: 'scale(1.04)' }}>
            <OffthreadVideo src={staticFile('russia/veo/moscow_fire.mp4')} muted style={{ width: W, height: H }} />
          </AbsoluteFill>
        </Sequence>
      )}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,0.5) 100%)' }} />
    </AbsoluteFill>
  );
};

const Embers: React.FC<{ t: number; c: Cam }> = ({ t, c }) => {
  const k = clamp01((t - T.usi) / 1.2) * 0.5 + clamp01((t - T.moscow2) / 0.8) * 0.5;
  if (k <= 0) return null;
  const p = projLL(c, 37.62, 55.75);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
      {Array.from({ length: 120 }, (_, i) => {
        const life = 1.6 + rnd(i) * 1.4, ph = ((t + rnd(i + 4) * life) % life) / life;
        const x = p.x + (rnd(i + 1) - 0.5) * 520 * k + 60 * Math.sin(t * 1.3 + i) + ph * 140;
        const y = p.y - ph * (380 + 300 * rnd(i + 2));
        return <circle key={i} cx={x} cy={y} r={1.2 + 2.4 * rnd(i + 5)} fill={rnd(i + 6) > 0.5 ? '#ffb347' : '#ff7a1a'} opacity={k * (1 - ph) * 0.9} />;
      })}
      {/* smoke rising off the city */}
      {Array.from({ length: 14 }, (_, i) => {
        const ph = ((t * 0.25 + rnd(i)) % 1);
        return <circle key={`s${i}`} cx={p.x + (rnd(i + 3) - 0.5) * 300 + ph * 220} cy={p.y - 60 - ph * 520} r={70 + ph * 260} fill="#3a2f2a" opacity={k * 0.35 * (1 - ph)} style={{ filter: 'blur(26px)', mixBlendMode: 'normal' }} />;
      })}
    </svg>
  );
};

export const S02: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S02_T0 + f / fps;
  const c = camAt(t);
  // tremble on "kaanpta"
  const q = clamp01((t - T.kaanpta) / 0.6), amp = (1 - q) * (t >= T.kaanpta ? 1 : 0);
  const shx = amp * 9 * Math.sin(t * 61), shy = amp * 6 * Math.sin(t * 47 + 1);
  const paris = projLL(c, 2.35, 48.86);
  const col = colPos(t);
  const napTok = win(t, NAP1 + 0.3, 15.0, 0.25, 0.5);
  const colO = win(t, 14.35, 18.45, 0.4, 0.45);
  const legO = win(t, 13.55, 15.3, 0.35, 0.4);
  const frL = projLL(c, 2.0, 47.0), ruL = projLL(c, 40.0, 57.5), mos = projLL(c, 37.62, 55.75);
  const whip = clamp01((t - 10.6) / 0.42);
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <AbsoluteFill style={{ transform: `translate(${shx}px, ${shy}px)` }}>
        <BoardLayer c={c} t={t} />
        <AbsoluteFill style={{ opacity: clamp01((c.tilt - 32) / 22), background: 'linear-gradient(180deg, rgba(14,18,24,0.96) 0%, rgba(14,18,24,0.55) 16%, rgba(14,18,24,0) 34%)' }} />
        <Token c={c} lon={2.35} lat={48.86} src="russia/img/NP02.png" ax={0.47} ay={0.97} o={napTok} hpx={150} asp={3846 / 2164} />
        <Sequence from={Math.round((14.3 - S02_T0) * 30)} layout="none">
          <Token c={c} lon={col[0]} lat={col[1]} src="russia/veo/french_column.webm" video ax={0.5} ay={0.86} o={colO} hpx={spriteH(c.mpp)} asp={16 / 9} />
        </Sequence>
        <Embers t={t} c={c} />
        {/* labels */}
        <Label x={frL.x} y={frL.y} hi="फ़्रांसीसी साम्राज्य" en="FRENCH EMPIRE" size={46} o={win(t, 13.5, 15.0, 0.35, 0.4)} />
        <Label x={ruL.x} y={ruL.y} hi="रूसी साम्राज्य" en="RUSSIAN EMPIRE" size={46} o={win(t, 13.7, 16.4, 0.35, 0.5)} />
        {(() => { const o = win(t, 14.9, 19.0, 0.3, 0.4); return o > 0 && (
          <>
            <div style={{ position: 'absolute', left: mos.x - 9, top: mos.y - 9, width: 18, height: 18, borderRadius: 9, background: '#fff', border: `3px solid ${COL.ink}`, opacity: o }} />
            <Label x={mos.x + 22} y={mos.y - 30} hi="मॉस्को" en="MOSCOW" size={44} anchor="l" o={o} />
          </>
        ); })()}
        {legO > 0 && (
          <div style={{ position: 'absolute', left: 36, bottom: 62, opacity: legO, padding: '14px 20px 12px', borderRadius: 14, background: 'rgba(12,14,18,0.86)', border: '1.5px solid rgba(255,255,255,0.14)' }}>
            {([[VIOLET, 'नेपोलियन का साम्राज्य', 'FRENCH EMPIRE, 1812'], [LILAC, 'उसके साथी और कब्ज़े', 'ALLIES AND OCCUPIED LANDS, 1812']] as const).map(([cc, hi, en], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', marginTop: i ? 10 : 0 }}>
                <div style={{ width: 34, height: 22, borderRadius: 5, background: cc, border: '2px solid rgba(255,255,255,0.85)', marginRight: 14 }} />
                <div>
                  <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, lineHeight: 1.05, color: '#fff' }}>{hi}</div>
                  <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 1.6, color: 'rgba(255,255,255,0.75)' }}>{en}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </AbsoluteFill>
      {/* scene 1's last frame, whipped away to the right as the board swings west */}
      {whip < 1 && (
        <AbsoluteFill style={{ opacity: 1 - easeOut(whip), transform: `translateX(${easeOut(whip) * 900}px)`, filter: `blur(${whip * 18}px)` }}>
          <Img src={staticFile('russia/fx/s01_end.jpg')} style={{ width: W, height: H }} />
        </AbsoluteFill>
      )}
      <DustBurst t={t} />
      <NapoleonShot t={t} cP={paris} tilt={c.tilt} />
      <MoscowClips t={t} />
      {/* the fire bloom that carries the map into the clip */}
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 55%, rgba(255,170,70,0.9), rgba(255,90,10,0.55) 40%, transparent 75%)', mixBlendMode: 'screen', opacity: win(t, 18.9, 19.45, 0.4, 0.4) }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none' }} />
      <RollYear t={t} />
      <AiTag text={t > NAP0 && t < NAP1 + 0.3 ? 'IMAGE' : 'VIDEO'} />
      <Credit text="Map: Sentinel-2 cloudless 2024 by EOX (CC BY 4.0) · Terrain: AWS/SRTM · Borders: Natural Earth; 1812 borders simplified · Napoleon: AI illustration · Soldiers, Moscow: AI video (Veo)" />
    </AbsoluteFill>
  );
};
