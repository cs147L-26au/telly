import React from 'react';
import * as ImagePicker from 'expo-image-picker';
import {SourceTile, type Picked} from './PhotoSources';

async function pick(camera:boolean):Promise<Picked>{
  try{
    if(camera){
      const permission=await ImagePicker.requestCameraPermissionsAsync();
      if(!permission.granted)return {error:'Allow camera access in Settings to take a photo.'};
    }
    const result=camera?await ImagePicker.launchCameraAsync({quality:0.8})
      :await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],quality:0.8});
    if(result.canceled)return null;
    const asset=result.assets[0];
    return {uri:asset.uri,name:asset.fileName||(camera?'New photo':'Photo from your library')};
  }catch{
    return {error:camera?'The camera isn’t available on this device.':'We couldn’t open your photos.'};
  }
}
export default function PhotoPicker({onPick,onGenerate}:{onPick:(picked:Picked)=>void;onGenerate?:()=>void}){
  return <>
    <SourceTile label="Camera roll" icon="image" onPress={()=>pick(false).then(onPick)}/>
    <SourceTile label="Take photo" icon="camera" onPress={()=>pick(true).then(onPick)}/>
    {onGenerate&&<SourceTile label="Generate" icon="spark" telly onPress={onGenerate}/>}
  </>;
}
