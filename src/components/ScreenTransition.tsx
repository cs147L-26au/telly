import React, {useLayoutEffect, useRef} from 'react';
import {AccessibilityInfo, Animated, Easing, Platform} from 'react-native';

export function ScreenTransition({route,depth,children}:{route:string;depth:number;children:React.ReactNode}){
  const previous=useRef({route,depth});
  const progress=useRef(new Animated.Value(1)).current;
  const direction=useRef(0);
  if(route!==previous.current.route) direction.current=Math.sign(depth-previous.current.depth);
  useLayoutEffect(()=>{
    if(route===previous.current.route)return;
    previous.current={route,depth};
    let mounted=true;
    let animation:Animated.CompositeAnimation|undefined;
    function enter(reduced:boolean){
      if(!mounted||reduced)return;
      progress.setValue(0);
      animation=Animated.timing(progress,{toValue:1,duration:direction.current?170:130,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'});
      animation.start();
    }
    if(Platform.OS==='web')enter(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    else AccessibilityInfo.isReduceMotionEnabled().then(enter);
    return ()=>{mounted=false;animation?.stop();progress.setValue(1);};
  },[route,depth,progress]);
  return <Animated.View style={{flex:1,minHeight:0,opacity:progress.interpolate({inputRange:[0,1],outputRange:[0.68,1]}),
    transform:[{translateX:progress.interpolate({inputRange:[0,1],outputRange:[8*direction.current,0]})}]}}>{children}</Animated.View>;
}
