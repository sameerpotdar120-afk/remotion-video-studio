// "Your Second Heart": the real-world scenes (the creator's GPT plates + code-made props), each a keyframed
// camera over a world, with motivated transitions (whip, zoom-through, pull-out) applied by <Xf>.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import A from "./assets.json";
import { FlapPlate, DatePlate, Tick, Ring, ANTON, easeIO, easeIn, easeOut, backOut, lin } from "../co_mm/kit";
import { clamp } from "./Body";

// ---------- basics ----------
type Asset = { w: number; h: number; bbox: number[] };
const AS = A as Record<string, Asset>;
const asp = (k: string) => (k === "WD01" || k === "MU01" ? 1600 / 2400 : AS[k].w / AS[k].h);
export const csrc = (k: string) => staticFile(`calf/${k}.webp`);
const ez = (t: number, a: number, b: number) => easeIO(clamp((t - a) / (b - a)));

// image in world units: (x, y) is where the image point (fx, fy) lands; w = full image width
export const CP: React.FC<{ k: string; x: number; y: number; w: number; fx?: number; fy?: number; rot?: number; sx?: number; sy?: number;
  opacity?: number; blur?: number; filter?: string; shadow?: boolean }> = ({ k, x, y, w, fx = 0.5, fy = 0.5, rot = 0, sx = 1, sy = 1, opacity = 1, blur = 0, filter = "", shadow }) => {
  const h = w / asp(k);
  return <Img src={csrc(k)} style={{ position: "absolute", left: x - w * fx, top: y - h * fy, width: w, height: h, opacity,
    transform: `rotate(${rot}deg) scale(${sx},${sy})`, transformOrigin: `${fx * 100}% ${fy * 100}%`,
    filter: `${blur > 0.3 ? `blur(${blur}px)` : ""} ${shadow ? "drop-shadow(0 22px 26px rgba(0,0,0,0.45))" : ""} ${filter}` || undefined }} />;
};

// ---------- camera ----------
// the camera's target point sits a little below centre (the titles own the top of the frame)
export const AY = 1150;
export type CK = [number, number, number, number, number?]; // [t, x, y, scale, roll]
export const camK = (t: number, K: CK[]) => {
  if (t <= K[0][0]) return { x: K[0][1], y: K[0][2], s: K[0][3], r: K[0][4] ?? 0 };
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) {
    const a = K[i], b = K[i + 1], p = ez(t, a[0], b[0]);
    return { x: lin(p, 0, 1, a[1], b[1]), y: lin(p, 0, 1, a[2], b[2]), s: a[3] * Math.pow(b[3] / a[3], p), r: lin(p, 0, 1, a[4] ?? 0, b[4] ?? 0) };
  }
  const z = K[K.length - 1]; return { x: z[1], y: z[2], s: z[3], r: z[4] ?? 0 };
};
// camera speed in screen px / s (for motion blur)
export const camSpeed = (t: number, K: CK[]) => { const a = camK(t - 1 / 30, K), b = camK(t, K);
  return Math.hypot((b.x - a.x) * b.s, (b.y - a.y) * b.s, (b.s - a.s) * 900) * 30; };
// world point (x, y) at the frame centre, scale s, roll r; plus screen jitter
export const Cam: React.FC<{ c: { x: number; y: number; s: number; r: number }; jx?: number; jy?: number; blur?: number; children: React.ReactNode }> =
  ({ c, jx = 0, jy = 0, blur = 0, children }) => <AbsoluteFill style={{ overflow: "hidden", filter: blur > 0.4 ? `blur(${Math.min(blur, 14)}px)` : undefined }}>
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0",
      transform: `translate(${540 + jx}px,${AY + jy}px) rotate(${c.r}deg) scale(${c.s}) translate(${-c.x}px,${-c.y}px)` }}>{children}</div>
  </AbsoluteFill>;
