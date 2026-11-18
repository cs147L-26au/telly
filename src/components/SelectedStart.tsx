import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,Pressable,View} from 'react-native';
import {C,Icon,s,T} from './ui';
import {viewTransitionsOn} from '../lib/viewTransition';

const options={talk:{label:'Talk',icon:'mic'},photo:{label:'Photo',icon:'camera'},type:{label:'Type',icon:'type'}} as const;
type Method=keyof typeof options;

function reducedMotion(){
 return Platform.OS==='web'?Promise.resolve(window.matchMedia('(prefers-reduced-motion: reduce)').matches):AccessibilityInfo.isReduceMotionEnabled();
}

// The method chosen in Studio settles here as a compact pill. Tap it to switch methods.
// `arriving` is true when the user just came from Studio or the draft, so the pill flies in once;
// switching methods swaps the pill in place without replaying the entrance.
export function SelectedStart({kind,onChange,arriving:requested}:{kind:Method;onChange:(kind:Method)=>void;arriving:boolean}){
 // The screen transition already carries the pill in (a morph on web, a slide on iOS), so the
 // separate fly-in only runs in browsers without View Transitions.
 const arriving=requested&&Platform.OS==='web'&&!viewTransitionsOn();
 const progress=useRef(new Animated.Value(arriving?0:1)).current;
 const reveal=useRef(new Animated.Value(0)).current;
 const [expanded,setExpanded]=useState(false);
 useEffect(()=>{
  if(!arriving)return;
  let mounted=true;
  let animation:Animated.CompositeAnimation|undefined;
  reducedMotion().then(reduced=>{
   if(!mounted)return;
   if(reduced){progress.setValue(1);return;}
   animation=Animated.timing(progress,{toValue:1,duration:380,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'});
   animation.start();
  });
  return()=>{mounted=false;animation?.stop();progress.setValue(1);};
 },[arriving,progress]);
 const toggle=()=>{
  const next=!expanded;
  setExpanded(next);
  if(!next){reveal.setValue(0);return;}
  reducedMotion().then(reduced=>{
   if(reduced){reveal.setValue(1);return;}
   reveal.setValue(0);
   Animated.timing(reveal,{toValue:1,duration:200,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'}).start();
  });
 };
 const selected=options[kind];
 // Sits in the screen header in place of the title; the other methods drop down beneath it.
 return <View style={{zIndex:10}}>
   <Animated.View style={{opacity:progress,transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[-40,0]})},{scale:progress.interpolate({inputRange:[0,1],outputRange:[1.25,1]})}]}}>
    <Pressable nativeID="telly-method" accessibilityRole="button" accessibilityLabel={expanded?'Close input method choices':'Change input method, current '+selected.label} accessibilityState={{expanded}} onPress={toggle}
     style={({pressed})=>({minHeight:44,paddingHorizontal:14,borderRadius:22,backgroundColor:C.soft,flexDirection:'row',alignItems:'center',gap:7,borderWidth:1,borderColor:expanded?C.green:C.line,opacity:pressed?0.8:1})}>
     <Icon name={selected.icon} size={20} color={C.green}/>
     <T style={{fontWeight:'700',color:C.green}}>{selected.label}</T>
     <T style={{color:C.green,fontSize:12}}>{expanded?'▲':'▼'}</T>
    </Pressable>
   </Animated.View>
  {expanded&&<Animated.View style={{position:'absolute',top:50,left:0,gap:6,padding:6,borderRadius:18,backgroundColor:C.paper,borderWidth:1,borderColor:C.line,shadowColor:'#433115',shadowOpacity:0.14,shadowRadius:14,shadowOffset:{width:0,height:6},elevation:6,opacity:reveal,transform:[{translateY:reveal.interpolate({inputRange:[0,1],outputRange:[-8,0]})}]}}>
   {(Object.keys(options) as Method[]).filter(method=>method!==kind).map(method=><Pressable key={method} accessibilityRole="button" accessibilityLabel={'Switch to '+options[method].label} onPress={()=>{setExpanded(false);onChange(method);}}
    style={({pressed})=>({minHeight:44,paddingHorizontal:14,borderRadius:22,backgroundColor:pressed?C.soft:C.paper,borderWidth:1,borderColor:C.line,flexDirection:'row',alignItems:'center',gap:7})}>
    <Icon name={options[method].icon} size={19} color={C.green}/><T style={{color:C.green,fontWeight:'600'}}>{options[method].label}</T>
   </Pressable>)}
  </Animated.View>}
 </View>;
}
