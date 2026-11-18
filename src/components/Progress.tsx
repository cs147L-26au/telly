import React from 'react';
import { Pressable, View } from 'react-native';
import { C,T } from './ui';

// Breadcrumb chips at natural widths: the current step is filled, finished steps get a check and
// (when that screen is still behind you) jump back to it, upcoming steps are plain text.
const stages=['Gather','Caption','Review','Share'];
export default function Progress({step,canJump,jump}:{step:number;canJump?:(i:number)=>boolean;jump?:(i:number)=>void}){
 return <View accessibilityLabel={'Step '+(step+1)+' of 4: '+stages[step]} style={{width:'100%',flexDirection:'row',alignItems:'center',flexWrap:'wrap',rowGap:6}}>
  {stages.map((v,i)=>{
   const done=i<step, current=i===step, tappable=done&&!!jump&&!!canJump?.(i);
   const chip=<View style={{borderRadius:14,paddingHorizontal:current||done?11:5,paddingVertical:5,backgroundColor:current?C.green:done?C.soft:'transparent'}}>
    <T style={{fontSize:13,lineHeight:18,color:current?'#FFFFFF':done?C.green:C.muted,fontWeight:current?'700':done?'600':'400'}}>{done?'✓ ':''}{v}</T>
   </View>;
   return <React.Fragment key={v}>
    {i>0&&<T style={{fontSize:13,color:'#B9B49F',marginHorizontal:3}}>›</T>}
    {tappable?<Pressable accessibilityRole="button" accessibilityLabel={'Back to '+v} hitSlop={6} onPress={()=>jump!(i)} style={({pressed})=>({opacity:pressed?0.6:1})}>{chip}</Pressable>:chip}
   </React.Fragment>;
  })}
 </View>;
}
