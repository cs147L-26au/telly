import React,{useState} from 'react';
import {Image,TextInput,View,Pressable} from 'react-native';
import {Button,C,Card,Link,s,T} from '../components/ui';
import type {Farm,Member,Post} from '../model/prototype';
import PhotoPicker from '../components/PhotoPicker';
import {photoSource,recentPhotos} from '../components/PhotoLibrary';

function Field({label,value,change,email=false}:{label:string;value:string;change:(s:string)=>void;email?:boolean}){
 return <View style={{gap:5}}><T style={s.h3}>{label}</T><TextInput accessibilityLabel={label} value={value} onChangeText={change} autoCapitalize={email?'none':'sentences'} keyboardType={email?'email-address':'default'} style={[s.input,{minHeight:48}]}/></View>;
}
// The farm photo shows on the Stall tab. Pick it from the phone, the camera or a farm photo already in Telly.
export function FarmForm({farm,posts,save}:{farm:Farm;posts:Post[];save:(p:Farm)=>void}){
 const [draft,setDraft]=useState({...farm,photo:farm.photo||'demo:calave'}),[error,setError]=useState('');
 const missing=!draft.name.trim()||!draft.owner.trim();
 const setPhoto=(photo:string)=>{setError('');setDraft(old=>({...old,photo}));};
 return <>
  <View style={{gap:10,backgroundColor:C.paper,borderRadius:16,borderWidth:1,borderColor:C.line,padding:14}}>
   <View style={[s.row,{gap:12}]}>
    <Image source={photoSource(draft.photo)} accessibilityLabel="Farm photo" style={{width:72,height:72,borderRadius:16,backgroundColor:C.soft}}/>
    <View style={{flex:1,gap:2}}><T style={s.h3}>Farm photo</T><T style={s.muted}>Shown on your Stall page.</T></View>
   </View>
   <View style={{flexDirection:'row',gap:10}}>
    <PhotoPicker onPick={picked=>{if(!picked)return;if('error' in picked){setError(picked.error);return;}setPhoto(picked.uri);}}/>
   </View>
   {!!error&&<T style={{color:C.clayText}}>⚠ {error}</T>}
   <View style={{flexDirection:'row',gap:8}}>
    {recentPhotos(posts).map(item=>{const active=draft.photo===item.uri;return <Pressable key={item.uri} accessibilityRole="button" accessibilityLabel={'Use '+item.label} accessibilityState={{selected:active}} onPress={()=>setPhoto(item.uri)}
     style={({pressed})=>({flex:1,aspectRatio:1,borderRadius:12,overflow:'hidden',borderWidth:active?3:0,borderColor:C.green,opacity:pressed?0.8:1})}>
     <Image source={photoSource(item.uri)} style={{width:'100%',height:'100%'}}/>
    </Pressable>;})}
   </View>
  </View>
  {(['name','owner','description','location'] as const).map((key,i)=><Field key={key} label={['Farm name','Your name','What you sell','Location'][i]} value={draft[key]} change={v=>setDraft(old=>({...old,[key]:v}))}/>)}
  {missing&&<T style={s.muted}>Farm name and your name are needed to save.</T>}
  <Button label="Save profile" disabled={missing} onPress={()=>save({name:draft.name.trim(),owner:draft.owner.trim(),description:draft.description.trim(),location:draft.location.trim(),photo:draft.photo})}/>
 </>;
}

// What each role lets someone do. Shown wherever a role is picked or listed.
export const ROLES:[string,string][]=[
 ['Creates posts','Drafts, schedules and shares posts'],
 ['Replies to messages','Answers customer messages in Inbox'],
 ['Manages schedule','Edits market days and scheduled posts'],
 ['Co-owner','Everything, including accounts and the team'],
];
const roleInfo=(role:string)=>ROLES.find(([r])=>r===role)?.[1]??'';

