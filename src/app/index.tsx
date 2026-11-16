import {Toast} from '../components/Toast';
import {SelectedStart} from '../components/SelectedStart';
import {StoryInputs} from '../screens/StoryInputs';
import {PhotoLibrary, photoSource} from '../components/PhotoLibrary';
import React, { useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, C, Card, Icon, Link, s, T } from '../components/ui';
import {ScreenTransition} from '../components/ScreenTransition';
import {ReviewPost} from '../screens/ReviewPost';
import {ReplyComposer} from '../screens/ReplyComposer';
import DeleteReplyDialog from '../components/DeleteReplyDialog';
import Dictation from '../components/Dictation';
import StoryHelp from '../components/StoryHelp';
import Progress from '../components/Progress';
import PhotoPicker from '../components/PhotoPicker';
import PostPreview from '../components/PostPreview';
import ScheduleFields from '../components/ScheduleFields';
import { Inbox, Stall, Tab, Today } from '../screens/Home';
import { usePrototype } from '../hooks/usePrototype';
import { CHANNELS, Channel, Medium, Post, Message, applyDeliveries, formatTime, freshPost, nextMarketDate, pendingChannels, validateShare, writeFromStory } from '../model/prototype';
import { publishDemo } from '../services/publishing';

import {Week} from '../screens/Week';
import {FarmForm,Team,AddMember} from '../screens/StallForms';
import PostDetails from '../screens/PostDetails';
import {MarketDays,AddMarket} from '../screens/MarketDays';
import {nextMarket,weekdays,marketTime} from '../model/markets';
const titles: Record<string,string> = {week:'This week',editReply:'Edit sent reply',story:'Your story',type:'Write a story note',talk:'Voice transcript',photo:'Story photo',help:'How your story works',write:'Write your caption',review:'Review post',edit:'Edit caption',share:'Choose destinations',timing:'When to share',schedule:'Schedule post',confirm:'Confirm sharing',result:'Post details',editScheduled:'Edit scheduled post',publishedView:'Shared post',accounts:'Connected accounts',connect:'Connect account',disconnect:'Disconnect account?',reply:'Compose reply',markets:'Market days',addMarket:'Add market day',team:'Team',member:'Add team member',profile:'Edit farm profile',deleteScheduled:'Delete scheduled post'};
const audience:Record<Channel,string>={Instagram:'Visual posts for followers',Facebook:'Updates for your local community',Newsletter:'Email for market subscribers',TikTok:'Short-form discovery feed'};
const account=(c:Channel)=>c==='Facebook' || c==='Newsletter' ? "Jenny’s Farm" : '@jennyshoney';
const mediumLabel={photo:'Photo',voice:'Voice transcript',note:'Story note'};
const upsert=(posts:Post[],p:Post)=>[p,...posts.filter(x=>x.id!==p.id)];
export default function App(){
 const {width,height}=useWindowDimensions(), framed=width>=600, frameHeight=Math.min(844,height-32);
 const {state,setState,storageError}=usePrototype();
 const [tab,setTab]=useState<Tab>('Studio'),[manage,setManage]=useState(false);
 const [path,setPath]=useState(['home']),screen=path[path.length-1],home=screen==='home';
 const [post,setPost]=useState<Post>(freshPost),[preview,setPreview]=useState<Channel>('Instagram');
 const [captionBuffer,setCaptionBuffer]=useState<string|null>(null);
 const [entry,setEntry]=useState(''),[mediumId,setMediumId]=useState(''),[photo,setPhoto]=useState('');
 const [disconnect,setDisconnect]=useState<Channel>('Instagram'),[when,setWhen]=useState(''),[date,setDate]=useState(nextMarketDate());
 const [target,setTarget]=useState<Channel>('Instagram');
 const connect=(c:Channel)=>{setTarget(c);go('connect');};
 const [msg,setMsg]=useState<Message|null>(null),[reply,setReply]=useState(''),[notice,setNotice]=useState('');
 const [sent,setSent]=useState(false),[arrival,setArrival]=useState<string|null>(null);
 useEffect(()=>{
   if(!notice)return;
   const timer=setTimeout(()=>{setNotice('');setArrival(null);},4000);
   return ()=>clearTimeout(timer);
 },[notice]);
 const [deletingReply,setDeletingReply]=useState<Message|null>(null);
 const manageReply=(message:Message,remove:boolean)=>{
   if(remove){setDeletingReply(message);return;}
   setMsg(message);setReply(message.reply||'');setArrival(null);go('editReply');
 };
 const [helpOpen,setHelpOpen]=useState(false),[dictating,setDictating]=useState(false);
 const [busy,setBusy]=useState(false),lock=useRef(false);
 const go=(v:string)=>{setNotice('');setPath(p=>[...p,v]);};
 const back=()=>{setNotice('');setPath(p=>{
   if(p.length<=1)return p;
   const current=p[p.length-1];
   if((current==='talk'||current==='type'||current==='photo')&&p[1]==='story')return [...p.slice(0,-1)];
   return p.slice(0,-1);
 });};
 const finish=(note='')=>{setPath(['home']);setNotice(note);};
 const persist=(p:Post)=>setState(st=>({...st,posts:upsert(st.posts,p)}));
 const update=(changes:Partial<Post>)=>{const p={...post,...changes};setPost(p);persist(p);};
 const start=(kind:string)=>{setCaptionBuffer(null);setPost(freshPost());setPreview('Instagram');setEntry('');setPhoto('');setMediumId('');setNotice('');setPath(['home',kind]);};
 const select=(p:Post)=>{setCaptionBuffer(null);setPost(p);setPreview(p.channels[0]||'Instagram');go(p.status==='draft'?(p.caption?'review':'story'):'result');};
 const editMedium=(kind:string,m?:Medium)=>{setMediumId(m?.id||'');setEntry(m?.text||'');setPhoto(m?.uri||'');go(kind);};
 const saveMedium=()=>{const m:Medium={id:mediumId||'media-'+Date.now(),kind:screen==='type'?'note':screen==='talk'?'voice':'photo',text:entry.trim(),...(screen==='photo'?{uri:photo}:{})};
 update({media:mediumId?post.media.map(x=>x.id===mediumId?m:x):[...post.media,m]});
 if(path.length===2)setPath(['home','story']);else back();
 setNotice(mediumLabel[m.kind]+' saved to draft.');};
 const beginWrite=()=>{setEntry(captionBuffer??post.caption);go('write');};
 const editCaption=()=>{setEntry(post.caption);go('edit');};
 const reviewCaption=()=>{setCaptionBuffer(entry.trim());update({caption:entry.trim(),title:post.title==='New market story'?entry.trim().split('\n')[0].slice(0,48):post.title});if(screen==='edit')back();else go('review');};
 const upcoming=nextMarket(state.markets);
 const suggestedTime=upcoming?new Date(Math.max(Date.now()+60000,upcoming.date.getTime()-7200000)).toISOString():nextMarketDate();
 const shareError=validateShare(post,state.accounts);
 const retryMissing=pendingChannels(post).some(c=>!state.accounts.includes(c));
 async function deliver(retry=false){
  if(lock.current)return;
  if((retry?retryMissing:shareError)||(when==='later'&&!retry&&!(Date.parse(date)>Date.now()))){setNotice('Check the destinations and schedule before confirming.');return;}
  lock.current=true;setBusy(true);
  try{
   const copy=retry?post:{...post,id:freshPost().id,deliveries:[]};
   const out:Post=when==='later'&&!retry?{...copy,status:'scheduled',scheduledAt:date}:applyDeliveries(copy,await publishDemo(copy,pendingChannels(copy)));
   persist(out);setPost(out);setPreview(out.channels[0]);setManage(true);setPath(['home','result']);setNotice('');
  }finally{lock.current=false;setBusy(false);}
 }
 const choice=(label:string,fn:()=>void,active=false)=><Button key={label} label={label} secondary={!active} onPress={fn}/>;
 const field=(label:string,value:string,fn:(v:string)=>void,placeholder:string)=><TextInput multiline accessibilityLabel={label} value={value} onChangeText={fn} placeholder={placeholder} placeholderTextColor={C.muted} style={s.input}/>;
 const previewCard=(edit=false)=> <PostPreview post={post} channel={preview} published={post.deliveries.some(d=>d.channel===preview&&d.status==='success')} onEdit={edit?editCaption:undefined}/>;
 const picker=(channels:Channel[])=><View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{channels.map(c=>{const connected=state.accounts.includes(c);return <Pressable key={c} disabled={!connected} accessibilityRole="tab" accessibilityLabel={c+' preview'} accessibilityState={{selected:c===preview,disabled:!connected}} onPress={()=>setPreview(c)} style={{padding:9,borderRadius:10,backgroundColor:c===preview?C.soft:C.paper,opacity:connected?1:0.45}}><T style={s.muted}>{c}</T></Pressable>;})}</View>;
 const beginReply=(m:Message,own=false)=>{setMsg(m);setReply(own?'':m.suggestion);go('reply');};
 const context=msg&&<Card><T style={s.muted}>@{msg.name} · {msg.platform} · {msg.time}</T><T style={[s.h3,{marginTop:6}]}>{msg.question}</T></Card>;
 const step=['type','talk','photo','story'].includes(screen)?0:screen==='write'?1:['review','edit'].includes(screen)?2:['share','timing','schedule','confirm'].includes(screen)?3:-1;
 const isStoryFlow=path[0]==='home'&&path[1]==='story';
 const showProgress=step>=0&&!(step===0&&path.includes('review'))&&!(step===0&&(isStoryFlow||screen==='story'));
 let action:React.ReactNode=null;
 const primary=(label:string,fn:()=>void,disabled=false)=><Button label={label} onPress={fn} disabled={disabled}/>;
 if(['type','talk','photo'].includes(screen))action=primary('Save to story',saveMedium,screen==='photo'?!photo:dictating||!entry.trim());
 if(screen==='story')action=path.at(-2)==='review'?primary('Return to review',back):primary('Continue to Write',beginWrite,!post.media.length&&!post.caption);
 if(screen==='write'||screen==='edit')action=primary(screen==='write'?'Review caption':'Save caption',reviewCaption,!entry.trim());
 if(screen==='review')action=<View style={{gap:2}}>
   {primary('Choose destinations',()=>go('share'))}
   <View style={{alignSelf:'center'}}><Link label="Save as draft" onPress={()=>{persist(post);setManage(true);finish('Draft saved in Studio → All posts → Drafts.');}}/></View>
 </View>;
 if(screen==='share')action=primary('Continue to timing',()=>go('timing'),!!shareError);
 if(screen==='schedule')action=primary('Review schedule',()=>go('confirm'),!(Date.parse(date)>Date.now()));
 if(screen==='confirm')action=primary(busy?'Sharing…':when==='later'?'Confirm demo schedule':'Confirm demo post',()=>deliver(),busy||!!shareError);
 if(screen==='editScheduled')action=primary('Save changes',()=>{
   if(post.status!=='scheduled'||!entry.trim()||!(Date.parse(date)>Date.now()))return;
   update({caption:entry.trim(),scheduledAt:date});back();setNotice('Changes saved.');
 },!entry.trim()||!(Date.parse(date)>Date.now()));

 if(screen==='reply'&&msg)action=primary('Send demo reply',()=>{setState(st=>({...st,messages:[{...msg,reply:reply.trim()},...st.messages.filter(m=>m.id!==msg.id)]}));setSent(true);setArrival(msg.id);finish('Reply sent in demo to @'+msg.name+'.');},!reply.trim());
 if(screen==='editReply'&&msg)action=primary('Save reply',()=>{
   setState(st=>({...st,messages:st.messages.map(m=>m.id===msg.id?{...m,reply:reply.trim()}:m)}));
   finish('Sent reply updated.');
 },!reply.trim());
 const topToast=tab==='Stall'||screen==='accounts'||notice.includes('connected in demo');
 return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#ECEDE7'}}><SafeAreaView style={[{width:'100%',flex:1,backgroundColor:C.bg,overflow:'hidden'},framed&&{flexGrow:0,flexShrink:0,flexBasis:'auto',width:390,height:frameHeight,minHeight:frameHeight,borderWidth:5,borderColor:C.ink,borderRadius:30}]}>
 {!home&&<View style={[s.row,{paddingHorizontal:16,minHeight:58,borderBottomWidth:1,borderColor:C.line}]}><Pressable accessibilityRole="button" accessibilityLabel={screen==='editScheduled'?'Cancel':'Back'} onPress={back} disabled={busy} style={{minHeight:44,justifyContent:'center',paddingRight:6}}><T style={{color:C.green}}>{screen==='editScheduled'?'Cancel':'‹ Back'}</T></Pressable><T style={s.h3}>{screen==='result'?(post.status==='scheduled'?'Scheduled post':post.status==='posted'?'Shared post':'Sharing incomplete'):titles[screen]}</T>{step===0&&<Pressable accessibilityRole="button" accessibilityLabel="Story help" onPress={()=>setHelpOpen(true)} style={{marginLeft:'auto',minWidth:48,minHeight:48,justifyContent:'center',alignItems:'center'}}><T style={{fontWeight:'700',color:C.green,borderWidth:1,borderColor:C.green,borderRadius:12,width:24,textAlign:'center'}}>?</T></Pressable>}</View>}
 <ScreenTransition route={home?[screen,tab,tab==='Studio'?manage:tab==='Inbox'?sent:''].join('/') : screen} depth={path.length}>
 <ScrollView key={screen+tab+manage} style={{flex:1,minHeight:0}} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:18,paddingBottom:24,gap:12}}>
 {storageError&&<T>Browser storage is full or unavailable. Changes are only in this session.</T>}
 {showProgress&&<Progress step={step}/>}
 {home&&(tab==='Studio'?<Today openCalendar={()=>go('week')} posts={state.posts} selectPost={select} open={start} manage={manage} setManage={setManage}/>:tab==='Inbox'?<Inbox sent={sent} setSent={v=>{setArrival(null);setSent(v);}} arrival={arrival} manageReply={manageReply} messages={state.messages} review={beginReply}/>:<Stall farm={state.farm} memberCount={state.members.length+1} marketCount={state.markets.length} accounts={state.accounts} open={go}/>)}
 {screen==='week'&&<Week markets={state.markets} posts={state.posts} selectPost={select}/>}
 {screen==='editReply'&&msg&&<>{context}{field('Sent reply',reply,setReply,'Edit your reply…')}</>}
 {screen==='story'&&<StoryInputs media={post.media} edit={editMedium} remove={m=>{update({media:post.media.filter(x=>x.id!==m.id)});setNotice('Removed from draft.');}}/>}

 {(['talk','photo','type'] as const).includes(screen as 'talk'|'photo'|'type')&&<SelectedStart kind={screen as 'talk'|'photo'|'type'}/>}
 {screen==='type'&&<>{field('Story note',entry,setEntry,'e.g., Our small batch of wildflower honey is back.')}</>}
 {screen==='talk'&&<><Dictation append={words=>setEntry(previous=>[previous.trimEnd(),words].filter(Boolean).join(' '))} onActive={setDictating}/>{field('Voice transcript',entry,setEntry,'Type what you would tell a customer…')}</>}
 {screen==='photo'&&<><PhotoLibrary selected={photo} choose={(uri,name)=>{setPhoto(uri);setEntry(name);}}/><PhotoPicker onAdd={(uri,name)=>{setPhoto(uri);setEntry(name);}}/>{!!photo&&!photo.startsWith('demo:')&&<Image source={photoSource(photo)} accessibilityLabel={entry} style={{width:'100%',height:180}}/>}</>}
 {(screen==='write'||screen==='edit')&&<>
   {screen==='write'&&!!writeFromStory(post.media)&&<View style={{gap:5}}>
     <T style={s.muted}>From your notes</T>
     <View style={{backgroundColor:C.soft,borderRadius:12,padding:12,gap:8}}>
       <T style={s.muted}>{writeFromStory(post.media)}</T>
       <Pressable accessibilityRole="button" accessibilityLabel="Use notes as caption" onPress={()=>{const text=writeFromStory(post.media);setEntry(text);setCaptionBuffer(text);}} style={{alignSelf:'flex-start',minHeight:44,justifyContent:'center'}}>
         <T style={{color:C.green,fontWeight:'700'}}>Use notes as caption</T>
       </Pressable>
     </View>
   </View>}
   <View style={{gap:6}}>
     <T style={s.h3}>Caption</T>
     <TextInput multiline accessibilityLabel="Caption" value={entry} onChangeText={v=>{setEntry(v);if(screen==='write')setCaptionBuffer(v);}} placeholder="Write the words customers will see…" placeholderTextColor={C.muted} style={s.input}/>
   </View>
 </>}
 {screen==='review'&&<ReviewPost post={post} editCaption={editCaption} editStory={()=>go('story')}/>}
 {screen==='share'&&<><T style={s.h2}>Where should it go?</T><T style={s.muted}>Select accounts for this post.</T>{CHANNELS.map(c=><Card key={c}><T style={s.h3}>{c}</T><T style={s.muted}>{audience[c]} · {account(c)}</T>{state.accounts.includes(c)?choice(post.channels.includes(c)?'✓ '+c+' selected':'Select '+c,()=>{setPreview(c);update({channels:post.channels.includes(c)?post.channels.filter(x=>x!==c):[...post.channels,c]});},post.channels.includes(c)):choice('Connect '+c,()=>connect(c))}</Card>)}{shareError&&<T>{shareError}</T>}<T style={s.h3}>Platform preview</T>{picker(CHANNELS)}{previewCard()}<T style={s.muted}>Retry failed destinations in All posts.</T></>}
 {screen==='timing'&&<><T style={s.h2}>Choose a time</T>{choice('Schedule for later',()=>{setWhen('later');setDate(suggestedTime);go('schedule');})}{choice('Post now',()=>{setWhen('now');go('confirm');})}</>}
 {screen==='schedule'&&<><T>{upcoming?'Next market: '+upcoming.market.name+' · '+weekdays[upcoming.market.day]+', '+marketTime(upcoming.market.start):'Choose when to schedule this post.'}</T><ScheduleFields value={date} onChange={setDate}/>{!(Date.parse(date)>Date.now())&&<T>Choose a future time.</T>}</>}
 {screen==='confirm'&&<><T style={s.h2}>{when==='later'?'Schedule this post?':'Share this post now?'}</T><Card>{post.channels.map(c=><T key={c}>{c} · {account(c)}</T>)}<T style={s.muted}>{when==='later'?formatTime(date):'Immediately'} · Demo only</T></Card><T>{post.caption}</T><T style={s.muted}>No external posts will be sent. Your draft will remain in Studio.</T></>}
 {screen==='result'&&<PostDetails post={post} account={account} onDelete={()=>go('deleteScheduled')}
   onEdit={()=>{setEntry(post.caption);setDate(post.scheduledAt||suggestedTime);go('editScheduled');}}
   onPreview={channel=>{setPreview(channel);go('publishedView');}}
   recovery={post.status==='failed'&&(retryMissing?choice('Reconnect account to retry',()=>go('accounts')):primary(busy?'Retrying…':'Retry failed destinations',()=>deliver(true),busy))}/>}
 {screen==='deleteScheduled'&&<><T style={s.h2}>Delete “{post.title}”?</T><T>This removes the scheduled post from All posts and your calendar.</T><Button secondary label="Keep scheduled post" onPress={back}/><Link destructive label="Confirm deletion" onPress={()=>{setState(st=>({...st,posts:st.posts.filter(p=>p.id!==post.id||p.status!=='scheduled')}));setManage(true);finish('Scheduled post deleted.');}}/></>}
 {screen==='publishedView'&&previewCard()}
 {screen==='editScheduled'&&<><T style={s.h3}>Caption</T>{field('Caption',entry,setEntry,'Write your market update…')}<ScheduleFields value={date} onChange={setDate}/>{!(Date.parse(date)>Date.now())&&<T>Choose a future time.</T>}</>}

 {screen==='connect'&&<><T style={s.h2}>{target}</T><Card><T style={s.h3}>{account(target)}</T><T style={s.muted}>{audience[target]}</T></Card><T>This demo connects a sample account on this device.</T>{primary('Connect demo '+target,()=>{setState(st=>({...st,accounts:st.accounts.includes(target)?st.accounts:[...st.accounts,target]}));back();setNotice(target+' connected in demo.');})}</>}
 {screen==='accounts'&&<>{[true,false].map(connected=>{
  const group=CHANNELS.filter(c=>state.accounts.includes(c)===connected);
  return group.length>0&&<View key={String(connected)} style={{gap:6}}><T style={s.h3}>{connected?'Connected':'Available to connect'}</T><Card>{group.map((c,i)=><View key={c} style={{flexDirection:'row',alignItems:'center',borderTopWidth:i?1:0,borderColor:C.line,paddingVertical:8,gap:8}}><View style={{flex:1}}><T style={s.h3}>{c}</T>{connected&&<T style={s.muted}>{account(c)}</T>}</View><Link destructive={connected} label={(connected?'Disconnect ':'Connect ')+c} onPress={()=>{if(connected){setDisconnect(c);go('disconnect');}else connect(c);}}/></View>)}</Card></View>;
 })}</>}
 {screen==='disconnect'&&<><T>Disconnect {account(disconnect)} from {disconnect}?</T>{state.accounts.length===1&&<T>This is your last account. You won’t be able to share until you connect another.</T>}{choice('Keep connected',back)}{choice('Confirm disconnect',()=>{setState(st=>({...st,accounts:st.accounts.filter(c=>c!==disconnect)}));back();setNotice(disconnect+' disconnected.');})}</>}
 {screen==='reply'&&msg&&<>{context}<ReplyComposer message={msg} reply={reply} change={setReply} saved={state.savedReplies} save={()=>{
   setState(st=>({...st,savedReplies:[...new Set([...st.savedReplies,reply.trim()])]}));setNotice('Saved for future replies.');
 }}/></>}

 {screen==='markets'&&<MarketDays markets={state.markets} onAdd={()=>go('addMarket')}/>}
 {screen==='addMarket'&&<AddMarket markets={state.markets} onSave={market=>{setState(st=>({...st,markets:[...st.markets,market]}));back();setNotice('Market day saved.');}}/>}
 {screen==='profile'&&<FarmForm farm={state.farm} save={farm=>{setState(st=>({...st,farm}));back();setNotice('Farm profile saved.');}}/>}
 {screen==='team'&&<Team owner={state.farm.owner} members={state.members} add={()=>go('member')}/>}
 {screen==='member'&&<AddMember members={state.members} save={member=>{setState(st=>({...st,members:[...st.members,member]}));back();setNotice('Member added to demo team.');}}/>}
 </ScrollView>
 </ScreenTransition>
 {action&&<View style={{padding:12,borderTopWidth:1,borderColor:C.line,backgroundColor:C.paper}}>{action}</View>}
 {home&&<View style={{flexDirection:'row',paddingVertical:8,backgroundColor:C.paper,borderTopWidth:1,borderColor:C.line}}>{(['Studio','Inbox','Stall'] as Tab[]).map((t,i)=><Pressable key={t} accessibilityRole="tab" accessibilityLabel={t} accessibilityState={{selected:t===tab}} onPress={()=>{setTab(t);setNotice('');}} style={{flex:1,alignItems:'center',gap:3}}><View style={{paddingHorizontal:16,paddingVertical:4,borderRadius:18,backgroundColor:tab===t?C.soft:C.paper}}><Icon name={(['sun','mail','home'] as const)[i]} color={tab===t?C.green:C.muted}/></View><T style={s.muted}>{t}</T></Pressable>)}</View>}
 {!storageError&&<Toast message={notice} top={topToast} offset={topToast?(home?12:66):(home||action?86:16)}/>}
 {helpOpen&&<StoryHelp voice={screen==='talk'} close={()=>setHelpOpen(false)}/>}
 {deletingReply&&<DeleteReplyDialog recipient={deletingReply.name} cancel={()=>setDeletingReply(null)} remove={()=>{
   setState(st=>({...st,messages:st.messages.map(m=>m.id===deletingReply.id?{...m,reply:undefined}:m)}));setDeletingReply(null);setNotice('Reply deleted. Question returned to Inbox.');
 }}/>}

 </SafeAreaView></View>;
}
