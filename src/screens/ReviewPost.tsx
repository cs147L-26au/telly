import {photoSource} from '../components/PhotoLibrary';
import React from 'react';
import {Image,Pressable,View} from 'react-native';
import {Button,C,Card,Link,s,T} from '../components/ui';
import {Post} from '../model/prototype';

export function ReviewPost({post,editCaption,editStory,savedDraft,onDeleteDraft}:{post:Post;editCaption:()=>void;editStory:()=>void;savedDraft:boolean;onDeleteDraft:()=>void}){
  const photos=post.media.filter(m=>m.kind==='photo'&&m.uri);
  const inputs=(['note','voice','photo'] as const).map(kind=>{
    const count=post.media.filter(m=>m.kind===kind).length;
    const name={note:'note',voice:'transcript',photo:'photo'}[kind];
    return count ? count+' '+name+(count>1?'s':'') : '';
  }).filter(Boolean).join(' · ');
  return <>
    <Card style={{gap:8}}>
      <View style={[s.row,{justifyContent:'space-between'}]}>
        <T style={s.h3}>Caption</T><Link label="Edit caption" onPress={editCaption}/>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Edit caption text" onPress={editCaption}><T>{post.caption}</T></Pressable>
      {photos.map(photo=><Image key={photo.id} source={photoSource(photo.uri)} accessibilityLabel={photo.text} style={{height:160,width:'100%',borderRadius:10}}/>)}
    </Card>
    <View style={[s.row,{paddingVertical:6}]}>
      <View style={{flex:1}}><T style={s.h3}>Added to post</T><T style={s.muted}>{inputs||'Nothing added yet'}</T></View>
      <Link label="Edit notes & photos" onPress={editStory}/>
    </View>
    {savedDraft&&<View style={{paddingTop:4}}><Button destructive label="Delete draft" onPress={onDeleteDraft}/></View>}
  </>;
}
