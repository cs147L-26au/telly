import {seedPhoto} from '../data/demoPhotos';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CHANNELS, defaultFarm, defaultMembers, initialState, postedSeeds, type PrototypeState } from '../model/prototype';
const KEY = 'telly-prototype-v1';
const web = Platform.OS === 'web';
// Web reads browser storage synchronously; native starts from the sample data and swaps in the
// saved state from AsyncStorage as soon as it loads (the launch intro covers that moment).
function load(): PrototypeState {
  if (!web) return initialState();
  try { return parse(localStorage.getItem(KEY)); } catch { return initialState(); }
}
function parse(raw: string | null): PrototypeState {
  try {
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
  const nativeLoaded = useRef(web);
  useEffect(() => {
    if (web) return;
    let live = true;
    AsyncStorage.getItem(KEY).then(raw => { if (live) { nativeLoaded.current = true; if (raw) setState(parse(raw)); } })
      .catch(() => { nativeLoaded.current = true; setStorageError(true); });
    return () => { live = false; };
  }, []);
  useEffect(() => {
    if (web) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); setStorageError(false); }
      catch { setStorageError(true); }
      return;
    }
    // Don't overwrite saved data with the sample state before it has loaded.
    if (!nativeLoaded.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(state)).then(() => setStorageError(false), () => setStorageError(true));
  }, [state]);
  return { state, setState, storageError };
}
