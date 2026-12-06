import type {IconName} from './brand';

export type HowStep = {icons: (IconName | 'spark')[]; title: string; detail: string; telly?: boolean};

export const copy = {
  eyebrow: 'For farmers market vendors',
  tagline: 'Say what’s special this week.',
  subline: 'Telly turns a voice note, a photo or a quick note into a post, and keeps customer questions in one place.',

  howEyebrow: 'How it works',
  howTitle: 'From the stall to every feed',
  how: [
    {icons: ['mic', 'camera', 'type'], title: 'Talk, snap or type', detail: 'Tell Telly what’s fresh'},
    {icons: ['spark'], title: 'Telly drafts the post', detail: 'You review every word', telly: true},
    {icons: ['send'], title: 'Share or schedule', detail: 'Instagram, Facebook and more'},
    {icons: ['mail'], title: 'Answer customers', detail: 'Every question in one Inbox'},
  ] satisfies HowStep[],

  outro: [
    'Talk, snap or type. Telly drafts the post.',
    'Share now, or schedule it before market day.',
    'Customer questions, answered from one Inbox.',
  ],
  credits: 'CS 147 · Stanford · Autumn 2026',
  team: '',
};
