import React from 'react';
import { View } from 'react-native';
import { C, T } from './ui';
export default function ScheduleFields({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const d=new Date(value); const local = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  return <View style={{gap:10}}><T>Choose a date and time</T><input type="datetime-local" aria-label="Schedule date and time" value={local} onChange={e=>{if(e.target.value){const next=new Date(e.target.value);if(!Number.isNaN(next.getTime()))onChange(next.toISOString());}}} style={{width:'100%',boxSizing:'border-box',padding:14,minHeight:50,fontSize:16,color:C.ink,background:C.paper,border:`1px solid ${C.green}`,borderRadius:10}}/><T style={{fontSize:13,color:C.muted}}>Your device's local time ({Intl.DateTimeFormat().resolvedOptions().timeZone})</T></View>;
}
