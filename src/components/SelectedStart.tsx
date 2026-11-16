import React,{useEffect,useRef} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,View} from 'react-native';
import {C,Icon,s,T} from './ui';

const options={
 talk:{label:'Talk',icon:'mic'},
 photo:{label:'Photo',icon:'camera'},
 type:{label:'Type',icon:'type'},
} as const;

export function SelectedStart({kind}:{kind:'talk'|'photo'|'type'}){
 const progress=useRef(new Animated.Value(0)).current;
 const selected=options[kind];
 useEffect(()=>{
  let mounted=true;
  let animation:Animated.CompositeAnimation|undefined;
  const enter=(reduced:boolean)=>{
   if(!mounted||reduced){progress.setValue(1);return;}
   animation=Animated.timing(progress,{toValue:1,duration:320,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'});
   animation.start();
  };
  if(Platform.OS==='web')enter(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  else AccessibilityInfo.isReduceMotionEnabled().then(enter);
  return()=>{mounted=false;animation?.stop();};
 },[progress]);
 return <Animated.View style={{opacity:progress,transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[48,0]})}, {scale:progress.interpolate({inputRange:[0,1],outputRange:[0.9,1]})}]}}>
  <View style={{flexDirection:'row',alignItems:'center',gap:14,padding:14,backgroundColor:C.paper,borderRadius:16,borderWidth:1,borderColor:C.line}}>
   <View style={{width:70,height:68,backgroundColor:C.soft,borderRadius:14,alignItems:'center',justifyContent:'center',gap:4}}>
    <Icon name={selected.icon} size={25} color={C.green}/><T style={{fontWeight:'700',fontSize:14,color:C.green}}>{selected.label}</T>
   </View>
   <View style={{flex:1}}><T style={s.h3}>Your starting point</T><T style={s.muted}>Add to this post whenever you’re ready.</T></View>
  </View>
 </Animated.View>;
}
