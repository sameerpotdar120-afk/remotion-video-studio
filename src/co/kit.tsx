// Reference-#13 style kit: diorama layers, fly-through particles, zoom-blur, Oswald two-line headlines,
// flip counters, paper cards, board texture. Composition 1080x1920 (render --scale=2 for 4K).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, random, Easing, delayRender, continueRender } from "remotion";
import { ASPECT } from "./data";

export const W = 1080, H = 1920;
export const src = (k: string) => staticFile(`co/${k}.webp`);
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lin = (t: number, a: number, b: number, v0: number, v1: number, e: (x: number) => number = (x) => x) => v0 + (v1 - v0) * e(clamp((t - a) / (b - a)));
export const easeIO = Easing.bezier(0.45, 0, 0.2, 1), easeIn = Easing.bezier(0.6, 0, 0.9, 0.4), easeOut = Easing.bezier(0.1, 0.6, 0.3, 1);
export const backOut = (k: number) => { const c = 1.7; k = clamp(k); return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
export const S = Math.sin;

export const FONT = "OswaldLocal";
if (typeof document !== "undefined" && !(window as unknown as { __osw2?: boolean }).__osw2) {
  (window as unknown as { __osw2?: boolean }).__osw2 = true;
  const h = delayRender("oswald");
  const f = new FontFace(FONT, `url(${staticFile("fonts/Oswald-700.woff2")}) format("woff2")`, { weight: "700" });
  f.load().then((x) => { (document.fonts as unknown as { add: (y: FontFace) => void }).add(x); continueRender(h); }).catch(() => continueRender(h));
}

// image placed by a focus point (fx, fy) at screen (x, y); w = displayed width
export const Pic: React.FC<{ k: string; x: number; y: number; w: number; fx?: number; fy?: number; rot?: number; opacity?: number; blur?: number; filter?: string; blend?: React.CSSProperties["mixBlendMode"]; sx?: number; sy?: number }> =
  ({ k, x, y, w, fx = 0.5, fy = 0.5, rot = 0, opacity = 1, blur = 0, filter = "", blend, sx = 1, sy = 1 }) => {
    const h = w / (ASPECT[k] ?? 1);
    return <Img src={src(k)} style={{ position: "absolute", left: x - w * fx, top: y - h * fy, width: w, height: h, opacity, mixBlendMode: blend,
      transform: `rotate(${rot}deg) scale(${sx},${sy})`, transformOrigin: `${fx * 100}% ${fy * 100}%`, filter: `${blur > 0.2 ? `blur(${blur}px)` : ""} ${filter}` }} />;
  };
// full-frame cover background with zoom around a focus point
export const BG: React.FC<{ k: string; zoom?: number; fx?: number; fy?: number; blur?: number; filter?: string; opacity?: number }> = ({ k, zoom = 1, fx = 0.5, fy = 0.5, blur = 0, filter, opacity }) => {
  const a = ASPECT[k] ?? 0.6667; let w = W * 1.04, h = w / a; if (h < H * 1.04) { h = H * 1.04; w = h * a; }
  return <Pic k={k} x={W / 2} y={H / 2} w={w * zoom} fx={fx} fy={fy} blur={blur} filter={filter} opacity={opacity} />;
};
export const Cam: React.FC<{ z?: number; x?: number; y?: number; ox?: number; oy?: number; rot?: number; children: React.ReactNode; style?: React.CSSProperties }> =
  ({ z = 1, x = 0, y = 0, ox = W / 2, oy = H / 2, rot = 0, children, style }) =>
    <AbsoluteFill style={{ transform: `translate(${x}px,${y}px) rotate(${rot}deg) scale(${z})`, transformOrigin: `${ox}px ${oy}px`, ...style }}>{children}</AbsoluteFill>;

export const ZoomBlur: React.FC<{ amt: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ amt, cx = W / 2, cy = H / 2, children }) =>
  <AbsoluteFill>
    {amt > 0.01 ? [4, 3, 2, 1].map((i) => <AbsoluteFill key={i} style={{ transform: `scale(${1 + amt * i * 0.05})`, transformOrigin: `${cx}px ${cy}px`, opacity: 0.24 }}>{children}</AbsoluteFill>) : null}
    <AbsoluteFill style={{ opacity: amt > 0.01 ? 0.62 : 1 }}>{children}</AbsoluteFill>
  </AbsoluteFill>;