export const toScreen = (c: { x: number; y: number; s: number }, x: number, y: number) => [540 + (x - c.x) * c.s, AY + (y - c.y) * c.s];
// punch-in (quick zoom bump) and decaying shake
export const punch = (t: number, at: number, amt = 0.08) => t < at ? 0 : amt * Math.exp(-(t - at) * 7) * clamp((t - at) / 0.06);
export const shk = (t: number, at: number, amp = 12, dur = 0.35): [number, number] => { if (t < at || t > at + dur) return [0, 0];
  const k = 1 - (t - at) / dur; return [Math.sin(t * 91) * amp * k, Math.cos(t * 77) * amp * k * 0.8]; };
export const sum2 = (...v: [number, number][]): [number, number] => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);

// ---------- transitions ----------
export type Tr = { at: number; kind: "whip" | "zoom" | "pull" | "fade"; dx?: number; dy?: number; ox?: number; oy?: number };
const trIn = (t: number, tr?: Tr) => {
  const o = { x: 0, y: 0, z: 1, bx: 0, by: 0, op: 1 }; if (!tr || t < tr.at) return o;
  if (tr.kind === "whip") { const p = clamp((t - tr.at) / 0.22), k = 1 - easeOut(p), dx = tr.dx ?? 0, dy = tr.dy ?? 0;
    o.x = -dx * 170 * k; o.y = -dy * 170 * k; o.z = 1 + 0.3 * k; o.bx = Math.abs(dx) * 60 * k * k; o.by = Math.abs(dy) * 60 * k * k; }
  if (tr.kind === "zoom" || tr.kind === "pull") { const p = clamp((t - tr.at) / 0.4), k = 1 - easeOut(p); o.z = 1 + 0.75 * k; o.bx = o.by = 16 * k; }
  if (tr.kind === "fade") o.op = clamp((t - tr.at) / 0.3);
  return o;
};
const trOut = (t: number, tr?: Tr) => {
  const o = { x: 0, y: 0, z: 1, bx: 0, by: 0, op: 1 }; if (!tr) return o;
  if (tr.kind === "whip") { const p = clamp((t - (tr.at - 0.14)) / 0.14), k = easeIn(p), dx = tr.dx ?? 0, dy = tr.dy ?? 0;
    o.x = dx * 170 * k; o.y = dy * 170 * k; o.z = 1 + 0.3 * k; o.bx = Math.abs(dx) * 60 * k; o.by = Math.abs(dy) * 60 * k; }
  if (tr.kind === "zoom") { const p = clamp((t - (tr.at - 0.3)) / 0.3), k = p * p * p; o.z = 1 + 7 * k; o.bx = o.by = 22 * k; }
  if (tr.kind === "pull") { const p = clamp((t - (tr.at - 0.25)) / 0.25), k = easeIn(p); o.z = 1 - 0.3 * k; o.bx = o.by = 16 * k; o.op = 1 - 0.5 * k; }
  if (tr.kind === "fade") o.op = 1 - clamp((t - (tr.at - 0.3)) / 0.3);
  return o;
};
export const Xf: React.FC<{ t: number; id: string; inn?: Tr; out?: Tr; children: React.ReactNode }> = ({ t, id, inn, out, children }) => {
  const a = trIn(t, inn), b = trOut(t, out);
  const x = a.x + b.x, y = a.y + b.y, z = a.z * b.z, bx = a.bx + b.bx, by = a.by + b.by, op = a.op * b.op;
  const ox = out?.kind === "zoom" ? out.ox ?? 540 : 540, oy = out?.kind === "zoom" ? out.oy ?? 960 : 960;
  const blur = bx + by > 0.6;
  return <AbsoluteFill style={{ background: "#000" }}>
    {blur ? <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} /></filter></svg> : null}
    <AbsoluteFill style={{ transform: `translate(${x}px,${y}px) scale(${z})`, transformOrigin: `${ox}px ${oy}px`, opacity: op, filter: blur ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
  </AbsoluteFill>;
};

// ---------- surfaces ----------
export const Surface: React.FC<{ k: "WD01" | "MU01"; x: number; y: number; w: number; h: number }> = ({ k, x, y, w, h }) =>
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, backgroundImage: `url(${csrc(k)})`, backgroundSize: "1600px 2400px" }} />;
const shadowEl = (x: number, y: number, w: number, h: number, o = 0.5) => <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: "50%",
  background: `radial-gradient(ellipse, rgba(0,0,0,${o}), rgba(0,0,0,0) 70%)` }} />;
