import React from 'react';
import {Image, Pressable, View} from 'react-native';
import {demoPhotos} from '../data/demoPhotos';
import {C, s, T} from './ui';

const assets: Record<string,number> = {
  'demo:wildflower':require('../../assets/demo/wildflower.jpg'),
  'demo:spring':require('../../assets/demo/spring.jpg'),
  'demo:lavender':require('../../assets/demo/lavender.jpg'),
  'demo:calave':require('../../assets/demo/calave.jpg'),
};
export function photoSource(uri?:string) {
  return uri && assets[uri] ? assets[uri] : {uri};
}
export function PhotoLibrary({selected,choose}:{selected:string;choose:(uri:string,name:string)=>void}) {
  return <><T style={s.h2}>Choose a farm photo</T>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
      {demoPhotos.map(item=>{
        const uri='demo:'+item.id, active=selected===uri;
        return <Pressable key={uri} accessibilityRole="button" accessibilityLabel={item.title} accessibilityState={{selected:active}} onPress={()=>choose(uri,item.description)}
          style={{width:'48%',backgroundColor:active?C.soft:C.paper,borderRadius:12,overflow:'hidden',borderWidth:2,borderColor:active?C.green:C.line}}>
          <Image source={photoSource(uri)} style={{width:'100%',height:86}}/>
          <T style={{fontSize:14,padding:6,color:C.green,fontWeight:'600'}}>{active?'✓ ':''}{item.title}</T>
        </Pressable>;
      })}
    </View></>;
}
