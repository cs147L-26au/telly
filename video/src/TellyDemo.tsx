import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {parseMedia} from '@remotion/media-parser';
import {Backdrop} from './Backdrop';
import {FONT, Sprout, Wordmark} from './brand';
import {Narration} from './demo/Narration';
import {Phone} from './demo/Phone';
import {FastForward} from './demo/ScreenMarks';
import {clamp, enter} from './motion';
import {planDemo} from './plan';
import {HOW_FRAMES, HowItWorks} from './scenes/HowItWorks';
import {Intro, INTRO_FRAMES} from './scenes/Intro';
import {Outro, OUTRO_FRAMES} from './scenes/Outro';
import {beats, clips, recording} from './timeline';

export type TellyDemoProps = {aspect: number; recordingSeconds: number};

const CROSSFADE = 15;

const usePlan = (recordingSeconds: number) => {
  const {fps} = useVideoConfig();
  return useMemo(() => planDemo(clips, beats, recordingSeconds, fps), [recordingSeconds, fps]);
};

function sceneStarts(demoFrames: number) {
  const how = INTRO_FRAMES - CROSSFADE;
  const demo = how + HOW_FRAMES - CROSSFADE;
  const outro = demo + demoFrames - CROSSFADE;
  return {how, demo, outro, total: outro + OUTRO_FRAMES};
}

const DemoScene: React.FC<TellyDemoProps & {frames: number}> = ({aspect, recordingSeconds, frames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const plan = usePlan(recordingSeconds);
  const fadeOut = interpolate(frame, [frames - CROSSFADE, frames], [1, 0], clamp);
  const logo = enter(frame, fps, 14);
  return (
    <AbsoluteFill style={{opacity: fadeOut}}>
      <div style={{position: 'absolute', left: 60, top: 34, opacity: logo, transform: `translateY(${(1 - logo) * -16}px)`}}>
        <Wordmark size={46} sprout={<Sprout size={46 * 0.62} />} />
      </div>
      <Phone plan={plan} frame={frame} aspect={aspect} file={recording.file} keepAudio={recording.keepAudio} />
      <FastForward plan={plan} frame={frame} />
      <Narration plan={plan} frame={frame} />
    </AbsoluteFill>
  );
};

export const TellyDemo: React.FC<TellyDemoProps> = props => {
  const plan = usePlan(props.recordingSeconds);
  const starts = sceneStarts(plan.frames);
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <Backdrop />
      <Sequence durationInFrames={INTRO_FRAMES} name="Intro">
        <Intro />
      </Sequence>
      <Sequence from={starts.how} durationInFrames={HOW_FRAMES} name="How it works">
        <HowItWorks />
      </Sequence>
      <Sequence from={starts.demo} durationInFrames={plan.frames} name="Demo">
        <DemoScene {...props} frames={plan.frames} />
      </Sequence>
      <Sequence from={starts.outro} durationInFrames={OUTRO_FRAMES} name="Outro">
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};

export const calculateTellyDemoMetadata: CalculateMetadataFunction<TellyDemoProps> = async ({props}) => {
  const media = await parseMedia({
    src: staticFile(recording.file),
    fields: {dimensions: true, slowDurationInSeconds: true},
    acknowledgeRemotionLicense: true,
  });
  const aspect = media.dimensions ? media.dimensions.width / media.dimensions.height : props.aspect;
  const recordingSeconds = media.slowDurationInSeconds;
  const plan = planDemo(clips, beats, recordingSeconds, 30);
  return {durationInFrames: sceneStarts(plan.frames).total, props: {aspect, recordingSeconds}};
};
