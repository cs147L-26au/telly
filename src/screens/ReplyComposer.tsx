import React,{useState} from 'react';
import {Pressable,TextInput,View} from 'react-native';
import {C,s,T} from '../components/ui';
import {Message} from '../model/prototype';

type Props={message:Message;reply:string;change:(v:string)=>void;saved:string[];save:()=>void;suggesting:boolean;suggestionError?:string;isGenerated?:boolean};
export function ReplyComposer({message,reply,change,saved,save,suggesting,suggestionError,isGenerated=false}:Props){
  const [expanded,setExpanded]=useState(false),[focused,setFocused]=useState(false);
  const alreadySaved=saved.includes(reply.trim());
  const canSave=Boolean(reply.trim())&&!alreadySaved;
  return <>
    <View style={{backgroundColor:C.yellow,borderRadius:12,padding:14,gap:8}}>
      <T style={{color:C.honeyText,fontSize:13,fontWeight:'600'}}>{isGenerated?'✦ Telly’s suggestion':'Suggested reply'}</T>
      {suggesting&&<T style={{color:C.muted,fontSize:14}}>Refreshing this suggestion…</T>}
      {message.suggestion?<T>{message.suggestion}</T>:<T style={{color:C.muted}}>Write a reply below.</T>}
      {!!message.suggestion&&<Pressable accessibilityRole="button" accessibilityLabel="Use suggested reply" disabled={suggesting} onPress={()=>change(message.suggestion)} style={({pressed})=>({alignSelf:'flex-start',minHeight:46,justifyContent:'center',paddingHorizontal:16,borderRadius:10,backgroundColor:pressed?C.soft:C.paper,borderWidth:1.5,borderColor:C.green,opacity:suggesting?0.55:1})}>
        <T style={{fontWeight:'600',color:C.green}}>Use suggested reply</T>
      </Pressable>}
      {!!suggestionError&&<T style={{color:C.clayText}}>⚠ {suggestionError}</T>}
    </View>
    {/* Your part: a sage panel holding the reply box and Save for reuse. */}
    <View style={{backgroundColor:C.soft,borderRadius:16,padding:14,gap:10}}>
      <T style={[s.h3,{color:C.green}]}>Your reply</T>
      <TextInput accessibilityLabel="Your reply" multiline value={reply} onChangeText={change} placeholder={'Write to @'+message.name+'…'} placeholderTextColor={C.muted} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} style={[s.input,{minHeight:108,borderColor:focused?C.green:C.line}]}/>
      <Pressable accessibilityRole="button" accessibilityLabel="Save for reuse" accessibilityState={{disabled:!canSave}} disabled={!canSave} onPress={save} style={({pressed})=>({alignSelf:'flex-start',borderRadius:10,minHeight:46,justifyContent:'center',paddingHorizontal:16,backgroundColor:canSave?C.soft:C.sand,borderWidth:1,borderColor:canSave?C.green:C.line,opacity:pressed?0.78:1,transform:[{scale:pressed?0.98:1}]})}>
        <T style={{fontWeight:'600',color:canSave?C.green:C.muted}}>{alreadySaved?'✓ Saved for reuse':'Save for reuse'}</T>
      </Pressable>
    </View>
    {!!saved.length&&<View style={{borderTopWidth:1,borderColor:C.line}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Saved replies" accessibilityState={{expanded}} onPress={()=>setExpanded(!expanded)} style={[s.row,{justifyContent:'space-between',minHeight:48}]}><T style={s.h3}>Saved replies ({saved.length})</T><T style={{color:C.green}}>{expanded?'−':'+'}</T></Pressable>
      {expanded&&<View style={{gap:8}}>
        {saved.map(text=><View key={text} style={{padding:12,gap:8,borderRadius:12,backgroundColor:C.paper,borderWidth:1,borderColor:C.line}}>
          <T>{text}</T>
          <Pressable accessibilityRole="button" accessibilityLabel={'Use: '+text}
            onPress={()=>{change(text);setExpanded(false);}}
            style={({pressed})=>({alignSelf:'flex-end',minHeight:44,justifyContent:'center',paddingHorizontal:14,borderRadius:10,backgroundColor:pressed?C.green:C.soft})}>
            {({pressed})=><T style={{fontWeight:'600',fontSize:14,color:pressed?C.paper:C.green}}>Use reply</T>}
          </Pressable>
        </View>)}
      </View>}
    </View>}
  </>;
}
