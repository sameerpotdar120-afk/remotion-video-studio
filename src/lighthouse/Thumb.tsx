// Thumbnail: the palace lighthouse hit by a giant storm wave + Winstanley's cocky grin + hook text.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Actor, Bg, Finish, Scene, Sprite } from "./lib";
import "../engine/Captions";

const font = "MontserratLocal";
const Line: React.FC<{ text: string; top: number; size: number; color?: string }> = ({ text, top, size, color = "#fff" }) =>
  <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center" }}>
    <span style={{ fontFamily: font, fontWeight: 900, fontSize: size, color, letterSpacing: -1, WebkitTextStroke: "16px #0b0f1a", paintOrder: "stroke fill", textShadow: "0 10px 18px rgba(0,0,0,0.55)" }}>{text}</span>
  </div>;

export const LighthouseThumb: React.FC = () => <Scene cam={{ zoom: 1.0 }} grade="saturate(1.1) contrast(1.12)">
  <Bg k="BG01" z={0.3} over={1.05} />
  <Sprite k="LT10" x={700} y={1250} w={720} z={0.6} />
  <Sprite k="FX01" x={880} y={620} w={620} z={0.5} blend="screen" />
  <Sprite k="WV04" x={760} y={1650} w={1500} z={0.8} />
  <Actor k="WN25" x={300} y={2150} h={1350} z={1} eyes={{ mood: "smug", lookY: -0.6, seed: 3, scale: 0.75 }} mouth="grin" />
  <Finish vignette={0.55} />
  <AbsoluteFill>
    <Line text="HE WISHED" top={70} size={150} />
    <Line text="FOR THIS STORM" top={250} size={112} color="#ffd23f" />
  </AbsoluteFill>
</Scene>;
