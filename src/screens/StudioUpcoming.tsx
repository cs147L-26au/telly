import {photoSource} from '../components/PhotoLibrary';
import React from 'react';
import {Image,Pressable,View} from 'react-native';
import {C,Icon,s,T} from '../components/ui';
import {formatTime,Post} from '../model/prototype';

export function StudioUpcoming({posts,open}:{posts:Post[];open:(p:Post)=>void}){
  const draft=posts.find(p=>p.status==='draft'&&p.caption.trim());
  const scheduled=posts.filter(p=>p.status==='scheduled'&&Date.parse(p.scheduledAt||'')>Date.now())
    .sort((a,b)=>Date.parse(a.scheduledAt!)-Date.parse(b.scheduledAt!))[0];
  const draftPhoto=draft?.media.find(m=>m.kind==='photo'&&m.uri);
  const scheduledPhoto=scheduled?.media.find(m=>m.kind==='photo'&&m.uri);
  return <>
    {draft&&<View style={{gap:8,marginTop:10}}>
      <T style={s.h3}>Ready to review</T>
      <Pressable accessibilityRole="button" accessibilityLabel={'Review draft: '+draft.title} onPress={()=>open(draft)}
        style={({pressed})=>({overflow:'hidden',borderRadius:16,borderWidth:1,borderColor:C.line,backgroundColor:pressed?C.soft:C.paper})}>
        {draftPhoto&&<Image source={photoSource(draftPhoto.uri)} accessibilityLabel={draftPhoto.text}
          resizeMode="cover" style={{width:'100%',height:132}}/>}
        <View style={[s.row,{paddingHorizontal:16,paddingVertical:14}]}>
          <T style={[s.h3,{flex:1}]}>{draft.title}</T>
          <View style={{width:36,height:36,borderRadius:18,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}>
            <T style={{fontSize:20,color:C.green}}>→</T>
          </View>
        </View>
      </Pressable>
    </View>}
    {scheduled&&<View style={{gap:5,marginTop:6}}>
      <T style={s.h3}>Next scheduled post</T>
      <Pressable accessibilityRole="button" accessibilityLabel={'Open scheduled post: '+scheduled.title} onPress={()=>open(scheduled)} style={[s.row,{minHeight:64}]}>
        {scheduledPhoto?<Image source={photoSource(scheduledPhoto.uri)} accessibilityLabel={scheduledPhoto.text} style={{width:48,height:48,borderRadius:8}}/>:<Icon name="clock" color={C.muted} size={21}/>}
        <View style={{flex:1}}><T>{scheduled.title}</T><T style={s.muted}>{formatTime(scheduled.scheduledAt!)}</T></View>
        <T style={{color:C.green}}>›</T>
      </Pressable>
    </View>}
  </>;
}
