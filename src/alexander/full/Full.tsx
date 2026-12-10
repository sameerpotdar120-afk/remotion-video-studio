import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../Kit';
import { BEAT, BEAT_LEN, Intro } from '../Intro';
import { C01 } from './C01';
import { C02 } from './C02';
import { C03 } from './C03';
import { C04 } from './C04';
import { C05 } from './C05';
import { C06 } from './C06';
import { C07 } from './C07';
import { C08 } from './C08';
import { C09 } from './C09';
import { C10 } from './C10';
import { C11 } from './C11';
import { C12 } from './C12';
import { C13 } from './C13';
import { C14 } from './C14';
import { C15 } from './C15';
import { C16 } from './C16';
import { C17 } from './C17';

/** "सिकंदर और भारत", the full video (VO 0:00–21:16): the intro (scenes 1–10, VO 0–104.08) and then the chapters.
 * Edit time t; VO time v = t until the title beat at 67.5 s, then t − 1.5 (the beat holds the VO 1.5 s). Design frame
 * 1920x1080, rendered at --scale=2 (4K), 30 fps. Scene list: public/alexander/scenes.md. */
export const VO_END = 1276.25;
export const FULL_FRAMES = Math.ceil((VO_END + BEAT_LEN + 1.0) * 30);
export const vOfFull = (t: number) => (t < BEAT ? t : t < BEAT + BEAT_LEN ? BEAT : t - BEAT_LEN);

type Ch = [number, React.FC<{ v: number }>];
/** chapters by VO start time (each runs until the next one starts) */
export const CHAPTERS: Ch[] = [
  [104.08, C01],
  [133.1, C02],
  [198.46, C03],
  [262.54, C04],
  [320.08, C05],
  [359.52, C06],
  [407.05, C07],
  [477.81, C08],
  [542.93, C09],
  [581.05, C10],
  [660.57, C11],
  [770.81, C12],
  [887.27, C13],
  [1007.95, C14],
  [1081.22, C15],
  [1138.12, C16],
  [1199.82, C17],
];

export const Full: React.FC<{ withAudio?: boolean; from?: number }> = ({ withAudio = false }) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / 30, v = vOfFull(t);
  let body: React.ReactNode;
  if (v < CHAPTERS[0][0]) body = <Intro />;
  else {
    let i = 0;
    while (i < CHAPTERS.length - 1 && v >= CHAPTERS[i + 1][0]) i++;
    const C = CHAPTERS[i][1];
    body = <C v={v} />;
  }
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {body}
      {withAudio && <Audio src={staticFile('alexander/audio/full_mix.wav')} />}
    </AbsoluteFill>
  );
};
