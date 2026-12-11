// MM-reels style kit for the CO re-edit (Remotion, 1080x1920; render --scale=2 for 4K).
// Anton two-line titles (cream Line 1, gradient + glow Line 2), notebook overlay (crease at 62.5 %, 7 holes,
// top vignette, grain), drop & settle with contact shadow, drawn marks (cross / tick / ring), split-flap
// counter plate, brass date plate, pinned source cards, and a camera that pushes onto a point.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, delayRender, continueRender } from "remotion";
import { ASPECT } from "../co/data";
import { MM_ASPECT, MM_KEYS } from "./data";
import { clamp, lin, easeIO, easeOut, easeIn, backOut, useT, S, shake, W, H } from "../co/kit";
export { clamp, lin, easeIO, easeOut, easeIn, backOut, useT, S, shake, W, H };
export { Fly, Drift, Rise, ZoomBlur, Flash, Whip } from "../co/kit";

export const src = (k: string) => (MM_KEYS.has(k) ? staticFile(`co-mm/${k}.webp`) : staticFile(`co/${k}.webp`));
export const asp = (k: string) => MM_ASPECT[k] ?? ASPECT[k] ?? 1;

export const ANTON = "AntonLocal";
if (typeof document !== "undefined" && !(window as unknown as { __anton?: boolean }).__anton) {
  (window as unknown as { __anton?: boolean }).__anton = true;
  const h = delayRender("anton");
  const f = new FontFace(ANTON, `url(${staticFile("fonts/Anton-Regular.ttf")}) format("truetype")`);
  f.load().then((x) => { (document.fonts as unknown as { add: (y: FontFace) => void }).add(x); continueRender(h); }).catch(() => continueRender(h));
}

// ---------- images ----------
export const Pic: React.FC<{ k: string; x: number; y: number; w: number; fx?: number; fy?: number; rot?: number; opacity?: number; blur?: number; filter?: string;
  blend?: React.CSSProperties["mixBlendMode"]; sx?: number; sy?: number; shadow?: boolean }> =
  ({ k, x, y, w, fx = 0.5, fy = 0.5, rot = 0, opacity = 1, blur = 0, filter = "", blend, sx = 1, sy = 1, shadow = false }) => {
    const h = w / asp(k);
    return <Img src={src(k)} style={{ position: "absolute", left: x - w * fx, top: y - h * fy, width: w, height: h, opacity, mixBlendMode: blend,
      transform: `rotate(${rot}deg) scale(${sx},${sy})`, transformOrigin: `${fx * 100}% ${fy * 100}%`,
      filter: `${blur > 0.2 ? `blur(${blur}px)` : ""} ${shadow ? "drop-shadow(0 18px 22px rgba(0,0,0,0.45))" : ""} ${filter}` }} />;
  };
// full-frame cover plate around a focus point
export const BG: React.FC<{ k: string; zoom?: number; fx?: number; fy?: number; blur?: number; filter?: string; opacity?: number }> = ({ k, zoom = 1, fx = 0.5, fy = 0.5, blur = 0, filter, opacity }) => {
  const a = asp(k); let w = W * 1.02, h = w / a; if (h < H * 1.02) { h = H * 1.02; w = h * a; }
  return <Pic k={k} x={W / 2} y={H / 2} w={w * zoom} fx={fx} fy={fy} blur={blur} filter={filter} opacity={opacity} />;
};

