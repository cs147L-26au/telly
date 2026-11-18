import React from 'react';
import {Modal,Pressable,View} from 'react-native';
import {Button,C,Card,T,s} from './ui';
export default function StoryHelp({voice,close}:{voice:boolean;close:()=>void}){
 return <Modal transparent visible onRequestClose={close}><View style={{flex:1,justifyContent:'center',alignItems:'center',padding:20,backgroundColor:'#26261c66'}}>
 <Pressable accessibilityLabel="Dismiss help" onPress={close} style={{position:'absolute',inset:0}}/>
 <Card style={{width:'100%',maxWidth:340,gap:12}}><T style={s.h2}>{voice?'About dictation':'How your post works'}</T>
 <T>{voice?'Dictate into the transcript, then stop and edit the words before adding it. Only text is added to your post draft.':'Add any mix of notes, transcripts, and photos to your post draft. Photos appear in the post. Notes and transcripts are just for you until you choose “Use notes as caption” or write your own caption.'}</T><Button label="Close help" onPress={close}/></Card></View></Modal>;
}
