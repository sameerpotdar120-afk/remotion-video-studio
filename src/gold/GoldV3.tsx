// Gold-rush trial v3 (from v2: slower, readable pacing via a time-warp + pauses in the VO): the MIXED style in one continuous camera take.
// Story layer (googly-eye cut-outs, one take) + inside view (dive into the ground through a 3D cross-section)
// + explanation layer (MM desk: drops, price tags, ledger, Anton titles, notebook overlay on every frame).
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useVideoConfig } from "remotion";
import { useT } from "./lib";
import { src } from "./lib";
import { CAM_A, CAM_D, camAt, clamp, easeIn, easeOut, Im, InteriorWorld, inside, StreetWorld, TownWorld, View, WIN_C, DOOR_C, DOOR_Z, type CK } from "./Gold";
import { Notebook, Ring, Title, Vig } from "../co_mm/kit";

export const GOLD3_FPS = 24, GOLD3_END = 13.6, GOLD3_FRAMES = Math.round(GOLD3_END * GOLD3_FPS);
// v3 pacing: composition time T -> the v2 action time t. Word-synced events stay on their words (the VO now has short
// pauses between sentences) and the action in between runs slower, so each moment can be read.
const WARP: [number, number][] = [[0, 0], [1.0, 1.0], [4.36, 3.74], [6.15, 4.8], [7.25, 5.55], [7.58, 5.82], [8.22, 6.46], [9.08, 7.32], [10.5, 8.0], [10.95, 8.16], [11.72, 9.25], [12.78, 10.45], [13.6, 10.9]];
const warp = (T: number) => { if (T <= 0) return T; for (let i = 1; i < WARP.length; i++) if (T <= WARP[i][0]) { const [a0, b0] = WARP[i - 1], [a1, b1] = WARP[i]; return b0 + (b1 - b0) * (T - a0) / (a1 - a0); } return 10.9 + (T - 13.6); };
const S = Math.sin;
const STRIKE = { x: 1300, y: 1690 };

// ---------- street camera: door -> Hank -> dive at the strike ... rise back out -> window push ----------
const CAM_B1: CK[] = [
  [2.6, DOOR_C.x, DOOR_C.y, DOOR_Z],
  [3.25, -260, 1160, 1.25, easeOut],
  [3.6, 1160, 1160, 1.12],
  [3.74, 1190, 1190, 1.16],
  [3.92, STRIKE.x, STRIKE.y, 4.6, easeIn],
];
const CAM_B2: CK[] = [
  [4.8, STRIKE.x, STRIKE.y, 4.6],
  [5.02, 1185, 1170, 1.2, easeOut],
  [5.18, WIN_C.x, WIN_C.y, 1.35],
  [5.55, WIN_C.x, WIN_C.y + 10, 4.2, easeIn],
];

// ---------- inside the ground: UG01 shown 1440 x 2160 ----------
const UW = 1440, UH = 2160;
const CAM_U: CK[] = [[3.92, 720, 250, 2.5], [4.12, 720, 560, 1.6], [4.45, 720, 1720, 1.3], [4.56, 720, 1760, 1.32], [4.8, 720, 250, 2.5, easeIn]];
const UnderWorld: React.FC<{ t: number }> = ({ t }) => {
  const crack = clamp((t - 3.95) / 0.12), chips = clamp((t - 3.95) / 0.45);
  return <>
    <Img src={src("UG01")} style={{ position: "absolute", left: 0, top: 0, width: UW, height: UH }} />
    <Img src={src("UG02")} style={{ position: "absolute", left: 0, top: 0, width: UW, height: UH, opacity: crack }} />
    {chips > 0 && chips < 1 ? <Im k="FX03" x={720} y={230 + chips * 120} w={500 + chips * 700} opacity={1 - chips} /> : null}
    {/* "nothing here": a red cross drawn in the bedrock */}
    {t > 4.36 ? <svg width={UW} height={UH} style={{ position: "absolute", left: 0, top: 0 }}>
      {[[-1, 1], [1, 1]].map(([a], i) => { const k = clamp((t - 4.36 - i * 0.08) / 0.12), L = 260;
        return <path key={i} d={`M ${720 - 90 * a} 1690 L ${720 + 90 * a} 1870`} stroke="#E3243B" strokeWidth={30} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} />; })}
    </svg> : null}
  </>;
};

