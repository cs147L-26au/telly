import React from 'react';
import {Image, Pressable, View} from 'react-native';
import {Medium} from '../model/prototype';
import {C, Card, ChoiceTile, Icon, s, T} from '../components/ui';
import {photoSource} from '../components/PhotoLibrary';
import {morphFrom} from '../lib/viewTransition';

// Same order as the Studio card: Talk, Photo, Type.
const types = {
  voice:{name:'Transcript',add:'Talk',route:'talk',icon:'mic',tint:C.soft},
  photo:{name:'Photo',add:'Photo',route:'photo',icon:'camera',tint:C.soft},
  note:{name:'Note',add:'Type',route:'type',icon:'type',tint:C.soft},
} as const;
export function StoryInputs({media,edit,remove}:{media:Medium[];edit:(route:string,item?:Medium)=>void;remove:(item:Medium)=>void}) {
  return <>
    {media.length>0 && <T style={s.h2}>Added to post</T>}
    {media.map(item=>{
      const type=types[item.kind], label=type.name.toLowerCase();
      return <Card key={item.id} style={{padding:12}}>
        <View style={s.row}>
          {item.uri?<Image accessibilityLabel={item.text} source={photoSource(item.uri)} style={{width:76,height:76,borderRadius:8}}/>:
            <View style={{backgroundColor:type.tint,padding:8,borderRadius:9}}><Icon name={type.icon} size={18}/></View>}
          <View style={{flex:1}}><T style={s.muted}>{type.name}</T><T>{item.text}</T></View>
        </View>
        <View style={{flexDirection:'row',justifyContent:'flex-end',gap:6}}>
          <Pressable accessibilityRole="button" accessibilityLabel={item.kind==='photo'?'Change photo':'Edit '+label} onPress={()=>edit(type.route,item)} style={{justifyContent:'center',minHeight:44,paddingHorizontal:10}}><T style={{color:C.green,fontWeight:'600'}}>{item.kind==='photo'?'Change photo':'Edit'}</T></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={'Remove '+label} onPress={()=>remove(item)} style={{justifyContent:'center',minHeight:44,paddingHorizontal:10}}><T style={{color:C.clayText}}>Remove</T></Pressable>
        </View>
      </Card>;
    })}
    <T style={[s.section,{marginTop:media.length?10:0}]}>{media.length?'Add more':'Start your post'}</T>
    <View style={{flexDirection:'row',gap:8}}>
      {Object.values(types).map(type=><ChoiceTile key={type.route} nativeID={'add-'+type.route} label={type.add} icon={type.icon} accessibilityLabel={'Add '+type.name.toLowerCase()} onPress={()=>{morphFrom('add-'+type.route);edit(type.route);}}/>)}
    </View>
  </>;
}
