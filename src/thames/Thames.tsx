import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cam, DUR, GEO, P, PL, SHOTS, mapCam, shotAt } from './cam';
import { C, IMG, LABEL, Person, Prop, TITLE, UI, back, clamp01, easeIn, easeOut, inOut, useFonts, win } from './Kit';
import { MapLayers } from './Map';
import TIMING from './timing.json';

export const TH_DURATION_S = DUR;
const TM = TIMING as unknown as { words: [number, number, string][]; caps: number[][] };
const Y = '#FFD23F';
const GREEN = '#3CFF8A';

// ------------------------------------------------------------------ the heartbeat
/** beat times of the river's monitor line (the Thames alive, or the one beat of the Yamuna) */
const BEAT_LIST = [0.15, 0.95, 5.46, 6.2, 6.92, 7.62, 55.4, 56.2, 57.0, 57.8, 58.6, 95.7, 96.5, 97.3, 99.5, 101.9, 102.6];
/** plus the last beats shifted before 0, so the line at frame 0 matches the last frame (the loop) */
export const BEATS = [...BEAT_LIST.filter((b) => b > DUR - 2).map((b) => b - DUR), ...BEAT_LIST];
/** flatline stretches (the dead river) */
export const FLAT: [number, number][] = [[1.0, 5.4], [36.9, 39.5], [98.16, 99.45], [100.3, 101.7]];
const spike = (d: number) => {
  // a QRS-like shape over 0..0.28 s after the beat
  if (d < 0 || d > 0.28) return 0;
  const k = d / 0.28;
  if (k < 0.15) return -0.12 * Math.sin((k / 0.15) * Math.PI);
  if (k < 0.35) return Math.sin(((k - 0.15) / 0.2) * Math.PI) * 1.0;
  if (k < 0.55) return -0.45 * Math.sin(((k - 0.35) / 0.2) * Math.PI);
  return 0.18 * Math.sin(((k - 0.55) / 0.45) * Math.PI);
};
const Monitor: React.FC<{ t: number; y: number; beats: number[]; alive: boolean; o?: number; x0?: number; x1?: number; amp?: number }> = ({ t, y, beats, alive, o = 1, x0 = 40, x1 = 1040, amp = 90 }) => {
  if (o <= 0) return null;
  const span = 1.8, N = 160;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const tt = t - span + (i / N) * span;
    let v = 0;
    beats.forEach((b) => { v += spike(tt - b); });
    return [x0 + (i / N) * (x1 - x0), y - v * amp];
  });
  const d = 'M' + pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join('L');
  const col = alive ? GREEN : '#FF4D4D';
  const head = pts[pts.length - 1];
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      <defs><linearGradient id={`fade${y}`} x1="0" x2="1"><stop offset="0" stopColor={col} stopOpacity="0" /><stop offset="0.35" stopColor={col} stopOpacity="0.9" /><stop offset="1" stopColor={col} stopOpacity="1" /></linearGradient></defs>
      <path d={d} fill="none" stroke={col} strokeOpacity={0.25} strokeWidth={16} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={`url(#fade${y})`} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={head[0]} cy={head[1]} r={9} fill="#fff" stroke={col} strokeWidth={4} />
    </svg>
  );
};