export const ContactShadow: React.FC<{ x: number; y: number; w: number; h?: number; o?: number }> = ({ x, y, w, h = w * 0.16, o = 0.5 }) => shadowEl(x, y, w, h, o);

// drop + squash for a world prop; returns [yOffset, squashY, blur]
export const dropK = (t: number, at: number, dur = 0.32, from = 1700): [number, number, number] => {
  if (t < at) return [-99999, 1, 0];
  const p = clamp((t - at) / dur), f = easeIn(p);
  const sq = p < 1 ? 1 : 1 - 0.09 * Math.exp(-(t - at - dur) * 14) * Math.abs(Math.sin((t - at - dur) * 30));
  return [-(1 - f) * from, sq, (1 - p) * 10];
};

// ---------- the kid's leg (LG01 flat / LG02 heel up) ----------
export const KID_HZ = 4.2; // 96.2 s * 4.2 = 404.04 cycles, so the last frame matches the first (loop)
export const kidUp = (t: number, hz = KID_HZ) => ((t * hz) % 1) < 0.5;
export const KidLeg: React.FC<{ t: number; x: number; y: number; w: number; up: boolean; dy?: number; blur?: number }> = ({ t, x, y, w, up, dy = 0, blur = 0 }) => {
  void t;
  return <>
    <ContactShadow x={x + w * 0.79} y={y + 18} w={w * 0.34} o={up ? 0.3 : 0.5} />
    <CP k={up ? "LG02" : "LG01"} x={x} y={y + (up ? -10 : 0) + dy} w={w} fx={0.046} fy={0.784} blur={blur} />
  </>;
};
// the classroom world: BG01 at 1620 wide (2430 tall); the kid's leg under the desk
export const CLASS_W = 1620;
export const CLASS_LEG = { x: -80, y: 2110, w: 1500 };
export const CLASS_CALF = { x: CLASS_LEG.x + (0.70 - 0.046) * CLASS_LEG.w, y: CLASS_LEG.y - (0.784 - 0.55) * CLASS_LEG.w * 16 / 9 };
export const Classroom: React.FC<{ t: number; hz?: number; legDy?: number; legBlur?: number; slow?: boolean }> = ({ t, hz = KID_HZ, legDy = 0, legBlur = 0 }) =>
  <>
    <CP k="BG01" x={0} y={0} w={CLASS_W} fx={0} fy={0} />
    <KidLeg t={t} {...CLASS_LEG} up={kidUp(t, hz)} dy={legDy} blur={legBlur} />
  </>;
// bounce jitter: a small camera bump when the foot lands
export const landJit = (t: number, hz = KID_HZ, amp = 4): [number, number] => { const ph = (t * hz) % 1; const k = ph >= 0.5 ? Math.exp(-(ph - 0.5) / hz * 40) : 0;
  return [0, amp * k * Math.sin((ph - 0.5) * 40)]; };

// HD01 finger wag, in screen space: whips in from the right, wags, whips out
export const FingerWag: React.FC<{ t: number; at: number; out: number }> = ({ t, at, out }) => {
  if (t < at || t > out + 0.25) return null;
  const pin = clamp((t - at) / 0.22), po = clamp((t - out) / 0.2);
  const x = 1090 + (1 - easeOut(pin)) * 900 + easeIn(po) * 1000, wag = Math.sin((t - at) * 2 * Math.PI * 3.2) * 9 * pin;
  const blur = (1 - pin) * 14 + po * 16;
  return <div style={{ position: "absolute", left: 0, top: 0 }}>
    <CP k="HD01" x={x} y={840} w={1050} fx={0.6} fy={0.55} rot={wag - 4} blur={blur} shadow />
  </div>;
};

