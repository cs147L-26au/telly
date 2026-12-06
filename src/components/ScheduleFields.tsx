import React, { useState } from 'react';
import { Modal, Platform, Pressable, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, C, Icon, s, T } from './ui';

type PickerMode = 'date' | 'time';

function combineDateAndTime(base: Date, picked: Date, mode: PickerMode) {
  const next = new Date(base);
  if (mode === 'date') next.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
  else next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
  return next;
}

export default function ScheduleFields({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const selected = new Date(value);
  const [picker, setPicker] = useState<PickerMode | null>(null);
  const [pickerValue, setPickerValue] = useState(selected);
  const minimumDate = new Date();
  minimumDate.setHours(0, 0, 0, 0);

  const openPicker = (mode: PickerMode) => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: selected,
        mode,
        display: mode === 'date' ? 'calendar' : 'clock',
        is24Hour: false,
        minuteInterval: 5,
        minimumDate: mode === 'date' ? minimumDate : undefined,
        onChange: (event, picked) => {
          if (event.type === 'set' && picked) onChange(combineDateAndTime(selected, picked, mode).toISOString());
        },
      });
      return;
    }
    setPickerValue(selected);
    setPicker(mode);
  };

  const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(selected);
  const timeLabel = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(selected);

  const option = (mode: PickerMode, label: string, text: string, icon: 'calendar' | 'clock') => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${text}. Choose ${mode}.`}
      onPress={() => openPicker(mode)}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 78,
        padding: 12,
        gap: 5,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: pressed ? C.green : C.line,
        backgroundColor: pressed ? C.soft : C.paper,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <Icon name={icon} size={17} color={C.green} />
        <T style={s.muted}>{label}</T>
      </View>
      <T style={{ fontWeight: '600', color: C.green }}>{text}</T>
    </Pressable>
  );

  return <View style={{ gap: 8 }}>
    <T style={s.h3}>Choose a date and time</T>
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {option('date', 'Date', dateLabel, 'calendar')}
      {option('time', 'Time', timeLabel, 'clock')}
    </View>

    {Platform.OS === 'ios' && picker && <Modal transparent visible animationType="slide" onRequestClose={() => setPicker(null)}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#26261C66' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close date and time picker" onPress={() => setPicker(null)} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
        <SafeAreaView edges={['bottom']} style={{ alignItems: 'center' }}>
          <View style={[s.card, { width: '100%', maxWidth: 460, gap: 10, padding: 16 }]}>
            <T style={s.h2}>{picker === 'date' ? 'Choose a date' : 'Choose a time'}</T>
            <DateTimePicker
              value={pickerValue}
              mode={picker}
              display={picker === 'date' ? 'inline' : 'spinner'}
              accentColor={C.green}
              minuteInterval={5}
              minimumDate={picker === 'date' ? minimumDate : undefined}
              onChange={(event, picked) => {
                if (event.type === 'set' && picked) setPickerValue(combineDateAndTime(pickerValue, picked, picker));
              }}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Button secondary label="Cancel" onPress={() => setPicker(null)} /></View>
              <View style={{ flex: 1 }}><Button label={picker === 'date' ? 'Use date' : 'Use time'} onPress={() => {
                onChange(combineDateAndTime(selected, pickerValue, picker).toISOString());
                setPicker(null);
              }} /></View>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>}
  </View>;
}
