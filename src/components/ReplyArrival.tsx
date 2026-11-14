import React, {useEffect, useRef} from 'react';
import {AccessibilityInfo, Animated, Platform} from 'react-native';

export function ReplyArrival({active,children}:{active:boolean;children:React.ReactNode}){
  const position=useRef(new Animated.Value(0)).current;
  useEffect(()=>{
    if(!active)return;
    let mounted=true;
    let animation:Animated.CompositeAnimation|undefined;
    const animate=(reduced:boolean)=>{
      if(reduced||!mounted)return;
      position.setValue(-18);
      animation=Animated.timing(position,{toValue:0,duration:260,useNativeDriver:Platform.OS!=='web'});
      animation.start();
    };
    if(Platform.OS==='web') animate(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    else AccessibilityInfo.isReduceMotionEnabled().then(animate);
    return ()=>{mounted=false;animation?.stop();position.setValue(0);};
  },[active,position]);
  return <Animated.View style={{transform:[{translateX:position}]}}>{children}</Animated.View>;
}
