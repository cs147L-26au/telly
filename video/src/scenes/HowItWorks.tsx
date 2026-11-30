import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, Icon, SHADOW} from '../brand';
import {copy, type HowStep} from '../copy';
import {clamp, enter, POP, sceneFade} from '../motion';

export const HOW_FRAMES = 225;
const TILE = 250;
const GAP = 120;
const STAGGER = 24;
const FIRST = 28;

const Tile: React.FC<{step: HowStep; appear: number}> = ({step, appear}) => {
  const color = step.telly ? C.honeyText : C.green;
  return (
    <div style={{width: TILE, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, appear * 1.4), transform: `translateY(${(1 - appear) * 40}px) scale(${0.85 + 0.15 * appear})`}}>
      <div
        style={{
          width: TILE,
          height: 210,
          borderRadius: 34,
          border: `3px dashed ${step.telly ? C.honeyBorder : C.greenBorder}`,
          backgroundColor: step.telly ? C.yellow : C.paper,
          boxShadow: SHADOW,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
        }}
      >
        {step.icons.map(icon =>
          icon === 'spark' ? (
            <span key={icon} style={{fontSize: 92, lineHeight: 1, color}}>
              ✦
            </span>
          ) : (
            <Icon key={icon} name={icon} size={step.icons.length > 1 ? 56 : 84} color={color} />
          ),
        )}
      </div>
      <div style={{marginTop: 30, fontFamily: FONT, fontWeight: 700, fontSize: 34, letterSpacing: -0.5, color: C.ink, textAlign: 'center', whiteSpace: 'nowrap'}}>{step.title}</div>
      <div style={{marginTop: 8, fontFamily: FONT, fontWeight: 500, fontSize: 25, color: C.muted, textAlign: 'center', whiteSpace: 'nowrap'}}>{step.detail}</div>
    </div>
  );
};

const Connector: React.FC<{progress: number}> = ({progress}) => (
  <div style={{width: GAP, height: 210, display: 'flex', alignItems: 'center', justifyContent: 'flex-start'}}>
    <div style={{width: GAP * progress, overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
      <svg width={GAP} height={30} viewBox={`0 0 ${GAP} 30`} style={{flexShrink: 0}}>
        <line x1={18} y1={15} x2={GAP - 26} y2={15} stroke={C.leaf} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" />
        <path d={`M${GAP - 30} 6 L${GAP - 20} 15 L${GAP - 30} 24`} fill="none" stroke={C.leaf} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

export const HowItWorks: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const heading = enter(frame, fps, 4);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: sceneFade(frame, HOW_FRAMES)}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -40}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, letterSpacing: '0.2em', textTransform: 'uppercase', color: C.honeyText, opacity: heading}}>{copy.howEyebrow}</div>
        <div style={{marginTop: 14, fontFamily: FONT, fontWeight: 700, fontSize: 72, letterSpacing: -1.5, color: C.ink, opacity: heading, transform: `translateY(${(1 - heading) * 24}px)`}}>{copy.howTitle}</div>
        <div style={{display: 'flex', alignItems: 'flex-start', marginTop: 90}}>
          {copy.how.map((step, i) => (
            <React.Fragment key={step.title}>
              {i > 0 && <Connector progress={interpolate(frame, [FIRST + i * STAGGER - 12, FIRST + i * STAGGER + 2], [0, 1], clamp)} />}
              <Tile step={step} appear={enter(frame, fps, FIRST + i * STAGGER, POP)} />
            </React.Fragment>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
