import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { S01, S01_DUR } from './S01';
import { S02, S02_DUR } from './S02';
import { S03, S03_DUR } from './S03';
import { S04, S04_DUR } from './S04';
import { S05, S05_DUR } from './S05';
import { S06, S06_DUR } from './S06';
import { S07, S07_DUR } from './S07';
import { S08, S08_DUR } from './S08';
import { S09, S09_DUR } from './S09';
import { S86, S86_DUR } from './S86';
import { S85, S85_DUR } from './S85';
import { S84, S84_DUR } from './S84';
import { S83, S83_DUR } from './S83';
import { S82, S82_DUR } from './S82';
import { S81, S81_DUR } from './S81';
import { S80, S80_DUR } from './S80';
import { S79, S79_DUR } from './S79';
import { S78, S78_DUR } from './S78';
import { S77, S77_DUR } from './S77';
import { S76, S76_DUR } from './S76';
import { S75, S75_DUR } from './S75';
import { S74, S74_DUR } from './S74';
import { S73, S73_DUR } from './S73';
import { S72, S72_DUR } from './S72';
import { S71, S71_DUR } from './S71';
import { S70, S70_DUR } from './S70';
import { S69, S69_DUR } from './S69';
import { S68, S68_DUR } from './S68';
import { S67, S67_DUR } from './S67';
import { S66, S66_DUR } from './S66';
import { S65, S65_DUR } from './S65';
import { S64, S64_DUR } from './S64';
import { S63, S63_DUR } from './S63';
import { S62, S62_DUR } from './S62';
import { S61, S61_DUR } from './S61';
import { S60, S60_DUR } from './S60';
import { S59, S59_DUR } from './S59';
import { S58, S58_DUR } from './S58';
import { S57, S57_DUR } from './S57';
import { S56, S56_DUR } from './S56';
import { S55, S55_DUR } from './S55';
import { S54, S54_DUR } from './S54';
import { S53, S53_DUR } from './S53';
import { S52, S52_DUR } from './S52';
import { S51, S51_DUR } from './S51';
import { S50, S50_DUR } from './S50';
import { S49, S49_DUR } from './S49';
import { S48, S48_DUR } from './S48';
import { S47, S47_DUR } from './S47';
import { S46, S46_DUR } from './S46';
import { S45, S45_DUR } from './S45';
import { S44, S44_DUR } from './S44';
import { S43, S43_DUR } from './S43';
import { S42, S42_DUR } from './S42';
import { S41, S41_DUR } from './S41';
import { S40, S40_DUR } from './S40';
import { S39, S39_DUR } from './S39';
import { S38, S38_DUR } from './S38';
import { S37, S37_DUR } from './S37';
import { S36, S36_DUR } from './S36';
import { S35, S35_DUR } from './S35';
import { S34, S34_DUR } from './S34';
import { S33, S33_DUR } from './S33';
import { S32, S32_DUR } from './S32';
import { S31, S31_DUR } from './S31';
import { S30, S30_DUR } from './S30';
import { S29, S29_DUR } from './S29';
import { S28, S28_DUR } from './S28';
import { S27, S27_DUR } from './S27';
import { S26, S26_DUR } from './S26';
import { S25, S25_DUR } from './S25';
import { S24, S24_DUR } from './S24';
import { S23, S23_DUR } from './S23';
import { S22, S22_DUR } from './S22';
import { S21, S21_DUR } from './S21';
import { S20, S20_DUR } from './S20';
import { S19, S19_DUR } from './S19';
import { S18, S18_DUR } from './S18';
import { S17, S17_DUR } from './S17';
import { S16, S16_DUR } from './S16';
import { S15, S15_DUR } from './S15';
import { S14, S14_DUR } from './S14';
import { S13, S13_DUR } from './S13';
import { S12, S12_DUR } from './S12';
import { S11, S11_DUR } from './S11';
import { S10, S10_DUR } from './S10';

