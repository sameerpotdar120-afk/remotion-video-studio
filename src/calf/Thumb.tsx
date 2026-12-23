// Thumbnail: the kid's calf cut open on mustard paper, the beating heart glowing beside it, arrow from heart to calf,
// two-line Anton hook "YOUR SECOND HEART / IS IN YOUR CALF".
import React from "react";
import { AbsoluteFill } from "remotion";
import { ANTON, Notebook, Vig } from "../co_mm/kit";
import { CP, Surface, Cutaway, Arrow } from "./World";

const Big: React.FC<{ text: string; top: number; size: number; grad: [string, string]; glow: string }> = ({ text, top, size, grad, glow }) =>
  <div style={{ position: "absolute", left: 70, top, filter: `drop-shadow(0 6px 8px rgba(0,0,0,0.75)) drop-shadow(0 0 26px ${glow})` }}>
    <div style={{ fontFamily: ANTON, fontSize: size, lineHeight: 0.95, letterSpacing: "0.02em", whiteSpace: "nowrap", textTransform: "uppercase",
      background: `linear-gradient(180deg,${grad[0]} 10%,${grad[1]} 85%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{text}</div></div>;

export const CalfThumb: React.FC = () => <AbsoluteFill style={{ background: "#000" }}>
  <AbsoluteFill style={{ filter: "saturate(1.12) contrast(1.06)" }}>
    <Surface k="MU01" x={0} y={0} w={1080} h={1920} />
    <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-40px,-160px) scale(1.08)", transformOrigin: "0 0" }}>
      <Cutaway x={700} y={1430} w={1380} open={1} />
    </div>
    <div style={{ position: "absolute", left: 270 - 330, top: 900 - 330, width: 660, height: 660, borderRadius: "50%",
      background: "radial-gradient(circle, rgba(255,60,40,0.55), rgba(255,60,40,0) 65%)" }} />
    <CP k="HT01" x={270} y={900} w={560} shadow />
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      <Arrow t={9} at={0} d="M 330 1190 Q 360 1450 520 1560" len={600} head={[520, 1560, -55]} />
    </div>
    <Vig warm={0.08} dark={0.5} />
  </AbsoluteFill>
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,5,0,0.8) 0%, rgba(10,5,0,0.4) 22%, rgba(10,5,0,0) 34%)" }} />
  <Big text="Your second heart" top={150} size={116} grad={["#FCF1DD", "#FCE7C8"]} glow="rgba(255,214,160,0.45)" />
  <Big text="is in your calf" top={290} size={150} grad={["#FE949F", "#FD6272"]} glow="rgba(253,98,114,0.75)" />
  <Notebook crease={false} />
</AbsoluteFill>;
