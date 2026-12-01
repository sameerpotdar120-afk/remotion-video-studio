// Gold-rush trial: the first 10.9 s as ONE continuous camera move (no hard cuts), Napoleon/Caesar layered method.
// Interior (ECU grin -> pull back) -> out through the open doorway into the street -> pan to Hank's failed dig ->
// back into the shop window (pans, pickaxes, cat) -> whip-pan across the street to the gossiping townsfolk.
// Worlds are drawn in their own px coordinates; <View> is the camera (centre cx,cy + zoom). Nested views sit inside
// the shop front's door and window holes, so the camera can pass straight through them.
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useVideoConfig } from "remotion";
import { Actor, CamCtx, Finish, src, useT, wob, W, H, type Eyes } from "./lib";
import { ASPECT } from "./data";

export const GOLD_FPS = 24;
export const GOLD_END = 10.9;
export const GOLD_FRAMES = Math.round(GOLD_END * GOLD_FPS);

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (k: number) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
export const easeIn = (k: number) => Math.pow(clamp(k), 3);
export type CK = [number, number, number, number, ((k: number) => number)?]; // t, cx, cy, zoom, ease
/** camera keys: position eased, zoom interpolated in log space so push/pull speeds feel even */
export const camAt = (t: number, keys: CK[]) => {
  if (t <= keys[0][0]) return { cx: keys[0][1], cy: keys[0][2], z: keys[0][3] };
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i]; const k = (b[4] ?? smooth)((t - a[0]) / (b[0] - a[0]));
    return { cx: a[1] + (b[1] - a[1]) * k, cy: a[2] + (b[2] - a[2]) * k, z: Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * k) };
  }
  const l = keys[keys.length - 1]; return { cx: l[1], cy: l[2], z: l[3] };
};
/** keep the frame inside a world's plate (no black edges) */
export const inside = (c: { cx: number; cy: number; z: number }, x0: number, x1: number, y0: number, y1: number) =>
  ({ ...c, cx: clamp(c.cx, x0 + 540 / c.z, x1 - 540 / c.z), cy: clamp(c.cy, y0 + 960 / c.z, y1 - 960 / c.z) });
