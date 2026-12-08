import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { INTRO_FRAMES, Intro } from './Intro';

/** NullDynasty "सिकंदर और भारत" entry point (its own root, like src/russia/render.tsx):
 *   npx remotion render src/alexander/render.tsx AlexanderIntro out.mp4 --scale=2 */
const Root: React.FC = () => (
  <>
    <Composition id="AlexanderIntro" component={Intro} durationInFrames={INTRO_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(Root);
