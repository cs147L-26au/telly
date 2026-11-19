import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, ViewStyle, TextStyle, StyleProp } from 'react-native';
export const C = {
  bg: '#FAF6EC', paper: '#FFFFFF', ink: '#26261C', muted: '#6B6A5C', line: '#E2DCCB',
  green: '#1F5230', soft: '#E3EEE4', pressed: '#163D24', gold: '#B97A12',
  honeyText: '#7C540E', yellow: '#FBEFD5',
  // Warm sand for "from someone else" and summary panels, so chunks read apart from white cards.
  sand: '#F1EADA', clay: '#C0522F', clayText: '#9A3B1F', clayTint: '#F6E1DA',
};
export const HEADING = 'Figtree_700Bold';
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
// The one tile style for every "pick how to add something" row (Studio start, Add more, photo
// sources): white, dashed accent border, icon over label. `telly` is the honey variant for things
// Telly makes; `selected` and `dimmed` are for the web lift animation on Studio.
export function ChoiceTile({label,icon,onPress,telly=false,selected=false,dimmed=false,nativeID,accessibilityLabel}:{label:string;icon:keyof typeof icons|'spark';onPress:()=>void;telly?:boolean;selected?:boolean;dimmed?:boolean;nativeID?:string;accessibilityLabel?:string}){
  const color=telly?C.honeyText:C.green;
  return <Pressable nativeID={nativeID} accessibilityRole="button" accessibilityLabel={accessibilityLabel??label} onPress={onPress}
    style={({pressed})=>({flex:1,minHeight:92,borderRadius:16,borderWidth:1.5,borderStyle:selected?'solid':'dashed',borderColor:selected?C.green:telly?'#C9A04E':'#7FA488',
      backgroundColor:pressed||selected?(telly?C.yellow:C.soft):C.paper,alignItems:'center',justifyContent:'center',gap:9,paddingHorizontal:6,
      opacity:dimmed?0.45:1,transform:[{scale:pressed?0.97:1}]})}>
    {icon==='spark'?<T style={{fontSize:24,lineHeight:26,color}}>✦</T>:<Icon name={icon} size={26} color={color}/>}
    <T style={{color,fontWeight:'600',fontSize:15,textAlign:'center'}}>{label}</T>
  </Pressable>;
}
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) { return <View style={[s.card, style]}>{children}</View>; }
export function Button({ label, onPress, secondary = false, destructive = false, icon, disabled = false }: { label: string; onPress: () => void; secondary?: boolean; destructive?: boolean; icon?: keyof typeof icons; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={({ pressed }) => [s.button, secondary && s.secondary, destructive && { backgroundColor: C.clayText }, disabled && { opacity: 0.4 }, pressed && { opacity: 0.75 }]}>
    {icon && <Icon name={icon} color={secondary ? C.green : '#FFF'} />}
    <T style={{ fontWeight: '600', color: secondary ? C.green : '#FFF' }}>{label}</T>
  </Pressable>;
}
// One segmented control for Studio (Create / All posts) and Inbox (Inbox / Sent).
export function Segmented({ options, selected, onSelect }: { options: { label: string; accessibilityLabel?: string }[]; selected: number; onSelect: (index: number) => void }) {
  return <View style={{ flexDirection: 'row', marginTop: 4, marginBottom: 4, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 4 }}>
    {options.map((option, i) => <Pressable key={option.label} accessibilityRole="tab" accessibilityLabel={option.accessibilityLabel || option.label} accessibilityState={{ selected: selected === i }} onPress={() => onSelect(i)} style={{ flex: 1, alignItems: 'center', padding: 10 }}>
      {/* The highlight is its own layer so it can slide between options on web. */}
      <View nativeID={selected === i ? 'telly-seg' : undefined} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: selected === i ? C.soft : 'transparent', borderRadius: 9 }}/>
      <T style={{ color: selected === i ? C.green : C.muted, fontWeight: selected === i ? '600' : '400' }}>{option.label}</T>
    </Pressable>)}
  </View>;
}
// Low-emphasis action: plain text in the accent color, no underline, full-size tap target.
export function Link({ label, onPress, destructive=false }: { label: string; onPress: () => void; destructive?:boolean }) { return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={({pressed})=>[s.link,pressed&&{opacity:0.6}]}><T style={{ color: destructive ? C.clayText : C.green, fontWeight: '600' }}>{label}</T></Pressable>; }
export const s = StyleSheet.create({
  text: { color: C.ink, fontSize: 16, lineHeight: 23 },
  // Headings use Figtree Bold, loaded in app/_layout. The weight lives in the font file, so fontWeight
  // stays 400 (a bold weight would make the browser fake-bold it again). Studio, Inbox and Stall
  // use <TabTitle> (components/Brand), which adds the leaf.
  title: { fontFamily: HEADING, fontSize: 29, lineHeight: 36, fontWeight: '400', letterSpacing: -0.5 },
  h2: { fontFamily: HEADING, fontSize: 21, lineHeight: 28, fontWeight: '400', letterSpacing: -0.2 },
  section: { fontFamily: HEADING, fontSize: 17, lineHeight: 24, fontWeight: '400' },
  h3: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  muted: { color: C.muted, fontSize: 14, lineHeight: 21 },
  card: { boxShadow: '0px 3px 9px rgba(67, 49, 21, 0.07)', backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 18 },
  button: { minHeight: 49, borderRadius: 12, backgroundColor: C.green, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 12 },
  secondary: { backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.green },
  link: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.green, borderRadius: 12, padding: 16, color: C.ink, fontSize: 16, lineHeight: 24, textAlignVertical: 'top', minHeight: 150 },
});
