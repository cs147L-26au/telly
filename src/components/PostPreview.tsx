import {photoSource} from '../components/PhotoLibrary';
import React from 'react';
import {Image,Pressable,View} from 'react-native';
import {C,Card,s,T} from './ui';
import {type Channel,type Post} from '../model/prototype';
export default function PostPreview({post,channel='Instagram',published=false,onEdit}:{post:Post;channel?:Channel;published?:boolean;onEdit?:()=>void}){
 const photos=post.media.filter(m=>m.kind==='photo');
 const copy=onEdit?<Pressable accessibilityRole="button" accessibilityLabel="Edit caption in preview" onPress={onEdit}><T>{post.caption||'Tap to write a caption'}</T></Pressable>:<T>{post.caption}</T>;
 const images=photos.map(m=><Image key={m.id} source={photoSource(m.uri)} accessibilityLabel={m.text} style={{width:'100%',height:200,borderRadius:8}}/>);
 return <Card><View style={{gap:12}}>
 <T style={{color:C.green,fontSize:13}}>{channel} · {published?'Shared demo post':'Preview · not published'}</T>
 {channel==='Newsletter'?<><T style={s.h3}>Jenny's Farm newsletter</T><T style={s.muted}>To: Market subscribers</T><T style={s.h2}>{post.title}</T>{copy}{images}</>
 :channel==='Facebook'?<><T style={s.h3}>Jenny’s Farm</T><T style={s.muted}>Public · Community update</T>{copy}{images}<T style={s.muted}>Like　·　Comment　·　Share</T></>
 :channel==='TikTok'?<><View style={{backgroundColor:C.ink,padding:14,borderRadius:10,gap:12}}><T style={{color:C.paper}}>For You</T>{images}<T style={{color:C.paper}}>@jennyshoney　 ♡</T></View>{copy}</>
 :<><T style={s.h3}>@jennyshoney</T>{images}{photos.length>0&&<T style={s.muted}>♡　 Comment　 Share</T>}{copy}</>}
 </View></Card>;
}
