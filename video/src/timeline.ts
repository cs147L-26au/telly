import type {Beat, Clip} from './plan';

export const recording = {
  file: 'placeholder.mp4',
  keepAudio: false,
};

export const clips: Clip[] = [
  {from: 0, to: 2.3},
  {freeze: 2.3, seconds: 2},
  {from: 2.3, to: 22.1},
  {freeze: 22.1, seconds: 2},
  {from: 22.1, to: 32.6},
  {from: 33.7, to: 39.1},
  {from: 39.1, to: 44, speed: 3, label: 'Typing the note'},
  {from: 44, to: 46},
  {from: 47.6, to: 59},
  {from: 60.8, to: 75.1},
];

export const beats: Beat[] = [
  {at: 2.3, chapter: 'Share the post Telly drafted', short: 'Share a draft'},
  {at: 2.3, say: 'Every week starts in Studio.', detail: 'Talk, snap a photo or type, whichever is fastest at the stall.', ring: {x: 0.04, y: 0.175, w: 0.92, h: 0.21}},
  {at: 4.09, tap: {x: 0.5, y: 0.558}},

  {at: 4.4, step: 'Review'},
  {at: 4.4, say: 'Telly already drafted this week’s post.', detail: 'The vendor reads every word before it goes anywhere.', zoom: {x: 0.5, y: 0.3, scale: 1.4}, ring: {x: 0.06, y: 0.215, w: 0.88, h: 0.125}},
  {at: 7.17, tap: {x: 0.5, y: 0.898}},

  {at: 7.5, step: 'Share'},
  {at: 7.5, say: 'Pick where it goes.', detail: 'Only connected accounts can be chosen, so nothing lands somewhere unexpected.', ring: {x: 0.04, y: 0.19, w: 0.92, h: 0.15}},
  {at: 8.93, tap: {x: 0.5, y: 0.224}},
  {at: 9.73, tap: {x: 0.5, y: 0.3}},
  {at: 10.95, tap: {x: 0.5, y: 0.957}},
  {at: 12.61, tap: {x: 0.5, y: 0.307}},

  {at: 12.9, say: 'One last look before it’s public.', detail: 'Exactly what will post, and where.', ring: {x: 0.04, y: 0.19, w: 0.92, h: 0.155}},
  {at: 14.91, tap: {x: 0.5, y: 0.957}},

  {at: 15.77, step: null},
  {at: 15.77, say: 'Live on Instagram and Facebook.', detail: 'Real posts to the team’s Meta test accounts.', checks: ['Instagram', 'Facebook'], burst: true, zoom: {x: 0.5, y: 0.3, scale: 1.4}, ring: {x: 0.04, y: 0.2, w: 0.92, h: 0.2}},
  {at: 19.01, tap: {x: 0.109, y: 0.034}},
  {at: 19.6, say: 'The draft became the post.', detail: 'It moves to Posted, so there’s no duplicate to clean up.', ring: {x: 0.02, y: 0.63, w: 0.96, h: 0.055}},
  {at: 21.58, tap: {x: 0.5, y: 0.957}},

  {at: 22.1, chapter: 'Answer a customer’s question', short: 'Reply'},
  {at: 22.1, say: 'Every question in one Inbox.', detail: 'Instagram and Facebook messages, side by side.', ring: {x: 0.04, y: 0.17, w: 0.92, h: 0.375}},
  {at: 23.89, tap: {x: 0.5, y: 0.294}},
  {at: 24.2, say: 'Start from Telly’s suggestion.', detail: 'Use it, edit it or write your own. Nothing sends until you tap Send.', zoom: {x: 0.5, y: 0.35, scale: 1.45}, ring: {x: 0.03, y: 0.235, w: 0.94, h: 0.185}},
  {at: 25.99, tap: {x: 0.332, y: 0.373}},
  {at: 28.5, tap: {x: 0.5, y: 0.957}},
  {at: 28.94, say: 'Answered.', detail: 'Sent replies stay editable under Sent.', checks: ['Sent to @maria.eats']},
  {at: 31.88, tap: {x: 0.167, y: 0.957}},
  {at: 34.1, tap: {x: 0.279, y: 0.129}},
  {at: 35.93, tap: {x: 0.218, y: 0.301}},

  {at: 36.4, chapter: 'Turn what’s fresh into a scheduled post', short: 'Schedule'},
  {at: 36.4, step: 'Gather'},
  {at: 36.4, say: 'Just say what’s special.', detail: 'Talk turns speech into a transcript you can edit.', zoom: {x: 0.5, y: 0.3, scale: 1.45}, ring: {x: 0.04, y: 0.205, w: 0.92, h: 0.19}},
  {at: 45.1, tap: {x: 0.5, y: 0.957}},
  {at: 48.26, tap: {x: 0.5, y: 0.498}},
  {at: 48.6, say: 'Add a photo from the farm.', detail: 'Camera roll, a new photo, or one Telly already has.', ring: {x: 0.04, y: 0.3, w: 0.92, h: 0.12}},
  {at: 50.21, tap: {x: 0.616, y: 0.359}},
  {at: 51.88, tap: {x: 0.5, y: 0.957}},
  {at: 53.83, tap: {x: 0.5, y: 0.898}},

  {at: 54.15, step: 'Caption'},
  {at: 54.15, say: 'Notes become the caption.', detail: 'One tap, then edit it however you like.', until: 58.31, ring: {x: 0.04, y: 0.355, w: 0.92, h: 0.185}},
  {at: 55.56, tap: {x: 0.283, y: 0.268}},
  {at: 58.31, tap: {x: 0.5, y: 0.898}},
  {at: 58.6, step: 'Review'},
  {at: 61.6, tap: {x: 0.5, y: 0.898}},

  {at: 61.9, step: 'Share'},
  {at: 61.9, say: 'Each account gets its own preview.', detail: 'See the Instagram and Facebook versions before choosing.', ring: {x: 0.03, y: 0.515, w: 0.94, h: 0.36}},
  {at: 62.95, tap: {x: 0.5, y: 0.224}},
  {at: 63.64, tap: {x: 0.5, y: 0.3}},
  {at: 64.99, tap: {x: 0.5, y: 0.957}},
  {at: 67.05, tap: {x: 0.5, y: 0.167}},

  {at: 67.35, say: 'Telly suggests a time before the market.', detail: 'Saturday at 7 AM, two hours before Palo Alto opens.', zoom: {x: 0.5, y: 0.19, scale: 1.6}, ring: {x: 0.04, y: 0.13, w: 0.92, h: 0.115}},
  {at: 69.65, tap: {x: 0.5, y: 0.957}},
  {at: 71.78, tap: {x: 0.5, y: 0.957}},
  {at: 71.95, step: null},
  {at: 71.95, say: 'Scheduled for market morning.', detail: 'It waits in Studio and can still be edited or deleted.', checks: ['Instagram', 'Facebook']},
];