// ------------------------------------------------------------------ scenes
const PUSH: Record<string, [number, number, number, number]> = { // scale from → to, drift x, drift y (design px over the shot)
  th03_victorian_outfalls: [1.06, 1.16, -20, 30], th04_parliament_stink: [1.04, 1.14, 0, -30], th06_sewer_construction: [1.04, 1.2, 0, 0],
  th07_thames_1957: [1.06, 1.14, 30, 0], th01b_thames_dead: [1.05, 1.12, 0, -20], th08_treatment_plant: [1.1, 1.02, 0, 40],
  th09_oxygen_boat: [1.04, 1.13, 0, -40], th10_super_sewer: [1.02, 1.18, 0, 0], th01a_thames_alive: [1.04, 1.1, 0, -20],
  th11_chhath_yamuna: [1.04, 1.12, -20, 0], th12_najafgarh_drain: [1.05, 1.14, 0, 20], th02_yamuna_foam: [1.04, 1.12, 0, -20],
  th13_treated_meets_dirty: [1.1, 1.02, 0, 0], th16_yamuna_clean_imagined: [1.06, 1.1, 0, -10],
};
const Scene: React.FC<{ k: string; t: number; t0: number; t1: number; style?: React.CSSProperties }> = ({ k, t, t0, t1, style }) => {
  const p = inOut(clamp01((t - t0) / Math.max(0.1, t1 - t0)));
  const [s0, s1, dx, dy] = PUSH[k] ?? [1.04, 1.12, 0, 0];
  const s = s0 + (s1 - s0) * p;
  return (
    <Img src={IMG(k)} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', transform: `translate(${dx * p}px, ${dy * p}px) scale(${s})`, ...style }} />
  );
};

/** the Thames comes back: th01a revealed over th01b from the bottom, one step per heartbeat */
const Revive: React.FC<{ t: number }> = ({ t }) => {
  const steps = [5.46, 6.2, 6.92, 7.62];
  let f = 0;
  steps.forEach((b, i) => { f += easeOut(clamp01((t - b) / 0.45)) * (i === 3 ? 0.4 : 0.2); });
  const front = 1920 * (1 - f) + 60; // y of the clean-water front
  const mask = `linear-gradient(180deg, transparent ${(front - 90) / 19.2}%, #000 ${(front + 30) / 19.2}%)`;
  return (
    <>
      <Scene k="th01b_thames_dead" t={t} t0={2.2} t1={8.16} />
      {f > 0 && <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}><Scene k="th01a_thames_alive" t={t} t0={2.2} t1={8.16} /></AbsoluteFill>}
      {f > 0 && f < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: front - 40, height: 70, background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(220,255,240,0.55), rgba(255,255,255,0))', filter: 'blur(8px)' }} />}
    </>
  );
};

// ------------------------------------------------------------------ overlays
const Key: React.FC<{ t: number; t0: number; t1: number; text: string; y?: number; size?: number; col?: string; sub?: string }> = ({ t, t0, t1, text, y = 330, size = 104, col = Y, sub }) => {
  const o = win(t, t0, t1, 0.12, 0.18);
  if (o <= 0) return null;
  const p = easeOut((t - t0) / 0.22);
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top: y, textAlign: 'center', transform: `translateY(-50%) scale(${1.15 - 0.15 * p})`, opacity: o, filter: `blur(${((1 - p) * 8).toFixed(1)}px)` }}>
      <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.02, letterSpacing: 2, color: col, textShadow: `0 0 30px ${col}aa, 0 0 70px ${col}55, 0 8px 24px rgba(0,0,0,0.9)` }}>{text}</div>
      {sub && <div style={{ fontFamily: UI, fontWeight: 800, fontSize: size * 0.42, color: '#fff', marginTop: 4, textShadow: '0 4px 14px #000' }}>{sub}</div>}
    </div>
  );
};
const YearTag: React.FC<{ t: number; t0: number; t1: number; text: string }> = ({ t, t0, t1, text }) => {
  const o = win(t, t0, t1, 0.15, 0.2);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 46, top: 150, opacity: o, transform: `scale(${0.7 + 0.3 * back((t - t0) / 0.3)})`, transformOrigin: '0 0', padding: '8px 22px', borderRadius: 12, background: 'rgba(8,9,12,0.75)', border: `3px solid ${Y}`, fontFamily: TITLE, fontSize: 64, color: '#fff', boxShadow: `0 0 20px ${Y}66` }}>{text}</div>
  );
};
const Count: React.FC<{ t: number; t0: number; t1: number; to: number; pre?: string; post?: string; y?: number; size?: number; dur?: number; fmt?: (n: number) => string }> = ({ t, t0, t1, to, pre = '', post = '', y = 1280, size = 150, dur = 0.8, fmt }) => {
  const o = win(t, t0, t1, 0.15, 0.2);
  if (o <= 0) return null;
  const v = to * easeOut(clamp01((t - t0) / dur));
  const s = fmt ? fmt(v) : Math.round(v).toLocaleString('en-IN');
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', transform: 'translateY(-50%)', opacity: o }}>
      <span style={{ fontFamily: TITLE, fontSize: size, color: '#fff', textShadow: `0 0 30px ${Y}aa, 0 8px 24px rgba(0,0,0,0.9)` }}>{pre}{s}</span>
      <span style={{ fontFamily: UI, fontWeight: 800, fontSize: size * 0.42, color: Y, marginLeft: 14, textShadow: '0 4px 14px #000' }}>{post}</span>
    </div>
  );
};
const Slash: React.FC<{ t: number; t0: number; t1?: number; x: number; y: number; w: number }> = ({ t, t0, t1 = 1e9, x, y, w }) => {
  const s = easeOut((t - t0) / 0.18) * (1 - clamp01((t - t1) / 0.18));
  if (s <= 0) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w * s, height: 14, borderRadius: 7, background: '#FF2B2B', transform: 'rotate(-12deg)', transformOrigin: '0 50%', boxShadow: '0 0 16px #FF2B2B' }} />;
};

