import React from "react";
import { Composition } from "remotion";
import { Episode, ShotStill, totalFrames } from "./ep1/Episode";
import { LongEpisode, longFrames } from "./ep1/Long";
import { CastSheet } from "./ep2/CastSheet";
import { Episode2, ShotStill2, totalFrames2 } from "./ep2/Episode";
import { Episode3, ShotStill3, totalFrames3 } from "./ep3/Episode";
import { Photo3D } from "./photo3d/Photo3D";
import { Napoleon, NAP_FRAMES } from "./nap/Napoleon";
import { NapThumb } from "./nap/Thumb";
import { Caesar, CAESAR_FRAMES } from "./caesar/Caesar";
import { CaesarThumb } from "./caesar/Thumb";
import { Lighthouse, LIGHTHOUSE_FRAMES } from "./lighthouse/Lighthouse";
import { CoTrial, CO_FRAMES } from "./co_trial/CoTrial";
import { LighthouseThumb } from "./lighthouse/Thumb";
import { COEpisode, CO_EP_FRAMES } from "./co/CO";
import { CoMMEpisode, CO_MM_FRAMES } from "./co_mm/CoMM";
import { CoMMThumb } from "./co_mm/Thumb";
import { GoldTrial, GOLD_FRAMES, GOLD_FPS } from "./gold/Gold";
import { GoldTrial2, GOLD2_FRAMES, GOLD2_FPS } from "./gold/GoldV2";
import { FaceQA } from "./gold/FaceQA";
import { SamShort, SAM_FRAMES, SAM_FPS } from "./gold/Sam";
import { SamThumb } from "./gold/SamThumb";
import { CalfThumb } from "./calf/Thumb";
import { SamLogo, SamBanner } from "./brand/Brand";
import { BodyDemo, BODY_DEMO_FRAMES } from "./calf/Body";
import { CalfShort, CALF_FRAMES, CALF_FPS } from "./calf/Calf";
import { GoldTrial3, GOLD3_FRAMES, GOLD3_FPS } from "./gold/GoldV3";

export const Root: React.FC = () => (
  <>
    <Composition id="CalfShort" component={CalfShort} width={1080} height={1920} fps={CALF_FPS} durationInFrames={CALF_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="CalfBodyDemo" component={BodyDemo} width={1080} height={1920} fps={30} durationInFrames={BODY_DEMO_FRAMES} />
    <Composition id="SamLogo" component={SamLogo} width={800} height={800} fps={24} durationInFrames={1} />
    <Composition id="SamBanner" component={SamBanner} width={2560} height={1440} fps={24} durationInFrames={1} />
    <Composition id="CalfThumb" component={CalfThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="SamThumb" component={SamThumb} width={1080} height={1920} fps={24} durationInFrames={1} />
    <Composition id="SamShort" component={SamShort} width={1080} height={1920} fps={SAM_FPS} durationInFrames={SAM_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="GoldTrial3" component={GoldTrial3} width={1080} height={1920} fps={GOLD3_FPS} durationInFrames={GOLD3_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="GoldFaceQA" component={FaceQA} width={1080} height={1920} fps={24} durationInFrames={1} defaultProps={{ k: "SM01" }} />
    <Composition id="GoldTrial2" component={GoldTrial2} width={1080} height={1920} fps={GOLD2_FPS} durationInFrames={GOLD2_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="GoldTrial" component={GoldTrial} width={1080} height={1920} fps={GOLD_FPS} durationInFrames={GOLD_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="CoMMThumb" component={CoMMThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="CoMM" component={CoMMEpisode} width={1080} height={1920} fps={30} durationInFrames={CO_MM_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="CO" component={COEpisode} width={1080} height={1920} fps={30} durationInFrames={CO_EP_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="LighthouseThumb" component={LighthouseThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="CoTrial" component={CoTrial} width={1080} height={1920} fps={30} durationInFrames={CO_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="Lighthouse" component={Lighthouse} width={1080} height={1920} fps={30} durationInFrames={LIGHTHOUSE_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="CaesarThumb" component={CaesarThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Caesar" component={Caesar} width={1080} height={1920} fps={30} durationInFrames={CAESAR_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="NapThumb" component={NapThumb} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Napoleon" component={Napoleon} width={1080} height={1920} fps={30} durationInFrames={NAP_FRAMES} defaultProps={{ noAudio: false }} />
    <Composition id="Short" component={Episode} width={1080} height={1920} fps={30} durationInFrames={totalFrames(30)} defaultProps={{ captions: true, music: true }} />
    <Composition id="Long" component={LongEpisode} width={1920} height={1080} fps={30} durationInFrames={longFrames(30)} />
    <Composition id="Short16x9" component={Episode} width={1920} height={1080} fps={30} durationInFrames={totalFrames(30)} defaultProps={{ captions: false, music: true }} />
    <Composition id="Shot" component={ShotStill} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={{ id: 1 }} />
    <Composition id="Ep2" component={Episode2} width={1440} height={2560} fps={30} durationInFrames={totalFrames2(30)} defaultProps={{ captions: true, music: true }} />
    <Composition id="Ep2Shot" component={ShotStill2} width={720} height={1280} fps={30} durationInFrames={300} defaultProps={{ id: 1 }} />
    <Composition id="Ep3" component={Episode3} width={1440} height={2560} fps={30} durationInFrames={totalFrames3(30)} defaultProps={{ captions: true, music: true }} />
    <Composition id="Ep3Shot" component={ShotStill3} width={720} height={1280} fps={30} durationInFrames={300} defaultProps={{ id: 1 }} />
    <Composition id="Photo3D" component={Photo3D} width={1080} height={1080} fps={30} durationInFrames={90} defaultProps={{ photo: "photo3d/test.png", depth: "photo3d/test_depth.png", move: "orbit", strength: 1.3 }} />
    <Composition id="CastSheet" component={CastSheet} width={5000} height={600} fps={30} durationInFrames={1} />
  </>
);