// particles rushing toward camera (fly-through)
export const Fly: React.FC<{ k: string | string[]; n: number; speed: number; seed: number; cx?: number; cy?: number; size?: number; opacity?: number }> =
  ({ k, n, speed, seed, cx = W / 2, cy = H / 2, size = 90, opacity = 1 }) => {
    const t = useT();
    return <>{Array.from({ length: n }).map((_, i) => {
      const a = random(`a${seed}${i}`) * Math.PI * 2, ph = random(`p${seed}${i}`);
      const z = (ph + t * speed) % 1, d = Math.pow(z, 2.2), r = 40 + d * 1500;
      const kk = Array.isArray(k) ? k[i % k.length] : k;
      return <Pic key={i} k={kk} x={cx + Math.cos(a) * r} y={cy + Math.sin(a) * r * 1.2} w={size * (0.15 + d * 3.2)} rot={random(`r${seed}${i}`) * 360 + t * 90 * (i % 2 ? 1 : -1)}
        opacity={opacity * clamp(z * 6) * clamp((1 - z) * 8)} blur={d * 9} />;
    })}</>;
  };
// particles drifting across
export const Drift: React.FC<{ k: string | string[]; n: number; seed: number; vx: number; vy?: number; size?: number; opacity?: number; area?: [number, number, number, number]; blur?: boolean }> =
  ({ k, n, seed, vx, vy = 0, size = 80, opacity = 1, area = [0, 0, W, H], blur = true }) => {
    const t = useT();
    return <>{Array.from({ length: n }).map((_, i) => {
      const z = 0.35 + random(`z${seed}${i}`) * 0.9, w = area[2] + 300;
      const x = area[0] - 150 + ((random(`x${seed}${i}`) * w + t * vx * z) % w + w) % w;
      const hh = area[3] + 300; const y = area[1] - 150 + ((random(`y${seed}${i}`) * hh + t * vy * z) % hh + hh) % hh + S(t * 2 + i) * 14;
      const kk = Array.isArray(k) ? k[i % k.length] : k;
      return <Pic key={i} k={kk} x={x} y={y} w={size * z} rot={random(`r${seed}${i}`) * 360 + t * 70 * (i % 2 ? 1 : -1)} opacity={opacity} blur={blur ? Math.abs(z - 0.8) * 7 : 0} />;
    })}</>;
  };
// CO molecules rising out of a point and spreading
export const Rise: React.FC<{ x: number; y: number; n?: number; seed?: number; spread?: number; height?: number; size?: number; rate?: number; opacity?: number }> =
  ({ x, y, n = 14, seed = 1, spread = 500, height = 900, size = 70, rate = 0.45, opacity = 1 }) => {
    const t = useT();
    return <>{Array.from({ length: n }).map((_, i) => {
      const p = (random(`q${seed}${i}`) + t * rate) % 1;
      const dx = (random(`d${seed}${i}`) - 0.5) * spread * p + S(t * 1.7 + i) * 30;
      return <Pic key={i} k="MO01" x={x + dx} y={y - p * height} w={size * (0.6 + random(`s${seed}${i}`) * 0.7)} rot={t * 80 * (i % 2 ? 1 : -1) + i * 40}
        opacity={opacity * clamp(p * 6) * clamp((1 - p) * 4)} blur={random(`b${seed}${i}`) > 0.65 ? 2.5 : 0} />;
    })}</>;
  };

// two-line headline: small white + big orange/cyan, letters typed on
export const Headline: React.FC<{ small?: [string, number]; big?: [string, number]; color?: "orange" | "cyan" }> = ({ small, big, color = "orange" }) => {
  const t = useT(); const C = color === "cyan" ? "#62e7ff" : "#ff8a3d";
  const typed = (s: string, at: number) => s.slice(0, Math.max(0, Math.ceil(clamp((t - at) / 0.22) * s.length)));
  const st = (sz: number, c: string, glow: string): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 700, fontSize: sz, color: c, letterSpacing: 1, lineHeight: 1.02, textTransform: "uppercase",
    textShadow: `0 0 18px ${glow}, 0 4px 12px rgba(0,0,0,0.65)` });
  return <div style={{ position: "absolute", left: 64, top: 150, right: 64 }}>
    {small && t >= small[1] ? <div style={st(56, "#ffffff", "rgba(255,255,255,0.3)")}>{typed(small[0], small[1])}</div> : null}
    {big && t >= big[1] ? <div style={{ ...st(100, C, color === "cyan" ? "rgba(90,220,255,0.5)" : "rgba(255,120,40,0.55)"), marginTop: 4 }}>{typed(big[0], big[1])}</div> : null}
  </div>;
};
// centred pop words (e.g. "NO FIRE · NO SMOKE · NO SOUND")
export const PopWords: React.FC<{ words: [string, number][]; y?: number; size?: number; color?: string }> = ({ words, y = 880, size = 120, color = "#ffffff" }) => {
  const t = useT();
  return <>{words.map(([w, at], i) => t < at ? null : <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y + i * size * 1.15, textAlign: "center",
    transform: `scale(${backOut(clamp((t - at) / 0.18))})`, fontFamily: FONT, fontWeight: 700, fontSize: size, color, textTransform: "uppercase", textShadow: "0 0 20px rgba(255,255,255,0.25), 0 6px 14px rgba(0,0,0,0.7)" }}>{w}</div>)}</>;
};

