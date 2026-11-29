import {seedPhoto} from '../data/demoPhotos.ts';
import {defaultMarkets,type Market} from './markets.ts';
export type Channel = 'Instagram' | 'Facebook' | 'Newsletter' | 'TikTok';
export const CHANNELS: Channel[] = ['Instagram', 'Facebook', 'Newsletter', 'TikTok'];
export type Medium = { id: string; kind: 'photo' | 'voice' | 'note'; text: string; uri?: string };
export type Delivery = { channel: Channel; status: 'success' | 'failed'; error?: string; removed?: boolean };
export type Post = {
  id: string; title: string; caption: string; media: Medium[];
  status: 'draft' | 'scheduled' | 'posted' | 'failed';
  channels: Channel[]; deliveries: Delivery[]; scheduledAt?: string;
};
export type Message = { id: string; name: string; platform: string; time: string; question: string; suggestion: string; reply?: string };
export type Farm = {name:string; owner:string; location:string; description:string; photo?:string};
export type Member = {id:string; name:string; email?:string; role:string};
export const defaultFarm:Farm={name:"Jenny's Farm",owner:'Jenny Chen',location:'Palo Alto',description:'Local wildflower honey',photo:'demo:calave'};
export const defaultMembers:Member[]=[{id:'sam',name:'Sam Lee',role:'Replies to messages'}];
export type PrototypeState = { version: 1; demoPhotosAdded?:boolean; postedAdded?:boolean; farm:Farm; members:Member[]; markets: Market[]; posts: Post[]; messages: Message[]; accounts: Channel[]; savedReplies: string[] };
export const SAMPLE_CAPTION = 'Wildflower honey is back! 🌼 The bees loved the spring rain. Small batch, only 40 jars. Find us Saturday at Palo Alto Market, 9–1.';
export const freshPost = (): Post => ({ id: `post-${Date.now()}`, title: 'New market story', caption: '', media: [], status: 'draft', channels: [], deliveries: [] });
// Two posts that already went out, so All posts has a Posted history from the start.
export const postedSeeds = (): Post[] => [
  { id: 'harvest', title: 'First spring harvest', caption: 'Our first spring harvest is in! Thank you, bees. 🐝 Find it at the market this weekend.', media: [...seedPhoto('spring')], status: 'posted', channels: ['Instagram', 'Facebook'], deliveries: [{ channel: 'Instagram', status: 'success' }, { channel: 'Facebook', status: 'success' }] },
  { id: 'thanks', title: 'Thanks for a sweet Saturday', caption: 'Sold out of wildflower by noon. Thank you, Palo Alto! More jars next week. 🍯', media: [...seedPhoto('calave')], status: 'posted', channels: ['Instagram'], deliveries: [{ channel: 'Instagram', status: 'success' }] },
];
export function initialState(): PrototypeState {
  return {
    version: 1, demoPhotosAdded:true, postedAdded:true, farm:defaultFarm, members:defaultMembers, markets:defaultMarkets, accounts: ['Instagram', 'Facebook'], savedReplies: [],
    posts: [
      { id: 'wildflower', title: 'Wildflower honey is back', caption: SAMPLE_CAPTION, media: [...seedPhoto('wildflower'), { id: 'wildflower-note', kind: 'note', text: 'Wildflower honey is back! Small batch, only 40 jars.' }], status: 'draft', channels: [], deliveries: [] },
      { id: 'spring', title: 'Spring market notes', caption: 'A little sunshine and something sweet. Come say hello at the market this weekend! 🍯', media: [...seedPhoto('spring'), { id: 'spring-note', kind: 'note', text: 'A sunny week at the farm. Bringing honey to the market.' }], status: 'draft', channels: [], deliveries: [] },
      { id: 'lavender', title: 'Lavender honey tasting', caption: 'Stop by for a taste of our lavender honey this Saturday! 🍯', media: [...seedPhoto('lavender'), ], status: 'scheduled', channels: ['Instagram', 'Facebook'], deliveries: [], scheduledAt: nextMarketDate(10, 30) },
      { id: 'calave', title: 'See you at Cal Ave', caption: 'See you at Cal Ave on Sunday! Fresh honey and a friendly hello.', media: [...seedPhoto('calave'), ], status: 'scheduled', channels: ['Instagram'], deliveries: [], scheduledAt: nextMarketDate(8, 0, 0) },
      ...postedSeeds(),
    ],
    messages: [
      { id: 'maria', name: 'maria.eats', platform: 'Instagram', time: '2h', question: 'Which honey is best for tea?', suggestion: 'Try our wildflower — mellow and floral, perfect in tea 🍯' },
      { id: 'sam', name: 'sam.k', platform: 'Facebook', time: '5h', question: 'Are you at Palo Alto Saturday?', suggestion: 'Yes! Saturday 9 AM–1 PM, stall 14 by the fountain 🍯' },
      { id: 'lin', name: 'lin_bakes', platform: 'Instagram', time: 'Yesterday', question: 'Do you ship jars?', suggestion: '', reply: 'Not yet, but you can preorder for pickup at the market!' },
    ],
  };
}
export function nextMarketDate(hours = 7, minutes = 0, day = 6): string {
  const d = new Date();
  d.setDate(d.getDate() + ((day - d.getDay() + 7) % 7 || 7));
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}
export function validateShare(post: Post, accounts: Channel[]): string | null {
  if (!post.caption.trim()) return 'Add a caption before sharing this post.';
  if (!post.channels.length) return 'Choose at least one connected account.';
  const missing = post.channels.filter(c => !accounts.includes(c));
  return missing.length ? `Reconnect ${missing.join(' and ')} or choose another account.` : null;
}
export function applyDeliveries(post: Post, results: Delivery[]): Post {
  // Merge retries so successful destinations never receive duplicate posts.
  const deliveries = post.channels.map(channel => results.find(r => r.channel === channel) || post.deliveries.find(r => r.channel === channel))
    .filter((d): d is Delivery => !!d);
  const allSucceeded = post.channels.length > 0 && post.channels.every(c => deliveries.some(d => d.channel === c && d.status === 'success'));
  return { ...post, deliveries, status: allSucceeded ? 'posted' : 'failed' };
}
export function pendingChannels(post: Post): Channel[] {
  return post.channels.filter(c => !post.deliveries.some(d => d.channel === c && d.status === 'success'));
}
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
export function writeFromStory(media: Medium[]): string {
  // Deterministic prototype suggestion. No AI service is called.
  return media.filter(m => m.kind !== 'photo').map(m => m.text.trim()).filter(Boolean).join('\n\n');
}