// ------------------------------------------------------------------ the maps
const sLine = (c: Cam, lines: number[][][], frac = 1) => lines.map((l) => {
  const n = Math.max(2, Math.round(l.length * frac));
  return l.slice(0, n).map(([x, y], i) => { const [a, b] = P(c, x, y); return `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`; }).join('');
}).join('');
const sRing = (c: Cam, rings: number[][][]) => rings.map((r) => r.map(([x, y], i) => { const [a, b] = P(c, x, y); return `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`; }).join('') + 'Z').join('');
const Dot: React.FC<{ c: Cam; k: string; t: number; t0: number; t1: number; label: string; col?: string; side?: 'l' | 'r' }> = ({ c, k, t, t0, t1, label, col = Y, side = 'r' }) => {
  const o = win(t, t0, t1, 0.2, 0.2);
  if (o <= 0) return null;
  const [x, y] = PL(c, k);
  const p = back((t - t0) / 0.3);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ position: 'absolute', left: -12, top: -12, width: 24, height: 24, borderRadius: 12, background: '#fff', border: `6px solid ${col}`, transform: `scale(${p})`, boxShadow: `0 0 16px ${col}` }} />
      <div style={{ position: 'absolute', top: 0, [side === 'r' ? 'left' : 'right']: 24, transform: 'translateY(-50%)', whiteSpace: 'nowrap', fontFamily: UI, fontWeight: 800, fontSize: 46, color: '#fff', textShadow: '0 3px 10px #000' } as React.CSSProperties}>{label}</div>
    </div>
  );
};
const MapWorld: React.FC<{ t: number }> = ({ t }) => {
  const c = mapCam(t);
  const london = t < 40;
  // the Thames: blue when alive, brown-black when dead (the 69 km stretch at 33–36.9)
  const dead = win(t, 33.5, 36.86, 0.6, 0.2);
  const sewers = t < 24.3 ? clamp01((t - 21.92) / 1.6) : 0;
  const flow = t > 24.0 && t < 24.2;
  // India: the Yamuna draws from Yamunotri to Prayagraj
  const draw = clamp01((t - 60.9) / 4.6);
  const delhi = t >= 71.76;
  const stretch = win(t, 73.0, 99, 0.5, 0.2);
  return (
    <AbsoluteFill>
      <MapLayers c={c} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {!london && <path d={sRing(c, GEO.countries.India)} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={2.4} strokeLinejoin="round" />}
        {london && <path d={sLine(c, GEO.thames)} fill="none" stroke={dead > 0 ? '#3b2a18' : '#4FB8FF'} strokeWidth={14} strokeOpacity={0.55 + 0.35 * dead} strokeLinecap="round" />}
        {london && sewers > 0 && (
          <>
            <path d={sLine(c, GEO.sewer_n, sewers)} fill="none" stroke={Y} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${Y})` }} />
            <path d={sLine(c, GEO.sewer_s, sewers)} fill="none" stroke={Y} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${Y})` }} />
          </>
        )}
        {!london && !delhi && (
          <>
            <path d={sLine(c, GEO.ganga)} fill="none" stroke="#7fb8ff" strokeOpacity={0.45} strokeWidth={4} />
            <path d={sLine(c, GEO.yamuna, draw)} fill="none" stroke="#4FB8FF" strokeWidth={9} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 10px #4FB8FF)' }} />
          </>
        )}
        {delhi && (
          <>
            <path d={sLine(c, GEO.yamuna)} fill="none" stroke="#4FB8FF" strokeWidth={10} strokeOpacity={0.6} />
            {stretch > 0 && (() => {
              // the Delhi stretch: the Yamuna's points between Wazirabad and Okhla (by northing)
              const ya = GEO.places.okhla[1], yb = GEO.places.wazirabad[1];
              const seg = GEO.yamuna.map((l) => l.filter(([, y]) => y >= ya && y <= yb)).filter((l) => l.length > 1);
              return <path d={sLine(c, seg)} fill="none" stroke="#FF3B3B" strokeWidth={18} strokeLinecap="round" opacity={stretch} style={{ filter: 'drop-shadow(0 0 12px #FF3B3B)' }} />;
            })()}
          </>
        )}
      </svg>
      {/* London labels */}
      {london && t < 30 && <Dot c={c} k="westminster" t={t} t0={19.6} t1={24.2} label="Parliament" col={C.red} side="l" />}
      {london && t < 30 && <Dot c={c} k="beckton" t={t} t0={24.0} t1={24.2} label="Beckton" />}
      {london && t > 30 && <Dot c={c} k="kew" t={t} t0={33.4} t1={36.86} label="Kew" side="l" />}
      {london && t > 30 && <Dot c={c} k="gravesend" t={t} t0={33.6} t1={36.86} label="Gravesend" side="l" />}
      {flow && null}
      {/* India labels */}
      {!london && !delhi && (
        <>
          <Dot c={c} k="yamunotri" t={t} t0={60.94} t1={68.34} label="Yamunotri" />
          <Dot c={c} k="mathura" t={t} t0={62.6} t1={68.34} label="मथुरा" side="l" />
          <Dot c={c} k="agra" t={t} t0={63.2} t1={68.34} label="आगरा" />
          <Dot c={c} k="prayagraj" t={t} t0={64.16} t1={68.34} label="प्रयागराज" />
        </>
      )}
      {delhi && t < 79.7 && (
        <>
          <Dot c={c} k="wazirabad" t={t} t0={73.0} t1={79.64} label="Wazirabad" side="l" />
          <Dot c={c} k="okhla" t={t} t0={73.4} t1={79.64} label="Okhla" />
        </>
      )}
      {delhi && t > 82 && (
        <>
          {(['najafgarh_out', 'shahdara_out'] as const).map((k, i) => {
            const t0 = i ? 83.62 : 82.52;
            const [x, y] = PL(c, k);
            const o = win(t, t0, 89.4, 0.2, 0.2);
            if (o <= 0) return null;
            const r = 40 + 30 * (((t - t0) % 0.9) / 0.9);
            return (
              <div key={k} style={{ position: 'absolute', left: x, top: y, opacity: o }}>
                <div style={{ position: 'absolute', left: -r, top: -r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: '5px solid #FF3B3B', opacity: 1 - ((t - t0) % 0.9) / 0.9 }} />
                <div style={{ position: 'absolute', left: -16, top: -16, width: 32, height: 32, borderRadius: 16, background: '#FF3B3B', boxShadow: '0 0 20px #FF3B3B' }} />
                <div style={{ position: 'absolute', top: 0, [i ? 'left' : 'right']: 40, transform: 'translateY(-50%)', whiteSpace: 'nowrap', fontFamily: UI, fontWeight: 800, fontSize: 52, color: '#fff', textShadow: '0 3px 10px #000' } as React.CSSProperties}>{i ? 'शाहदरा नाला' : 'नजफ़गढ़ नाला'}</div>
              </div>
            );
          })}
        </>
      )}
      {/* the diagnosis ring on "बीमारी एक जगह" */}
      {delhi && t > 84.1 && (() => {
        const o = win(t, 84.2, 89.4, 0.3, 0.2);
        const [x0, y0] = PL(c, 'wazirabad'), [x1, y1] = PL(c, 'okhla');
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) * 0.62 * (0.8 + 0.2 * easeOut((t - 84.2) / 0.5));
        return <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `6px dashed ${Y}`, opacity: o, boxShadow: `0 0 30px ${Y}66` }} />;
      })()}
    </AbsoluteFill>
  );
};

