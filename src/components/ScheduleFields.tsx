import React from 'react';
import { TextInput, View } from 'react-native';
import { s, T } from './ui';
export default function ScheduleFields({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <View style={{gap:12}}><T>Date and time (ISO format)</T><TextInput accessibilityLabel="Schedule date and time" defaultValue={value} onEndEditing={e=>{if(!Number.isNaN(new Date(e.nativeEvent.text).getTime()))onChange(new Date(e.nativeEvent.text).toISOString());}} style={[s.input,{minHeight:50}]}/></View>;
}