// ---------- camera: "look" puts world point (x, y) at the action point (540, 1240) at scale s, eased between keys ----------
export type Key = [number, number, number, number, ((x: number) => number)?]; // [t, x, y, s, ease]
export const camAt = (t: number, keys: Key[]) => {
  let k0 = keys[0], k1 = keys[0];
  for (let i = 0; i < keys.length; i++) { if (t >= keys[i][0]) { k0 = keys[i]; k1 = keys[i + 1] ?? keys[i]; } }
  if (t < keys[0][0]) { k0 = k1 = keys[0]; }
  const p = k1 === k0 ? 0 : (k1[4] ?? easeIO)(clamp((t - k0[0]) / (k1[0] - k0[0])));
  return { x: k0[1] + (k1[1] - k0[1]) * p, y: k0[2] + (k1[2] - k0[2]) * p, s: k0[3] + (k1[3] - k0[3]) * p };
};
// Look: world of size ww x wh (default the frame). drift adds the always-on 1.00 -> 1.04 push.
export const Look: React.FC<{ keys: Key[]; ww?: number; wh?: number; ax?: number; ay?: number; drift?: number; dur?: number; jolt?: [number, number]; children: React.ReactNode }> =
  ({ keys, ww = W, wh = H, ax = 540, ay = 1240, drift = 0.04, dur = 3, jolt, children }) => {
    const t = useT(); const c = camAt(t, keys); const s = Math.max(c.s * (1 + drift * clamp(t / Math.max(dur, 0.5))), W / ww, H / wh);
    let tx = ax - c.x * s, ty = ay - c.y * s;
    tx = Math.min(0, Math.max(W - ww * s, tx)); ty = Math.min(0, Math.max(H - wh * s, ty));
    const [jx, jy] = jolt ? shake(t, jolt[1] > 0 && t > jolt[0] ? lin(t, jolt[0], jolt[0] + 0.28, jolt[1], 0) : 0) : [0, 0];
    return <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: ww, height: wh, transform: `translate(${tx + jx}px,${ty + jy}px) scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
    </AbsoluteFill>;
  };

// ---------- props that drop and settle ----------
// starts far above (so nothing peeks in), falls with rotation + blur, squashes, then sits on a soft contact shadow
export const Drop: React.FC<{ k: string; x: number; y: number; w: number; at: number; rot?: number; dur?: number; shadow?: number; out?: number; filter?: string; children?: React.ReactNode }> =
  ({ k, x, y, w, at, rot = 14, dur = 0.5, shadow = 0.45, out, filter = "", children }) => {
    const t = useT(); if (t < at) return null;
    const p = clamp((t - at) / dur), fall = easeIn(p), h = w / asp(k);
    const sq = p < 1 ? 1 : 1 - 0.1 * Math.max(0, 1 - (t - at - dur) / 0.14) * S(clamp((t - at - dur) / 0.14) * Math.PI);
    const yy = lin(fall, 0, 1, -2300, y), o = out != null ? 1 - clamp((t - out) / 0.2) : 1;
    return <div style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      <div style={{ position: "absolute", left: x - w * 0.42, top: y + h * 0.42, width: w * 0.84, height: h * 0.12, borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)", opacity: shadow * clamp((p - 0.6) / 0.4), filter: "blur(6px)" }} />
      <Pic k={k} x={x} y={yy} w={w} rot={rot * (1 - fall)} sy={sq} sx={2 - sq} fy={0.5} blur={(1 - p) * 6} filter={`drop-shadow(0 10px 14px rgba(0,0,0,0.35)) ${filter}`} />
      {children}
    </div>;
  };

// ---------- drawn marks (red cross, green tick, ring, arrow) ----------
const RED = "#E3243B", GREEN = "#3DBE5A";
export const Cross: React.FC<{ x: number; y: number; size?: number; at: number; color?: string }> = ({ x, y, size = 120, at, color = RED }) => {
  const t = useT(); if (t < at) return null; const a = clamp((t - at) / 0.16), b = clamp((t - at - 0.14) / 0.16); const L = size * 1.42;
  return <svg width={4000} height={4000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.4))" }}>
    <path d={`M ${x - size / 2} ${y - size / 2} L ${x + size / 2} ${y + size / 2}`} stroke={color} strokeWidth={size * 0.16} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - a)} />
    {b > 0 ? <path d={`M ${x + size / 2} ${y - size / 2} L ${x - size / 2} ${y + size / 2}`} stroke={color} strokeWidth={size * 0.16} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - b)} /> : null}
  </svg>;
};
export const Tick: React.FC<{ x: number; y: number; size?: number; at: number }> = ({ x, y, size = 120, at }) => {
  const t = useT(); if (t < at) return null; const a = clamp((t - at) / 0.3); const L = size * 2;
  return <svg width={4000} height={4000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.4))" }}>
    <path d={`M ${x - size * 0.5} ${y} L ${x - size * 0.12} ${y + size * 0.38} L ${x + size * 0.55} ${y - size * 0.45}`} stroke={GREEN} strokeWidth={size * 0.16} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - easeOut(a))} />
  </svg>;
};
export const Ring: React.FC<{ x: number; y: number; rx: number; ry?: number; at: number; color?: string; width?: number }> = ({ x, y, rx, ry, at, color = RED, width = 12 }) => {
  const t = useT(); if (t < at) return null; const a = easeIO(clamp((t - at) / 0.4)); const r2 = ry ?? rx; const L = 2 * Math.PI * Math.sqrt((rx * rx + r2 * r2) / 2) * 1.05;
  return <svg width={4000} height={4000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.4))" }}>
    <ellipse cx={x} cy={y} rx={rx} ry={r2} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - a)} transform={`rotate(-12 ${x} ${y})`} />
  </svg>;
};

// ---------- titles ----------
export type Tone = "pink" | "peach" | "gold" | "cyan" | "violet" | "lime";
const TONE: Record<Tone, [string, string, string]> = {
  pink: ["#FE949F", "#FD6272", "rgba(253,98,114,0.75)"], peach: ["#FEAC70", "#FD7B2F", "rgba(253,123,47,0.7)"],
  gold: ["#FDDE99", "#FCBE51", "rgba(252,190,81,0.7)"], cyan: ["#D4F9F9", "#71FAFD", "rgba(113,250,253,0.65)"],
  violet: ["#D9C8FF", "#8E6BFF", "rgba(142,107,255,0.7)"], lime: ["#EAFCA8", "#A8E83A", "rgba(168,232,58,0.7)"],
};
// l1 at t1 (fade + 6 px rise), l2 at t2 (rises from a mask, blurred -> sharp); both clear 0.12 s before `out`.
export const Title: React.FC<{ l1?: string; t1?: number; l2?: string; t2?: number; tone?: Tone; out?: number; size2?: number; l2b?: [string, number] }> =
  ({ l1, t1 = 0, l2, t2 = 0, tone = "gold", out = 99, size2 = 140, l2b }) => {
    const t = useT(); const o = 1 - clamp((t - (out - 0.14)) / 0.12); if (o <= 0) return null;
    const [c0, c1, glow] = TONE[tone];
    const a1 = easeOut(clamp((t - t1) / 0.2));
    const cur2 = l2b && t >= l2b[1] ? l2b[0] : l2; const start2 = l2b && t >= l2b[1] ? l2b[1] : t2;
    const a2 = easeOut(clamp((t - start2) / 0.16));
    return <div style={{ position: "absolute", left: 97, top: 258, right: 40, opacity: o }}>
      {l1 && t >= t1 ? <div style={{ filter: "drop-shadow(0 0 16px rgba(255,214,160,0.5)) drop-shadow(0 2px 6px rgba(0,0,0,0.55))", opacity: a1, transform: `translateY(${(1 - a1) * 6}px)` }}>
        <div style={{ fontFamily: ANTON, fontSize: 92, lineHeight: 0.98, letterSpacing: "0.015em", textTransform: "uppercase", whiteSpace: "nowrap",
          background: "linear-gradient(180deg,#FCF1DD,#FCE7C8)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{l1}</div></div> : null}
      {cur2 && t >= start2 ? <div style={{ filter: `drop-shadow(0 3px 5px rgba(0,0,0,0.6)) drop-shadow(0 0 16px ${glow})` }}>
        <div style={{ overflow: "hidden", padding: "6px 30px 10px 0", marginTop: -6 }}>
          <div style={{ fontFamily: ANTON, fontSize: size2, lineHeight: 0.98, letterSpacing: "0.03em", textTransform: "uppercase", whiteSpace: "nowrap",
            background: `linear-gradient(180deg,${c0} 10%,${c1} 85%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
            transform: `translateY(${(1 - a2) * 110}%)`, filter: a2 < 1 ? `blur(${(1 - a2) * 8}px)` : "none", opacity: a2 > 0 ? 1 : 0 }}>{cur2}</div></div></div> : null}
    </div>;
  };