export function Team({members,owner,add,edit}:{members:Member[];owner:string;add:()=>void;edit:(m:Member)=>void}){
 return <>
  <Card><T style={s.h3}>{owner}</T><T style={s.muted}>Owner · You</T></Card>
  {members.map(m=><Pressable key={m.id} accessibilityRole="button" accessibilityLabel={'Edit '+m.name+', '+m.role} onPress={()=>edit(m)} style={({pressed})=>({opacity:pressed?0.7:1})}>
   <Card style={{flexDirection:'row',alignItems:'center',gap:12}}>
    <View style={{flex:1,gap:2}}><T style={s.h3}>{m.name}</T><T style={{color:C.green,fontWeight:'600'}}>{m.role}</T><T style={s.muted}>{roleInfo(m.role)}</T>{!!m.email&&<T style={s.muted}>{m.email}</T>}</View>
    <T style={{color:C.green,fontWeight:'600'}}>Edit ›</T>
   </Card>
  </Pressable>)}
  <Button label="Add team member" onPress={add}/>
  <T style={s.muted}>This demo doesn't send invitations or enforce roles.</T>
 </>;
}

// Adds a team member, or edits one when `initial` is given (then they can also be removed).
export function AddMember({members,initial,save,onRemove}:{members:Member[];initial?:Member;save:(m:Member)=>void;onRemove?:()=>void}){
 const [name,setName]=useState(initial?.name??''),[email,setEmail]=useState(initial?.email??''),[role,setRole]=useState(initial?.role??'Creates posts'),[error,setError]=useState('');
 const [confirmRemove,setConfirmRemove]=useState(false);
 // Seeded members may have no email; editing them doesn't force one, but a new member needs one for the invite.
 const emailRequired=!initial||!!initial.email;
 function submit(){
   const address=email.trim().toLowerCase();
   if(!name.trim()){setError('Enter a name.');return;}
   if((emailRequired||address)&&!/^\S+@[^\s@]+\.[^\s@]+$/.test(address)){setError('Enter a valid email address.');return;}
   if(address&&members.some(m=>m.id!==initial?.id&&m.email?.toLowerCase()===address)){setError('This email is already on your team.');return;}
   save({id:initial?.id??'member-'+Date.now(),name:name.trim(),role,...(address?{email:address}:{})});
 }
 return <>
  <Field label="Name" value={name} change={setName}/><Field label={emailRequired?'Email':'Email (optional)'} value={email} change={setEmail} email/>
  <T style={s.h3}>Role</T>
  {ROLES.map(([r,info])=><Pressable key={r} accessibilityRole="radio" accessibilityLabel={r} accessibilityHint={info} accessibilityState={{checked:r===role}} onPress={()=>setRole(r)} style={{padding:12,minHeight:48,borderRadius:10,borderWidth:1.5,borderColor:r===role?C.green:C.line,backgroundColor:r===role?C.soft:C.paper,gap:2}}>
   <T style={{color:r===role?C.green:C.ink,fontWeight:r===role?'600':'400'}}>{r===role?'✓  ':''}{r}</T>
   <T style={[s.muted,{fontSize:14}]}>{info}</T>
  </Pressable>)}
  {!!error&&<T style={{color:C.clayText}}>⚠ {error}</T>}
  <Button label={initial?'Save changes':'Add member'} onPress={submit}/>
  {initial&&onRemove&&(confirmRemove
   ?<Card style={{gap:10,borderColor:C.clayText}}>
     <T style={s.h3}>Remove {initial.name}?</T>
     <T>They won't be able to help with your posts or messages.</T>
     <Button secondary label="Keep on team" onPress={()=>setConfirmRemove(false)}/>
     <Button destructive label="Remove from team" onPress={onRemove}/>
    </Card>
   :<View style={{alignItems:'center'}}><Link destructive label="Remove from team" onPress={()=>setConfirmRemove(true)}/></View>)}
 </>;
}
