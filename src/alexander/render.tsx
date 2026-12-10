import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { INTRO_FRAMES, Intro } from './Intro';
import { MorphId, MorphStill } from './full/Morphs';
import { useFonts } from './Kit';
import { FULL_FRAMES, Full } from './full/Full';

const MORPHS: MorphId[] = ['V06', 'V10', 'V12', 'V14', 'V21', 'V25', 'V32'];
const Still: React.FC<{ id: MorphId }> = ({ id }) => { useFonts(); return <MorphStill id={id} />; };

/** NullDynasty "सिकंदर और भारत" entry point (its own root, like src/russia/render.tsx):
 *   npx remotion render src/alexander/render.tsx AlexanderIntro out.mp4 --scale=2 */
const Root: React.FC = () => (
  <>
    <Composition id="AlexanderIntro" component={Intro} durationInFrames={INTRO_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="AlexanderFull" component={Full} durationInFrames={FULL_FRAMES} fps={30} width={1920} height={1080} />
    {MORPHS.map((id) => <Composition key={id} id={`Morph${id}`} component={Still} defaultProps={{ id }} durationInFrames={1} fps={30} width={1920} height={1080} />)}
  </>
);
registerRoot(Root);
