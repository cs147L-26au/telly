import React, {type CSSProperties} from 'react';
import {staticFile} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Figtree';

export const {fontFamily: FONT} = loadFont('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin']});

export const C = {
  bg: '#FAF6EC',
  paper: '#FFFFFF',
  ink: '#26261C',
  muted: '#6B6A5C',
  line: '#E2DCCB',
  green: '#1F5230',
  leaf: '#5E8C55',
  soft: '#E3EEE4',
  gold: '#B97A12',
  honeyText: '#7C540E',
  honeyBorder: '#C9A04E',
  greenBorder: '#7FA488',
  yellow: '#FBEFD5',
  sand: '#F1EADA',
  clay: '#C0522F',
  separator: '#B9B49F',
  bezel: '#22221A',
};

export const SHADOW = '0px 6px 18px rgba(67, 49, 21, 0.10)';

const BACK_LEAF = 'M50 60C30 60 14 46 12 26C34 26 48 40 50 60Z';
const FRONT_LEAF = 'M50 52C52 30 68 12 92 10C90 36 74 52 50 52Z';

export const Sprout: React.FC<{size: number; back?: number; front?: number; stem?: boolean}> = ({size, back = 1, front = 1, stem = false}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
    {stem && <path d="M50 94V52" stroke={C.green} strokeWidth={6} strokeLinecap="round" />}
    <path d={BACK_LEAF} fill={C.leaf} transform={`translate(50 58) scale(${back}) translate(-50 -58)`} />
    <path d={FRONT_LEAF} fill={C.green} transform={`translate(50 52) scale(${front}) translate(-50 -52)`} />
  </svg>
);

export const GrowingSprout: React.FC<{size: number; grow: number}> = ({size, grow}) => {
  const visible = Math.min(1, Math.max(0, grow / 0.3));
  const back = Math.max(0, Math.min(1.15, grow * 1.25));
  const front = Math.max(0, Math.min(1.15, (grow - 0.15) * 1.2));
  return (
    <div style={{opacity: visible, transform: `translateY(${(1 - grow) * size * 0.32}px) scale(${0.2 + 0.8 * grow}) rotate(${(1 - grow) * -12}deg)`, transformOrigin: '50% 90%'}}>
      <Sprout size={size} back={back} front={front} />
    </div>
  );
};

export const Leaf: React.FC<{size: number; color?: string; style?: CSSProperties}> = ({size, color = C.leaf, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <g transform="rotate(-38 50 50)">
      <path d="M50 6C80 24 86 62 50 94C14 62 20 24 50 6Z" fill={color} />
    </g>
  </svg>
);

export type IconName = 'mic' | 'camera' | 'type' | 'send' | 'mail' | 'calendar' | 'clock' | 'image' | 'edit' | 'people' | 'sun' | 'home' | 'pin' | 'link';

export const Icon: React.FC<{name: IconName; size: number; color?: string}> = ({name, size, color = C.green}) => {
  const mask = `url(${staticFile(`icons/${name}.png`)})`;
  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        WebkitMaskImage: mask,
        maskImage: mask,
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }}
    />
  );
};

export const Wordmark: React.FC<{size: number; sprout: React.ReactNode; letters?: [number, number, number]}> = ({size, sprout, letters = [1, 1, 1]}) => {
  const text: CSSProperties = {fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.2, letterSpacing: -size * 0.03, color: C.green, display: 'inline-block'};
  const rise = (p: number): CSSProperties => ({opacity: p, transform: `translateY(${(1 - p) * size * 0.35}px)`});
  return (
    <div style={{display: 'flex', alignItems: 'flex-end'}}>
      <span style={{...text, ...rise(letters[0])}}>te</span>
      <span style={{...text, ...rise(letters[1]), position: 'relative'}}>
        l
        <div style={{position: 'absolute', left: -size * 0.2, top: -size * 0.42}}>{sprout}</div>
      </span>
      <span style={{...text, ...rise(letters[2])}}>ly</span>
    </div>
  );
};
