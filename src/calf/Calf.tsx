// "Your Second Heart" (US): the edit, on the VO timeline (seconds = VO seconds after the 1.10x speed-up).
// Camera language: every shot keyframed (eased), a constant drift, punch-ins + decaying shake on hard words,
// motion blur from camera speed, and motivated transitions (zoom-through, tunnel turn, pull-out, focus pull).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TunnelView, VeinView, VeinState, VALVES, clamp, smooth } from "./Body";
import { Title, Notebook, Vig } from "../co_mm/kit";
import { Scenes } from "./Scenes";

export const CALF_FPS = 30;
export const CALF_END = 96.2;
export const CALF_FRAMES = Math.round(CALF_END * CALF_FPS);

// ---------- keyframe helpers ----------
type V3 = [number, number, number];
const ez = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// keys: [time, value]; eased between neighbours, held outside
const keys3 = (t: number, K: [number, V3][]): V3 => { if (t <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return lerp3(K[i][1], K[i + 1][1], ez(t, K[i][0], K[i + 1][0]));
  return K[K.length - 1][1]; };
const keys1 = (t: number, K: [number, number][]) => keys3(t, K.map(([a, v]) => [a, [v, 0, 0]] as [number, V3]))[0];
// punch-in: a quick 4-frame zoom bump that eases back
const punch = (t: number, at: number, amt = 0.08) => t < at ? 0 : amt * Math.exp(-(t - at) * 7) * clamp((t - at) / 0.06);
// shake: decaying, deterministic
const shake = (t: number, at: number, amp = 14, dur = 0.35): [number, number] => { if (t < at || t > at + dur) return [0, 0];
  const k = 1 - (t - at) / dur; return [Math.sin(t * 91) * amp * k, Math.cos(t * 77) * amp * k * 0.8]; };
const add = (...v: [number, number][]) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
const speed3 = (f: (t: number) => V3, t: number) => { const a = f(t - 1 / 30), b = f(t); return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 30; };

// post camera: zoom / offset / roll / blur on top of whatever is rendered (2D layer of the edit)
const Post: React.FC<{ z?: number; x?: number; y?: number; r?: number; blur?: number; children: React.ReactNode }> = ({ z = 1, x = 0, y = 0, r = 0, blur = 0, children }) =>
  <AbsoluteFill style={{ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${z})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;

// the pull-out crosses the vein wall around 23.75-24.1: dip the exposure there so it reads as a blur, not a flash
const crossDip = (t: number) => ez(t, 23.62, 23.8) * (1 - ez(t, 23.95, 24.25));

// ---------- the inside-the-body section (14.4 – 47.5) ----------
// vein long-view camera, keyed on the words
const VEIN_CAM: [number, V3][] = [
  [23.70, [0, -1.6, 0.05]],          // inside the vein, looking up (continuation of the tunnel)
  [25.40, [0.35, 0.7, 9.4]],         // pulled out: the vein between the muscles
  [27.06, [0.15, 0.6, 8.6]],         // slow push
  [28.40, [0.45, 0.85, 4.4]],        // push onto the middle valve ("tiny one-way valves")
  [30.20, [0.35, 0.8, 4.1]],
  [30.80, [0.2, 0.35, 7.4]],         // back out for the squeeze
  [32.66, [0.15, 0.6, 7.0]],
  [33.60, [0.25, 2.5, 6.4]],         // crane up with the blood ("shoots the blood upward")
  [35.30, [0.3, 3.35, 4.6]],
  [35.62, [0.35, 3.45, 3.5]],        // onto the top valve as it snaps shut
  [37.60, [0.3, 3.35, 3.9]],
  [38.20, [0.1, 0.9, 11.5]],         // wide: one heel raise
  [41.90, [0.1, 1.1, 10.8]],
  [42.40, [0.0, 0.5, 8.2]],          // sit still: slow, almost stopped push
  [45.60, [0.0, 0.2, 7.6]],
  [47.20, [0.25, -2.1, 5.6]],        // down onto the bottom valve where the blood pools
];
const VEIN_LOOK: [number, V3][] = [
  [23.70, [0, 4, 0]], [25.40, [0, 0, 0]], [27.06, [0, 0.1, 0]], [28.40, [0, 0.3, 0]], [30.20, [0, 0.3, 0]], [30.80, [0, 0, 0]], [32.66, [0, 0.2, 0]],
  [33.60, [0, 2.2, 0]], [35.30, [0, 3.05, 0]], [35.62, [0, 3.1, 0]], [37.60, [0, 3.05, 0]], [38.20, [0, 0.6, 0]], [41.90, [0, 0.6, 0]],
  [42.40, [0, 0, 0]], [45.60, [0, -0.6, 0]], [47.20, [0, -2.3, 0]],
];

export const BodySection: React.FC<{ t: number }> = ({ t }) => {
  // --- A. artery: zoom in, glide down; "Easy." speeds it up ---
  if (t < 19.6) {
    const uA = 0.04 + 0.035 * (t - 14.4) + 0.06 * Math.max(0, t - 17.88);
    const enter = ez(t, 14.4, 14.85);                                  // zoom-through arrival
    const open = ez(t, 18.62, 19.55);                                  // tunnel turn: the blue circle opens
    const roll = open * 0.5;
    const [sx, sy] = shake(t, 17.88, 6, 0.3);
    return <>
      <Post z={1 + (1 - enter) * 0.7 + punch(t, 17.88, 0.05)} blur={(1 - enter) * 14} x={sx} y={sy}>
        <TunnelView t={t - 14.4} kind="artery" dur={5} u={uA} roll={roll} />
      </Post>
      {t > 18.62 ? <AbsoluteFill style={{ clipPath: `circle(${open * open * 78}% at 50% 46%)` }}>
        <Post z={1 + (1 - open) * 0.35} blur={(1 - open) * 6}><TunnelView t={t - 18.62} kind="vein" dur={5} u={0.62 - 0.02 * (t - 18.62)} roll={-0.4 * (1 - open)} /></Post>
      </AbsoluteFill> : null}
    </>;
  }
  // --- B. vein tunnel: pushing up, against gravity; strain shakes on each stressed word ---
  if (t < 23.7) {
    const [sx, sy] = add(shake(t, 20.58, 7, 0.3), shake(t, 21.28, 7, 0.3), shake(t, 21.64, 10, 0.4), shake(t, 22.56, 6, 0.3));
    const out = ez(t, 23.35, 23.7);                                   // rushing back out (into the pull-out)
    return <Post z={1 + punch(t, 21.64, 0.06) + out * 0.25} blur={out * 10} x={sx} y={sy}>
      <TunnelView t={t - 18.62} kind="vein" dur={5} u={0.62 - 0.02 * (t - 18.62) - 0.012 * Math.max(0, t - 20.58)} />
    </Post>;
  }
  // --- C. the long vein between the muscles ---
  const camF = (x: number) => keys3(x, VEIN_CAM);
  const cam = camF(t), look = keys3(t, VEIN_LOOK);
  const sq = ez(t, 30.8, 31.66) * (1 - ez(t, 34.2, 34.6)) + (ez(t, 38.06, 38.5) * (1 - ez(t, 40.6, 41.4)));  // squeeze; heel raise again
  const valve = t < 30.6 ? 0.55 + 0.35 * Math.sin((t - 23.7) * 1.7) : t < 35.4 ? ez(t, 30.8, 31.4) : t < 38.0 ? 1 - ez(t, 35.42, 35.56) : t < 41.5 ? ez(t, 38.1, 38.6) * (1 - ez(t, 40.9, 41.1)) : 0.5;
  const flow = (t - 23.7) * 0.32 * (1 - ez(t, 34.3, 35.4)) + ez(t, 32.4, 33.7) * 4.6 + ez(t, 38.4, 40.4) * 5.5 - ez(t, 42.1, 44.8) * 0.0;
  const pool = Math.max(ez(t, 35.6, 36.9) * 0.25 * (1 - ez(t, 37.8, 38.1)), ez(t, 45.6, 47.2));
  const s: VeinState = { sq, flow: t > 42.1 ? (42.1 - 23.7) * 0 + flow : flow, valve, pool, clot: 0, cam, look, fov: 30 };
  const enter = ez(t, 23.7, 24.0);
  const spd = speed3(camF, t);
  const focus = t > 27.06 && t < 28.6 ? (1 - ez(t, 27.4, 28.3)) * 7 : 0;            // focus pull onto the valve
  const [sx, sy] = add(shake(t, 31.66, 9, 0.35), shake(t, 35.48, 16, 0.4), shake(t, 38.36, 7, 0.3));
  const z = 1 + punch(t, 35.48, 0.1) + punch(t, 39.36, 0.05) + punch(t, 44.76, 0.04) + sq * 0.03 * Math.sin(t * 9) * 0;
  const flash = t > 35.48 && t < 35.75 ? (1 - (t - 35.48) / 0.27) * 0.35 : 0;
  return <>
    <Post z={z + (1 - enter) * 0.2} x={sx} y={sy} blur={Math.min(9, spd * 0.6) + (1 - enter) * 10 + focus}>
      <AbsoluteFill style={{ filter: `brightness(${1 + 0.3 * ez(t, 30.5, 31.0) * (1 - ez(t, 34.6, 35.2)) - 0.45 * crossDip(t)})` }}><VeinView s={s} t={t} /></AbsoluteFill>
    </Post>
    {flash > 0 ? <AbsoluteFill style={{ background: `rgba(220,235,255,${flash})`, mixBlendMode: "screen" }} /> : null}
  </>;
};

// ---------- titles (MM style), all on the VO words ----------
const N = "\u00a0";
const Titles: React.FC = () => <>
  <Title l1="YOUR TEACHER SAID" t1={0.06} l2="STOP BOUNCING" t2={1.14} tone="pink" out={2.65} size2={132} />
  <Title l1="12-YEAR STUDY" t1={3.18} l2="BARELY FIDGETED" t2={4.76} tone="peach" out={5.7} size2={124} />
  <Title l1="HIGHER RISK" t1={6.74} l2="OF DYING" t2={7.54} tone="pink" out={8.16} size2={132} />
  <Title l2="WHY?" t2={8.22} tone="cyan" out={9.12} size2={170} />
  <Title l1="THAT LITTLE BOUNCE" t1={9.6} l2="SWITCHES ON" t2={10.74} tone="lime" out={11.42} size2={132} />
  <Title l1="YOUR" t1={11.44} l2="SECOND HEART" t2={11.54} tone="gold" out={12.45} size2={132} />
  <Title l1="HIDING IN" t1={12.88} l2="YOUR CALF" t2={13.44} tone="peach" out={14.35} size2={132} />
  <Title l1="YOUR HEART" t1={14.6} l2="PUSHES IT DOWN" t2={15.44} tone="gold" out={17.85} size2={132} />
  <Title l1="EASY." t1={17.9} out={18.55} />
  <Title l1="BACK UP?" t1={18.6} l2="AGAINST GRAVITY" t2={21.28} tone="pink" out={23.65} size2={124} />
  <Title l1="YOUR CALF'S JOB" t1={23.75} l2="BETWEEN MUSCLES" t2={26.2} tone="peach" out={27.0} size2={124} />
  <Title l1="TINY" t1={28.64} l2="ONE-WAY VALVES" t2={29.0} tone="cyan" out={30.3} size2={132} />
  <Title l1="SQUEEZE" t1={30.8} l2="BLOOD SHOOTS UP" t2={32.66} tone="gold" out={34.1} size2={124} />
  <Title l1="RELAX" t1={34.34} l2="VALVES SNAP SHUT" t2={35.48} tone="cyan" out={37.7} size2={116} />
  <Title l1="ONE HEEL RAISE" t1={37.9} l2="OVER HALF GOES UP" t2={39.36} tone="gold" out={42.0} size2={108} />
  <Title l1="SIT STILL" t1={42.54} l2="THE PUMP STOPS" t2={44.1} tone="pink" out={45.65} size2={132} />
  <Title l1="BLOOD" t1={45.7} l2="POOLS" t2={46.16} tone="pink" out={47.5} size2={132} />
  <Title l1="THOUSANDS OF" t1={49.0} l2="UK WOMEN" t2={49.52} tone="peach" out={52.0} size2={132} />
  <Title l1="SAT 7+ HOURS" t1={52.58} l2="BARELY MOVED" t2={54.28} tone="pink" out={55.6} size2={132} />
  <Title l1="HIGHER RISK" t1={56.36} l2="OF DYING" t2={57.12} tone="pink" out={57.8} size2={132} />
  <Title l1="FIDGETED A LOT?" t1={58.18} l2="NO EXTRA RISK" t2={59.18} tone="lime" out={60.45} size2={132} />
  <Title l1="UNIVERSITY OF HOUSTON" t1={60.72} l2="SLOW HEEL RAISES" t2={63.56} tone="gold" out={65.55} size2={116} />
  <Title l1="THE SUGAR SPIKE" t1={65.72} l2="DROPPED BY HALF" t2={66.46} tone="lime" out={67.95} size2={124} />
  <Title l1="THE W.H.O." t1={68.22} l2="4+ HOURS STILL" t2={70.38} tone="cyan" out={71.75} size2={132} />
  <Title l1={N} t1={71.8} l2="A PLANE" t2={71.82} tone="cyan" out={72.36} size2={132} />
  <Title l1={N} t1={72.38} l2="A BUS" t2={72.4} tone="cyan" out={73.0} size2={132} />
  <Title l1={N} t1={73.02} l2="A ROAD TRIP" t2={73.04} tone="cyan" out={73.5} size2={132} />
  <Title l1="YOUR RISK OF A" t1={74.42} l2="BLOOD CLOT" t2={75.24} tone="pink" out={76.05} size2={132} />
  <Title l1="THAT RISK" t1={76.1} l2="IS STILL LOW" t2={77.06} tone="lime" out={77.75} size2={132} />
  <Title l1="BOUNCING YOUR LEG" t1={77.88} l2="NOT A WORKOUT" t2={78.88} tone="pink" out={79.95} size2={132} />
  <Title l1="IT CAN'T REPLACE" t1={80.14} l2="EXERCISE" t2={80.66} tone="gold" out={81.6} size2={132} />
  <Title l1="AT YOUR DESK" t1={81.88} l2="BOUNCE YOUR LEGS" t2={83.56} tone="lime" out={84.7} size2={116} />
  <Title l1="RAISE YOUR HEELS" t1={84.76} l2="WALK EVERY HOUR" t2={85.7} tone="gold" out={87.15} size2={124} />
  <Title l1="NEXT TIME THEY SAY" t1={87.4} l2="STOP BOUNCING" t2={88.36} tone="pink" out={89.55} size2={132} />
  <Title l1="YOU'RE" t1={89.94} l2="NOT FIDGETING" t2={90.08} tone="cyan" out={90.9} size2={132} />
  <Title l1="YOU'RE KEEPING YOUR" t1={91.46} l2="SECOND HEART" t2={91.92} tone="gold" out={93.3} size2={132} />
  <Title l1="SEND THIS TO" t1={93.42} l2="THE LEG BOUNCER" t2={94.74} tone="lime" out={96.0} size2={124} />
</>;

export const CalfShort: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  return <AbsoluteFill style={{ background: "#000" }}>
    <Scenes t={t} />
    <Vig warm={0} dark={0.45} />
    <Titles />
    <Notebook crease={false} />
    {noAudio ? null : <><Audio src={staticFile("calf/voice.wav")} /><Audio src={staticFile("calf/sfx.wav")} volume={0.55} /></>}
  </AbsoluteFill>;
};