// flip-digit counter (each char on its own tile, flips in sequence)
export const Flip: React.FC<{ text: string; x: number; y: number; at: number; size?: number; hi?: number[] }> = ({ text, x, y, at, size = 92, hi = [] }) => {
  const t = useT(); const chars = text.split("");
  const glyphs = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 6 }}>
    {chars.map((c, i) => { if (c === " ") return <div key={i} style={{ width: size * 0.3 }} />;
      const done = t > at + 0.035 * i + 0.25; const show = done ? c : glyphs[Math.floor((t * 30 + i * 7) % glyphs.length)];
      const flipping = !done && t > at;
      return <div key={i} style={{ width: size * 0.62, height: size * 1.05, borderRadius: 8, background: hi.includes(i) ? "linear-gradient(#b5261d,#7d150f)" : "linear-gradient(#3a2a1c,#1d140c)",
        boxShadow: "inset 0 2px 0 rgba(255,255,255,0.15), 0 6px 14px rgba(0,0,0,0.5)", border: "3px solid #c79a52", display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: FONT, fontWeight: 700, fontSize: size * 0.78, color: "#f6ead2", position: "relative", overflow: "hidden", opacity: t < at ? 0.35 : 1 }}>
        <span style={{ transform: flipping ? `scaleY(${0.6 + 0.4 * Math.abs(S(t * 40 + i))})` : "none" }}>{t < at ? "" : show}</span>
        <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 2, background: "rgba(0,0,0,0.6)" }} />
      </div>; })}
  </div>;
};
// paper card with text, pinned, sliding in
export const Card: React.FC<{ k?: string; x: number; y: number; w: number; at: number; text?: string; sub?: string; rot?: number; hand?: boolean; pin?: boolean; textColor?: string }> =
  ({ k = "PR09", x, y, w, at, text, sub, rot = -3, hand = false, pin = true, textColor = "#2a1c10" }) => {
    const t = useT(); if (t < at) return null; const p = easeOut(clamp((t - at) / 0.35));
    const h = w / (ASPECT[k] ?? 1.33);
    return <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2 + (1 - p) * 140, width: w, height: h, opacity: p, transform: `rotate(${rot * (2 - p)}deg)` }}>
      <Img src={src(k)} style={{ width: w, height: h, filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.45))" }} />
      {text ? <div style={{ position: "absolute", left: w * 0.1, right: w * 0.1, top: h * 0.22, textAlign: "center", fontFamily: hand ? "cursive" : FONT, fontWeight: 700,
        fontSize: w * (hand ? 0.1 : 0.11), color: textColor, lineHeight: 1.1, textTransform: hand ? "none" : "uppercase" }}>{text}
        {sub ? <div style={{ fontSize: w * 0.06, marginTop: 10, opacity: 0.8, fontWeight: 400, fontFamily: "serif", textTransform: "none" }}>{sub}</div> : null}</div> : null}
      {pin ? <Img src={src("PR11")} style={{ position: "absolute", left: w / 2 - 50, top: -60, width: 100 }} /> : null}
    </div>;
  };

export const Finish: React.FC<{ warm?: number; vignette?: number }> = ({ warm = 0, vignette = 0.55 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Img src={src("BG06")} style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover", mixBlendMode: "overlay", opacity: 0.2 }} />
    {warm > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 75%, rgba(255,130,60,${warm}), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} /> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,${vignette}) 100%)` }} />
    <svg width={W} height={H} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
      <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /></filter><rect width={W} height={H} filter="url(#gr)" /></svg>
  </AbsoluteFill>;
};
export const Flash: React.FC<{ at: number; dur?: number; color?: string; max?: number }> = ({ at, dur = 0.15, color = "#fff", max = 0.7 }) => {
  const t = useT(); const o = t < at ? 0 : lin(t, at, at + dur, max, 0); return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o }} /> : null; };
export const Whip: React.FC<{ at?: number }> = ({ at = 0 }) => { const t = useT(); const k = 1 - clamp((t - at) / 0.18);
  return k > 0 ? <AbsoluteFill style={{ backdropFilter: `blur(${k * 24}px)`, WebkitBackdropFilter: `blur(${k * 24}px)` }} /> : null; };
export const shake = (t: number, amt: number, seed = 1): [number, number] => [S(t * 71 + seed) * amt + S(t * 37) * amt * 0.5, S(t * 63 + seed * 2) * amt];
