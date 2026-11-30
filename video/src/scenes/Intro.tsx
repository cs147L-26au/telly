import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, GrowingSprout, Wordmark} from '../brand';
import {copy} from '../copy';
import {clamp, enter, SPROUT} from '../motion';

export const INTRO_FRAMES = 150;
const WORDMARK = 210;

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const letters: [number, number, number] = [enter(frame, fps, 0), enter(frame, fps, 4), enter(frame, fps, 8)];
  const grow = enter(frame, fps, 16, SPROUT);
  const eyebrow = enter(frame, fps, 6);
  const words = copy.tagline.split(' ');
  const sub = enter(frame, fps, 62);
  const leave = interpolate(frame, [INTRO_FRAMES - 18, INTRO_FRAMES], [0, 1], clamp);

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - leave, transform: `scale(${1 + leave * 0.06})`}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -30}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 26, letterSpacing: '0.2em', textTransform: 'uppercase', color: C.honeyText, opacity: eyebrow, transform: `translateY(${(1 - eyebrow) * 14}px)`, marginBottom: 54}}>
          {copy.eyebrow}
        </div>
        <Wordmark size={WORDMARK} letters={letters} sprout={<GrowingSprout size={WORDMARK * 0.62} grow={grow} />} />
        <div style={{display: 'flex', gap: 16, marginTop: 30, fontFamily: FONT, fontWeight: 700, fontSize: 68, letterSpacing: -1.2, color: C.ink}}>
          {words.map((word, i) => {
            const p = enter(frame, fps, 40 + i * 4);
            return (
              <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
                {word}
              </span>
            );
          })}
        </div>
        <div style={{marginTop: 22, maxWidth: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 32, lineHeight: 1.4, color: C.muted, opacity: sub, transform: `translateY(${(1 - sub) * 16}px)`}}>
          {copy.subline}
        </div>
      </div>
    </AbsoluteFill>
  );
};
