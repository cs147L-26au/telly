import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, ViewStyle, TextStyle, StyleProp } from 'react-native';
export const C = {
  bg: '#FAF6EC', paper: '#FFFFFF', ink: '#26261C', muted: '#6B6A5C', line: '#E2DCCB',
  green: '#1F5230', soft: '#E3EEE4', pressed: '#163D24', gold: '#B97A12',
  honeyText: '#7C540E', yellow: '#FBEFD5', clay: '#C0522F', clayText: '#9A3B1F', clayTint: '#F6E1DA',
};
export const icons = {
  sun: require('../../assets/ui/sun.png'), mail: require('../../assets/ui/mail.png'), home: require('../../assets/ui/home.png'),
  mic: require('../../assets/ui/mic.png'), camera: require('../../assets/ui/camera.png'), type: require('../../assets/ui/type.png'),
  image: require('../../assets/ui/image.png'), clock: require('../../assets/ui/clock.png'), pin: require('../../assets/ui/pin.png'),
  edit: require('../../assets/ui/edit.png'), send: require('../../assets/ui/send.png'), calendar: require('../../assets/ui/calendar.png'),
  link: require('../../assets/ui/link.png'), people: require('../../assets/ui/people.png'),
};
export function Icon({ name, size = 24, color = C.ink }: { name: keyof typeof icons; size?: number; color?: string }) {
  return <Image source={icons[name]} style={{ width: size, height: size, tintColor: color }} />;
}
export function T({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) { return <Text style={[s.text, style]}>{children}</Text>; }
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) { return <View style={[s.card, style]}>{children}</View>; }
export function Button({ label, onPress, secondary = false, icon, disabled = false }: { label: string; onPress: () => void; secondary?: boolean; icon?: keyof typeof icons; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={({ pressed }) => [s.button, secondary && s.secondary, disabled && { opacity: 0.4 }, pressed && { opacity: 0.75 }]}>
    {icon && <Icon name={icon} color={secondary ? C.green : '#FFF'} />}
    <T style={{ fontWeight: '600', color: secondary ? C.green : '#FFF' }}>{label}</T>
  </Pressable>;
}
export function Link({ label, onPress, destructive=false }: { label: string; onPress: () => void; destructive?:boolean }) { return <Pressable accessibilityRole="button" onPress={onPress} style={s.link}><T style={{ color: destructive ? C.clayText : C.green, textDecorationLine: 'underline', fontWeight: '600' }}>{label}</T></Pressable>; }
export const s = StyleSheet.create({
  text: { color: C.ink, fontSize: 16, lineHeight: 23 },
  title: { fontSize: 29, lineHeight: 36, fontWeight: '700', letterSpacing: -0.6 },
  h2: { fontSize: 21, lineHeight: 28, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  muted: { color: C.muted, fontSize: 14, lineHeight: 21 },
  card: { boxShadow: '0px 3px 9px rgba(67, 49, 21, 0.07)', backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 18 },
  button: { minHeight: 49, borderRadius: 12, backgroundColor: C.green, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 12 },
  secondary: { backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.green },
  link: { minHeight: 48, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.green, borderRadius: 12, padding: 16, color: C.ink, fontSize: 16, lineHeight: 24, textAlignVertical: 'top', minHeight: 150 },
});