// ---------- the MM desk (MM01, mirrored copies either side so the whip-pan never shows an edge) ----------
const DeskWorld: React.FC<{ t: number }> = ({ t }) => {
  const drop = (at: number, d = 0.45) => easeIn((t - at) / d);
  const swing = (at: number) => t < at ? 0 : S((t - at) * 9) * 18 * Math.exp(-(t - at) * 2.2);
  const led = easeOut((t - 7.32) / 0.45);
  const web = clamp((t - 7.55) / 0.5);
  const hand: React.CSSProperties = { position: "absolute", fontFamily: "Georgia, 'DejaVu Serif', serif", fontStyle: "italic", color: "#3a2412" };
  return <>
    {[-1080, 0, 1080].map((x, i) => <Img key={i} src={src("MM01")} style={{ position: "absolute", left: x, top: 0, width: 1080, height: 1920, transform: i === 1 ? undefined : "scaleX(-1)" }} />)}
    {/* pans */}
    {t > 5.82 ? <Im k="PR02" x={310} y={-600 + (1050 + 600) * drop(5.82)} w={420} /> : null}
    {t > 6.14 ? <><div style={{ position: "absolute", left: 306, top: 840, transformOrigin: "50% 0%", transform: `rotate(${swing(6.14)}deg)` }}><Im k="PR08" x={0} y={95} w={95} /></div></> : null}
    {/* pickaxes, crossed */}
    {t > 6.46 ? <Im k="PR07" x={770} y={-600 + (1060 + 600) * drop(6.46)} w={430} rot={10} /> : null}
    {t > 6.6 ? <Im k="PR07" x={800} y={-600 + (1090 + 600) * drop(6.6)} w={430} rot={-75} /> : null}
    {t > 6.92 ? <div style={{ position: "absolute", left: 840, top: 860, transformOrigin: "50% 0%", transform: `rotate(${swing(6.92)}deg)` }}><Im k="PR08" x={0} y={95} w={95} /></div> : null}
    {/* nobody is buying: the ledger slides up, its SOLD column stays at zero */}
    {t > 7.32 ? <div style={{ position: "absolute", left: 0, top: (1 - led) * 700 }}>
      <Im k="PR09" x={540} y={1640} w={720} />
      <div style={{ ...hand, left: 245, top: 1450, fontSize: 34, fontWeight: 700, fontStyle: "normal", letterSpacing: "0.08em" }}>ITEM</div>
      {["Shovels", "Pans", "Pickaxes"].map((s, i) => t > 7.45 + i * 0.1 ? <div key={s} style={{ ...hand, left: 245, top: 1520 + i * 78, fontSize: 44 }}>{s}</div> : null)}
      <div style={{ ...hand, left: 640, top: 1450, fontSize: 34, fontWeight: 700, fontStyle: "normal", letterSpacing: "0.08em" }}>SOLD</div>
      {[0, 1, 2].map((i) => t > 7.52 + i * 0.07 ? <div key={i} style={{ ...hand, left: 672, top: 1508 + i * 78, fontSize: 58, color: "#7a1a12" }}>0</div> : null)}
    </div> : null}
    <Ring x={688} y={1640} rx={75} ry={160} at={9.71} width={9} />   {/* Ring runs on composition time (9.71 s = v2's 7.62 after the warp) */}
    {web > 0 ? <Im k="FX04" x={300} y={980} w={420} opacity={web * 0.75} /> : null}
    <Im k="FX05" x={540 + S(t * 0.7) * 40} y={900} w={1000} opacity={0.35} blend="screen" />
  </>;
};
const CAM_DESK: CK[] = [[5.55, 540, 1240, 1.3], [5.95, 540, 1240, 1.0, easeOut], [7.3, 540, 1240, 1.0], [7.7, 560, 1700, 1.12], [8.0, 560, 1700, 1.14], [8.16, 1500, 1640, 1.14, easeIn]];

