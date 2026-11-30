export type At = number | string;
export type Step = 'Gather' | 'Caption' | 'Review' | 'Share';
export type Point = {x: number; y: number};
export type Box = {x: number; y: number; w: number; h: number};
export type Zoom = Point & {scale?: number};

export type Clip =
  | {from: At; to: At; speed?: number; label?: string}
  | {freeze: At; seconds: number};

export type Beat =
  | {at: At; chapter: string; short?: string}
  | {at: At; say: string; detail?: string; until?: At; zoom?: Zoom; ring?: Box; checks?: string[]; burst?: boolean}
  | {at: At; zoom: Zoom; until: At}
  | {at: At; tap: Point}
  | {at: At; step: Step | null};

export type PlannedClip =
  | {kind: 'play'; from: number; to: number; speed: number; label?: string; start: number; frames: number}
  | {kind: 'freeze'; at: number; start: number; frames: number};

export type PlannedChapter = {n: number; title: string; short: string; start: number; end: number};
export type PlannedCallout = {say: string; detail?: string; ring?: Box; checks?: string[]; burst?: boolean; start: number; end: number};
export type PlannedZoom = {x: number; y: number; scale: number; start: number; end: number};
export type DemoPlan = {
  frames: number;
  clips: PlannedClip[];
  chapters: PlannedChapter[];
  callouts: PlannedCallout[];
  zooms: PlannedZoom[];
  taps: (Point & {frame: number})[];
  steps: {step: Step | null; frame: number}[];
};

export const CHAPTER_HERO_SECONDS = 1.8;
export const EXIT_FRAMES = 10;
const DEFAULT_ZOOM = 1.45;
const LONGEST_CALLOUT_SECONDS = 6;

export function toSeconds(at: At): number {
  if (typeof at === 'number') return at;
  const parts = at.split(':').map(Number);
  if (parts.some(Number.isNaN)) throw new Error(`"${at}" isn't a time. Use seconds (12.5) or "m:ss" ("1:02.5").`);
  return parts.reduce((total, part) => total * 60 + part, 0);
}

export function planDemo(clips: Clip[], beats: Beat[], recordingSeconds: number, fps: number): DemoPlan {
  const source = clips.length ? clips : [{from: 0, to: recordingSeconds}];
  let cursor = 0;
  const planned: PlannedClip[] = source.map(clip => {
    if ('freeze' in clip) {
      const frames = Math.round(clip.seconds * fps);
      const result: PlannedClip = {kind: 'freeze', at: toSeconds(clip.freeze), start: cursor, frames};
      cursor += frames;
      return result;
    }
    const from = toSeconds(clip.from);
    const to = Math.min(toSeconds(clip.to), recordingSeconds);
    const speed = clip.speed ?? 1;
    const frames = Math.max(1, Math.round(((to - from) * fps) / speed));
    const result: PlannedClip = {kind: 'play', from, to, speed, label: clip.label, start: cursor, frames};
    cursor += frames;
    return result;
  });
  const total = cursor;

  const toFrame = (at: At): number => {
    const t = toSeconds(at);
    for (const clip of planned) {
      if (clip.kind === 'freeze' && Math.abs(clip.at - t) < 1e-6) return clip.start;
      if (clip.kind === 'play' && t >= clip.from && t < clip.to) return clip.start + Math.round(((t - clip.from) * fps) / clip.speed);
    }
    const next = planned.find(clip => (clip.kind === 'play' ? clip.from : clip.at) > t);
    return next ? next.start : total;
  };

  const sorted = beats.map((beat, order) => ({beat, order, frame: toFrame(beat.at)})).sort((a, b) => a.frame - b.frame || a.order - b.order);

  const chapterBeats = sorted.filter(entry => 'chapter' in entry.beat);
  const chapters: PlannedChapter[] = chapterBeats.map((entry, i) => {
    const beat = entry.beat as Extract<Beat, {chapter: string}>;
    return {n: i + 1, title: beat.chapter, short: beat.short ?? `Task ${i + 1}`, start: entry.frame, end: chapterBeats[i + 1]?.frame ?? total};
  });
  const heroEndFor = (frame: number) => {
    const chapter = [...chapters].reverse().find(c => c.start <= frame);
    return chapter ? chapter.start + Math.round(CHAPTER_HERO_SECONDS * fps) : 0;
  };

  const sayEntries = sorted.filter(entry => 'say' in entry.beat);
  const callouts: PlannedCallout[] = [];
  const zooms: PlannedZoom[] = [];
  sayEntries.forEach((entry, i) => {
    const beat = entry.beat as Extract<Beat, {say: string}>;
    const start = Math.max(entry.frame, heroEndFor(entry.frame));
    const nextSay = sayEntries[i + 1]?.frame ?? total;
    const nextChapter = chapters.find(c => c.start > entry.frame)?.start ?? total;
    const own = beat.until !== undefined ? toFrame(beat.until) : start + LONGEST_CALLOUT_SECONDS * fps;
    const end = Math.max(start + 1, Math.min(nextSay - EXIT_FRAMES, nextChapter - EXIT_FRAMES, own, total));
    callouts.push({say: beat.say, detail: beat.detail, ring: beat.ring, checks: beat.checks, burst: beat.burst, start, end});
    if (beat.zoom) zooms.push({x: beat.zoom.x, y: beat.zoom.y, scale: beat.zoom.scale ?? DEFAULT_ZOOM, start: entry.frame, end});
  });

  for (const entry of sorted) {
    const beat = entry.beat;
    if ('zoom' in beat && !('say' in beat)) zooms.push({x: beat.zoom.x, y: beat.zoom.y, scale: beat.zoom.scale ?? DEFAULT_ZOOM, start: entry.frame, end: toFrame(beat.until)});
  }

  const taps = sorted.flatMap(entry => ('tap' in entry.beat ? [{...entry.beat.tap, frame: entry.frame}] : []));
  const steps = sorted.flatMap(entry => ('step' in entry.beat ? [{step: entry.beat.step, frame: entry.frame}] : []));

  return {frames: total, clips: planned, chapters, callouts, zooms: zooms.sort((a, b) => a.start - b.start), taps, steps};
}
