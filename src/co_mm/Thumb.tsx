// Thumbnail: the sleeping family + the glowing angithi ringed in red, CO rising, big two-line Anton hook.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ANTON, Look, Notebook, Rise, Ring, Vig } from "./kit";
import { Room } from "./shots";

const Big: React.FC<{ text: string; top: number; size: number; grad: [string, string]; glow: string }> = ({ text, top, size, grad, glow }) =>
  <div style={{ position: "absolute", left: 80, top, filter: `drop-shadow(0 6px 8px rgba(0,0,0,0.7)) drop-shadow(0 0 26px ${glow})` }}>
    <div style={{ fontFamily: ANTON, fontSize: size, lineHeight: 0.95, letterSpacing: "0.02em", whiteSpace: "nowrap", textTransform: "uppercase",
      background: `linear-gradient(180deg,${grad[0]} 10%,${grad[1]} 85%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{text}</div></div>;

export const CoMMThumb: React.FC = () => <AbsoluteFill style={{ background: "#000" }}>
  <AbsoluteFill style={{ filter: "saturate(1.12) contrast(1.08)" }}>
    <Look keys={[[0, 540, 1420, 1.22]]} drift={0}><Room />
      <Rise x={545} y={1580} n={14} seed={7} rate={0.35} height={800} size={70} />
      <Ring x={540} y={1690} rx={260} ry={200} at={-1} width={16} /></Look>
    <Vig warm={0.14} dark={0.55} />
  </AbsoluteFill>
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,5,0,0.8) 0%, rgba(10,5,0,0.4) 26%, rgba(10,5,0,0) 40%)" }} />
  <Big text="This pot" top={150} size={175} grad={["#FCF1DD", "#FCE7C8"]} glow="rgba(255,214,160,0.45)" />
  <Big text="killed all 4" top={330} size={180} grad={["#FE949F", "#FD6272"]} glow="rgba(253,98,114,0.75)" />
  <Notebook />
</AbsoluteFill>;