// ---------- the notebook overlay (+ the vignette that sits under the titles) ----------
export const Vig: React.FC<{ warm?: number; dark?: number }> = ({ warm = 0, dark = 0.5 }) => <AbsoluteFill style={{ pointerEvents: "none" }}>
  {warm > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 75%, rgba(255,130,60,${warm}), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} /> : null}
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,${dark}) 100%)` }} />
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,10,0,0.78) 0%, rgba(20,10,0,0.55) 18%, rgba(20,10,0,0) 34%)" }} />
</AbsoluteFill>;
const HOLES = [300, 520, 740, 960, 1180, 1400, 1620];
export const Notebook: React.FC<{ crease?: boolean }> = ({ crease = true }) => { const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    {crease ? <>
    <div style={{ position: "absolute", left: 658, top: 0, width: 20, height: H, background: "linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,0.16) 35%, rgba(0,0,0,0.16) 65%, rgba(0,0,0,0))", mixBlendMode: "multiply" }} />
    <div style={{ position: "absolute", left: 675, top: 0, width: 16, height: H, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.14) 40%, rgba(255,255,255,0.14) 60%, rgba(255,255,255,0))", mixBlendMode: "screen" }} />
    </> : null}
    {HOLES.map((y) => <div key={y} style={{ position: "absolute", left: 43 - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, background: "rgba(20,12,6,0.75)",
      boxShadow: "inset 0 3px 4px rgba(0,0,0,0.6), 0 1.5px 0 rgba(255,240,220,0.28)" }} />)}
    <svg width={W} height={H} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
      <filter id="grn"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /></filter><rect width={W} height={H} filter="url(#grn)" /></svg>
  </AbsoluteFill>; };
// one shot = content + vignette + title + notebook overlay
export const Shot: React.FC<{ title?: React.ReactNode; warm?: number; dark?: number; bg?: string; children: React.ReactNode; style?: React.CSSProperties }> =
  ({ title, warm, dark, bg = "#000", children, style }) => <AbsoluteFill style={{ background: bg }}>
    <AbsoluteFill style={style}>{children}<Vig warm={warm} dark={dark} /></AbsoluteFill>{title}<Notebook /></AbsoluteFill>;

// ---------- numbers as objects ----------
const DIG = "0123456789";
// cream split-flap plate with a red double border and a red unit printed on it
export const FlapPlate: React.FC<{ x: number; y: number; text: string; unit: string; at: number; rot?: number; size?: number }> = ({ x, y, text, unit, at, rot = -2, size = 150 }) => {
  const t = useT(); if (t < at) return null; const p = easeOut(clamp((t - at) / 0.35));
  return <div style={{ position: "absolute", left: x, top: y + (1 - p) * 160, opacity: p, transform: `translate(-50%,-50%) rotate(${rot}deg)`, background: "#F3E6CC", padding: "34px 40px 26px",
    border: "6px double #C8202B", borderRadius: 14, boxShadow: "0 22px 34px rgba(0,0,0,0.45)" }}>
    <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
      {text.split("").map((c, i) => { const done = t > at + 0.35 + i * 0.22; const blur = !done;
        const show = done ? c : DIG[Math.floor((t * 34 + i * 3) % 10)];
        return <div key={i} style={{ width: size * 0.66, height: size, background: "linear-gradient(#3a2c20 0%,#2B2118 49%,#1c150f 51%,#2B2118 100%)", borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.12)" }}>
          <span style={{ fontFamily: ANTON, fontSize: size * 0.82, color: "#F6EAD2", filter: blur ? "blur(3px)" : "none", transform: blur ? `translateY(${((t * 30 + i) % 1) * 30 - 15}px)` : "none" }}>{show}</span>
          <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 3, background: "rgba(0,0,0,0.65)" }} /></div>; })}
    </div>
    <div style={{ fontFamily: ANTON, fontSize: size * 0.34, color: "#C8202B", textAlign: "center", marginTop: 14, letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{unit}</div>
  </div>;
};
// brass date plate: 14 | JANUARY | 2024, month tile red; tiles flip in
export const DatePlate: React.FC<{ x: number; y: number; at: number; tiles?: string[] }> = ({ x, y, at, tiles = ["14", "JANUARY", "2024"] }) => {
  const t = useT(); if (t < at) return null; const p = clamp((t - at) / 0.45), fall = easeIn(p);
  const sq = p < 1 ? 1 : 1 - 0.08 * S(clamp((t - at - 0.45) / 0.14) * Math.PI);
  return <div style={{ position: "absolute", left: x, top: lin(fall, 0, 1, -900, y), transform: `translate(-50%,-50%) rotate(${-2 * fall}deg) scaleY(${sq})`,
    background: "linear-gradient(160deg,#e9c46a,#b8862f 45%,#8c6020)", padding: 22, borderRadius: 18, boxShadow: "0 24px 36px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,240,200,0.6)", display: "flex", gap: 14 }}>
    {tiles.map((s, i) => { const done = t > at + 0.55 + i * 0.25;
      return <div key={i} style={{ background: i === 1 ? "linear-gradient(#c22a2a,#8e1515)" : "linear-gradient(#3a2c20,#1c150f)", borderRadius: 10, padding: "8px 22px", minWidth: 90, textAlign: "center",
        boxShadow: "inset 0 2px 0 rgba(255,255,255,0.15)", position: "relative", overflow: "hidden" }}>
        <span style={{ fontFamily: ANTON, fontSize: 108, color: "#F6EAD2", letterSpacing: "0.04em", filter: done ? "none" : "blur(3px)", opacity: t > at + 0.4 ? 1 : 0 }}>
          {done ? s : s.split("").map((c, j) => (/\d/.test(c) ? DIG[Math.floor((t * 31 + j) % 10)] : "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor((t * 29 + j * 5) % 26)])).join("")}</span>
        <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 3, background: "rgba(0,0,0,0.6)" }} /></div>; })}
  </div>;
};
// cream evidence card: slides up, rotates -3 -> -1.5, pin pops; real serif text + its source
export const SrcCard: React.FC<{ x: number; y: number; w: number; at: number; head: string; source?: string; kicker?: string; rot?: number; size?: number }> =
  ({ x, y, w, at, head, source, kicker, rot = -1.5, size = 52 }) => {
    const t = useT(); if (t < at) return null; const p = easeOut(clamp((t - at) / 0.5)); const pin = clamp((t - at - 0.4) / 0.15);
    return <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translate(-50%,-50%) translateY(${(1 - p) * 260}px) rotate(${rot - 1.5 * (1 - p)}deg)`, opacity: clamp(p * 3) }}>
      <div style={{ background: "linear-gradient(175deg,#F7EEDC,#EADBBF)", padding: "40px 42px 32px", borderRadius: 6, boxShadow: "0 22px 30px rgba(0,0,0,0.45)" }}>
        {kicker ? <div style={{ fontFamily: "Georgia, 'DejaVu Serif', serif", fontSize: 30, color: "#8a2a20", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 12 }}>{kicker}</div> : null}
        <div style={{ fontFamily: "Georgia, 'DejaVu Serif', serif", fontWeight: 700, fontSize: size, lineHeight: 1.12, color: "#22170e", whiteSpace: "pre-line" }}>{head}</div>
        {source ? <div style={{ fontFamily: "Georgia, 'DejaVu Serif', serif", fontStyle: "italic", fontSize: 30, color: "#5b4a38", marginTop: 18, borderTop: "2px solid rgba(60,40,20,0.25)", paddingTop: 12 }}>{source}</div> : null}
      </div>
      {pin > 0 ? <Img src={src("PR11")} style={{ position: "absolute", left: w / 2 - 45, top: -58, width: 90, transform: `scale(${lin(pin, 0, 1, 1.4, 1)})`, opacity: pin }} /> : null}
    </div>;
  };
