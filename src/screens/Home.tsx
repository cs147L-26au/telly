import {photoSource} from '../components/PhotoLibrary';
import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { Button, C, Card, Icon, Link, s, T } from '../components/ui';
import { SAMPLE_CAPTION, formatTime, type Post, type Message, type Farm, type Channel } from '../model/prototype';
import {ReplyArrival} from '../components/ReplyArrival';

import {StudioUpcoming} from './StudioUpcoming';
export type Tab = 'Studio' | 'Inbox' | 'Stall';
export function Today({ manage, setManage, open, posts, openCalendar, selectPost }: {
  manage: boolean; setManage: (v: boolean) => void; open: (screen: string) => void;
  openCalendar:()=>void; posts: Post[]; selectPost: (post: Post) => void;
}) {

  return <>
    <View style={[s.row,{justifyContent:'space-between'}]}><T style={s.title}>Studio</T>
      <Pressable accessibilityRole="button" accessibilityLabel="This week" onPress={openCalendar} style={[s.row,{minHeight:48,paddingHorizontal:12,gap:7,borderRadius:12,backgroundColor:C.soft}]}>
        <Icon name="calendar" size={18} color={C.green}/><T style={{color:C.green,fontWeight:'600'}}>This week</T>
      </Pressable></View>
    <View style={{ flexDirection: 'row', marginTop: 4, marginBottom: 4, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 4 }}>
      {['Create', 'All posts'].map((label, i) => <Pressable key={label} accessibilityRole="tab" accessibilityState={{ selected: manage === !!i }} onPress={() => setManage(!!i)} style={{ flex: 1, alignItems: 'center', padding: 10, backgroundColor: manage === !!i ? C.soft : 'transparent', borderRadius: 9 }}><T style={{ color: manage === !!i ? C.green : C.muted }}>{label}</T></Pressable>)}
    </View>
    {!manage ? <>
      <Card style={{ padding: 20 }}><T style={[s.h2, { marginBottom: 10 }]}>What's special this week?</T><T style={{ color: C.muted }}>Choose how to start your post.</T>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: 0 }}>
          {(['Talk', 'Photo', 'Type'] as const).map((label, i) => <Pressable key={label} accessibilityRole="button" onPress={() => open(label.toLowerCase())} style={{ flex: 1, minHeight: 88, backgroundColor: C.soft, borderRadius: 16, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', gap: 14 }}><Icon name={(['mic', 'camera', 'type'] as const)[i]} size={29} color={C.green} /><T style={{ color: C.green, fontWeight: '600' }}>{label}</T></Pressable>)}
        </View>
      </Card>
      <StudioUpcoming posts={posts} open={selectPost}/>
    </> : <>
      {(['draft', 'scheduled', 'posted', 'failed'] as const).map(status => {
        const items = posts.filter(p => p.status === status);
        if (!items.length) return null;
        return <View key={status} style={{gap:8,marginBottom:16}}>
          <T style={s.h2}>{{draft:'Drafts',scheduled:'Scheduled',posted:'Posted',failed:'Needs attention'}[status]}</T>
          {items.map(post=>{
            const photo=post.media.find(item=>item.kind==='photo'&&item.uri);
            const isSampleDraft=post.id==='wildflower'&&post.caption===SAMPLE_CAPTION;
            const tint=status==='failed'?C.clayTint:isSampleDraft?C.yellow:status==='posted'?C.soft:C.bg;
            const color=status==='failed'?C.clayText:isSampleDraft?C.honeyText:status==='posted'?C.green:C.muted;
            const detail=post.scheduledAt&&status==='scheduled'?formatTime(post.scheduledAt):post.channels.join(' · ');
            return <Pressable key={post.id} accessibilityRole="button" accessibilityLabel={post.title} onPress={()=>selectPost(post)}>
              <Card style={{padding:14}}><View style={s.row}>
                {photo?<Image source={photoSource(photo.uri)} accessibilityLabel={photo.text} style={{width:48,height:52,borderRadius:10}}/>:
                  <View style={{width:48,height:52,borderRadius:10,backgroundColor:tint,justifyContent:'center',alignItems:'center'}}>
                    {isSampleDraft||status==='failed'?<T style={{fontSize:22,color}}>{isSampleDraft?'✦':'!'}</T>:
                      <Icon name={status==='scheduled'?'clock':status==='posted'?'send':'edit'} color={color}/>}
                  </View>}
                <View style={{flex:1,gap:3}}><T style={s.h3}>{post.title}</T>
                  {isSampleDraft&&<T style={{color:C.honeyText,fontSize:13}}>Telly’s draft</T>}
                  {!!detail&&<T style={s.muted}>{detail}</T>}
                </View><T style={{color:C.green,fontSize:24}}>›</T>
              </View></Card>
            </Pressable>;
          })}
        </View>;
      })}
      {!posts.length && <Card><T>No posts yet. Create a story to get started.</T></Card>}
    </>}
  </>;
}
type InboxProps = {
  messages:Message[]; review:(m:Message,own:boolean)=>void;
  sent:boolean; setSent:(sent:boolean)=>void; arrival:string|null;
  manageReply:(m:Message,remove:boolean)=>void;
};
export function Inbox({ messages,review,sent,setSent,arrival,manageReply }:InboxProps) {
  const visible=messages.filter(m=>Boolean(m.reply)===sent);
  return <><T style={s.title}>Inbox</T><View style={{flexDirection:'row',gap:6}}>{['Inbox','Sent'].map((label,i)=><Pressable key={label} accessibilityRole="tab" accessibilityLabel={label+' messages'} accessibilityState={{selected:sent===Boolean(i)}} onPress={()=>setSent(Boolean(i))} style={{padding:12,backgroundColor:sent===Boolean(i)?C.soft:C.paper,borderRadius:10}}><T>{label} ({messages.filter(m=>Boolean(m.reply)===Boolean(i)).length})</T></Pressable>)}</View>
  {visible.length===0&&<T>{sent?'No sent replies yet.':'All caught up.'}</T>}
  {visible.map(m=><ReplyArrival key={m.id} active={sent&&m.id===arrival}><Card><T style={s.muted}>@{m.name} · {m.platform} · {m.time}</T><T style={[s.h3,{marginVertical:10}]}>{m.question}</T>{sent?<View style={{backgroundColor:C.soft,borderRadius:12,padding:12}}><T style={{fontSize:13,color:C.green}}>✓ Sent in demo</T><T>{m.reply}</T><View style={s.row}><Link label="Edit reply" onPress={()=>manageReply(m,false)}/><Link label="Delete reply" destructive onPress={()=>manageReply(m,true)}/></View></View>:<Button secondary label={'Reply to '+m.name} onPress={()=>review(m,true)}/>}</Card></ReplyArrival>)}</>;
}
export function Stall({ open, accounts, marketCount, farm, memberCount }: { open: (screen: string) => void; accounts: Channel[]; farm:Farm; memberCount:number; marketCount:number }) {
  return <><T style={s.title}>Stall</T><T style={[s.muted, { marginBottom: 20 }]}>Your stall, accounts, and helpers</T><Pressable accessibilityRole="button" accessibilityLabel="Edit farm profile" onPress={()=>open("profile")}><Card><View style={s.row}><Image source={photoSource('demo:calave')} accessibilityLabel="Farm stall" style={{width:64,height:64,borderRadius:14}}/><View style={{ flex: 1 }}><T style={s.h3}>{farm.name}</T><T style={{ ...s.muted, fontSize: 12 }}>{[farm.description,farm.location].filter(Boolean).join(" · ")}</T></View><Icon name="edit" color={C.green}/></View></Card></Pressable><Card style={{ marginTop: 20, padding: 0 }}>{[['calendar', 'Market days', marketCount+' markets', 'markets'], ['link', 'Connected accounts', `${accounts.length} connected`, 'accounts'], ['people', 'Team', memberCount+' people', 'team']].map(([icon, title, detail, screen], i) => <Pressable key={title} accessibilityRole="button" onPress={() => open(screen)} style={[s.row, { padding: 16, borderBottomWidth: i < 2 ? 1 : 0, borderColor: C.line, minHeight: 72 }]}><Icon name={icon as 'calendar'} /><T style={{ ...s.h3, flex: 1, fontSize: 15 }}>{title}</T><T style={{ ...s.muted, fontSize: 12 }}>{detail}</T><T style={{ fontSize: 26, color: C.muted }}>›</T></Pressable>)}</Card></>;
}
