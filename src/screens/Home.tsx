import {photoSource} from '../components/PhotoLibrary';
import React from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Platform, Pressable, View } from 'react-native';
import {useRef,useState} from 'react';
import { Button, C, Card, ChoiceTile, Icon, Link, Segmented, s, T } from '../components/ui';
import { SAMPLE_CAPTION, formatTime, liveChannels, type Post, type Message, type Farm, type Channel } from '../model/prototype';
import {ReplyArrival} from '../components/ReplyArrival';
import {morphFrom,viewTransitionsOn} from '../lib/viewTransition';

import {StudioUpcoming} from './StudioUpcoming';
import {TabTitle} from '../components/Brand';
import {Highlight} from '../components/Highlight';
export type Tab = 'Studio' | 'Inbox' | 'Stall';
export function Today({ manage, setManage, open, posts, openCalendar, selectPost, highlight }: {
  manage: boolean; setManage: (v: boolean) => void; open: (screen: string) => void;
  openCalendar:()=>void; posts: Post[]; selectPost: (post: Post) => void; highlight?: string|null;
}) {
  const createMotion=useRef(new Animated.Value(0)).current;
  // The tapped tile stays highlighted while the card lifts toward the editor; the others fade back.
  const [chosen,setChosen]=useState<'talk'|'photo'|'type'|null>(null);
  // Posted is history, so it starts folded away under Scheduled.
  const [showPosted,setShowPosted]=useState(false);
  const selectStart=(kind:'talk'|'photo'|'type')=>{
    if(chosen)return;
    // Web: the tile itself morphs into the method pill on the next screen.
    // Native slides the next screen in; web morphs the tile into the method pill.
    if(viewTransitionsOn()||Platform.OS!=='web'){morphFrom('start-'+kind);open(kind);return;}
    setChosen(kind);
    const reduced=Platform.OS==='web'?Promise.resolve(window.matchMedia('(prefers-reduced-motion: reduce)').matches):AccessibilityInfo.isReduceMotionEnabled();
    let done=false;
    const proceed=()=>{if(done)return;done=true;createMotion.setValue(0);setChosen(null);open(kind);};
    reduced.then(skip=>{
      if(skip){proceed();return;}
      Animated.timing(createMotion,{toValue:1,duration:240,easing:Easing.inOut(Easing.cubic),useNativeDriver:Platform.OS!=='web'}).start(proceed);
      // Navigate even if animation frames are paused (background tab), so the tap is never lost.
      setTimeout(proceed,320);
    });
  };

  return <>
    <View style={[s.row,{justifyContent:'space-between'}]}><TabTitle word="studio"/>
      <Pressable accessibilityRole="button" accessibilityLabel="This week" onPress={openCalendar} style={[s.row,{minHeight:48,paddingHorizontal:12,gap:7,borderRadius:12,backgroundColor:C.soft}]}>
        <Icon name="calendar" size={18} color={C.green}/><T style={{color:C.green,fontWeight:'600'}}>This week</T>
      </Pressable></View>
    <Segmented options={[{label:'Create'},{label:'All posts'}]} selected={manage?1:0} onSelect={i=>setManage(i===1)}/>
    {!manage ? <>
      <Animated.View style={{transform:[{translateY:createMotion.interpolate({inputRange:[0,1],outputRange:[0,-42]})},{scale:createMotion.interpolate({inputRange:[0,1],outputRange:[1,0.97]})}],opacity:createMotion.interpolate({inputRange:[0,0.75,1],outputRange:[1,1,0.94]})}}><Card style={{ padding: 16 }}><T style={s.h2}>What's special this week?</T>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          {(['Talk', 'Photo', 'Type'] as const).map((label, i) => {
            const kind=label.toLowerCase() as 'talk'|'photo'|'type', active=chosen===kind;
            return <ChoiceTile key={label} nativeID={'start-'+kind} label={label} icon={(['mic', 'camera', 'type'] as const)[i]} onPress={() => selectStart(kind)} selected={active} dimmed={!!chosen&&!active}/>;
          })}
        </View>
      </Card></Animated.View>
      <StudioUpcoming posts={posts} open={selectPost}/>
    </> : <>
      {(['failed', 'draft', 'scheduled', 'posted'] as const).map(status => {
        const items = posts.filter(p => p.status === status);
        if (!items.length) return null;
        const folded = status==='posted' && !showPosted;
        return <View key={status} style={{gap:8,marginBottom:16}}>
          {status==='posted'
            ?<Pressable accessibilityRole="button" accessibilityLabel={'Posted, '+items.length+(items.length===1?' post':' posts')} accessibilityState={{expanded:!folded}} onPress={()=>setShowPosted(!showPosted)}
              style={({pressed})=>[s.row,{gap:8,minHeight:44,opacity:pressed?0.6:1}]}>
              <T style={s.h2}>Posted</T>
              <View style={{backgroundColor:C.soft,borderRadius:10,paddingHorizontal:8,paddingVertical:1}}><T style={{fontSize:13,color:C.green,fontWeight:'600'}}>{items.length}</T></View>
              <T style={{marginLeft:'auto',color:C.green,fontWeight:'600',fontSize:14}}>{folded?'Show ▾':'Hide ▴'}</T>
            </Pressable>
            :<T style={[s.h2,status==='failed'&&{color:C.clayText}]}>{{draft:'Drafts',scheduled:'Scheduled',failed:'⚠ Needs attention'}[status]}</T>}
          {!folded&&items.map(post=>{
            const photo=post.media.find(item=>item.kind==='photo'&&item.uri);
            const isSampleDraft=status==='draft'&&post.id==='wildflower'&&post.caption===SAMPLE_CAPTION;
            const tint=status==='failed'?C.clayTint:isSampleDraft?C.yellow:status==='posted'?C.soft:C.bg;
            const color=status==='failed'?C.clayText:isSampleDraft?C.honeyText:status==='posted'?C.green:C.muted;
            const added=post.media.length?post.media.length+' item'+(post.media.length>1?'s':'')+' added':'';
            const detail=post.scheduledAt&&status==='scheduled'?formatTime(post.scheduledAt):status==='draft'?(post.caption?'Caption ready':'No caption yet')+(added?' · '+added:''):status==='posted'?(liveChannels(post).join(' · ')||'Deleted from every account'):post.channels.join(' · ');
            const fresh=post.id===highlight;
            return <Highlight key={post.id} active={fresh}><Pressable accessibilityRole="button" accessibilityLabel={post.title} onPress={()=>selectPost(post)}>
              <Card style={{padding:14}}><View style={s.row}>
                {photo?<Image source={photoSource(photo.uri)} accessibilityLabel={photo.text} style={{width:48,height:52,borderRadius:10}}/>:
                  <View style={{width:48,height:52,borderRadius:10,backgroundColor:tint,justifyContent:'center',alignItems:'center'}}>
                    {isSampleDraft||status==='failed'?<T style={{fontSize:22,color}}>{isSampleDraft?'✦':'!'}</T>:
                      <Icon name={status==='scheduled'?'clock':status==='posted'?'send':'edit'} color={color}/>}
                  </View>}
                <View style={{flex:1,gap:3}}><T style={s.h3}>{post.title}</T>
                  {isSampleDraft&&<T style={{color:C.honeyText,fontSize:13}}>Telly’s draft</T>}
                  {fresh?<T style={{color:C.green,fontSize:14,fontWeight:'600'}}>✓ Just saved</T>:!!detail&&<T style={s.muted}>{detail}</T>}
                </View><T style={{color:C.green,fontSize:24}}>›</T>
              </View></Card>
            </Pressable></Highlight>;
          })}
        </View>;
      })}
      {!posts.length && <Card><T>No posts yet.</T></Card>}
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
  return <><TabTitle word="inbox"/><Segmented options={['Inbox','Sent'].map((label,i)=>({label:label+' ('+messages.filter(m=>Boolean(m.reply)===Boolean(i)).length+')',accessibilityLabel:label+' messages'}))} selected={sent?1:0} onSelect={i=>setSent(i===1)}/>
  {visible.length===0&&<T>{sent?'No sent replies yet.':'All caught up.'}</T>}
  {visible.map(m=><ReplyArrival key={m.id} active={sent&&m.id===arrival}><Card><T style={s.muted}>@{m.name} · {m.platform} · {m.time}</T><T style={[s.h3,{marginVertical:10}]}>{m.question}</T>{sent?<View style={{backgroundColor:C.soft,borderRadius:12,padding:12}}><T style={{fontSize:13,color:C.green}}>✓ Sent</T><T>{m.reply}</T><View style={s.row}><Link label="Edit reply" onPress={()=>manageReply(m,false)}/><Link label="Delete reply" destructive onPress={()=>manageReply(m,true)}/></View></View>:<Button secondary label={'Reply to '+m.name} onPress={()=>review(m,true)}/>}</Card></ReplyArrival>)}</>;
}
export function Stall({ open, accounts, marketCount, farm, memberCount }: { open: (screen: string) => void; accounts: Channel[]; farm:Farm; memberCount:number; marketCount:number }) {
  return <><View style={{marginBottom:4}}><TabTitle word="stall"/></View><Pressable accessibilityRole="button" accessibilityLabel="Edit farm profile" onPress={()=>open("profile")}><Card><View style={s.row}><Image source={photoSource(farm.photo||'demo:calave')} accessibilityLabel="Farm stall" style={{width:64,height:64,borderRadius:14}}/><View style={{ flex: 1 }}><T style={s.h3}>{farm.name}</T><T style={{ ...s.muted, fontSize: 12 }}>{[farm.description,farm.location].filter(Boolean).join(" · ")}</T></View><Icon name="edit" color={C.green}/></View></Card></Pressable><Card style={{ marginTop: 20, padding: 0 }}>{[['calendar', 'Market days', marketCount+(marketCount===1?' market':' markets'), 'markets'], ['link', 'Connected accounts', `${accounts.length} connected`, 'accounts'], ['people', 'Team', memberCount+(memberCount===1?' person':' people'), 'team']].map(([icon, title, detail, screen], i) => <Pressable key={title} accessibilityRole="button" onPress={() => open(screen)} style={[s.row, { padding: 16, borderBottomWidth: i < 2 ? 1 : 0, borderColor: C.line, minHeight: 72 }]}><Icon name={icon as 'calendar'} /><T style={{ ...s.h3, flex: 1, fontSize: 15 }}>{title}</T><T style={{ ...s.muted, fontSize: 12 }}>{detail}</T><T style={{ fontSize: 26, color: C.muted }}>›</T></Pressable>)}</Card></>;
}
