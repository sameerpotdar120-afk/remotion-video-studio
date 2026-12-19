// Thumbnail: the shopkeeper raising the bottle of gold dust in the street, a pile of new shovels, big two-line Anton hook.
import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { Actor, CamCtx, src } from "./lib";
import { ANTON, Notebook, Vig } from "../co_mm/kit";

const Big: React.FC<{ text: string; top: number; size: number; grad: [string, string]; glow: string }> = ({ text, top, size, grad, glow }) =>
  <div style={{ position: "absolute", left: 70, top, filter: `drop-shadow(0 6px 8px rgba(0,0,0,0.75)) drop-shadow(0 0 26px ${glow})` }}>
    <div style={{ fontFamily: ANTON, fontSize: size, lineHeight: 0.95, letterSpacing: "0.02em", whiteSpace: "nowrap", textTransform: "uppercase",
      background: `linear-gradient(180deg,${grad[0]} 10%,${grad[1]} 85%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{text}</div></div>;

export const SamThumb: React.FC = () => <AbsoluteFill style={{ background: "#000" }}>
  <AbsoluteFill style={{ filter: "saturate(1.12) contrast(1.08)" }}>
    <Img src={src("BG02")} style={{ position: "absolute", left: -1250, top: 0, width: 2880, height: 1920, filter: "blur(3px) brightness(0.9)" }} />
    {/* a stack of new shovels leaning behind him, heads down */}
    {[[1000, 1150, 52], [880, 1210, 44], [760, 1260, 48]].map(([x, y, r], i) =>
      <Img key={i} src={src("PR06")} style={{ position: "absolute", left: x - 450, top: y - 450, width: 900, transform: `rotate(${r}deg) scaleX(-1)`, filter: "drop-shadow(0 14px 16px rgba(0,0,0,0.55)) brightness(1.05)" }} />)}
    <CamCtx.Provider value={{ x: 0, y: 0, zoom: 1, rot: 0 }}>
      <Actor k="SM08" x={590} y={3060} h={2450} eyes={{ mood: "smug", seed: 3, scale: 1.0 }} mouth="grin" />
    </CamCtx.Provider>
    {/* the bottle catches the sun */}
    <div style={{ position: "absolute", left: 330 - 260, top: 690 - 260, width: 520, height: 520, borderRadius: 260,
      background: "radial-gradient(circle, rgba(255,240,170,0.85), rgba(255,200,60,0.35) 35%, rgba(255,200,60,0) 70%)", mixBlendMode: "screen" }} />
    <Vig warm={0.1} dark={0.5} />
  </AbsoluteFill>
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,5,0,0.8) 0%, rgba(10,5,0,0.4) 24%, rgba(10,5,0,0) 36%)" }} />
  <Big text="He got rich" top={140} size={170} grad={["#FCF1DD", "#FCE7C8"]} glow="rgba(255,214,160,0.45)" />
  <Big text="selling shovels" top={310} size={140} grad={["#FDDE99", "#FCBE51"]} glow="rgba(252,190,81,0.75)" />
  <Notebook />
</AbsoluteFill>;
