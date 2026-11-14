import React,{useState} from 'react';
import {Pressable,TextInput,View} from 'react-native';
import {Button,C,Card,s,T} from '../components/ui';
import {Market,marketTime,weekdays} from '../model/markets';

export function MarketDays({markets,onAdd}:{markets:Market[];onAdd:()=>void}){
 return <><T style={s.h2}>Weekly markets</T>{[...markets].sort((a,b)=>(a.day+6)%7-(b.day+6)%7||a.start.localeCompare(b.start)).map(m=>
 <Card key={m.id}><T style={{color:C.green}}>{weekdays[m.day]}</T><T style={s.h3}>{m.name}</T><T>{marketTime(m.start)}–{marketTime(m.end)}{m.stall?' · Stall '+m.stall:''}</T></Card>
 )}<Button label="Add market day" onPress={onAdd}/></>;
}
export function AddMarket({markets,onSave}:{markets:Market[];onSave:(m:Market)=>void}){
 const [name,setName]=useState(''),[day,setDay]=useState<number|null>(null),[start,setStart]=useState(''),[end,setEnd]=useState(''),[error,setError]=useState('');
 function save(){
  const validTime=/^([01]?\d|2[0-3]):[0-5]\d$/;
  if(!name.trim()||day===null){setError('Enter a market name and choose its weekday.');return;}
  if(!validTime.test(start)||!validTime.test(end)||end.padStart(5,'0')<=start.padStart(5,'0')){setError('Enter opening and closing times in 24-hour format. Closing time must be later.');return;}
  if(markets.some(m=>m.name.toLowerCase()===name.trim().toLowerCase()&&m.day===day&&m.start===start.padStart(5,'0'))){setError('This market day already exists.');return;}
  onSave({id:'market-'+Date.now(),name:name.trim(),day,start:start.padStart(5,'0'),end:end.padStart(5,'0')});
 }
 const input=(label:string,value:string,change:(v:string)=>void,hint:string)=><View style={{gap:4}}><T>{label}</T><TextInput accessibilityLabel={label} value={value} onChangeText={change} placeholder={hint} placeholderTextColor={C.muted} style={[s.input,{minHeight:48}]}/></View>;
 return <>{input('Market name',name,setName,'e.g., Downtown Market')}<T>Repeats every</T><View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{[1,2,3,4,5,6,0].map(i=><Pressable key={i} accessibilityRole="button" accessibilityLabel={weekdays[i]} accessibilityState={{selected:day===i}} onPress={()=>setDay(i)} style={{padding:12,borderRadius:8,backgroundColor:day===i?C.soft:C.paper}}><T>{weekdays[i].slice(0,3)}</T></Pressable>)}</View>{input('Opens (24-hour)',start,setStart,'09:00')}{input('Closes (24-hour)',end,setEnd,'13:00')}{!!error&&<T>{error}</T>}<Button label="Save market day" onPress={save}/></>;
}
