import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { S01, S01_DUR } from './S01';
import { S02, S02_DUR } from './S02';
import { S03, S03_DUR } from './S03';
import { S04, S04_DUR } from './S04';

/** Render-only entry for the Russian Empire long-form, scene by scene (16:9, 1920x1080 design px; --scale=2 for 4K). */
const RenderRoot: React.FC = () => (
  <>
    <Composition id="RU01" component={S01} durationInFrames={Math.round(S01_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU02" component={S02} durationInFrames={Math.round(S02_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU04" component={S04} durationInFrames={Math.round(S04_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU03" component={S03} durationInFrames={Math.round(S03_DUR * 30)} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(RenderRoot);
