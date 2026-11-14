import React,{useEffect,useRef,useState} from 'react';
import {View} from 'react-native';
import {Button,T,s} from './ui';
import type {DictationProps} from './Dictation';
type Result={isFinal:boolean;0:{transcript:string}};
type Recognition={
  lang:string; continuous:boolean; interimResults:boolean;
  onresult:((event:{resultIndex:number;results:ArrayLike<Result>})=>void)|null;
  onerror:((event:{error:string})=>void)|null; onend:(()=>void)|null;
  start():void;stop():void;abort():void;
};
type SpeechWindow=Window & {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
const errors:Record<string,string>={
  'not-allowed':'Microphone access was denied. Allow it in your browser or type below.',
  'audio-capture':'No microphone was available. Check your input device or type below.',
  'no-speech':'No speech detected. Try again or type below.',
  network:'The speech service could not connect. Try again or use keyboard dictation.',
};
export default function Dictation({append,onActive}:DictationProps){
  const ref=useRef<Recognition|null>(null);
  const [active,setActive]=useState(false),[partial,setPartial]=useState(''),[error,setError]=useState('');
  const w=typeof window==='undefined'?undefined:window as SpeechWindow;
  const Engine=w?.SpeechRecognition||w?.webkitSpeechRecognition;
  useEffect(()=>()=>{const r=ref.current;if(r){r.onresult=r.onerror=r.onend=null;r.abort();ref.current=null;}onActive(false);},[onActive]);
  function start(){
    if(!Engine||ref.current)return;
    const r=new Engine();ref.current=r;
    r.lang=navigator.language||'en-US';r.continuous=true;r.interimResults=true;
    const committed=new Set<number>();
    r.onresult=event=>{
      const pending:string[]=[];
      for(let i=event.resultIndex;i<event.results.length;i++){
        const result=event.results[i],words=result[0].transcript.trim();
        if(result.isFinal&&!committed.has(i)){committed.add(i);if(words)append(words);}
        if(!result.isFinal)pending.push(words);
      }
      setPartial(pending.join(' '));
    };
    r.onend=()=>{ref.current=null;setActive(false);onActive(false);setPartial('');};
    r.onerror=e=>{setError(errors[e.error]||'Dictation stopped. Try again or type below.');};
    try{setError('');setActive(true);onActive(true);r.start();}
    catch{r.onend();setError('Dictation could not start. Try keyboard dictation or type below.');}
  }
  return <View style={{gap:8}}>
    {Engine?<><Button icon="mic" secondary label={active?'Stop dictation':'Start dictation'} onPress={()=>active?ref.current?.stop():start()}/>
    <T style={s.muted}>{active?(partial||'Listening…'):'Your browser may send audio to its speech service. Telly saves only the text.'}</T></>:
    <T style={s.muted}>Tap the transcript and use keyboard dictation, Wispr Flow, or type below.</T>}
    {!!error&&<T>{error}</T>}
  </View>;
}
