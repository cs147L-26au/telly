import {interpolate, spring, type SpringConfig} from 'remotion';

export const GENTLE: Partial<SpringConfig> = {damping: 200};
export const POP: Partial<SpringConfig> = {damping: 14, stiffness: 160, mass: 0.7};
export const SPROUT: Partial<SpringConfig> = {stiffness: 170, damping: 12, mass: 0.8};

export const enter = (frame: number, fps: number, delay = 0, config: Partial<SpringConfig> = GENTLE, durationInFrames?: number) =>
  spring({frame: frame - delay, fps, config, durationInFrames});

export const sceneFade = (frame: number, duration: number, edge = 15) =>
  interpolate(frame, [0, edge, duration - edge, duration], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
