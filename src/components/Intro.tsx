import React, {useEffect, useRef} from 'react';
import {AccessibilityInfo, Animated, Easing, Platform, View} from 'react-native';
import {Sprout, Wordmark} from './Brand';
import {C} from './ui';

// Launch intro: picks up from the native splash (the "telly" wordmark on cream), grows the sprout
// out of the first "l", then fades away to the app. With Reduce Motion it just fades.
const SIZE = 56, native = Platform.OS !== 'web';
export function Intro({onDone}:{onDone:()=>void}){
  const grow=useRef(new Animated.Value(0)).current, fade=useRef(new Animated.Value(1)).current;
  useEffect(()=>{
    let stopped=false;
    AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{
      if(stopped)return;
      const out=Animated.timing(fade,{toValue:0,duration:reduced?150:280,delay:reduced?0:180,easing:Easing.out(Easing.quad),useNativeDriver:native});
      if(reduced){grow.setValue(1);out.start(()=>onDone());return;}
      Animated.sequence([
        Animated.spring(grow,{toValue:1,stiffness:170,damping:12,mass:0.8,useNativeDriver:native}),
        out,
      ]).start(()=>onDone());
    });
    // Never hold the app hostage if animation frames are paused.
    const fallback=setTimeout(onDone,2500);
    return()=>{stopped=true;clearTimeout(fallback);};
  },[fade,grow,onDone]);
  const sprout=<Animated.View style={{opacity:grow.interpolate({inputRange:[0,0.3,1],outputRange:[0,1,1]}),transform:[
    {translateY:grow.interpolate({inputRange:[0,1],outputRange:[SIZE*0.2,0]})},
    {scale:grow.interpolate({inputRange:[0,1],outputRange:[0.2,1]})},
    {rotate:grow.interpolate({inputRange:[0,1],outputRange:['-12deg','0deg']})}]}}>
    <Sprout size={SIZE*0.62} showStem={false}/>
  </Animated.View>;
  return <Animated.View pointerEvents="none" style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:C.bg,alignItems:'center',justifyContent:'center',opacity:fade}}>
    <Animated.View style={{transform:[{scale:fade.interpolate({inputRange:[0,1],outputRange:[1.06,1]})}]}}><Wordmark size={SIZE} sprout={sprout}/></Animated.View>
  </Animated.View>;
}