// ---------- the x-ray lens: a circle that shows another view (centred on the lens) ----------
export const Lens: React.FC<{ x: number; y: number; r: number; children: React.ReactNode }> = ({ x, y, r, children }) => {
  if (r < 2) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
    <div style={{ position: "absolute", left: x - 540, top: y - 960, width: 1080, height: 1920, clipPath: `circle(${r}px at 540px 960px)`, background: "#050a1e" }}>{children}</div>
    <div style={{ position: "absolute", left: x - r - 8, top: y - r - 8, width: 2 * r + 16, height: 2 * r + 16, borderRadius: "50%",
      border: "10px solid #F3E6CC", boxShadow: "0 18px 34px rgba(0,0,0,0.55), inset 0 0 40px rgba(120,170,255,0.35)" }} />
    <div style={{ position: "absolute", left: x - r * 0.62, top: y - r * 0.8, width: r * 0.7, height: r * 0.35, borderRadius: "50%",
      background: "radial-gradient(ellipse, rgba(255,255,255,0.22), rgba(255,255,255,0) 70%)", transform: "rotate(-30deg)" }} />
  </div>;
};

// ---------- the study paper (real study, real wording) ----------
const SERIF = "Georgia, 'DejaVu Serif', serif";
export const Paper: React.FC<{ t: number; x: number; y: number; w: number; rot?: number; at: number; kicker: string; head: string; src: string;
  hl: string; hlAt: number; lines?: number }> = ({ t, x, y, w, rot = -2.5, at, kicker, head, src, hl, hlAt, lines = 7 }) => {
  if (t < at) return null;
  const p = easeOut(clamp((t - at) / 0.45)), hlk = easeOut(clamp((t - hlAt) / 0.45));
  return <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transform: `translateY(${(1 - p) * 1400}px) translateY(-50%) rotate(${rot - 3 * (1 - p)}deg)` }}>
    <div style={{ background: "linear-gradient(175deg,#FBF5E8,#EFE3CC)", padding: "56px 58px 50px", borderRadius: 6, boxShadow: "0 30px 40px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: SERIF, fontSize: 26, letterSpacing: "0.14em", color: "#8a2a20", textTransform: "uppercase" }}>{kicker}</div>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 58, lineHeight: 1.08, color: "#1f150c", marginTop: 18 }}>{head}</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: "#5b4a38", marginTop: 16 }}>{src}</div>
      <div style={{ height: 2, background: "rgba(60,40,20,0.25)", margin: "26px 0 24px" }} />
      {Array.from({ length: lines }, (_, i) => <div key={i} style={{ height: 14, borderRadius: 7, background: "rgba(60,40,20,0.16)", margin: "0 0 16px", width: `${[100, 94, 98, 88, 96, 72, 90, 84][i % 8]}%` }} />)}
      <div style={{ position: "relative", marginTop: 20, fontFamily: SERIF, fontWeight: 700, fontSize: 40, lineHeight: 1.2, color: "#1f150c" }}>
        <div style={{ position: "absolute", left: -10, top: -2, bottom: -2, width: `calc(${hlk * 100}% + 20px)`, background: "rgba(255,214,64,0.75)", borderRadius: 6, mixBlendMode: "multiply" }} />
        <span style={{ position: "relative" }}>{hl}</span>
      </div>
    </div>
  </div>;
};

// ---------- clock face (code-drawn); h = hours on the dial ----------
export const Clock: React.FC<{ x: number; y: number; r: number; h: number; blur?: number; label?: string }> = ({ x, y, r, h, blur = 0, label }) => {
  const ha = ((h % 12) * 30 - 90) * Math.PI / 180, ma = ((h % 1) * 360 - 90) * Math.PI / 180;
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r }}>
    <svg width={2 * r} height={2 * r} style={{ overflow: "visible", filter: "drop-shadow(0 22px 24px rgba(0,0,0,0.5))" }}>
      <circle cx={r} cy={r} r={r} fill="#22170f" /><circle cx={r} cy={r} r={r * 0.9} fill="#F7EEDC" />
      {Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return <line key={i} x1={r + Math.cos(a) * r * 0.78} y1={r + Math.sin(a) * r * 0.78} x2={r + Math.cos(a) * r * 0.86} y2={r + Math.sin(a) * r * 0.86}
        stroke="#22170f" strokeWidth={i % 3 === 0 ? 10 : 5} strokeLinecap="round" />; })}
      <g style={{ filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
        <line x1={r} y1={r} x2={r + Math.cos(ha) * r * 0.48} y2={r + Math.sin(ha) * r * 0.48} stroke="#22170f" strokeWidth={16} strokeLinecap="round" />
        <line x1={r} y1={r} x2={r + Math.cos(ma) * r * 0.74} y2={r + Math.sin(ma) * r * 0.74} stroke="#C8202B" strokeWidth={9} strokeLinecap="round" />
      </g>
      <circle cx={r} cy={r} r={14} fill="#b8862f" />
    </svg>
    {label ? <div style={{ position: "absolute", left: -300, right: -300, top: 2 * r + 30, textAlign: "center", fontFamily: ANTON, fontSize: 92, color: "#F6EAD2",
      letterSpacing: "0.03em", textShadow: "0 6px 14px rgba(0,0,0,0.6)" }}>{label}</div> : null}
  </div>;
};

// ---------- risk gauge (semicircle, needle from 0 = low to 1 = high) ----------
export const Gauge: React.FC<{ x: number; y: number; r: number; v: number; label: string }> = ({ x, y, r, v, label }) => {
  const arc = (a0: number, a1: number, c: string) => { const p0 = [r + Math.cos(Math.PI + a0 * Math.PI) * r, r + Math.sin(Math.PI + a0 * Math.PI) * r],
    p1 = [r + Math.cos(Math.PI + a1 * Math.PI) * r, r + Math.sin(Math.PI + a1 * Math.PI) * r];
    return <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`} stroke={c} strokeWidth={r * 0.2} fill="none" />; };
  const na = Math.PI + v * Math.PI;
  return <div style={{ position: "absolute", left: x - r, top: y - r }}>
    <svg width={2 * r} height={r * 1.25} viewBox={`${-r * 0.12} ${-r * 0.12} ${r * 2.24} ${r * 1.4}`} style={{ overflow: "visible", filter: "drop-shadow(0 16px 20px rgba(0,0,0,0.4))" }}>
      {arc(0, 0.34, "#3DBE5A")}{arc(0.34, 0.67, "#F2C230")}{arc(0.67, 1, "#E3243B")}
      <line x1={r} y1={r} x2={r + Math.cos(na) * r * 0.86} y2={r + Math.sin(na) * r * 0.86} stroke="#1f150c" strokeWidth={r * 0.06} strokeLinecap="round" />
      <circle cx={r} cy={r} r={r * 0.09} fill="#1f150c" />
    </svg>
    <div style={{ position: "absolute", left: 0, width: 2 * r, top: r * 1.3, textAlign: "center", fontFamily: ANTON, fontSize: r * 0.36, color: "#1f150c", letterSpacing: "0.04em" }}>{label}</div>
  </div>;
};

// ---------- fill ring: "more than half" ----------
export const HalfRing: React.FC<{ t: number; at: number; x: number; y: number; r: number }> = ({ t, at, x, y, r }) => {
  if (t < at) return null;
  const p = easeOut(clamp((t - at) / 0.3)), f = 0.56 * ez(t, at + 0.2, at + 1.3), L = 2 * Math.PI * r;
  return <div style={{ position: "absolute", left: x - r - 40, top: y - r - 40, opacity: p, transform: `scale(${lin(p, 0, 1, 0.6, 1)})` }}>
    <svg width={2 * r + 80} height={2 * r + 80} style={{ filter: "drop-shadow(0 12px 20px rgba(0,0,0,0.55))" }}>
      <circle cx={r + 40} cy={r + 40} r={r} stroke="rgba(10,20,60,0.75)" strokeWidth={46} fill="none" />
      <circle cx={r + 40} cy={r + 40} r={r} stroke="#8fb4ff" strokeWidth={34} fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - f)} transform={`rotate(-90 ${r + 40} ${r + 40})`} strokeLinecap="round" />
      <line x1={r + 40} y1={r + 40 + r - 34} x2={r + 40} y2={r + 40 + r + 34} stroke="#F6EAD2" strokeWidth={8} />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: r + 40 - 70, textAlign: "center", fontFamily: ANTON, fontSize: 120, color: "#F6EAD2", lineHeight: 1 }}>{Math.round(f * 100)}%</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: r + 40 + 54, textAlign: "center", fontFamily: ANTON, fontSize: 40, color: "#8fb4ff", letterSpacing: "0.08em" }}>PUSHED UP</div>
  </div>;
};

// ---------- blood-sugar graph (screen space) ----------
export const Graph: React.FC<{ t: number; at: number; half: number }> = ({ t, at, half }) => {
  const W0 = 900, H0 = 900, x0 = 90, y0 = 520;
  const curve = (amp: number) => { const pts: string[] = []; for (let i = 0; i <= 60; i++) { const u = i / 60, g = amp * Math.pow(u * 3, 1.6) * Math.exp(-u * 4.8) * 2.4;
    pts.push(`${x0 + 60 + u * (W0 - 120)},${y0 + H0 - 120 - g * (H0 - 260)}`); } return "M " + pts.join(" L "); };
  const L = 2000, p1 = ez(t, at + 0.15, at + 0.85), p2 = ez(t, half, half + 0.7);
  return <AbsoluteFill>
    <Surface k="MU01" x={-200} y={-200} w={1500} h={2400} />
    <div style={{ position: "absolute", left: x0, top: y0, width: W0, height: H0, background: "#FBF5E8", borderRadius: 8, boxShadow: "0 30px 40px rgba(0,0,0,0.45)", transform: "rotate(-1.5deg)",
      backgroundImage: "linear-gradient(rgba(70,120,200,0.16) 2px, transparent 2px), linear-gradient(90deg, rgba(70,120,200,0.16) 2px, transparent 2px)", backgroundSize: "60px 60px" }}>
      <div style={{ position: "absolute", left: 40, top: 30, fontFamily: ANTON, fontSize: 50, color: "#1f150c", letterSpacing: "0.04em" }}>BLOOD SUGAR</div>
      <div style={{ position: "absolute", right: 40, bottom: 34, fontFamily: ANTON, fontSize: 40, color: "#5b4a38", letterSpacing: "0.04em" }}>3 HOURS AFTER THE DRINK →</div>
    </div>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: "rotate(-1.5deg)", transformOrigin: `${x0 + W0 / 2}px ${y0 + H0 / 2}px` }}>
      <line x1={x0 + 60} y1={y0 + H0 - 120} x2={x0 + W0 - 50} y2={y0 + H0 - 120} stroke="#1f150c" strokeWidth={6} />
      <line x1={x0 + 60} y1={y0 + 130} x2={x0 + 60} y2={y0 + H0 - 120} stroke="#1f150c" strokeWidth={6} />
      <path d={curve(1)} stroke={p2 > 0 ? "rgba(140,120,100,0.7)" : "#E3243B"} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p1)} />
      {p2 > 0 ? <path d={curve(0.5)} stroke="#3DBE5A" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p2)} /> : null}
    </svg>
    {p1 > 0.9 ? <div style={{ position: "absolute", left: 560, top: y0 + 210, fontFamily: ANTON, fontSize: 46, color: p2 > 0 ? "#8a7a68" : "#E3243B", opacity: clamp((p1 - 0.9) * 10) }}>SITTING STILL</div> : null}
    {p2 > 0.85 ? <div style={{ position: "absolute", left: 560, top: y0 + 560, fontFamily: ANTON, fontSize: 52, color: "#2c9a46", opacity: clamp((p2 - 0.85) * 7) }}>HEEL RAISES</div> : null}
  </AbsoluteFill>;
};

// ---------- hand-drawn arrow (world space) ----------
export const Arrow: React.FC<{ t: number; at: number; d: string; len: number; head: [number, number, number]; color?: string }> = ({ t, at, d, len, head, color = "#FCF1DD" }) => {
  if (t < at) return null; const p = easeOut(clamp((t - at) / 0.4)); const [hx, hy, ha] = head;
  return <svg width={4000} height={4000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.35))" }}>
    <path d={d} stroke={color} strokeWidth={18} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
    {p > 0.95 ? <path d={`M ${hx - 50} ${hy - 40} L ${hx} ${hy} L ${hx + 50} ${hy - 40}`} stroke={color} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round"
      transform={`rotate(${ha} ${hx} ${hy})`} /> : null}
  </svg>;
};

// ---------- the calf cutaway with the hinged skin flap (LG04 + LG05) ----------
// LG04 window (red) in image fractions: x .317–.478, y .394–.616. LG05 outer piece x .0815–.4954, inner .5255–.9463, y .168–.772
export const CALF_IMG = { x0: 0.317, x1: 0.478, y0: 0.394, y1: 0.616 };
export const Cutaway: React.FC<{ x: number; y: number; w: number; open: number; sy?: number; dy?: number; blur?: number }> = ({ x, y, w, open, sy = 1, dy = 0, blur = 0 }) => {
  const h = w * 16 / 9, fx = 0.52, fy = 0.49;
  const L = x + (CALF_IMG.x0 - fx) * w, T = y + (CALF_IMG.y0 - fy) * h, fw = (CALF_IMG.x1 - CALF_IMG.x0) * w, fh = (CALF_IMG.y1 - CALF_IMG.y0) * h;
  const gw = fw * 1.14, gh = fh * 1.08, gl = L - (gw - fw) * 0.5, gt = T - (gh - fh) * 0.5;
  const piece = (x0: number) => { const iw = gw / 0.4139, ih = gh / 0.604;
    return <Img src={csrc("LG05")} style={{ position: "absolute", left: -x0 * iw, top: -0.168 * ih, width: iw, height: ih }} />; };
  const ang = -165 * open;
  return <div style={{ position: "absolute", left: 0, top: dy, transform: `scaleY(${sy})`, transformOrigin: `${x}px ${y + h * (0.862 - fy)}px`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
    <ContactShadow x={x + w * 0.05} y={y + h * (0.862 - fy)} w={w * 0.46} />
    <CP k="LG04" x={x} y={y} w={w} fx={fx} fy={fy} />
    <div style={{ position: "absolute", left: gl, top: gt, width: gw, height: gh, perspective: 1400 }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transformOrigin: "0% 50%", transform: `rotateY(${ang}deg)` }}>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", backfaceVisibility: "hidden",
          filter: `saturate(1.2) sepia(0.12) brightness(${0.95 - 0.35 * open})`,
          WebkitMaskImage: `radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, rgba(0,0,0,${Math.min(1, 0.15 + open * 3)}) 100%)` }}>{piece(0.0815)}</div>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", backfaceVisibility: "hidden", transform: "rotateY(180deg) scaleX(-1)" }}>
          <div style={{ position: "absolute", inset: 0, transform: "scaleX(-1)" }}>{piece(0.5255)}</div></div>
      </div>
    </div>
  </div>;
};
export const calfWindow = (x: number, y: number, w: number) => { const h = w * 16 / 9;
  return { x: x + ((CALF_IMG.x0 + CALF_IMG.x1) / 2 - 0.52) * w, y: y + ((CALF_IMG.y0 + CALF_IMG.y1) / 2 - 0.49) * h, w: (CALF_IMG.x1 - CALF_IMG.x0) * w, h: (CALF_IMG.y1 - CALF_IMG.y0) * h }; };

// ---------- adult legs (LG06 flat / LG07 heels up), anchored at the hip (bbox left) and the floor (bbox bottom) ----------
export const AdultLegs: React.FC<{ x: number; y: number; w: number; up: boolean; dx?: number; dy?: number; blur?: number }> = ({ x, y, w, up, dx = 0, dy = 0, blur = 0 }) => <>
  <ContactShadow x={x + dx + w * 0.58} y={y + 14} w={w * 0.6} o={up ? 0.3 : 0.45} />
  <CP k={up ? "LG07" : "LG06"} x={x + dx} y={y + dy} w={w} fx={0.0486} fy={0.7315} blur={blur} />
</>;

export { FlapPlate, DatePlate, Tick, Ring, ANTON, easeIO, easeIn, easeOut, backOut, lin, ez };
