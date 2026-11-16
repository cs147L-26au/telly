import React, {useLayoutEffect, useRef, useState} from 'react';
import {AccessibilityInfo, Animated, Easing, Platform} from 'react-native';

export function ScreenTransition({route,depth,children}:{route:string;depth:number;children:React.ReactNode}){
  const previous=useRef({route,depth});
  const progress=useRef(new Animated.Value(1)).current;
  const direction=useRef(0);
  const [webVisible,setWebVisible]=useState(true);
  if(route!==previous.current.route) direction.current=Math.sign(depth-previous.current.depth);
  useLayoutEffect(()=>{
    if(route===previous.current.route)return;
    previous.current={route,depth};
    let mounted=true;
    let animation:Animated.CompositeAnimation|undefined;
    function enter(reduced:boolean){
      if(!mounted)return;
      if(Platform.OS==='web'){
        if(reduced){setWebVisible(true);return;}
        setWebVisible(false);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{if(mounted)setWebVisible(true);}));
        return;
      }
      if(reduced)return;
      progress.setValue(0);
      animation=Animated.timing(progress,{toValue:1,duration:direction.current?280:230,easing:Easing.out(Easing.cubic),useNativeDriver:true});
      animation.start();
    }
    if(Platform.OS==='web')enter(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    else AccessibilityInfo.isReduceMotionEnabled().then(enter);
    return ()=>{mounted=false;animation?.stop();progress.setValue(1);};
  },[route,depth,progress]);
  const motionStyle=Platform.OS==='web'?{
    opacity:webVisible?1:0.8,
    transform:webVisible?'translate3d(0,0,0)':'translate3d(0,8px,0)',
    transitionProperty:'opacity, transform',transitionDuration:'260ms',transitionTimingFunction:'cubic-bezier(0.22, 1, 0.36, 1)',
  }:{opacity:progress.interpolate({inputRange:[0,1],outputRange:[0.82,1]}),transform:[{translateX:progress.interpolate({inputRange:[0,1],outputRange:[12*direction.current,0]})},{translateY:progress.interpolate({inputRange:[0,1],outputRange:[8,0]})}]};
  return <Animated.View style={[{flex:1,minHeight:0},motionStyle]}>{children}</Animated.View>;
}
