import React from 'react';
import {Modal,View} from 'react-native';
import {Button,Card,s,T} from './ui';

export default function DeleteDraftDialog({title,cancel,remove}:{title:string;cancel:()=>void;remove:()=>void}){
  return <Modal transparent visible animationType="fade" onRequestClose={cancel}>
    <View style={{flex:1,justifyContent:'center',padding:24,backgroundColor:'#26261c70'}}>
      <Card style={{gap:10}}>
        <T style={s.h2}>Delete this draft?</T>
        <T>“{title}” will be removed from All posts.</T>
        <Button secondary label="Keep draft" onPress={cancel}/>
        <Button destructive label="Delete draft" onPress={remove}/>
      </Card>
    </View>
  </Modal>;
}
