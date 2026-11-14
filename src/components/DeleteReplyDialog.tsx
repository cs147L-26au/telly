import React from 'react';
import {Modal,View} from 'react-native';
import {Button,C,Card,Link,s,T} from './ui';
export default function DeleteReplyDialog({recipient,cancel,remove}:{recipient:string;cancel:()=>void;remove:()=>void}){
  return <Modal transparent visible onRequestClose={cancel}><View style={{flex:1,justifyContent:'center',padding:24,backgroundColor:'#26261c70'}}><Card><T style={s.h2}>Delete reply to @{recipient}?</T><T>Their question will return to Inbox.</T><Button secondary label="Keep reply" onPress={cancel}/><Link destructive label="Delete reply" onPress={remove}/></Card></View></Modal>;
}
