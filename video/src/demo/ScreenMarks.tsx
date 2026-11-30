import React from 'react';
import {Easing, interpolate, useVideoConfig} from 'remotion';
import {C, FONT} from '../brand';
import {clamp, enter, POP} from '../motion';
import type {DemoPlan, PlannedClip} from '../plan';
import {EXIT_FRAMES} from '../plan';
import {PHONE_CENTER, SCREEN_HEIGHT} from './layout';

const TAP_FRAMES = 24;

export const TapRipples: React.FC<{plan: DemoPlan; frame: number; width: number; height: number}> = ({plan, frame, width, height}) => {
  const unit = width / 430;
  return (
    <>
      {plan.taps
        .filter(tap => frame >= tap.frame - 1 && frame < tap.frame + TAP_FRAMES)
        .map(tap => {
          const t = frame - tap.frame;
          const ring = interpolate(t, [0, TAP_FRAMES], [10, 46], {...clamp, easing: Easing.out(Easing.cubic)}) * unit;
          const dot = interpolate(t, [-1, 2, 12], [0, 17, 0], clamp) * unit;
          const fade = interpolate(t, [TAP_FRAMES - 10, TAP_FRAMES], [1, 0], clamp);
          return (
            <svg key={tap.frame} width={width} height={height} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: fade}}>
              <circle cx={tap.x * width} cy={tap.y * height} r={ring} fill="rgba(185, 122, 18, 0.16)" stroke={C.gold} strokeWidth={3 * unit} />
              <circle cx={tap.x * width} cy={tap.y * height} r={dot} fill="rgba(185, 122, 18, 0.55)" stroke="#FFFFFF" strokeWidth={2 * unit} />
            </svg>
          );
        })}
    </>
  );
};

export const Spotlights: React.FC<{plan: DemoPlan; frame: number; width: number; height: number}> = ({plan, frame, width, height}) => {
  const {fps} = useVideoConfig();
  const unit = width / 430;
  return (
    <>
      {plan.callouts
        .filter(c => c.ring && frame >= c.start && frame < c.end + EXIT_FRAMES)
        .map(c => {
          const ring = c.ring!;
          const draw = enter(frame, fps, c.start + 4, {damping: 200}, 22);
          const out = interpolate(frame, [c.end, c.end + EXIT_FRAMES], [0, 1], clamp);
          const shade = Math.min(1, draw * 1.5) * (1 - out);
          const pad = 4 * unit;
          const rect = {x: ring.x * width - pad, y: ring.y * height - pad, w: ring.w * width + pad * 2, h: ring.h * height + pad * 2};
          const id = `spot-${c.start}`;
          return (
            <svg key={c.start} width={width} height={height} style={{position: 'absolute', inset: 0}}>
              <defs>
                <mask id={id}>
                  <rect width={width} height={height} fill="white" />
                  <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={18 * unit} fill="black" />
                </mask>
              </defs>
              <rect width={width} height={height} fill="rgba(38, 38, 28, 0.32)" mask={`url(#${id})`} opacity={shade} />
              <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={18 * unit} fill="none" stroke={C.gold} strokeOpacity={0.25 * (1 - out)} strokeWidth={12 * unit} />
              <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={18 * unit} fill="none" stroke={C.gold} strokeWidth={3.5 * unit} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} opacity={1 - out} />
            </svg>
          );
        })}
    </>
  );
};

export const FastForward: React.FC<{plan: DemoPlan; frame: number}> = ({plan, frame}) => {
  const {fps} = useVideoConfig();
  const clip = plan.clips.find((c): c is Extract<PlannedClip, {kind: 'play'}> => c.kind === 'play' && c.speed > 1 && frame >= c.start - 2 && frame < c.start + c.frames + 8);
  if (!clip) return null;
  const pop = enter(frame, fps, clip.start, POP) * (1 - enter(frame, fps, clip.start + clip.frames - 2, {damping: 200}, 8));
  const pulse = (offset: number) => 0.35 + 0.65 * (0.5 + 0.5 * Math.sin((frame - clip.start) / 3 - offset));
  const speed = Number.isInteger(clip.speed) ? clip.speed : clip.speed.toFixed(1);
  return (
    <div style={{position: 'absolute', left: PHONE_CENTER.x, top: PHONE_CENTER.y + SCREEN_HEIGHT / 2 - 64, transform: `translateX(-50%) scale(${pop})`, opacity: Math.min(1, pop * 2)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 22px', borderRadius: 40, backgroundColor: 'rgba(38, 38, 28, 0.92)', boxShadow: '0 10px 30px rgba(38, 38, 28, 0.25)', color: '#FFF', fontFamily: FONT, fontWeight: 700, fontSize: 24, whiteSpace: 'nowrap'}}>
        <svg width={32} height={20} viewBox="0 0 26 16">
          <path d="M1 1 L11 8 L1 15 Z" fill={C.yellow} opacity={pulse(0)} />
          <path d="M13 1 L23 8 L13 15 Z" fill={C.yellow} opacity={pulse(1.2)} />
        </svg>
        <span>{speed}×</span>
        {clip.label && <span style={{fontWeight: 500, opacity: 0.85}}>· {clip.label}</span>}
      </div>
    </div>
  );
};
