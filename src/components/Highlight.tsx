import React, {useEffect, useRef} from 'react';
import {AccessibilityInfo, Animated, Easing, Platform, View} from 'react-native';
import {C} from './ui';

// Points at the item you just saved: once the screen has arrived, the card springs in and a green
// ring draws around it, holds, then fades. With Reduce Motion the ring just appears and fades.
const native = Platform.OS !== 'web';
const reducedMotion = () => native ? AccessibilityInfo.isReduceMotionEnabled()
  : Promise.resolve(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
export function Highlight({active,children}:{active:boolean;children:React.ReactNode}){
  const ring=useRef(new Animated.Value(0)).current, pop=useRef(new Animated.Value(1)).current;
  useEffect(()=>{
    if(!active)return;
    let animation:Animated.CompositeAnimation|undefined, mounted=true;
    reducedMotion().then(reduced=>{
      if(!mounted)return;
      const fadeRing=Animated.sequence([
        Animated.timing(ring,{toValue:1,duration:reduced?0:220,easing:Easing.out(Easing.quad),useNativeDriver:native}),
        Animated.delay(1600),
        Animated.timing(ring,{toValue:0,duration:700,easing:Easing.inOut(Easing.quad),useNativeDriver:native}),
      ]);
      if(!reduced)pop.setValue(0);
      animation=Animated.sequence([
        Animated.delay(reduced?0:320),
        Animated.parallel([fadeRing,...(reduced?[]:[Animated.spring(pop,{toValue:1,stiffness:220,damping:14,mass:0.8,useNativeDriver:native})])]),
      ]);
      animation.start();
    });
    return()=>{mounted=false;animation?.stop();ring.setValue(0);pop.setValue(1);};
  },[active,pop,ring]);
  return <Animated.View nativeID={active?'telly-just-saved':undefined} style={{transform:[{scale:pop.interpolate({inputRange:[0,1],outputRange:[0.96,1]})}]}}>
    {children}
    <Animated.View pointerEvents="none" style={{position:'absolute',top:-4,left:-4,right:-4,bottom:-4,borderRadius:20,borderWidth:2.5,borderColor:C.green,opacity:ring}}/>
  </Animated.View>;
}
