import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { type Channel, type Delivery, type Post } from '../model/prototype';
import { metaPublishingEnabled, callFunction, uploadPhoto, type BackendResult } from './backend';

/** Destinations Telly posts to for real, on the team's Meta test accounts, when the backend is set up. */
export const META_CHANNELS: Channel[] = ['Instagram', 'Facebook'];

type PlatformResult = { platform: Channel; ok: true; permalink?: string } | { platform: Channel; ok: false; error: string };

const OFFLINE = 'You appear to be offline. Reconnect and try again.';
const INTERRUPTED = 'The connection was interrupted. Try again; your draft is safe.';
const rehearsedFailures = new Set<Channel>();
const DEVICE_ID_KEY = 'telly-device-id';
let deviceId: Promise<string> | undefined;

/** A random ID this copy of the app keeps, so the demo drafts (which have the same IDs everywhere) post afresh from each device or browser. */
function thisDevice() {
  return deviceId ??= (async () => {
    const saved = await AsyncStorage.getItem(DEVICE_ID_KEY).catch(() => null);
    if (saved) return saved;
    const created = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    await AsyncStorage.setItem(DEVICE_ID_KEY, created).catch(() => {});
    return created;
  })();
}

/** Identifies a post on the server: the same for its retries, edits and deletes on this device, and different on every other device. */
const shareKey = async (post: Post) => `${await thisDevice()}:${post.id}`;

const offline = () => Platform.OS === 'web' && !navigator.onLine;
const sentToMeta = (channels: Channel[]) => metaPublishingEnabled ? channels.filter(c => META_CHANNELS.includes(c)) : [];

/** On web, `?failPublish=Facebook` makes the first attempt to that destination fail, to rehearse a retry. */
function failsForRehearsal(channel: Channel) {
  const fail = Platform.OS === 'web' ? new URLSearchParams(window.location.search).get('failPublish') : null;
  if (fail !== channel || rehearsedFailures.has(channel)) return false;
  rehearsedFailures.add(channel);
  return true;
}

async function firstPhoto(post: Post) {
  const photo = post.media.find(m => m.kind === 'photo' && m.uri);
  if (!photo?.uri) return undefined;
  if (photo.uri.startsWith('demo:')) return { sampleId: photo.uri.slice('demo:'.length) };
  const url = await uploadPhoto(photo.uri);
  return url ? { url } : undefined;
}

async function callMeta(body: Record<string, unknown>, channels: Channel[]): Promise<Map<Channel, PlatformResult>> {
  const result = await callFunction<{ results: PlatformResult[] }>('social', body);
  if (!result.ok) return new Map(channels.map(platform => [platform, { platform, ok: false, error: result.error }]));
  return new Map(result.value.results.map(r => [r.platform, r]));
}

export async function publish(post: Post, channels: Channel[]): Promise<Delivery[]> {
  if (offline()) return channels.map(channel => ({ channel, status: 'failed', error: OFFLINE }));
  const rehearsed = channels.filter(failsForRehearsal);
  const toMeta = sentToMeta(channels.filter(c => !rehearsed.includes(c)));
  const minimumWait = new Promise(resolve => setTimeout(resolve, 500));
  const results = toMeta.length
    ? await callMeta({ action: 'publish', postId: await shareKey(post), platforms: toMeta, caption: post.caption, photo: await firstPhoto(post) }, toMeta)
    : new Map<Channel, PlatformResult>();
  await minimumWait;
  return channels.map(channel => {
    if (rehearsed.includes(channel)) return { channel, status: 'failed', error: INTERRUPTED };
    const result = results.get(channel);
    if (result && !result.ok) return { channel, status: 'failed', error: result.error };
    return { channel, status: 'success' };
  });
}

/** Changes the caption on the accounts that allow it. Only Facebook does, so there is at most one call. */
export async function editSharedCaption(post: Post, channels: Channel[], caption: string): Promise<BackendResult<null>> {
  if (offline()) return { ok: false, error: OFFLINE };
  const toMeta = sentToMeta(channels);
  if (!toMeta.length) return { ok: true, value: null };
  const failure = [...(await callMeta({ action: 'edit', postId: await shareKey(post), platforms: toMeta, caption }, toMeta)).values()].find(r => !r.ok);
  return failure && !failure.ok ? { ok: false, error: failure.error } : { ok: true, value: null };
}

/** Deletes the post from each chosen account and reports which deletions went through. */
export async function removeShared(post: Post, channels: Channel[]): Promise<{ removed: Channel[]; errors: string[] }> {
  if (offline()) return { removed: [], errors: [OFFLINE] };
  const toMeta = sentToMeta(channels);
  const results = toMeta.length ? await callMeta({ action: 'remove', postId: await shareKey(post), platforms: toMeta }, toMeta) : new Map<Channel, PlatformResult>();
  const errors = [...results.values()].flatMap(r => r.ok ? [] : [r.error]);
  return { removed: channels.filter(c => results.get(c)?.ok !== false), errors };
}
