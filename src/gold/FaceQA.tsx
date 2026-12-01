// QA sheet: every character pose large, with eyes + mouth from FACES, to check alignment on the real faces.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Actor, CamCtx } from "./lib";
import { ASPECT } from "./data";
export const QA_POSES = ["SM01", "SM02", "SM03", "SM04", "SM05", "SM06", "SM07", "MN01", "MN02", "MN03", "MN04", "TF01", "TF02", "TF03", "TF04", "TF05", "CT01", "CT02", "CT03"];
export const FaceQA: React.FC<{ k: string; zoom?: [number, number, number] }> = ({ k, zoom }) => {
  const [fx, fy, s] = zoom ?? [0.5, 0.5, 1]; const iw = 1080 * (ASPECT[k] ?? 1);
  return <AbsoluteFill style={{ background: "#555" }}>
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(540px,960px) scale(${s}) translate(${-(540 - iw / 2 + fx * iw)}px,${-fy * 1080 - 420}px)`, transformOrigin: "0 0" }}>
      <CamCtx.Provider value={{ x: 0, y: 0, zoom: 1, rot: 0 }}>
        <Actor k={k} x={540} y={420} h={1080} anchorY={0} eyes={{ seed: 1 }} mouth="rest" />
      </CamCtx.Provider>
    </div>
  </AbsoluteFill>;
};