/** word-highlight captions */
const Captions: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const W = TM.words;
  const ci = TM.caps.findIndex((c, i) => { const s = W[c[0]][0], nx = TM.caps[i + 1]; const e = nx ? W[nx[0]][0] : W[c[c.length - 1]][1] + 0.4; return t >= s - 0.05 && t < e; });
  if (ci < 0) return null;
  const cap = TM.caps[ci];
  const p = easeOut((t - W[cap[0]][0] + 0.05) / 0.12);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', transform: `translateY(-50%) scale(${0.92 + 0.08 * p})`, opacity: p }}>
      {cap.map((k) => {
        const [s, e, w] = W[k];
        const on = t >= s - 0.03 && t < e + 0.08;
        return (
          <span key={k} style={{ display: 'inline-block', margin: '0 12px', fontFamily: UI, fontWeight: 800, fontSize: 74, lineHeight: 1.2, color: on ? Y : '#fff', transform: `scale(${on ? 1.08 : 1})`,
            WebkitTextStroke: '3px rgba(0,0,0,0.9)', paintOrder: 'stroke', textShadow: '0 6px 18px rgba(0,0,0,0.85)' }}>{w.replace(/[.,]$/, '')}</span>
        );
      })}
    </div>
  );
};

const CREDIT = 'AI illustrations · Maps: Sentinel-2 cloudless 2024 by EOX (s2maps.eu), CC BY 4.0 · Natural Earth';

