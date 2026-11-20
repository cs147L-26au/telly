import React,{useState} from 'react';
import {View} from 'react-native';
import {Button,C,Icon,T} from './ui';
// onPartial gets the words still being recognised, so the screen can show them in the text box.
export type DictationProps={append:(text:string)=>void;onActive:(active:boolean)=>void;onPartial?:(text:string)=>void;focus?:()=>void};
// Native: apps can't start iOS keyboard dictation themselves, so this opens the transcript field's
// keyboard and points to its microphone key. Words dictated there land in the field as usual.
export default function Dictation({focus}:DictationProps){
  const [shown,setShown]=useState(false);
  return <View style={{gap:8}}>
    <Button icon="mic" secondary label="Start dictation" onPress={()=>{setShown(true);focus?.();}}/>
    {shown&&<View accessibilityLiveRegion="polite" style={{flexDirection:'row',alignItems:'center',gap:8,backgroundColor:C.soft,borderRadius:12,padding:12}}>
      <Icon name="mic" size={18} color={C.green}/>
      <T style={{flex:1,color:C.green}}>Tap the microphone on your keyboard, then talk. Your words appear below.</T>
    </View>}
  </View>;
}
