import React from 'react';
import {T,s} from './ui';
export type DictationProps={append:(text:string)=>void;onActive:(active:boolean)=>void};
export default function Dictation(_:DictationProps){
  return <T style={s.muted}>Tap the transcript and use keyboard dictation, or type your story.</T>;
}
