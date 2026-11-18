import React, {useLayoutEffect, useRef, useState} from 'react';
import {AccessibilityInfo, Animated, Easing, Platform} from 'react-native';
import {C,T} from './ui';

type Props = {message:string; top:boolean; offset:number};

export function Toast({message,top,offset}:Props) {
  const progress=useRef(new Animated.Value(0)).current;
  const [visible,setVisible]=useState<Props|null>(null);
  // Retain the message and its position until its exit animation finishes.
  useLayoutEffect(()=>{
    let current=true;
    if(message) {
      setVisible({message,top,offset});
      progress.setValue(0);
    }
    const animate=(reduced:boolean)=>{
      if(!current)return;
      const target=message?1:0;
      if(reduced){
        progress.setValue(target);
        if(!message)setVisible(null);
        return;
      }
      Animated.timing(progress,{
        toValue:target,duration:message?240:180,
        easing:message?Easing.out(Easing.cubic):Easing.in(Easing.quad),
        useNativeDriver:Platform.OS!=='web',
      }).start(({finished})=>{if(current&&finished&&!message)setVisible(null);});
    };
    if(Platform.OS==='web')animate(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    else AccessibilityInfo.isReduceMotionEnabled().then(animate);
    return ()=>{current=false;progress.stopAnimation();};
  },[message,top,offset,progress]);
  if(!visible)return null;
  return <Animated.View nativeID="telly-toast" accessibilityRole="alert" accessibilityLiveRegion="polite" pointerEvents="none"
    style={[{position:'absolute',left:16,right:16,backgroundColor:visible.message.startsWith('⚠')?C.clayText:C.ink,borderRadius:12,paddingHorizontal:16,paddingVertical:12,
      opacity:progress,transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[visible.top?-22:22,0]})}]},
      visible.top?{top:visible.offset}:{bottom:visible.offset}]}>
    <T style={{color:C.paper,fontWeight:'600'}}>{visible.message}</T>
  </Animated.View>;
}
