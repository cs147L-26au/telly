import React from 'react';
import {View} from 'react-native';
import {C,Card,Icon,Link,s,T} from '../components/ui';
import {Market,marketTime} from '../model/markets';
import {Post} from '../model/prototype';

export function Week({markets,posts,selectPost}:{markets:Market[];posts:Post[];selectPost:(p:Post)=>void}){

  const days=Array.from({length:7},(_,i)=>{
    const date=new Date();
    date.setDate(date.getDate()+i);
    return {date,markets:markets.filter(m=>m.day===date.getDay()),posts:posts.filter(p=>
      p.status==='scheduled'&&p.scheduledAt&&new Date(p.scheduledAt).toDateString()===date.toDateString())};
  });
  const events=days.filter(day=>day.markets.length||day.posts.length);
  return <Card style={{padding:14}}>
    <T style={s.h3}>Today – {days[6].date.toLocaleDateString(undefined,{month:'short',day:'numeric'})}</T>
    <View style={{gap:12,marginTop:12}}>
      <View style={{flexDirection:'row'}}>{days.map(({date,markets,posts},i)=><View key={date.toDateString()} style={{flex:1,alignItems:'center',paddingVertical:5,borderRadius:8,backgroundColor:i===0?C.bg:C.paper}}>
        <T style={s.muted}>{['Su','Mo','Tu','We','Th','Fr','Sa'][date.getDay()]}</T><T>{date.getDate()}</T>
        {markets.length>0&&<Icon name="pin" size={14}/>}
        {posts.length>0&&<View accessibilityLabel={'Scheduled post on '+date.toDateString()}><Icon name="clock" size={15}/></View>}
      </View>)}</View>
      <View style={s.row}><Icon name="pin" size={14}/><T style={s.muted}>Market day</T><Icon name="clock" size={15}/><T style={s.muted}>Scheduled post</T></View>
      {events.length===0&&<T>No markets or posts scheduled this week.</T>}
      {events.map(({date,markets,posts})=><View key={date.toDateString()} style={{borderTopWidth:1,borderColor:C.line,paddingTop:8}}>
        <T style={s.h3}>{date.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'})}</T>
        {markets.map(m=><T key={m.id}>{m.name} · {marketTime(m.start)}–{marketTime(m.end)}</T>)}
        {posts.map(p=><Link key={p.id} label={p.title+' · '+new Date(p.scheduledAt!).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})} onPress={()=>selectPost(p)}/>)}
      </View>)}
    </View>
  </Card>;
}
