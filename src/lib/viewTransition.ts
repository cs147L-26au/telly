import {makeMutable} from 'react-native-reanimated';
// Native: navigate() records which way the user is going in a shared value, and
// ScreenTransition.native reads it on the UI thread when the outgoing and incoming screens animate.
export type NavKind = 'push' | 'pop' | 'fade';
export const NAV = {fade: 0, push: 1, pop: 2} as const;
export const navKind = makeMutable<number>(NAV.fade);
export const viewTransitionsOn = () => false;
export function navigate(update: () => void, kind: NavKind) { navKind.value = NAV[kind]; update(); }
export function morphFrom(_id: string) {}
export function morphTo(_id: string) {}
export function morphInPlace() {}
export function setFramed(_framed: boolean) {}
