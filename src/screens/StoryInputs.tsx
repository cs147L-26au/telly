import React from 'react';
import {Image, Pressable, View} from 'react-native';
import {Medium} from '../model/prototype';
import {C, Card, Icon, s, T} from '../components/ui';
import {photoSource} from '../components/PhotoLibrary';

const types = {
  note:{name:'Story note',add:'Type',route:'type',icon:'type',tint:C.soft},
  photo:{name:'Photo',add:'Photo',route:'photo',icon:'camera',tint:C.soft},
  voice:{name:'Voice transcript',add:'Talk',route:'talk',icon:'mic',tint:C.soft},
} as const;
export function StoryInputs({media,edit,remove}:{media:Medium[];edit:(route:string,item?:Medium)=>void;remove:(item:Medium)=>void}) {
  return <>
    <T style={s.h2}>Start with</T>
    <View style={{flexDirection:'row',gap:8}}>
      {Object.values(types).map(type=><Pressable key={type.route} accessibilityRole="button" accessibilityLabel={'Add '+type.add.toLowerCase()} onPress={()=>edit(type.route)}
        style={({pressed})=>({flex:1,gap:6,paddingVertical:10,alignItems:'center',backgroundColor:type.tint,borderRadius:14,opacity:pressed?0.75:1})}>
        <Icon name={type.icon} size={22} color={C.green}/><T style={{fontWeight:'600',fontSize:14,color:C.green}}>{type.add}</T>
      </Pressable>)}
    </View>
    {media.length>0 && <T style={[s.h3,{marginTop:10}]}>In your story</T>}
    {media.map(item=>{
      const type=types[item.kind], label=type.name.toLowerCase();
      return <Card key={item.id} style={{padding:12}}>
        <View style={s.row}>
          {item.uri?<Image accessibilityLabel={item.text} source={photoSource(item.uri)} style={{width:76,height:76,borderRadius:8}}/>:
            <View style={{backgroundColor:type.tint,padding:8,borderRadius:9}}><Icon name={type.icon} size={18}/></View>}
          <View style={{flex:1}}><T style={s.muted}>{type.name}</T><T>{item.text}</T></View>
        </View>
        <View style={{flexDirection:'row',justifyContent:'flex-end',gap:6}}>
          <Pressable accessibilityRole="button" accessibilityLabel={item.kind==='photo'?'Replace photo':'Edit '+label} onPress={()=>edit(type.route,item)} style={{justifyContent:'center',minHeight:44,paddingHorizontal:10}}><T style={{color:C.green,fontWeight:'600'}}>{item.kind==='photo'?'Replace':'Edit'}</T></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={'Remove '+label} onPress={()=>remove(item)} style={{justifyContent:'center',minHeight:44,paddingHorizontal:10}}><T style={{color:C.clayText}}>Remove</T></Pressable>
        </View>
      </Card>;
    })}
  </>;
}
