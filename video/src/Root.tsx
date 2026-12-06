import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {Backdrop} from './Backdrop';
import {FONT} from './brand';
import {HOW_FRAMES, HowItWorks} from './scenes/HowItWorks';
import {Intro, INTRO_FRAMES} from './scenes/Intro';
import {Outro, OUTRO_FRAMES} from './scenes/Outro';
import {calculateTellyDemoMetadata, TellyDemo} from './TellyDemo';

const OnBackdrop: React.FC<{scene: React.FC}> = ({scene: Scene}) => (
  <AbsoluteFill style={{fontFamily: FONT}}>
    <Backdrop />
    <Scene />
  </AbsoluteFill>
);

const VIDEO = {width: 1920, height: 1080, fps: 30};

export const Root: React.FC = () => (
  <>
    <Composition id="TellyDemo" component={TellyDemo} {...VIDEO} durationInFrames={300} defaultProps={{aspect: 390 / 844, recordingSeconds: 60}} calculateMetadata={calculateTellyDemoMetadata} />
    <Composition id="Intro" component={() => <OnBackdrop scene={Intro} />} {...VIDEO} durationInFrames={INTRO_FRAMES} />
    <Composition id="HowItWorks" component={() => <OnBackdrop scene={HowItWorks} />} {...VIDEO} durationInFrames={HOW_FRAMES} />
    <Composition id="Outro" component={() => <OnBackdrop scene={Outro} />} {...VIDEO} durationInFrames={OUTRO_FRAMES} />
  </>
);
