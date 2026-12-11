import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { CUTS, END, SHOTS } from "./shots";

export const CO_MM_FRAMES = Math.round(END * 30);
export const CoMMEpisode: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => {
  const { fps } = useVideoConfig();
  return <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((S, i) => { const a = Math.round(CUTS[i] * fps), b = Math.round((CUTS[i + 1] ?? END) * fps);
      return <Sequence key={i} from={a} durationInFrames={b - a} name={`Beat ${i + 1}`}><S /></Sequence>; })}
    {noAudio ? null : <Audio src={staticFile("co-mm/mix.wav")} />}
  </AbsoluteFill>;
};
