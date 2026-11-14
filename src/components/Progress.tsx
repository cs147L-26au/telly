import React from 'react';
import { View } from 'react-native';
import { C,T } from './ui';
export default function Progress({step}:{step:number}){
 const stages=['Gather','Write','Review','Share'];
 return <View accessibilityLabel={'Step '+(step+1)+' of 4: '+stages[step]} style={{width:'100%',flexDirection:'row',gap:4}}>
 {stages.map((v,i)=><View key={v} style={{flex:1,gap:5}}><View style={{height:4,borderRadius:2,backgroundColor:i<step?C.green:i===step?C.soft:C.line,borderWidth:i===step?1:0,borderColor:C.green}}/><T style={{fontSize:13,color:i===step?C.green:C.muted,fontWeight:i===step?'700':'400'}}>{i<step?'✓ ':i===step?'● ':''}{v}</T></View>)}</View>;
}
