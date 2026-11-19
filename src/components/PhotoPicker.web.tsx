import React, {useRef} from 'react';
import {SourceTile, type Picked} from './PhotoSources';

// One hidden file input serves both tiles: "Take photo" adds capture=environment so phones open
// the camera; desktops fall back to the file chooser.
export default function PhotoPicker({onPick,onGenerate}:{onPick:(picked:Picked)=>void;onGenerate?:()=>void}){
  const ref=useRef<HTMLInputElement>(null);
  const open=(camera:boolean)=>{
    const input=ref.current;if(!input)return;
    if(camera)input.setAttribute('capture','environment');else input.removeAttribute('capture');
    input.click();
  };
  return <>
    <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose a photo" style={{display:'none'}} onChange={e=>{
      const file=e.target.files?.[0];e.target.value='';
      if(!file)return;
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>1500000){onPick({error:'Choose a JPG, PNG, or WebP photo under 1.5 MB.'});return;}
      const reader=new FileReader();
      reader.onload=()=>onPick({uri:String(reader.result),name:file.name});
      reader.onerror=()=>onPick({error:'We couldn’t open that photo. Please try another.'});
      reader.readAsDataURL(file);
    }}/>
    <SourceTile label="Camera roll" icon="image" onPress={()=>open(false)}/>
    <SourceTile label="Take photo" icon="camera" onPress={()=>open(true)}/>
    {onGenerate&&<SourceTile label="Generate" icon="spark" telly onPress={onGenerate}/>}
  </>;
}
