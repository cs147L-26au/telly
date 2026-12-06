import React from 'react';
import {interpolate, random} from 'remotion';
import {C, Leaf} from '../brand';
import {clamp} from '../motion';

const COUNT = 34;
const COLORS = [C.green, C.leaf, C.gold, C.honeyBorder, C.leaf];
const DRAG = 0.93;
const particles = Array.from({length: COUNT}, (_, i) => {
  const towardRight = i % 2 === 0;
  const spread = -24 + random(`a${i}`) * 38;
  const angle = (towardRight ? spread : 180 - spread) * (Math.PI / 180);
  const speed = 15 + random(`v${i}`) * 15;
  return {vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: 18 + random(`z${i}`) * 22, spin: (random(`w${i}`) - 0.5) * 24, turn: random(`t${i}`) * 360, color: COLORS[i % COLORS.length]};
});

export const BURST_FRAMES = 50;

export const Burst: React.FC<{frame: number}> = ({frame}) => {
  if (frame < 0 || frame > BURST_FRAMES) return null;
  const travel = (1 - Math.pow(DRAG, frame)) / (1 - DRAG);
  const fade = interpolate(frame, [BURST_FRAMES - 22, BURST_FRAMES], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, overflow: 'visible', pointerEvents: 'none'}}>
      {particles.map((p, i) => (
        <Leaf
          key={i}
          size={p.size}
          color={p.color}
          style={{
            position: 'absolute',
            left: p.vx * travel - p.size / 2,
            top: p.vy * travel + 0.26 * frame * frame - p.size / 2,
            opacity: fade,
            transform: `rotate(${p.turn + p.spin * frame}deg) scale(${Math.min(1, frame / 4)})`,
          }}
        />
      ))}
    </div>
  );
};
