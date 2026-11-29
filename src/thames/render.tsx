import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { TH_DURATION_S, Thames } from './Thames';

/** A render-only entry for the Thames → Yamuna Short (public dir: thames). Render with --scale=2 for 4K. */
const RenderRoot: React.FC = () => (
  <>
    <Composition id="TH4K60" component={Thames} durationInFrames={Math.round(TH_DURATION_S * 60)} fps={60} width={1080} height={1920} defaultProps={{ captions: true, audio: '' }} />
    <Composition id="TH4K30" component={Thames} durationInFrames={Math.round(TH_DURATION_S * 30)} fps={30} width={1080} height={1920} defaultProps={{ captions: true, audio: '' }} />
    <Composition id="TH30" component={Thames} durationInFrames={Math.round(TH_DURATION_S * 30)} fps={30} width={1080} height={1920} defaultProps={{ captions: true, audio: '' }} />
    <Composition id="THTHUMB" component={Thames} durationInFrames={1} fps={60} width={1080} height={1920} defaultProps={{ captions: false, audio: '', thumb: true }} />
  </>
);
registerRoot(RenderRoot);
