import React from 'react';
export type DictationProps={append:(text:string)=>void;onActive:(active:boolean)=>void};
// Native: keyboard dictation works in the transcript field, so there's no separate control.
export default function Dictation(_:DictationProps){
  return null;
}
