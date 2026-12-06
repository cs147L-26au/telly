import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Leaf} from './brand';

const LEAF_COUNT = 16;
const leaves = Array.from({length: LEAF_COUNT}, (_, i) => ({
  x: random(`x${i}`),
  y: random(`y${i}`),
  size: 36 + random(`s${i}`) * 70,
  spin: random(`r${i}`) * 360,
  drift: 0.4 + random(`d${i}`) * 0.8,
  color: random(`c${i}`) > 0.7 ? C.gold : random(`c2${i}`) > 0.5 ? C.leaf : C.green,
}));

export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          width: 1400,
          height: 1400,
          left: width * 0.62 + Math.sin(t / 7) * 60,
          top: -620 + Math.cos(t / 9) * 50,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.soft} 0%, rgba(227,238,228,0) 65%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1300,
          height: 1300,
          left: -520 + Math.cos(t / 8) * 60,
          top: height * 0.45 + Math.sin(t / 6) * 40,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.yellow} 0%, rgba(251,239,213,0) 62%)`,
        }}
      />
      {leaves.map((leaf, i) => {
        const y = ((leaf.y * (height + 200) - t * 14 * leaf.drift) % (height + 200) + height + 200) % (height + 200) - 100;
        const x = leaf.x * width + Math.sin(t / 3 + i) * 18;
        return (
          <Leaf
            key={i}
            size={leaf.size}
            color={leaf.color}
            style={{position: 'absolute', left: x, top: y, opacity: 0.07, transform: `rotate(${leaf.spin + Math.sin(t / 4 + i) * 20}deg)`}}
          />
        );
      })}
    </AbsoluteFill>
  );
};
