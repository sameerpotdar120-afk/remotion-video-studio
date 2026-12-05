import React from 'react';
import { Composition } from 'remotion';
import { S1, S1_DUR } from './S1';
import { S2, S2_DUR } from './S2';
import { S3, S3_DUR } from './S3';
import { S4, S4_DUR } from './S4';
import { S5, S5_DUR } from './S5';

/** The Russian Empire Shorts (vertical 1080 x 1920 design, render with --scale=2 for 2160 x 3840, 30 fps). */
export const ShortsRoot: React.FC = () => (
  <>
    <Composition id="RUS5" component={S5} durationInFrames={Math.round(S5_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="RUS4" component={S4} durationInFrames={Math.round(S4_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="RUS3" component={S3} durationInFrames={Math.round(S3_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="RUS2" component={S2} durationInFrames={Math.round(S2_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="RUS1" component={S1} durationInFrames={Math.round(S1_DUR * 30)} fps={30} width={1080} height={1920} />
  </>
);