// sticky note with a handwritten-style word, slapped onto a wall
export const Note: React.FC<{ x: number; y: number; w: number; at: number; text: string; rot?: number; red?: number }> = ({ x, y, w, at, text, rot = -4, red = 0 }) => {
  const t = useT(); if (t < at) return null; const p = clamp((t - at) / 0.18);
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: w, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lin(p, 0, 1, 1.35, 1, easeOut)})`, opacity: clamp(p * 2),
    background: `linear-gradient(170deg, ${red > 0 ? `rgba(255,120,110,${red})` : "#FFF3B8"}, #F6DF7E)`, boxShadow: "0 16px 22px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <span style={{ fontFamily: ANTON, fontSize: w * 0.2, color: "#2a1c10", letterSpacing: "0.03em" }}>{text}</span></div>;
};
// pop in (scale from 0 with overshoot), for things that shouldn't fall (smoke, glows)
export const Pop: React.FC<{ k: string; x: number; y: number; w: number; at: number; rot?: number; opacity?: number }> = ({ k, x, y, w, at, rot = 0, opacity = 1 }) => {
  const t = useT(); if (t < at) return null; const p = clamp((t - at) / 0.3);
  return <Pic k={k} x={x} y={y - (1 - easeOut(p)) * 40} w={w * backOut(p)} rot={rot} opacity={opacity * clamp(p * 3)} />;
};
// an analogue clock face drawn over AL01 (hands sweep from h0 to h1 hours)
export const ClockHands: React.FC<{ x: number; y: number; r: number; h0: number; h1: number; t0: number; t1: number }> = ({ x, y, r, h0, h1, t0, t1 }) => {
  const t = useT(); const h = lin(t, t0, t1, h0, h1, easeIO); const ha = (h % 12) * 30 - 90, ma = (h % 1) * 360 - 90;
  const hand = (a: number, len: number, wd: number) => <line x1={x} y1={y} x2={x + Math.cos((a * Math.PI) / 180) * len} y2={y + Math.sin((a * Math.PI) / 180) * len} stroke="#1d140c" strokeWidth={wd} strokeLinecap="round" />;
  return <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>{hand(ha, r * 0.5, 12)}{hand(ma, r * 0.78, 7)}<circle cx={x} cy={y} r={10} fill="#8c6020" /></svg>;
};
