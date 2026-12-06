import { type Farm, type Medium, type Message } from '../model/prototype';
import { type Market, marketTime, nextMarket, weekdays } from '../model/markets';

const backendUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const PHOTO_BUCKET = 'post-photos';
const UPLOADABLE_PHOTO_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export const backendConfigured = Boolean(backendUrl && publishableKey);
// Real Meta publishing is a separate opt-in so adding Supabase for AI cannot publish a post by accident.
export const metaPublishingEnabled = process.env.EXPO_PUBLIC_META_PUBLISHING_ENABLED === 'true';

export type FarmDetails = { farm: Farm; markets: Market[] };
export type BackendResult<T> = { ok: true; value: T } | { ok: false; error: string };
export type CaptionDraft = { title: string; caption: string };

const hours = (market: Market) => `${marketTime(market.start)}–${marketTime(market.end)}`;

function farmContext({ farm, markets }: FarmDetails) {
  const next = nextMarket(markets);
  return {
    farm,
    markets: markets.map(market => ({ name: market.name, day: weekdays[market.day], hours: hours(market), stall: market.stall })),
    nextMarket: next && `${next.market.name}, ${next.date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}, ${hours(next.market)}`,
  };
}

export async function callFunction<T>(name: string, body: unknown): Promise<BackendResult<T>> {
  if (!backendUrl || !publishableKey) return { ok: false, error: 'Telly’s server isn’t set up on this copy of the app.' };
  try {
    const response = await fetch(`${backendUrl}/functions/v1/${name}`, {
      method: 'POST',
      headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const payload = await response.json();
    return response.ok ? { ok: true, value: payload as T } : { ok: false, error: payload.error ?? 'Telly couldn’t do that right now.' };
  } catch {
    return { ok: false, error: 'Telly couldn’t reach its server. Check your connection and try again.' };
  }
}

const uploadedPhotos = new Map<string, string>();

/** Uploads a photo the vendor picked and returns its public address, or undefined for bundled demo photos and unsupported formats. */
export async function uploadPhoto(uri: string): Promise<string | undefined> {
  if (!backendUrl || !publishableKey || uri.startsWith('demo:')) return undefined;
  const cached = uploadedPhotos.get(uri);
  if (cached) return cached;
  try {
    const photo = await (await fetch(uri)).blob();
    const extension = UPLOADABLE_PHOTO_TYPES[photo.type];
    if (!extension) return undefined;
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${extension}`;
    const response = await fetch(`${backendUrl}/storage/v1/object/${PHOTO_BUCKET}/${path}`, {
      method: 'POST',
      headers: { apikey: publishableKey, 'Content-Type': photo.type },
      body: photo,
    });
    if (!response.ok) return undefined;
    const publicUrl = `${backendUrl}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;
    uploadedPhotos.set(uri, publicUrl);
    return publicUrl;
  } catch {
    return undefined;
  }
}

export async function draftCaption(media: Medium[], details: FarmDetails): Promise<BackendResult<CaptionDraft>> {
  const notes = media.filter(m => m.kind !== 'photo').map(m => m.text.trim().slice(0, 2000)).filter(Boolean).slice(0, 12);
  const photos = await Promise.all(media.filter(m => m.kind === 'photo').slice(0, 4).map(async m => ({
    description: m.text.trim().slice(0, 300) || undefined,
    url: m.uri ? await uploadPhoto(m.uri) : undefined,
  })));
  return callFunction<CaptionDraft>('caption', { ...farmContext(details), notes, photos });
}

export async function suggestReply(message: Message, details: FarmDetails, savedReplies: string[]): Promise<BackendResult<string>> {
  const result = await callFunction<{ suggestion: string }>('reply-suggestion', {
    ...farmContext(details),
    customer: message.name,
    platform: message.platform,
    question: message.question,
    savedReplies: savedReplies.slice(0, 10),
  });
  return result.ok ? { ok: true, value: result.value.suggestion } : result;
}