/** Render-only entry for the Russian Empire long-form, scene by scene (16:9, 1920x1080 design px; --scale=2 for 4K). */
const RenderRoot: React.FC = () => (
  <>
    <Composition id="RU01" component={S01} durationInFrames={Math.round(S01_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU02" component={S02} durationInFrames={Math.round(S02_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU86" component={S86} durationInFrames={Math.round(S86_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU85" component={S85} durationInFrames={Math.round(S85_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU84" component={S84} durationInFrames={Math.round(S84_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU83" component={S83} durationInFrames={Math.round(S83_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU82" component={S82} durationInFrames={Math.round(S82_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU81" component={S81} durationInFrames={Math.round(S81_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU80" component={S80} durationInFrames={Math.round(S80_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU79" component={S79} durationInFrames={Math.round(S79_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU78" component={S78} durationInFrames={Math.round(S78_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU77" component={S77} durationInFrames={Math.round(S77_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU76" component={S76} durationInFrames={Math.round(S76_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU75" component={S75} durationInFrames={Math.round(S75_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU74" component={S74} durationInFrames={Math.round(S74_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU73" component={S73} durationInFrames={Math.round(S73_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU72" component={S72} durationInFrames={Math.round(S72_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU71" component={S71} durationInFrames={Math.round(S71_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU70" component={S70} durationInFrames={Math.round(S70_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU69" component={S69} durationInFrames={Math.round(S69_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU68" component={S68} durationInFrames={Math.round(S68_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU67" component={S67} durationInFrames={Math.round(S67_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU66" component={S66} durationInFrames={Math.round(S66_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU65" component={S65} durationInFrames={Math.round(S65_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU64" component={S64} durationInFrames={Math.round(S64_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU63" component={S63} durationInFrames={Math.round(S63_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU62" component={S62} durationInFrames={Math.round(S62_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU61" component={S61} durationInFrames={Math.round(S61_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU60" component={S60} durationInFrames={Math.round(S60_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU59" component={S59} durationInFrames={Math.round(S59_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU58" component={S58} durationInFrames={Math.round(S58_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU57" component={S57} durationInFrames={Math.round(S57_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU56" component={S56} durationInFrames={Math.round(S56_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU55" component={S55} durationInFrames={Math.round(S55_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU54" component={S54} durationInFrames={Math.round(S54_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU53" component={S53} durationInFrames={Math.round(S53_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU52" component={S52} durationInFrames={Math.round(S52_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU51" component={S51} durationInFrames={Math.round(S51_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU50" component={S50} durationInFrames={Math.round(S50_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU49" component={S49} durationInFrames={Math.round(S49_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU48" component={S48} durationInFrames={Math.round(S48_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU47" component={S47} durationInFrames={Math.round(S47_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU46" component={S46} durationInFrames={Math.round(S46_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU45" component={S45} durationInFrames={Math.round(S45_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU44" component={S44} durationInFrames={Math.round(S44_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU43" component={S43} durationInFrames={Math.round(S43_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU42" component={S42} durationInFrames={Math.round(S42_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU41" component={S41} durationInFrames={Math.round(S41_DUR * 30)} fps={30} width={1920} height={1080} />
      <Composition id="RU40" component={S40} durationInFrames={Math.round(S40_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU39" component={S39} durationInFrames={Math.round(S39_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU38" component={S38} durationInFrames={Math.round(S38_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU37" component={S37} durationInFrames={Math.round(S37_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU36" component={S36} durationInFrames={Math.round(S36_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU35" component={S35} durationInFrames={Math.round(S35_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU34" component={S34} durationInFrames={Math.round(S34_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU33" component={S33} durationInFrames={Math.round(S33_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU32" component={S32} durationInFrames={Math.round(S32_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU31" component={S31} durationInFrames={Math.round(S31_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU30" component={S30} durationInFrames={Math.round(S30_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU29" component={S29} durationInFrames={Math.round(S29_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU28" component={S28} durationInFrames={Math.round(S28_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU27" component={S27} durationInFrames={Math.round(S27_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU26" component={S26} durationInFrames={Math.round(S26_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU25" component={S25} durationInFrames={Math.round(S25_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU24" component={S24} durationInFrames={Math.round(S24_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU23" component={S23} durationInFrames={Math.round(S23_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU22" component={S22} durationInFrames={Math.round(S22_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU21" component={S21} durationInFrames={Math.round(S21_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU20" component={S20} durationInFrames={Math.round(S20_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU19" component={S19} durationInFrames={Math.round(S19_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU18" component={S18} durationInFrames={Math.round(S18_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU17" component={S17} durationInFrames={Math.round(S17_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU16" component={S16} durationInFrames={Math.round(S16_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU15" component={S15} durationInFrames={Math.round(S15_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU14" component={S14} durationInFrames={Math.round(S14_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU13" component={S13} durationInFrames={Math.round(S13_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU12" component={S12} durationInFrames={Math.round(S12_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU11" component={S11} durationInFrames={Math.round(S11_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU10" component={S10} durationInFrames={Math.round(S10_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU09" component={S09} durationInFrames={Math.round(S09_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU08" component={S08} durationInFrames={Math.round(S08_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU07" component={S07} durationInFrames={Math.round(S07_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU06" component={S06} durationInFrames={Math.round(S06_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU05" component={S05} durationInFrames={Math.round(S05_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU04" component={S04} durationInFrames={Math.round(S04_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="RU03" component={S03} durationInFrames={Math.round(S03_DUR * 30)} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(RenderRoot);