export const GoldTrial3: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => {
  const T = useT(); const t = warp(T); const { fps } = useVideoConfig(); const tp = warp(T - 1 / fps); const dt = 1 / fps;
  const blurOf = (c: { cx: number; cy: number; z: number }, p: { cx: number; cy: number; z: number }) => clamp((Math.hypot(c.cx - p.cx, c.cy - p.cy) * c.z / dt - 2200) / 9000, 0, 1) * 14;
  const shake = t > 3.74 && t < 3.95 ? (1 - (t - 3.74) / 0.21) * 12 : 0;
  let view: React.ReactNode;
  if (t < 2.6) {
    const c = inside(camAt(t, CAM_A), -900, 1980, 0, 1920);
    view = <View cx={c.cx} cy={c.cy} z={c.z}><InteriorWorld t={t} shovels /></View>;
  } else if (t < 3.92 || (t >= 4.8 && t < 5.55)) {
    const K = t < 3.92 ? CAM_B1 : CAM_B2;
    const c = inside(camAt(t, K), -900, 1980, 0, 1920), p = inside(camAt(tp, K), -900, 1980, 0, 1920);
    const zb = t > 3.78 && t < 3.92 ? (t - 3.78) / 0.14 * 8 : t >= 4.8 && t < 4.92 ? (1 - (t - 4.8) / 0.12) * 8 : 0;   // zoom blur in/out of the ground
    view = <View cx={c.cx + Math.sin(t * 80) * shake} cy={c.cy + Math.cos(t * 70) * shake} z={c.z} blur={Math.max(blurOf(c, p), zb)}><StreetWorld t={t} /></View>;
  } else if (t < 4.8) {
    const c = inside(camAt(t, CAM_U), 0, UW, 0, UH), p = inside(camAt(tp, CAM_U), 0, UW, 0, UH);
    const rush = t > 4.1 && t < 4.42 ? Math.sin((t - 4.1) / 0.32 * Math.PI) : 0;
    view = <>
      <View cx={c.cx} cy={c.cy} z={c.z} blur={Math.max(blurOf(c, p) * 0.6, t < 3.98 ? (1 - (t - 3.92) / 0.06) * 8 : 0)}><UnderWorld t={t} /></View>
      {rush > 0 ? <Img src={src("UG03")} style={{ position: "absolute", left: -200, top: -1400 + (t - 4.1) / 0.32 * 2600, width: 1480, height: 2220, opacity: rush * 0.85, filter: "blur(5px)" }} /> : null}
    </>;
  } else if (t < 8.16) {
    const c = camAt(t, CAM_DESK), p = camAt(tp, CAM_DESK);
    const cc = t < 8.0 ? inside(c, 0, 1080, 0, 1920) : inside(c, -1080, 2160, 0, 1920);
    const zb = t < 5.68 ? (1 - (t - 5.55) / 0.13) * 9 : 0;
    view = <View cx={cc.cx} cy={cc.cy} z={cc.z} blur={Math.max(blurOf(c, p), zb)}><DeskWorld t={t} /></View>;
  } else {
    const c = inside(camAt(t, CAM_D), -900, 1980, 0, 1920), p = inside(camAt(tp, CAM_D), -900, 1980, 0, 1920);
    view = <View cx={c.cx} cy={c.cy} z={c.z} blur={blurOf(c, p)}><TownWorld t={t} /></View>;
  }
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ filter: "saturate(1.04) contrast(1.05)" }}>{view}<Vig warm={0.05} dark={0.42} /></AbsoluteFill>
    <Title l1="He bought" t1={0.15} l2="every shovel" t2={1.0} tone="peach" out={2.85} />
    <Title l1="Nothing" t1={3.88} l2="to dig" t2={4.36} tone="pink" out={6.1} />
    <Title l1="Packed with" t1={6.9} l2="pans & pickaxes" t2={8.22} tone="gold" size2={124} out={9.05} />
    <Title l1="Nobody" t1={9.08} l2="is buying" t2={9.56} tone="pink" out={10.5} />
    <Title l1="Everyone thinks" t1={11.1} l2="he's crazy?" t2={12.78} tone="gold" />
    <Notebook />
    {noAudio ? null : <Audio src={staticFile("gold3/mix.wav")} />}
  </AbsoluteFill>;
};
