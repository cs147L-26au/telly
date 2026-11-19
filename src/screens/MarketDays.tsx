import React,{useState} from 'react';
import {Pressable,TextInput,View} from 'react-native';
import {Button,C,Card,Link,s,T} from '../components/ui';
import {Market,marketTime,weekdays} from '../model/markets';

export function MarketDays({markets,onAdd,onEdit}:{markets:Market[];onAdd:()=>void;onEdit:(m:Market)=>void}){
 return <><T style={s.h2}>Weekly markets</T>{[...markets].sort((a,b)=>(a.day+6)%7-(b.day+6)%7||a.start.localeCompare(b.start)).map(m=>
 <Pressable key={m.id} accessibilityRole="button" accessibilityLabel={'Edit '+m.name+', '+weekdays[m.day]} onPress={()=>onEdit(m)} style={({pressed})=>({opacity:pressed?0.7:1})}>
  <Card style={{flexDirection:'row',alignItems:'center',gap:12}}>
   <View style={{flex:1,gap:2}}><T style={{color:C.green}}>{weekdays[m.day]}</T><T style={s.h3}>{m.name}</T><T>{marketTime(m.start)}–{marketTime(m.end)}{m.stall?' · Stall '+m.stall:''}</T></View>
   <T style={{color:C.green,fontWeight:'600'}}>Edit ›</T>
  </Card>
 </Pressable>
 )}<Button label="Add market day" onPress={onAdd}/></>;
}

// Adds a market day, or edits one when `initial` is given (then it can also be deleted).
export function AddMarket({markets,initial,onSave,onDelete}:{markets:Market[];initial?:Market;onSave:(m:Market)=>void;onDelete?:()=>void}){
 const [name,setName]=useState(initial?.name??''),[day,setDay]=useState<number|null>(initial?.day??null),[start,setStart]=useState(initial?.start??''),[end,setEnd]=useState(initial?.end??''),[stall,setStall]=useState(initial?.stall??''),[error,setError]=useState('');
 const [confirmDelete,setConfirmDelete]=useState(false);
 function save(){
  const validTime=/^([01]?\d|2[0-3]):[0-5]\d$/;
  if(!name.trim()||day===null){setError('Enter a market name and choose its weekday.');return;}
  if(!validTime.test(start)||!validTime.test(end)||end.padStart(5,'0')<=start.padStart(5,'0')){setError('Enter opening and closing times in 24-hour format. Closing time must be later.');return;}
  if(markets.some(m=>m.id!==initial?.id&&m.name.toLowerCase()===name.trim().toLowerCase()&&m.day===day&&m.start===start.padStart(5,'0'))){setError('This market day already exists.');return;}
  onSave({id:initial?.id??'market-'+Date.now(),name:name.trim(),day,start:start.padStart(5,'0'),end:end.padStart(5,'0'),...(stall.trim()?{stall:stall.trim()}:{})});
 }
 const input=(label:string,value:string,change:(v:string)=>void,hint:string)=><View style={{gap:4}}><T>{label}</T><TextInput accessibilityLabel={label} value={value} onChangeText={change} placeholder={hint} placeholderTextColor={C.muted} style={[s.input,{minHeight:48}]}/></View>;
 return <>
  {input('Market name',name,setName,'e.g., Downtown Market')}
  <T>Repeats every</T>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{[1,2,3,4,5,6,0].map(i=><Pressable key={i} accessibilityRole="button" accessibilityLabel={weekdays[i]} accessibilityState={{selected:day===i}} onPress={()=>setDay(i)} style={{padding:12,borderRadius:8,borderWidth:1.5,borderColor:day===i?C.green:C.line,backgroundColor:day===i?C.soft:C.paper}}><T style={{color:day===i?C.green:C.ink,fontWeight:day===i?'600':'400'}}>{weekdays[i].slice(0,3)}</T></Pressable>)}</View>
  {input('Opens (24-hour)',start,setStart,'09:00')}{input('Closes (24-hour)',end,setEnd,'13:00')}
  {input('Stall (optional)',stall,setStall,'e.g., 14')}
  {!!error&&<T style={{color:C.clayText}}>⚠ {error}</T>}
  <Button label="Save market day" onPress={save}/>
  {initial&&onDelete&&(confirmDelete
   ?<Card style={{gap:10,borderColor:C.clayText}}>
     <T style={s.h3}>Delete {initial.name}?</T>
     <T>Telly will stop suggesting post times before this market.</T>
     <Button secondary label="Keep market day" onPress={()=>setConfirmDelete(false)}/>
     <Button destructive label="Delete market day" onPress={onDelete}/>
    </Card>
   :<View style={{alignItems:'center'}}><Link destructive label="Delete market day" onPress={()=>setConfirmDelete(true)}/></View>)}
 </>;
}
