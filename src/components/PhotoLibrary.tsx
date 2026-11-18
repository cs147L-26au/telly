import React, {useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, Animated, Easing, Image, Platform, Pressable, TextInput, View} from 'react-native';
import {demoPhotos} from '../data/demoPhotos';
import PhotoPicker from './PhotoPicker';
import {Button, C, s, T} from './ui';

const assets: Record<string,number> = {
  'demo:wildflower':require('../../assets/demo/wildflower.jpg'),
  'demo:spring':require('../../assets/demo/spring.jpg'),
  'demo:lavender':require('../../assets/demo/lavender.jpg'),
  'demo:calave':require('../../assets/demo/calave.jpg'),
};
export function photoSource(uri?:string) {
  return uri && assets[uri] ? assets[uri] : {uri};
}
export const GENERATED='Generated: ';

// Photos already used in posts, newest first, topped up with the farm's sample photos so a new
// account still has something to pick. One row of four.
export function recentPhotos(posts:{media:{kind:string;uri?:string;text:string}[]}[]){
  const seen=new Set<string>(), out:{uri:string;label:string}[]=[];
  const add=(uri:string,label:string)=>{if(!seen.has(uri)&&out.length<4){seen.add(uri);out.push({uri,label});}};
  const sample=(uri:string)=>demoPhotos.find(p=>'demo:'+p.id===uri);
  for(const post of posts)for(const m of post.media)if(m.kind==='photo'&&m.uri)add(m.uri,sample(m.uri)?.title||m.text.replace(GENERATED,'')||'Photo');
  for(const p of demoPhotos)add('demo:'+p.id,p.title);
  return out;
}

// The prototype has no image model, so "Generate" picks the farm photo that best matches the
// description and labels it as generated.
function generate(prompt:string){
  const p=prompt.toLowerCase();
  const id=/lavender|tasting|purple/.test(p)?'lavender':/blossom|spring|flower|bee\b|orchard/.test(p)?'spring':/market|stall|stand|table|booth/.test(p)?'calave':'wildflower';
  return 'demo:'+id;
}

function Making(){
  const pulse=useRef(new Animated.Value(0)).current;
  useEffect(()=>{
    let loop:Animated.CompositeAnimation|undefined;
    AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{
      if(reduced)return;
      loop=Animated.loop(Animated.sequence([
        Animated.timing(pulse,{toValue:1,duration:700,easing:Easing.inOut(Easing.quad),useNativeDriver:Platform.OS!=='web'}),
        Animated.timing(pulse,{toValue:0,duration:700,easing:Easing.inOut(Easing.quad),useNativeDriver:Platform.OS!=='web'}),
      ]));
      loop.start();
    });
    return()=>loop?.stop();
  },[pulse]);
  return <View accessibilityRole="progressbar" accessibilityLabel="Making your photo" style={{height:200,borderRadius:14,backgroundColor:C.yellow,overflow:'hidden',alignItems:'center',justifyContent:'center',gap:8}}>
    <Animated.View style={{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'#F6E3B8',opacity:pulse}}/>
    <Animated.Text style={{fontSize:30,color:C.honeyText,transform:[{scale:pulse.interpolate({inputRange:[0,1],outputRange:[0.9,1.15]})},{rotate:pulse.interpolate({inputRange:[0,1],outputRange:['0deg','25deg']})}]}}>✦</Animated.Text>
    <T style={{color:C.honeyText,fontWeight:'600'}}>Making your photo…</T>
  </View>;
}

export function PhotoScreen({photo,photoName,choose,recent}:{photo:string;photoName:string;choose:(uri:string,name:string)=>void;recent:{uri:string;label:string}[]}){
  const [error,setError]=useState('');
  const [prompt,setPrompt]=useState<string|null>(null);
  const [making,setMaking]=useState(false);
  const timer=useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const generated=photoName.startsWith(GENERATED);
  const make=()=>{
    const text=(prompt||'').trim();if(!text)return;
    setMaking(true);
    timer.current=setTimeout(()=>{setMaking(false);setPrompt(null);choose(generate(text),GENERATED+text);},1600);
  };
  return <>
    <View style={{flexDirection:'row',gap:10}}>
      <PhotoPicker onGenerate={()=>{setError('');setPrompt(prompt??'');}} onPick={picked=>{
        if(!picked)return;
        if('error' in picked){setError(picked.error);return;}
        setError('');setPrompt(null);choose(picked.uri,picked.name);
      }}/>
    </View>
    {!!error&&<T style={{color:C.clayText}}>⚠ {error}</T>}
    {prompt!==null&&!making&&<View style={{gap:10,backgroundColor:C.paper,borderRadius:16,borderWidth:1,borderColor:C.line,padding:14}}>
      <T style={s.section}>Describe the photo</T>
      <TextInput value={prompt} onChangeText={setPrompt} autoFocus accessibilityLabel="Describe the photo" placeholder="Honey jars on a sunny market table" placeholderTextColor={C.muted}
        multiline style={[s.input,{minHeight:76,fontSize:15}]}/>
      <View style={{flexDirection:'row',gap:10}}>
        <View style={{flex:1}}><Button secondary label="Cancel" onPress={()=>setPrompt(null)}/></View>
        <View style={{flex:1}}><Button label="Generate" disabled={!prompt.trim()} onPress={make}/></View>
      </View>
    </View>}
    <T style={[s.section,{marginTop:6}]}>Recent photos</T>
    <View style={{flexDirection:'row',gap:8}}>
      {recent.map(item=>{
        const uri=item.uri, active=photo===uri&&!generated;
        const description=demoPhotos.find(p=>'demo:'+p.id===uri)?.description||item.label;
        return <Pressable key={uri} accessibilityRole="button" accessibilityLabel={item.label} accessibilityState={{selected:active}} onPress={()=>{setError('');choose(uri,description);}}
          style={({pressed})=>({flex:1,aspectRatio:1,borderRadius:12,overflow:'hidden',borderWidth:active?3:0,borderColor:C.green,opacity:pressed?0.8:1})}>
          <Image source={photoSource(uri)} style={{width:'100%',height:'100%'}}/>
          {active&&<View style={{position:'absolute',right:4,top:4,width:20,height:20,borderRadius:10,backgroundColor:C.green,alignItems:'center',justifyContent:'center'}}><T style={{color:'#fff',fontSize:12,lineHeight:14,fontWeight:'700'}}>✓</T></View>}
        </Pressable>;
      })}
    </View>
    {/* The chosen photo sits under the ways to choose one. */}
    {making?<Making/>:!!photo&&<View style={{gap:8,marginTop:6}}>
      <Image source={photoSource(photo)} accessibilityLabel={photoName} style={{width:'100%',height:200,borderRadius:14,backgroundColor:C.soft}}/>
      <View style={[s.row,{gap:8}]}>
        {generated&&<View style={{backgroundColor:C.yellow,borderRadius:8,paddingHorizontal:8,paddingVertical:2}}><T style={{fontSize:13,color:C.honeyText,fontWeight:'600'}}>✦ Generated</T></View>}
        <T style={[s.muted,{flex:1}]}>{generated?photoName.slice(GENERATED.length):photoName}</T>
      </View>
    </View>}
  </>;
}
