import React from 'react';
import Animated, {Easing, withTiming, type EntryAnimationsValues, type ExitAnimationsValues} from 'react-native-reanimated';
import {NAV, navKind} from '../lib/viewTransition';
import {C} from './ui';

// iOS-style navigation: on push the new screen slides in from the right while the old one parks
// 30% to the left and dims; Back reverses it. Tabs and segments cross-fade. Each screen is keyed by
// its route, so Reanimated keeps the outgoing screen on screen while it animates out. The header,
// action bar and tab bar live inside, so they travel with their screen. The direction is read from
// a shared value when the animation starts (the outgoing screen's props are from its last render).
// Reanimated skips these when Reduce Motion is on.
const EASE = Easing.bezier(0.2, 0.9, 0.1, 1);
const PUSH = 420, POP = 360, FADE_IN = 200, FADE_OUT = 140;

function entering(values: EntryAnimationsValues) {
  'worklet';
  const kind = navKind.value, w = values.windowWidth;
  if (kind === NAV.fade) return {initialValues: {opacity: 0}, animations: {opacity: withTiming(1, {duration: FADE_IN})}};
  const push = kind === NAV.push, ms = push ? PUSH : POP;
  return {
    initialValues: {transform: [{translateX: push ? w : -w * 0.3}], opacity: push ? 1 : 0.85, zIndex: push ? 2 : 0},
    animations: {transform: [{translateX: withTiming(0, {duration: ms, easing: EASE})}], opacity: withTiming(1, {duration: ms, easing: EASE})},
  };
}
function exiting(values: ExitAnimationsValues) {
  'worklet';
  const kind = navKind.value, w = values.windowWidth;
  if (kind === NAV.fade) return {initialValues: {opacity: 1}, animations: {opacity: withTiming(0, {duration: FADE_OUT})}};
  const push = kind === NAV.push, ms = push ? PUSH : POP;
  return {
    initialValues: {transform: [{translateX: 0}], opacity: 1, zIndex: push ? 0 : 2},
    animations: {transform: [{translateX: withTiming(push ? -w * 0.3 : w, {duration: ms, easing: EASE})}], opacity: withTiming(push ? 0.85 : 1, {duration: ms, easing: EASE})},
  };
}

export function ScreenTransition({route,children}:{route:string;depth:number;children:React.ReactNode}){
  return <Animated.View key={route} entering={entering} exiting={exiting} style={{flex:1,minHeight:0,backgroundColor:C.bg}}>
    {children}
  </Animated.View>;
}
