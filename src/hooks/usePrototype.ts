import {seedPhoto} from '../data/demoPhotos';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { CHANNELS, defaultFarm, defaultMembers, initialState, postedSeeds, type PrototypeState } from '../model/prototype';
const KEY = 'telly-prototype-v1';
function load(): PrototypeState {
  if (Platform.OS !== 'web') return initialState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const value = JSON.parse(raw);
    // Keep incompatible or malformed persisted records out of the UI.
    if (value.version !== 1 || !Array.isArray(value.posts) || !Array.isArray(value.messages) || !Array.isArray(value.accounts)) return initialState();
    if (!value.accounts.every((c: unknown) => CHANNELS.includes(c as typeof CHANNELS[number]))) return initialState();
    if (!value.posts.every((p: any) => typeof p.id === 'string' && typeof p.caption === 'string' && Array.isArray(p.media) && Array.isArray(p.channels) && Array.isArray(p.deliveries))) return initialState();
    if (!value.messages.every((m: any) => typeof m.id === 'string' && typeof m.question === 'string' && typeof m.suggestion === 'string')) return initialState();
    if (!value.demoPhotosAdded) {
      for (const post of value.posts) {
        if (!post.media.some((item:{kind:string}) => item.kind === 'photo')) post.media.push(...seedPhoto(post.id));
      }
    }
    if (!value.postedAdded) value.posts.push(...postedSeeds().filter(seed => !value.posts.some((p: { id: string }) => p.id === seed.id)));
    return { ...value, demoPhotosAdded:true, postedAdded:true, farm:{...defaultFarm,...value.farm}, members:Array.isArray(value.members)?value.members:defaultMembers, markets:Array.isArray(value.markets)?value.markets:initialState().markets, savedReplies: Array.isArray(value.savedReplies) ? value.savedReplies.filter((r: unknown) => typeof r === 'string') : [] } as PrototypeState;
  } catch { return initialState(); }
}
export function usePrototype() {
  const [state, setState] = useState<PrototypeState>(load);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [state]);
  return { state, setState, storageError };
}
