import {photoSource} from '../components/PhotoLibrary';
import React from 'react';
import {Image,Pressable,View} from 'react-native';
import {C,s,T} from '../components/ui';
import {SAMPLE_CAPTION,Post} from '../model/prototype';

// Create shows only the draft that's ready to review; scheduled posts live in All posts and This week.
export function StudioUpcoming({posts,open}:{posts:Post[];open:(p:Post)=>void}){
  const draft=posts.find(p=>p.status==='draft'&&p.caption.trim());
  const draftPhoto=draft?.media.find(m=>m.kind==='photo'&&m.uri);
  return <>
    {draft&&<View style={{gap:8,marginTop:4}}>
      <T style={s.section}>Ready to review</T>
      <Pressable accessibilityRole="button" accessibilityLabel={'Review draft: '+draft.title} onPress={()=>open(draft)}
        style={({pressed})=>({overflow:'hidden',borderRadius:16,borderWidth:1,borderColor:C.line,backgroundColor:pressed?C.soft:C.paper})}>
        {draftPhoto&&<Image source={photoSource(draftPhoto.uri)} accessibilityLabel={draftPhoto.text}
          resizeMode="cover" style={{width:'100%',height:132}}/>}
        <View style={[s.row,{paddingHorizontal:16,paddingVertical:14}]}>
          <View style={{flex:1,gap:3}}><T style={s.h3}>{draft.title}</T>
            {draft.id==='wildflower'&&draft.caption===SAMPLE_CAPTION&&<T style={{color:C.honeyText,fontSize:13}}>✦ Telly’s draft</T>}</View>
          <View style={{width:36,height:36,borderRadius:18,backgroundColor:C.soft,alignItems:'center',justifyContent:'center'}}>
            <T style={{fontSize:20,color:C.green}}>→</T>
          </View>
        </View>
      </Pressable>
    </View>}
  </>;
}
