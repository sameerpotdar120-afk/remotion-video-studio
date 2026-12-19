// Samulation channel branding: profile logo (800x800) and YouTube banner (2560x1440). No characters, all drawn in code.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ANTON } from "../co_mm/kit";

const GOLD = "linear-gradient(180deg,#FFF1C4 0%,#FDDE99 35%,#FCBE51 70%,#E0962B 100%)";
const CREAM = "#FCF1DD", RED = "#C8202B";

// warm walnut desk with grain + film grain
const Walnut: React.FC<{ w: number; h: number; seed?: number }> = ({ w, h, seed = 3 }) => <>
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #5a3418 0%, #351d0c 45%, #160b04 100%)" }} />
  <svg width={w} height={h} style={{ position: "absolute", opacity: 0.35, mixBlendMode: "overlay" }}>
    <filter id={`wood${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.004 0.09" numOctaves="3" seed={seed} /></filter>
    <rect width={w} height={h} filter={`url(#wood${seed})`} /></svg>
  <svg width={w} height={h} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "overlay" }}>
    <filter id={`grn${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} /></filter>
    <rect width={w} height={h} filter={`url(#grn${seed})`} /></svg>
</>;

// faint compass rose + map grid (history / journeys), gold lines
const Compass: React.FC<{ cx: number; cy: number; r: number; opacity: number }> = ({ cx, cy, r, opacity }) =>
  <svg width={cx * 2} height={cy * 2} style={{ position: "absolute", left: 0, top: 0, opacity }}>
    <g stroke="#FCBE51" fill="none" strokeWidth={r / 260}>
      <circle cx={cx} cy={cy} r={r} /><circle cx={cx} cy={cy} r={r * 0.94} strokeDasharray={`${r / 60} ${r / 40}`} /><circle cx={cx} cy={cy} r={r * 0.62} />
      {Array.from({ length: 72 }, (_, i) => { const a = (i * 5 * Math.PI) / 180, l = i % 6 === 0 ? 0.88 : 0.91;
        return <line key={i} x1={cx + Math.cos(a) * r * l} y1={cy + Math.sin(a) * r * l} x2={cx + Math.cos(a) * r * 0.94} y2={cy + Math.sin(a) * r * 0.94} />; })}
    </g>
    <g fill="#FCBE51">
      {[0, 90, 180, 270].map((d) => { const a = (d * Math.PI) / 180, b = a + Math.PI / 2;
        return <polygon key={d} points={`${cx + Math.cos(a) * r * 0.86},${cy + Math.sin(a) * r * 0.86} ${cx + Math.cos(b) * r * 0.08},${cy + Math.sin(b) * r * 0.08} ${cx - Math.cos(b) * r * 0.08},${cy - Math.sin(b) * r * 0.08}`} />; })}
      {[45, 135, 225, 315].map((d) => { const a = (d * Math.PI) / 180, b = a + Math.PI / 2;
        return <polygon key={d} opacity={0.6} points={`${cx + Math.cos(a) * r * 0.55},${cy + Math.sin(a) * r * 0.55} ${cx + Math.cos(b) * r * 0.06},${cy + Math.sin(b) * r * 0.06} ${cx - Math.cos(b) * r * 0.06},${cy - Math.sin(b) * r * 0.06}`} />; })}
    </g>
  </svg>;

const GoldText: React.FC<{ children: React.ReactNode; size: number; spacing?: string; style?: React.CSSProperties }> = ({ children, size, spacing = "0.04em", style }) =>
  <div style={{ filter: `drop-shadow(0 ${size * 0.04}px ${size * 0.05}px rgba(0,0,0,0.8)) drop-shadow(0 0 ${size * 0.18}px rgba(252,190,81,0.45))`, ...style }}>
    <div style={{ fontFamily: ANTON, fontSize: size, lineHeight: 1, letterSpacing: spacing, whiteSpace: "nowrap", textTransform: "uppercase",
      background: GOLD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{children}</div></div>;

// ---------- profile logo: gold S in a double ring on walnut (reads at 98 px) ----------
export const SamLogo: React.FC = () => <AbsoluteFill style={{ background: "#160b04", overflow: "hidden" }}>
  <Walnut w={800} h={800} />
  <Compass cx={400} cy={400} r={330} opacity={0.16} />
  <div style={{ position: "absolute", left: 400 - 300, top: 400 - 300, width: 600, height: 600, borderRadius: 300, border: "14px solid #FCBE51",
    boxShadow: "0 0 40px rgba(252,190,81,0.35), inset 0 0 30px rgba(0,0,0,0.6)" }} />
  <div style={{ position: "absolute", left: 400 - 266, top: 400 - 266, width: 532, height: 532, borderRadius: 266, border: `6px solid ${RED}` }} />
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <GoldText size={470} spacing="0" style={{ marginTop: 28 }}>S</GoldText>
  </AbsoluteFill>
</AbsoluteFill>;

// ---------- banner: 2560x1440, everything important inside the 1546x423 safe area (507..930) ----------
export const SamBanner: React.FC = () => <AbsoluteFill style={{ background: "#160b04", overflow: "hidden" }}>
  <Walnut w={2560} h={1440} seed={7} />
  <Compass cx={1280} cy={720} r={640} opacity={0.1} />
  {/* notebook spine + punched holes, the same look as the videos */}
  <div style={{ position: "absolute", left: 1270, top: 0, width: 20, height: 1440, background: "linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,0.18) 40%,rgba(0,0,0,0.18) 60%,rgba(0,0,0,0))" }} />
  {[150, 400, 650, 900, 1150, 1400].map((y) => <div key={y} style={{ position: "absolute", left: 470 - 15, top: y - 15 - 60, width: 30, height: 30, borderRadius: 15,
    background: "rgba(10,5,2,0.8)", boxShadow: "inset 0 3px 4px rgba(0,0,0,0.7), 0 1.5px 0 rgba(255,240,220,0.25)" }} />)}
  <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.5) 100%)" }} />
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
    <GoldText size={215} spacing="0.06em" style={{ marginTop: 0 }}>Samulation</GoldText>
    <div style={{ marginTop: 18, padding: "12px 36px 8px", background: "#F3E6CC", border: `6px double ${RED}`, borderRadius: 12, transform: "rotate(-1.5deg)",
      boxShadow: "0 16px 26px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: ANTON, fontSize: 52, letterSpacing: "0.12em", color: RED, whiteSpace: "nowrap", textTransform: "uppercase" }}>True history · Animated</div>
    </div>
  </AbsoluteFill>
</AbsoluteFill>;

export const SAM_CREAM = CREAM;
