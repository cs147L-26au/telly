import React from 'react';
import {Freeze, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import {C} from '../brand';
import {enter} from '../motion';
import type {DemoPlan} from '../plan';
import {BEZEL, PHONE_CENTER, screenSize} from './layout';
import {Spotlights, TapRipples} from './ScreenMarks';

type Props = {plan: DemoPlan; frame: number; aspect: number; file: string; keepAudio: boolean};

function zoomAt(plan: DemoPlan, frame: number, fps: number) {
  let best = {p: 0, x: 0.5, y: 0.5, scale: 1};
  for (const z of plan.zooms) {
    const p = enter(frame, fps, z.start, {damping: 200}, 22) - enter(frame, fps, z.end, {damping: 200}, 22);
    if (p > best.p) best = {p, x: z.x, y: z.y, scale: z.scale};
  }
  return best;
}

const Recording: React.FC<{plan: DemoPlan; file: string; keepAudio: boolean}> = ({plan, file, keepAudio}) => {
  const {fps} = useVideoConfig();
  const src = staticFile(file);
  const fill: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover'};
  return (
    <>
      {plan.clips.map(clip => (
        <Sequence key={clip.start} from={clip.start} durationInFrames={clip.frames} layout="none">
          {clip.kind === 'play' ? (
            <OffthreadVideo src={src} trimBefore={Math.round(clip.from * fps)} playbackRate={clip.speed} muted={!keepAudio || clip.speed !== 1} style={fill} />
          ) : (
            <Freeze frame={0}>
              <OffthreadVideo src={src} trimBefore={Math.round(clip.at * fps)} muted style={fill} />
            </Freeze>
          )}
        </Sequence>
      ))}
    </>
  );
};

export const Phone: React.FC<Props> = ({plan, frame, aspect, file, keepAudio}) => {
  const {fps} = useVideoConfig();
  const screen = screenSize(aspect);
  const outer = {width: screen.width + BEZEL * 2, height: screen.height + BEZEL * 2};
  const radius = screen.width * 0.14;
  const arrive = enter(frame, fps, 0, {damping: 18, stiffness: 90, mass: 1});
  const zoom = zoomAt(plan, frame, fps);
  const scale = 1 + (zoom.scale - 1) * zoom.p;
  const focus = {x: BEZEL + zoom.x * screen.width, y: BEZEL + zoom.y * screen.height};
  const shiftY = (outer.height / 2 - focus.y) * 0.5 * zoom.p;
  const button = (side: 'left' | 'right', top: number, height: number): React.CSSProperties => ({
    position: 'absolute',
    [side]: -4,
    top,
    width: 5,
    height,
    borderRadius: 3,
    backgroundColor: '#3A3A30',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: PHONE_CENTER.x - outer.width / 2,
        top: PHONE_CENTER.y - outer.height / 2,
        width: outer.width,
        height: outer.height,
        transform: `translateY(${(1 - arrive) * 900 + shiftY}px) rotate(${(1 - arrive) * -6}deg) scale(${scale})`,
        transformOrigin: `${focus.x}px ${focus.y}px`,
      }}
    >
      <div style={button('left', 170, 34)} />
      <div style={button('left', 230, 62)} />
      <div style={button('left', 306, 62)} />
      <div style={button('right', 250, 96)} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: radius + BEZEL,
          backgroundColor: C.bezel,
          boxShadow: '0 50px 90px rgba(67, 49, 21, 0.28), 0 12px 30px rgba(67, 49, 21, 0.18), inset 0 0 0 2px #4A4A3E',
        }}
      />
      <div style={{position: 'absolute', left: BEZEL, top: BEZEL, width: screen.width, height: screen.height, borderRadius: radius, overflow: 'hidden', backgroundColor: C.bg}}>
        <Recording plan={plan} file={file} keepAudio={keepAudio} />
        <Spotlights plan={plan} frame={frame} width={screen.width} height={screen.height} />
        <TapRipples plan={plan} frame={frame} width={screen.width} height={screen.height} />
      </div>
    </div>
  );
};