export const NoCam: React.FC<{ children: React.ReactNode }> = ({ children }) => <CamCtx.Provider value={{ x: 0, y: 0, zoom: 1, rot: 0 }}>{children}</CamCtx.Provider>;
/** a camera window of size vw x vh looking at world point (cx,cy) with zoom z */
export const View: React.FC<{ cx: number; cy: number; z: number; vw?: number; vh?: number; blur?: number; children: React.ReactNode; style?: React.CSSProperties }> =
  ({ cx, cy, z, vw = W, vh = H, blur = 0, children, style }) =>
    <div style={{ position: "absolute", left: 0, top: 0, width: vw, height: vh, overflow: "hidden", filter: blur > 0.3 ? `blur(${blur}px)` : undefined, ...style }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${vw / 2}px,${vh / 2}px) scale(${z}) translate(${-cx}px,${-cy}px)`, transformOrigin: "0 0" }}>
        <NoCam>{children}</NoCam>
      </div>
    </div>;
/** a plain image in world px (x,y = centre) */
export const Im: React.FC<{ k: string; x: number; y: number; w: number; rot?: number; opacity?: number; filter?: string; blend?: React.CSSProperties["mixBlendMode"]; sy?: number }> = ({ k, x, y, w, rot = 0, opacity = 1, filter, blend, sy = 1 }) => {
  const h = w / ASPECT[k];
  return <Img src={src(k)} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity, filter, mixBlendMode: blend, transform: `rotate(${rot}deg) scaleY(${sy})` }} />;
};
export const pick = <T,>(t: number, list: [number, T][]) => { let v = list[0][1]; for (const [at, x] of list) if (t >= at) v = x; return v; };

// ======================= WORLD A: inside the store (BG01 shown 2880 x 1920, centred on x = 540) =======================
export const SAM = { x: 540, y: 1330, h: 1150 };
// SM05 (head close-up) laid exactly over SM01's face (eye centre + eye distance matched), so the camera can open on it.
export const FACE = { x: -35 + 0.4919 * 1150, y: (1330 - 1150 * 0.9067) + 0.1937 * 1150 };   // SM01 eye centre in world px
export const H05 = (0.0606 * 1150) / 0.1789;                                                    // SM05 height giving the same eye distance
export const InteriorWorld: React.FC<{ t: number; shovels?: boolean }> = ({ t, shovels }) => {
  const samPose = pick(t, [[0, "SM01"], [2.0, "SM03"], [3.1, "SM02"], [3.9, "SM03"]]);
  const ecu = 1 - smooth((t - 0.95) / 0.3);
  const look: Eyes = { mood: "smug", seed: 3, lookX: t < 0.6 ? 0.1 : t < 1.0 ? 0.6 : 0.2, lookY: -0.1 };
  return <>
    <Img src={src("BG01")} style={{ position: "absolute", left: -900, top: 0, width: 2880, height: 1920 }} />
    <Actor k={samPose} x={SAM.x} y={SAM.y} h={SAM.h} eyes={look} mouth="smirk" />
    {ecu > 0.01 ? <Actor k="SM05" x={FACE.x + (0.5 - 0.4898) * H05} y={FACE.y + wob(t, 0.8, 5) * 0.6} h={H05} anchorY={0.5004} opacity={ecu} eyes={look} mouth="smirk" /> : null}
    <Im k="PR01" x={540} y={1700} w={1700} />
    {shovels ? SHOVELS.map(([x, y, r, at], i) => { if (t < at) return null; const p = easeIn((t - at) / 0.32);
      return <Im key={i} k="PR06" x={x} y={-700 + (y + 700) * p} w={520} rot={r + (1 - p) * 40} />; }) : null}
    <Actor k={t < 2.25 ? "CT01" : "CT02"} x={900} y={1322} h={330} eyes={{ lid: t < 2.25 ? 0.65 : 0.15, seed: 9, lookX: -0.4 }} />
    <Im k="FX02" x={820} y={520} w={1300} opacity={0.55 + wob(t, 0.6, 2) * 0.08} blend="screen" />
  </>;
};
// v2: new shovels raining onto the counter on "shovel" (x, rest y, rotation, start time)
const SHOVELS: [number, number, number, number][] = [[300, 1268, 52, 1.0], [700, 1262, 38, 1.12], [470, 1250, 47, 1.24], [820, 1244, 57, 1.36], [380, 1232, 41, 1.48], [610, 1226, 50, 1.6]];
export const CAM_A: CK[] = [[0, FACE.x, FACE.y + 60 / 4.7, 4.7], [0.95, FACE.x, FACE.y + 60 / 5.0, 5.0], [2.3, 540, 960, 1.0], [2.6, 540, 960, 1.0]];

// ======================= WORLD C: the shop window display (1080 x 830), seen through the window panes =======================
export const WindowWorld: React.FC<{ t: number }> = ({ t }) => {
  const drop = (at: number, d = 0.35) => easeIn((t - at) / d);
  const st = drop(5.75), br = drop(6.42);
  const fall = clamp((t - 7.32) / 0.55);
  return <>
    <Img src={src("BG01")} style={{ position: "absolute", left: -500, top: -260, width: 2100, height: 1400, filter: "blur(3px) brightness(0.75)" }} />
    <Actor k="SM04" x={760} y={1060} h={760} eyes={{ mood: "happy", seed: 4, lookX: -0.3 }} mouth="smirk" sy={1 + Math.sin(t * 9) * 0.004} filter="blur(0.8px)" />
    <div style={{ position: "absolute", left: -40, top: 690, width: 1160, height: 160, background: "linear-gradient(#7a4a22,#4a2a12)", boxShadow: "0 -6px 18px rgba(0,0,0,0.4)" }} />
    {t > 5.75 ? <Im k="PR02" x={230} y={-500 + (560 + 500) * st} w={300} /> : null}
    {t > 6.42 ? <Im k="PR04" x={880} y={-500 + (560 + 500) * br} w={250} /> : null}
    {t > 5.75 ? <Im k="PR03" x={230 + fall * 260} y={410 + (fall < 0.35 ? -fall * 60 : (fall - 0.35) * 900 - 21)} w={170} rot={fall * 260} /> : null}
    <Actor k={t < 7.5 ? "CT01" : "CT02"} x={540} y={735} h={330} eyes={{ lid: t < 7.5 ? 0.7 : 0, seed: 11, lookX: t < 7.5 ? 0 : 0.7, mood: t < 7.5 ? undefined : "shock" }} />
  </>;
};

// ======================= WORLD B: the street (BG02 shown 2880 x 1920 from x = -900) with the shop front over it =======================
export const SF = { left: -1000, top: 600, w: 1500, h: 1000 };
export const DOOR = { x0: SF.left + 0.2552 * SF.w, x1: SF.left + 0.4694 * SF.w, y0: SF.top + 0.458 * SF.h, y1: SF.top + 0.9082 * SF.h };
export const WIN = { x0: SF.left + 0.6022 * SF.w, x1: SF.left + 0.8678 * SF.w, y0: SF.top + 0.4727 * SF.h, y1: SF.top + 0.7783 * SF.h };
export const DOOR_C = { x: (DOOR.x0 + DOOR.x1) / 2, y: (DOOR.y0 + DOOR.y1) / 2 }, DOOR_Z = 1920 / (DOOR.y1 - DOOR.y0);
export const WIN_C = { x: (WIN.x0 + WIN.x1) / 2, y: (WIN.y0 + WIN.y1) / 2 };
export const HANK = { x: 1180, y: 1700, h: 1000 };
export const StreetWorld: React.FC<{ t: number }> = ({ t }) => {
  const hank = pick(t, [[0, "MN01"], [3.74, "MN02"], [4.02, "MN03"], [4.28, "MN04"]]);
  const hEyes: Eyes = t < 3.74 ? { mood: "angry", seed: 21 } : t < 4.28 ? { mood: "shock", seed: 21, shake: 1 } : { mood: "confused", seed: 21, lookX: -0.3 };
  const tw = clamp((t - 3.9) / 1.0);
  const dust = clamp((t - 3.74) / 0.55);
  return <>
    <Img src={src("BG02")} style={{ position: "absolute", left: -900, top: 0, width: 2880, height: 1920 }} />
    {/* the store seen through the doorway, then the window display */}
    <div style={{ position: "absolute", left: DOOR.x0, top: DOOR.y0, width: DOOR.x1 - DOOR.x0, height: DOOR.y1 - DOOR.y0, overflow: "hidden", background: "#2a1a0e" }}>
      <View cx={540} cy={960} z={1 / DOOR_Z} vw={DOOR.x1 - DOOR.x0} vh={DOOR.y1 - DOOR.y0}><InteriorWorld t={t} /></View>
    </div>
    <div style={{ position: "absolute", left: WIN.x0, top: WIN.y0, width: WIN.x1 - WIN.x0, height: WIN.y1 - WIN.y0, overflow: "hidden", background: "#2a1a0e" }}>
      <View cx={540} cy={415} z={(WIN.x1 - WIN.x0) / 1080} vw={WIN.x1 - WIN.x0} vh={WIN.y1 - WIN.y0}><WindowWorld t={t} /></View>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255,240,210,0.16), rgba(255,255,255,0) 40%, rgba(255,240,210,0.08) 70%, rgba(255,255,255,0))" }} />
    </div>
    <Img src={src("SF01")} style={{ position: "absolute", left: SF.left, top: SF.top, width: SF.w, height: SF.h }} />
    <Actor k={hank} x={HANK.x} y={HANK.y} h={HANK.h} eyes={hEyes} mouth={t < 3.74 ? "frown" : t < 4.28 ? "scream" : "huh"} shadow={0.6} />
    {t > 3.74 && dust < 1 ? <Im k="FX01" x={1300} y={1640 - dust * 60} w={380 + dust * 320} opacity={1 - dust} /> : null}
    {t > 3.9 && t < 4.95 ? <Im k="PR05" x={2050 - tw * 1500} y={1770 - Math.abs(Math.sin(tw * 9)) * 70} w={240} rot={-tw * 720} /> : null}
  </>;
};
export const CAM_B: CK[] = [
  [2.6, DOOR_C.x, DOOR_C.y, DOOR_Z],
  [3.25, -260, 1160, 1.25, easeOut],
  [3.62, 1160, 1160, 1.12],
  [4.45, 1185, 1170, 1.2],
  [5.15, WIN_C.x, WIN_C.y, 1.3],
  [6.35, WIN_C.x, WIN_C.y + 10, 2.85],
  [8.0, WIN_C.x, WIN_C.y + 10, 3.15],
  [8.16, WIN_C.x + 700, WIN_C.y - 60, 3.15, easeIn],
];

// ======================= WORLD D: the opposite boardwalk (BG03 shown 2880 x 1920 from x = -900) =======================
export const TownWorld: React.FC<{ t: number }> = ({ t }) => {
  const trio = pick(t, [[0, "TF01"], [9.25, "TF03"], [10.45, "TF02"]]);
  const eyesEach: Partial<Eyes>[] = trio === "TF02" ? [{ mood: "sideEye", lookX: -0.8 }, { mood: "smug", lookX: -0.6 }, { mood: "confused" }]
    : trio === "TF03" ? [{ mood: "sideEye", lookX: -0.7 }, { mood: "scheming", lookX: -0.5 }, { mood: "sideEye", lookX: -0.6 }] : [{ lookX: -0.8 }, { lookX: -0.8 }, { lookX: -0.7 }];
  return <>
    <Img src={src("BG03")} style={{ position: "absolute", left: -900, top: 0, width: 2880, height: 1920 }} />
    <Actor k={t < 9.8 ? "TF04" : "TF05"} x={60} y={1740} h={980} eyes={{ seed: 31, lookX: -0.7, mood: t < 9.8 ? "confused" : "smug" }} mouth={t < 9.8 ? "rest" : "grin"} shadow={0.5} />
    <Actor k={trio} x={720} y={1760} h={1180} eyes={{ seed: 41 }} eyesEach={eyesEach} mouthEach={trio === "TF02" ? ["smirk", null, "frown"] : trio === "TF03" ? ["frown", "chew", "smirk"] : ["frown", "rest", "frown"]} shadow={0.5} />
  </>;
};
export const CAM_D: CK[] = [[8.16, -350, 1160, 1.08], [8.48, 560, 1160, 1.05, easeOut], [10.9, 640, 1060, 1.2]];

// ======================= the one take =======================
export const GoldTrial: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => {
  const t = useT(); const { fps } = useVideoConfig();
  const dt = 1 / fps;
  let view: React.ReactNode;
  const shakeAmt = t > 3.74 && t < 4.15 ? (1 - (t - 3.74) / 0.41) * 14 : 0;
  const sx = wob(t, 24, 7) * shakeAmt, sy = wob(t, 27, 8) * shakeAmt;
  if (t < 2.6) {
    const c = inside(camAt(t, CAM_A), -900, 1980, 0, 1920);
    view = <View cx={c.cx} cy={c.cy} z={c.z}><InteriorWorld t={t} /></View>;
  } else if (t < 8.16) {
    const c = inside(camAt(t, CAM_B), -900, 1980, 0, 1920), p = inside(camAt(t - dt, CAM_B), -900, 1980, 0, 1920);
    const speed = Math.hypot(c.cx - p.cx, c.cy - p.cy) * c.z / dt;      // screen px per second
    view = <View cx={c.cx + sx} cy={c.cy + sy} z={c.z * (1 + shakeAmt / 900)} blur={clamp((speed - 2200) / 9000, 0, 1) * 14}><StreetWorld t={t} /></View>;
  } else {
    const c = inside(camAt(t, CAM_D), -900, 1980, 0, 1920), p = inside(camAt(t - dt, CAM_D), -900, 1980, 0, 1920);
    const speed = Math.hypot(c.cx - p.cx, c.cy - p.cy) * c.z / dt;
    view = <View cx={c.cx} cy={c.cy} z={c.z} blur={clamp((speed - 2200) / 9000, 0, 1) * 14}><TownWorld t={t} /></View>;
  }
  return <AbsoluteFill style={{ background: "#000", filter: "saturate(1.04) contrast(1.05)" }}>
    {view}
    <Finish vignette={0.42} warm={0.06} />
    {noAudio ? null : <Audio src={staticFile("gold/mix.wav")} />}
  </AbsoluteFill>;
};
