import React from 'react';
import {Platform, Text, View, type StyleProp, type ViewStyle} from 'react-native';
import Svg, {G, Path} from 'react-native-svg';
import {C, HEADING} from './ui';

// Telly's mark: a sprout (two leaves on a short stem), and the single leaf it is made of.
export const LEAF = '#5E8C55';
// iOS measures the single-letter box a little wider than browsers, so the leaf needs less nudge there.
const native = Platform.OS !== 'web';
export function Sprout({size=24,stem=C.green,front=C.green,back=LEAF,showStem=true}:{size?:number;stem?:string;front?:string;back?:string;showStem?:boolean}){
  return <Svg width={size} height={size} viewBox="0 0 100 100">
    {showStem&&<Path d="M50 94V52" stroke={stem} strokeWidth={6} strokeLinecap="round"/>}
    <Path d="M50 60C30 60 14 46 12 26C34 26 48 40 50 60Z" fill={back}/>
    <Path d="M50 52C52 30 68 12 92 10C90 36 74 52 50 52Z" fill={front}/>
  </Svg>;
}
export function Leaf({size=16,color=LEAF}:{size?:number;color?:string}){
  return <Svg width={size} height={size} viewBox="0 0 100 100">
    <G rotation={-38} origin="50, 50"><Path d="M50 6C80 24 86 62 50 94C14 62 20 24 50 6Z" fill={color}/></G>
  </Svg>;
}

// Studio / Inbox / Stall: lowercase, with a leaf for the dot of the "i" or sprouting from the last "l".
// The leaf is centred over its letter, nudged right so its stalk end sits on the stroke; `y` is in
// ems so it stays on its letter if the title size changes.
const LEAF_LETTER: Record<string,{before:string;letter:string;after:string;y:number}> = {
  studio:{before:'stud',letter:'ı',after:'o',y:-0.03},
  inbox:{before:'',letter:'ı',after:'nbox',y:-0.03},
  stall:{before:'stal',letter:'l',after:'',y:-0.16},
};
export function TabTitle({word,size=29,color=C.ink}:{word:'studio'|'inbox'|'stall';size?:number;color?:string}){
  const part=LEAF_LETTER[word], text={fontFamily:HEADING,fontSize:size,lineHeight:size*1.24,letterSpacing:-0.5,color};
  const leaf=Math.round(size*0.5);
  return <View accessible accessibilityRole="header" accessibilityLabel={word[0].toUpperCase()+word.slice(1)} style={{flexDirection:'row',alignItems:'flex-end'}}>
    {!!part.before&&<Text style={text}>{part.before}</Text>}
    <View><Text style={text}>{part.letter}</Text>
      <View pointerEvents="none" style={{position:'absolute',left:-leaf,right:-leaf,top:part.y*size,alignItems:'center'}}><View style={{marginLeft:leaf*(native?0:0.3),marginTop:native?size*0.03:0}}><Leaf size={leaf}/></View></View>
    </View>
    {!!part.after&&<Text style={text}>{part.after}</Text>}
  </View>;
}

// "telly" with the sprout growing out of the first "l". `sprout` lets the launch screen animate it.
export function Wordmark({size=56,sprout,style}:{size?:number;sprout?:React.ReactNode;style?:StyleProp<ViewStyle>}){
  const text={fontFamily:HEADING,fontSize:size,lineHeight:size*1.2,letterSpacing:-size*0.03,color:C.green};
  return <View accessible accessibilityLabel="Telly" style={[{flexDirection:'row',alignItems:'flex-end'},style]}>
    <Text style={text}>te</Text>
    <View><Text style={text}>l</Text>
      <View pointerEvents="none" style={{position:'absolute',left:-size*0.2,top:-size*0.42}}>{sprout??<Sprout size={size*0.62} showStem={false}/>}</View>
    </View>
    <Text style={text}>ly</Text>
  </View>;
}
