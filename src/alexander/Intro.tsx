import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from './Kit';
import { ActA } from './ActA';
import { ActB } from './ActB';
import { ActC } from './ActC';
import { ActD, TitleBeat } from './ActD';
import { ActE } from './ActE';
import { Whip } from './Nitish';
import { Leak } from './FX';

/** "सिकंदर और भारत": the intro test edit (VO 0:00–1:44 + a 1.5 s title beat), Nitish Rajput's grammar on our
 * documentary map. Plan: public/alexander/intro_test_plan.md. Edit time t; VO time v = t until the title beat at
 * 67.5 s, then t − 1.5. Design frame 1920x1080, rendered at --scale=2 (4K), 30 fps. */
export const BEAT = 67.5, BEAT_LEN = 1.5;
export const INTRO_FRAMES = 3200;
export const vOf = (t: number) => (t < BEAT ? t : t < BEAT + BEAT_LEN ? BEAT : t - BEAT_LEN);

export const Intro: React.FC<{ withAudio?: boolean }> = ({ withAudio = false }) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / 30, v = vOf(t);
  let body: React.ReactNode = null;
  // act joins: a whip from the source card to Persia at 11.58 (12 f)
  if (v < 11.58) body = <ActA v={v} />;
  else if (v < 11.58 + 0.4) body = <Whip t={v} at={11.58} from={<ActA v={11.57} />} to={<ActB v={v} />} />;
  else if (v < 28.68) body = <ActB v={v} />;
  else if (v < 50.94) body = <ActC v={v} />;
  else if (t < BEAT) body = <ActD v={v} />;
  else if (t < BEAT + BEAT_LEN) body = <TitleBeat u={t - BEAT} />;
  else body = <ActE v={v} />;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {body}
      {/* the title burns out through a light leak into the notebook (memory) */}
      <Leak t={t} t0={BEAT + 1.1} t1={BEAT + BEAT_LEN + 0.7} amt={0.95} />
      {withAudio && <Audio src={staticFile('alexander/audio/intro_mix.wav')} />}
    </AbsoluteFill>
  );
};
