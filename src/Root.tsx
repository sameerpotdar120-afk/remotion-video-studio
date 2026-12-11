import React from 'react';
import { Composition } from 'remotion';
import { MainComposition } from './Video';

/** NullDynasty studio: every earlier video project was removed (creator, Dec 11). New videos register here. */
export const RemotionRoot: React.FC = () => (
  <Composition id="MainComposition" component={MainComposition} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={{ title: 'NullDynasty' }} />
);
