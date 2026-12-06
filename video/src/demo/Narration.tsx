import React from 'react';
import {Easing, interpolate, interpolateColors, useVideoConfig} from 'remotion';
import {C, FONT, Leaf} from '../brand';
import {clamp, enter, POP} from '../motion';
import {CHAPTER_HERO_SECONDS, EXIT_FRAMES, type DemoPlan, type PlannedCallout, type PlannedChapter, type Step} from '../plan';
import {Burst} from './Burst';
import {COLUMN} from './layout';

const STEPS: Step[] = ['Gather', 'Caption', 'Review', 'Share'];
const CALLOUT_TOP = 360;

const ChapterProgress: React.FC<{plan: DemoPlan; frame: number}> = ({plan, frame}) => {
  const {fps} = useVideoConfig();
  if (plan.chapters.length < 2) return null;
  const appear = enter(frame, fps, 10);
  const gap = 18;
  const width = (COLUMN.width - gap * (plan.chapters.length - 1)) / plan.chapters.length;
  return (
    <div style={{position: 'absolute', left: COLUMN.x, top: 64, display: 'flex', gap, opacity: appear}}>
      {plan.chapters.map(c => {
        const fill = interpolate(frame, [c.start, c.end], [0, 1], clamp);
        const current = frame >= c.start && frame < c.end;
        return (
          <div key={c.n} style={{width}}>
            <div style={{fontFamily: FONT, fontSize: 22, fontWeight: current ? 700 : 500, color: current ? C.green : C.muted, marginBottom: 10, whiteSpace: 'nowrap'}}>
              {c.n} · {c.short}
            </div>
            <div style={{height: 8, borderRadius: 4, backgroundColor: C.line, overflow: 'hidden'}}>
              <div style={{width: `${fill * 100}%`, height: '100%', borderRadius: 4, backgroundColor: current ? C.green : C.leaf}} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ChapterHeader: React.FC<{chapter: PlannedChapter; total: number; frame: number}> = ({chapter, total, frame}) => {
  const {fps} = useVideoConfig();
  const local = frame - chapter.start;
  const hero = Math.round(CHAPTER_HERO_SECONDS * fps);
  const dock = interpolate(local, [hero - 20, hero], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const exit = interpolate(frame, [chapter.end, chapter.end + EXIT_FRAMES], [0, 1], clamp);
  const numeral = enter(local, fps, 0, POP);
  const eyebrow = enter(local, fps, 4);
  const words = chapter.title.split(' ');
  const titleSize = interpolate(dock, [0, 1], [80, 46]);
  const titleTop = interpolate(dock, [0, 1], [430, 190]);
  return (
    <div style={{position: 'absolute', left: COLUMN.x, top: 0, width: COLUMN.width, height: 1080, opacity: 1 - exit, transform: `translateY(${-exit * 20}px)`}}>
      <div
        style={{
          position: 'absolute',
          right: 10,
          top: 150,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 520,
          lineHeight: 1,
          color: '#D8E6D9',
          opacity: numeral * (1 - dock),
          transform: `scale(${0.6 + 0.4 * numeral}) translateY(${dock * -40}px)`,
          transformOrigin: '80% 60%',
        }}
      >
        {chapter.n}
      </div>
      <div style={{position: 'absolute', left: 0, top: titleTop - interpolate(dock, [0, 1], [56, 40]), fontFamily: FONT, fontWeight: 700, fontSize: interpolate(dock, [0, 1], [26, 21]), letterSpacing: '0.18em', textTransform: 'uppercase', color: C.honeyText, opacity: eyebrow}}>
        Task {chapter.n} of {total}
      </div>
      <div style={{position: 'absolute', left: 0, top: titleTop, width: COLUMN.width, fontFamily: FONT, fontWeight: 700, fontSize: titleSize, lineHeight: 1.08, letterSpacing: -titleSize * 0.018, color: C.ink, display: 'flex', flexWrap: 'wrap', columnGap: titleSize * 0.24}}>
        {words.map((word, i) => {
          const p = enter(local, fps, 6 + i * 3);
          return (
            <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 36}px)`}}>
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Callout: React.FC<{callout: PlannedCallout; frame: number}> = ({callout, frame}) => {
  const {fps} = useVideoConfig();
  const local = frame - callout.start;
  const exit = interpolate(frame, [callout.end, callout.end + EXIT_FRAMES], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const leaf = enter(local, fps, 0, POP);
  const words = callout.say.split(' ');
  const detail = enter(local, fps, 8 + words.length * 2);
  const checksAt = 14 + words.length * 2;
  return (
    <div style={{position: 'absolute', left: COLUMN.x, top: CALLOUT_TOP, width: COLUMN.width, opacity: 1 - exit, transform: `translateY(${-exit * 28}px)`}}>
      <Leaf size={44} style={{opacity: leaf, transform: `rotate(${(1 - leaf) * -70}deg) scale(${leaf})`, marginBottom: 18}} />
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 64, lineHeight: 1.08, letterSpacing: -1.3, color: C.ink, display: 'flex', flexWrap: 'wrap', columnGap: 16}}>
        {words.map((word, i) => {
          const p = enter(local, fps, 2 + i * 2);
          return (
            <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 34}px)`}}>
              {word}
            </span>
          );
        })}
      </div>
      {callout.detail && (
        <div style={{marginTop: 24, maxWidth: 740, fontFamily: FONT, fontWeight: 500, fontSize: 32, lineHeight: 1.4, color: C.muted, opacity: detail, transform: `translateY(${(1 - detail) * 16}px)`}}>
          {callout.detail}
        </div>
      )}
      {callout.checks && (
        <div style={{position: 'relative', display: 'flex', gap: 16, marginTop: 34}}>
          {callout.burst && (
            <div style={{position: 'absolute', left: 230, top: 34, zIndex: -1}}>
              <Burst frame={local - checksAt - 4} />
            </div>
          )}
          {callout.checks.map((label, i) => {
            const pop = enter(local, fps, checksAt + i * 5, POP);
            return (
              <div key={label} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '14px 26px', borderRadius: 40, backgroundColor: C.soft, border: `2px solid ${C.greenBorder}`, fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.green, transform: `scale(${pop})`, opacity: Math.min(1, pop * 2)}}>
                <span>✓</span>
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const StepTracker: React.FC<{plan: DemoPlan; frame: number}> = ({plan, frame}) => {
  const {fps} = useVideoConfig();
  const past = plan.steps.filter(s => s.frame <= frame);
  const shownIndex = past.map(s => s.step !== null).lastIndexOf(true);
  if (shownIndex < 0) return null;
  const latest = past[past.length - 1];
  const shown = past[shownIndex];
  let runStart = shownIndex;
  while (runStart > 0 && past[runStart - 1].step !== null) runStart--;
  const visible = latest.step === null ? 1 - enter(frame, fps, latest.frame, {damping: 200}, 12) : enter(frame, fps, past[runStart].frame);
  if (visible <= 0.001) return null;
  const previous = shownIndex > runStart ? past[shownIndex - 1] : undefined;
  const currentIndex = STEPS.indexOf(shown.step!);
  const fromIndex = previous ? STEPS.indexOf(previous.step!) : currentIndex;
  const change = enter(frame, fps, shown.frame, {damping: 200}, 14);
  const pop = enter(frame, fps, shown.frame, POP);

  const chip = (i: number) => {
    const before = i < fromIndex ? 'done' : i === fromIndex ? 'current' : 'next';
    const after = i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'next';
    const bg = {done: C.soft, current: C.green, next: 'rgba(227,238,228,0)'};
    const fg = {done: C.green, current: '#FFFFFF', next: C.muted};
    const isNewCurrent = after === 'current' && before !== 'current';
    return {
      background: interpolateColors(change, [0, 1], [bg[before], bg[after]]),
      color: interpolateColors(change, [0, 1], [fg[before], fg[after]]),
      done: after === 'done',
      scale: isNewCurrent ? 0.9 + 0.1 * pop : 1,
      weight: after === 'next' ? 500 : 700,
    };
  };

  return (
    <div style={{position: 'absolute', left: COLUMN.x, top: 930, opacity: visible, transform: `translateY(${(1 - visible) * 20}px)`}}>
      <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 20, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.muted, marginBottom: 14}}>Every post</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
        {STEPS.map((step, i) => {
          const s = chip(i);
          return (
            <React.Fragment key={step}>
              {i > 0 && <span style={{fontFamily: FONT, fontSize: 28, color: C.separator, margin: '0 4px'}}>›</span>}
              <div style={{padding: '10px 22px', borderRadius: 30, backgroundColor: s.background, color: s.color, fontFamily: FONT, fontWeight: s.weight, fontSize: 28, transform: `scale(${s.scale})`}}>
                {s.done ? '✓ ' : ''}
                {step}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const Narration: React.FC<{plan: DemoPlan; frame: number}> = ({plan, frame}) => (
  <>
    <ChapterProgress plan={plan} frame={frame} />
    {plan.chapters
      .filter(c => frame >= c.start && frame < c.end + EXIT_FRAMES)
      .map(c => (
        <ChapterHeader key={c.n} chapter={c} total={plan.chapters.length} frame={frame} />
      ))}
    {plan.callouts
      .filter(c => frame >= c.start && frame < c.end + EXIT_FRAMES)
      .map(c => (
        <Callout key={c.start} callout={c} frame={frame} />
      ))}
    <StepTracker plan={plan} frame={frame} />
  </>
);