// What each destination allows after a post is live. Facebook lets apps edit the caption (not the photo);
// Instagram and TikTok captions can't be changed by apps once posted; a newsletter is already in inboxes.
export const AFTER_SHARING: Record<Channel, { editCaption: boolean; remove: boolean }> = {
  Instagram: { editCaption: false, remove: true },
  Facebook: { editCaption: true, remove: true },
  TikTok: { editCaption: false, remove: true },
  Newsletter: { editCaption: false, remove: false },
};
/** Destinations where the post is currently live (shared and not removed). */
export function liveChannels(post: Post): Channel[] {
  return post.deliveries.filter(d => d.status === 'success' && !d.removed).map(d => d.channel);
}
/** Live destinations that accept a caption edit, and those that don't. */
export function captionEditTargets(post: Post) {
  const live = liveChannels(post);
  return { updates: live.filter(c => AFTER_SHARING[c].editCaption), unchanged: live.filter(c => !AFTER_SHARING[c].editCaption) };
}
/** Mark the post removed from the given destinations. Destinations that can't be recalled are ignored. */
export function removeFrom(post: Post, channels: Channel[]): Post {
  return { ...post, deliveries: post.deliveries.map(d => channels.includes(d.channel) && AFTER_SHARING[d.channel].remove && d.status === 'success' ? { ...d, removed: true } : d) };
}
