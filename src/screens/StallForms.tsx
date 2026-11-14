import React,{useState} from 'react';
import {TextInput,View,Pressable} from 'react-native';
import {Button,C,Card,s,T} from '../components/ui';
import type {Farm,Member} from '../model/prototype';

function Field({label,value,change,email=false}:{label:string;value:string;change:(s:string)=>void;email?:boolean}){
 return <View style={{gap:5}}><T style={s.h3}>{label}</T><TextInput accessibilityLabel={label} value={value} onChangeText={change} autoCapitalize={email?'none':'sentences'} keyboardType={email?'email-address':'default'} style={[s.input,{minHeight:48}]}/></View>;
}
export function FarmForm({farm,save}:{farm:Farm;save:(p:Farm)=>void}){
 const [draft,setDraft]=useState({...farm});
 return <>{(['name','owner','description','location'] as const).map((key,i)=><Field key={key} label={['Farm name','Your name','What you sell','Location'][i]} value={draft[key]} change={v=>setDraft(old=>({...old,[key]:v}))}/>)}
 <Button label="Save profile" disabled={!draft.name.trim()||!draft.owner.trim()} onPress={()=>save({name:draft.name.trim(),owner:draft.owner.trim(),description:draft.description.trim(),location:draft.location.trim()})}/></>;
}
export function Team({members,owner,add}:{members:Member[];owner:string;add:()=>void}){
 return <><Card><T style={s.h3}>{owner}</T><T style={s.muted}>Owner · You</T></Card>{members.map(m=><Card key={m.id}><T style={s.h3}>{m.name}</T><T style={s.muted}>{m.role}</T>{m.email&&<T>{m.email}</T>}</Card>)}<Button label="Add team member" onPress={add}/></>;
}
export function AddMember({members,save}:{members:Member[];save:(m:Member)=>void}){
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[role,setRole]=useState('Creates posts'),[error,setError]=useState('');
 function submit(){
   const address=email.trim().toLowerCase();
   if(!name.trim()||!/^\S+@[^\s@]+\.[^\s@]+$/.test(address)){setError('Enter a name and valid email address.');return;}
   if(members.some(m=>m.email?.toLowerCase()===address)){setError('This email is already on your team.');return;}
   save({id:'member-'+Date.now(),name:name.trim(),email:address,role});
 }
 return <><Field label="Name" value={name} change={setName}/><Field label="Email" value={email} change={setEmail} email/><T style={s.h3}>Role</T>
 {['Creates posts','Replies to messages','Manages schedule','Co-owner'].map(r=><Pressable key={r} accessibilityRole="radio" accessibilityState={{checked:r===role}} onPress={()=>setRole(r)} style={{padding:12,borderRadius:10,backgroundColor:r===role?C.soft:C.paper}}><T>{r===role?'✓  ':''}{r}</T></Pressable>)}
 <T style={s.muted}>Demo team only. No email invitation is sent.</T>{!!error&&<T style={{color:C.clayText}}>{error}</T>}<Button label="Add member" onPress={submit}/></>;
}