export const Thames: React.FC<{ captions?: boolean; audio?: string; thumb?: boolean }> = ({ captions = true, audio = '', thumb = false }) => {
  useFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const [s0, s1, what] = shotAt(t);
  // a whip on every cut: blur and a small zoom kick for 0.18 s either side
  const cut = Math.min(...SHOTS.slice(1).map(([a]) => Math.abs(t - a)).filter((d) => d < 0.2), 1);
  const whip = cut < 0.18 ? 1 - cut / 0.18 : 0;

  let base: React.ReactNode;
  if (what === 'split') {
    // top: the Yamuna (flat); bottom: the Thames (beating). At "मरी हुई" the Yamuna takes the whole frame.
    const full = t < 2.2 ? easeOut(clamp01((t - 1.05) / 0.45)) : 0;
    const top = 960 + 960 * full;
    base = (
      <>
        <AbsoluteFill style={{ clipPath: `inset(${top}px 0 0 0)` }}><Scene k="th01a_thames_alive" t={t} t0={0} t1={2.2} style={{ transform: 'translateY(380px) scale(1.06)' }} /></AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `inset(0 0 ${1920 - top}px 0)` }}><Scene k="th02_yamuna_foam" t={t} t0={t < 3 ? 0 : 101.7} t1={t < 3 ? 2.2 : 102.72} style={{ transform: `translateY(${-300 * (1 - full)}px) scale(1.08)` }} /></AbsoluteFill>
        {full < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: top - 4, height: 8, background: '#fff', boxShadow: '0 0 24px rgba(255,255,255,0.8)' }} />}
      </>
    );
  } else if (what === 'revive') base = <Revive t={t} />;
  else if (what === 'map') base = <MapWorld t={t} />;
  else base = <Scene k={what} t={t} t0={s0} t1={s1} />;

  const splitTop = what === 'split' ? 960 + 960 * (t < 2.2 ? easeOut(clamp01((t - 1.05) / 0.45)) : 0) : 0;
  return (
    <AbsoluteFill style={{ background: '#08090b', overflow: 'hidden' }}>
      {audio && <Audio src={staticFile(audio)} />}
      <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * whip})`, filter: whip > 0.05 ? `blur(${(whip * 14).toFixed(1)}px)` : undefined }}>
        {base}
      </AbsoluteFill>
      {/* the grade */}
      <AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)' }} />
      <AbsoluteFill style={{ pointerEvents: 'none', background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.5) 100%)' }} />

      {/* ---------- the heartbeat lines ---------- */}
      {what === 'split' && (
        <>
          <Monitor t={t} y={Math.min(splitTop, 1900) - 480 + (splitTop > 1800 ? 0 : 0)} beats={[]} alive={false} />
          {splitTop < 1880 && <Monitor t={t} y={splitTop + 480} beats={BEATS} alive />}
        </>
      )}
      {what === 'revive' && <Monitor t={t} y={1020} beats={BEATS} alive={t > 5.4} />}
      <Monitor t={t} y={1020} beats={[]} alive={false} o={win(t, 36.9, 39.5, 0.2, 0.2)} />
      <Monitor t={t} y={1040} beats={BEATS} alive o={win(t, 55.2, 59.1, 0.2, 0.2)} />
      <Monitor t={t} y={1040} beats={BEATS} alive o={win(t, 95.66, 98.1, 0.2, 0.15)} />
      <Monitor t={t} y={1040} beats={BEATS} alive={t > 99.45 && t < 100.3} o={Math.max(win(t, 98.18, 101.7, 0.15, 0.1))} />

      {/* ---------- keywords, tags, counters ---------- */}
      <YearTag t={t} t0={2.25} t1={8.1} text="1957" />
      <Key t={t} t0={2.3} t1={5.3} text="BIOLOGICALLY DEAD" size={92} col="#FF5A5A" y={300} sub="THAMES · LONDON" />
      <Count t={t} t0={6.6} t1={8.1} to={115} post="मछलियाँ" y={330} />
      <Prop t={t} t0={7.35} t1={8.05} k="th17_fish" x={560} y={1180 - 380 * easeOut((t - 7.35) / 0.5)} w={360} col={GREEN} rot={-8} />
      <YearTag t={t} t0={11.1} t1={19.45} text="1858" />
      <Key t={t} t0={18.2} t1={19.45} text="THE GREAT STINK" y={330} />
      {/* the stink haze */}
      <AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 70%, rgba(170,150,40,0.35), rgba(120,110,20,0) 70%)', opacity: win(t, 12.2, 19.4, 0.6, 0.3) * (0.6 + 0.4 * Math.sin(t * 2)) }} />
      <Person t={t} t0={20.6} t1={24.15} k="th05_bazalgette" x={300} bottom={1350} h={520} hi="जोसेफ़ बैज़लजेट" en="JOSEPH BAZALGETTE · ENGINEER" bar={Y} />
      <Key t={t} t0={22.0} t1={24.15} text="दोनों किनारों पर sewer" size={70} y={300} />
      <Key t={t} t0={26.85} t1={28.6} text="CHOLERA" col="#FF5A5A" y={330} />
      <Slash t={t} t0={27.95} t1={28.45} x={540} y={322} w={480} />
      <YearTag t={t} t0={31.3} t1={36.84} text="1957" />
      <Key t={t} t0={34.3} t1={36.84} text="69 km · 0 मछली" size={96} y={330} />
      <Key t={t} t0={37.4} t1={39.5} text="BIOLOGICALLY DEAD" size={92} col="#FF5A5A" y={330} />
      {t > 40.0 && t < 42.82 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: UI, fontWeight: 800, fontSize: 92, color: '#fff', textShadow: '0 6px 18px #000', opacity: win(t, 40.0, 42.8, 0.2, 0.2) }}>
          <span style={{ position: 'relative' }}>हटाई<Slash t={t} t0={41.6} t1={42.65} x={95} y={48} w={200} /></span>
          <span style={{ margin: '0 24px', color: Y }}>→</span>
          <span style={{ color: GREEN, opacity: clamp01((t - 42.05) / 0.2) }}>साफ़ की ✓</span>
        </div>
      )}
      <Key t={t} t0={43.4} t1={45.1} text="SEWAGE TREATMENT" size={88} y={330} />
      <Count t={t} t0={47.25} t1={49.85} to={30} post="टन O₂ / दिन" y={330} />
      <Key t={t} t0={50.4} t1={52.9} text="25 km SUPER SEWER" size={86} y={330} />
      <Count t={t} t0={53.3} t1={55.15} to={55000} pre="₹" post="करोड़" y={330} size={130} />
      <Prop t={t} t0={56.45} t1={59.1} k="th18_seal" x={300} y={1260} w={420} col={GREEN} />
      <Prop t={t} t0={57.2} t1={59.1} k="th19_seahorse" x={820} y={1120} w={230} col={GREEN} />
      <Prop t={t} t0={58.1} t1={59.1} k="th20_shark" x={600} y={1480} w={520} col={GREEN} />
      <Key t={t} t0={56.45} t1={59.1} text="SEALS · SEAHORSES · SHARKS" size={66} y={330} />
      <Count t={t} t0={65.95} t1={68.3} to={1376} post="km" y={330} size={130} />
      <Key t={t} t0={68.9} t1={71.7} text="माँ" size={150} y={330} />
      <Count t={t} t0={73.3} t1={75.1} to={22} post="km" y={330} />
      <Count t={t} t0={75.9} t1={77.1} to={2} post="% नदी" y={330} />
      <Count t={t} t0={77.4} t1={79.6} to={80} post="% प्रदूषण" y={330} />
      <Count t={t} t0={87.3} t1={89.35} to={6800} pre="₹" post="करोड़" y={330} size={130} />
      <Key t={t} t0={89.45} t1={91.35} text="फिर भी साफ़ नहीं" size={92} y={330} col="#FF5A5A" />
      <Key t={t} t0={92.0} t1={95.6} text="बिना पूरा साफ़ हुए" size={84} y={330} />
      <Key t={t} t0={96.3} t1={98.1} text="2 बार ज़िंदा" size={110} y={330} col={GREEN} />
      {t >= 99.48 && t < 100.3 && <div style={{ position: 'absolute', right: 40, top: 160, padding: '6px 18px', borderRadius: 10, background: 'rgba(0,0,0,0.6)', fontFamily: UI, fontWeight: 800, fontSize: 40, color: '#fff' }}>कल्पना</div>}

      {captions && !thumb && <Captions t={t} y={what === 'split' ? 1640 : 1620} />}
      {thumb && (
        <>
          <div style={{ position: 'absolute', left: 40, top: 300, fontFamily: UI, fontWeight: 800, fontSize: 70, color: '#FF5A5A', textShadow: '0 4px 14px #000' }}>यमुना · आज</div>
          <div style={{ position: 'absolute', left: 40, top: 1140, fontFamily: UI, fontWeight: 800, fontSize: 70, color: GREEN, textShadow: '0 4px 14px #000' }}>Thames · आज</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', transform: 'translateY(-50%)' }}>
            <div style={{ display: 'inline-block', padding: '6px 40px 14px', borderRadius: 24, background: 'rgba(8,9,12,0.78)', border: `6px solid ${Y}`, boxShadow: `0 0 40px ${Y}88`, fontFamily: UI, fontWeight: 800, fontSize: 150, lineHeight: 1.1, color: Y }}>यमुना भी?</div>
          </div>
        </>
      )}
      <div style={{ position: 'absolute', left: 20, right: 20, top: 1892, textAlign: 'center', fontFamily: LABEL, fontSize: 15, letterSpacing: 0.5, color: 'rgba(255,255,255,0.45)', whiteSpace: 'nowrap' }}>{CREDIT}</div>
    </AbsoluteFill>
  );
};
