import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { Button, T } from './ui';
export default function PhotoPicker({ onAdd }: { onAdd: (uri: string, name: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  return <View style={{ gap: 12 }}>
    <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose a photo" style={{ display: 'none' }} onChange={e => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 1500000) { setError('Choose a JPG, PNG, or WebP photo under 1.5 MB.'); e.target.value = ''; return; }
      const reader = new FileReader();
      reader.onload = () => { setError(''); onAdd(String(reader.result), file.name); };
      reader.onerror = () => setError('We could not open that photo. Please try another.');
      reader.readAsDataURL(file); e.target.value = '';
    }}/>
    <Button label="Choose photo" icon="camera" onPress={() => ref.current?.click()}/>
    {!!error && <T style={{ color: '#A12B25' }}>{error}</T>}
  </View>;
}
