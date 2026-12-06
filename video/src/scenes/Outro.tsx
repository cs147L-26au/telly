import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, GrowingSprout, Leaf, Wordmark} from '../brand';
import {copy} from '../copy';
import {clamp, enter, SPROUT} from '../motion';

export const OUTRO_FRAMES = 240;
const WORDMARK = 150;

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const appear = interpolate(frame, [0, 15], [0, 1], clamp);
  const leave = interpolate(frame, [OUTRO_FRAMES - 20, OUTRO_FRAMES], [0, 1], clamp);
  const mark = enter(frame, fps, 2);
  const grow = enter(frame, fps, 10, SPROUT);
  const credits = enter(frame, fps, 30 + copy.outro.length * 12 + 10);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: appear * (1 - leave)}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -20}}>
        <div style={{opacity: mark, transform: `translateY(${(1 - mark) * 30}px)`}}>
          <Wordmark size={WORDMARK} sprout={<GrowingSprout size={WORDMARK * 0.62} grow={grow} />} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, marginTop: 56}}>
          {copy.outro.map((line, i) => {
            const p = enter(frame, fps, 30 + i * 12);
            return (
              <div key={line} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: p, transform: `translateX(${(1 - p) * -30}px)`}}>
                <Leaf size={40} style={{transform: `rotate(${(1 - p) * -60}deg) scale(${p})`}} />
                <span style={{fontFamily: FONT, fontWeight: 700, fontSize: 44, letterSpacing: -0.6, color: C.ink}}>{line}</span>
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 70, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: credits}}>
          {copy.team && <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 28, color: C.ink}}>{copy.team}</div>}
          <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 26, color: C.muted, letterSpacing: '0.04em'}}>{copy.credits}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
