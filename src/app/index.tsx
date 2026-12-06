import {Toast} from '../components/Toast';
import {SelectedStart} from '../components/SelectedStart';
import {StoryInputs} from '../screens/StoryInputs';
import {PhotoScreen, photoSource, recentPhotos} from '../components/PhotoLibrary';
import React, { useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, C, Card, Icon, Link, s, T } from '../components/ui';
import {ScreenTransition} from '../components/ScreenTransition';
import {morphInPlace,morphTo,navigate,setFramed,type NavKind} from '../lib/viewTransition';
import {ReviewPost} from '../screens/ReviewPost';
import {ReplyComposer} from '../screens/ReplyComposer';
import DeleteReplyDialog from '../components/DeleteReplyDialog';
import DeleteDraftDialog from '../components/DeleteDraftDialog';
import Dictation from '../components/Dictation';
import StoryHelp from '../components/StoryHelp';
import Progress from '../components/Progress';
import PostPreview from '../components/PostPreview';
import ScheduleFields from '../components/ScheduleFields';
import { Inbox, Stall, Tab, Today } from '../screens/Home';
import { usePrototype } from '../hooks/usePrototype';
import { AFTER_SHARING, CHANNELS, Channel, Medium, Member, Post, Message, applyDeliveries, captionEditTargets, formatTime, freshPost, liveChannels, nextMarketDate, pendingChannels, removeFrom, validateShare, writeFromStory } from '../model/prototype';
import {DeleteSharedPost, EditSharedCaption, list} from '../screens/SharedPostActions';
import { editSharedCaption, publish, removeShared } from '../services/publishing';
import { backendConfigured, draftCaption, suggestReply } from '../services/backend';

import {Week} from '../screens/Week';
import {FarmForm,Team,AddMember} from '../screens/StallForms';
import PostDetails from '../screens/PostDetails';
import {MarketDays,AddMarket} from '../screens/MarketDays';
import {nextMarket,weekdays,marketTime,type Market} from '../model/markets';
const titles: Record<string,string> = {week:'This week',editReply:'Edit sent reply',story:'Drafting',type:'Add a note',talk:'Add a transcript',photo:'Add a photo',write:'Write caption',review:'Review post',edit:'Edit caption',share:'Choose destinations',timing:'When to share',schedule:'Schedule post',confirm:'Confirm sharing',result:'Post details',editScheduled:'Edit scheduled post',editShared:'Edit shared caption',deleteShared:'Delete shared post',publishedView:'Shared post',accounts:'Connected accounts',connect:'Connect account',disconnect:'Disconnect account?',reply:'Compose reply',markets:'Market days',addMarket:'Add market day',editMarket:'Edit market day',team:'Team',member:'Add team member',editMember:'Edit team member',profile:'Edit farm profile',deleteScheduled:'Delete scheduled post'};
const audience:Record<Channel,string>={Instagram:'Visual posts for followers',Facebook:'Updates for your local community',Newsletter:'Email for market subscribers',TikTok:'Short-form discovery feed'};
const account=(c:Channel)=>c==='Facebook' || c==='Newsletter' ? "Jenny’s Farm" : '@jennyshoney';
const mediumLabel={photo:'Photo',voice:'Transcript',note:'Note'};
// The screen each progress chip returns to.
const STEP_SCREENS=['story','write','review','share'];
const editTitles:Record<string,string>={type:'Edit note',talk:'Edit transcript',photo:'Change photo'};
type Method='talk'|'photo'|'type';
const isMethod=(v:string):v is Method=>v==='talk'||v==='photo'||v==='type';
const upsert=(posts:Post[],p:Post)=>[p,...posts.filter(x=>x.id!==p.id)];
export default function App(){
 const {width,height}=useWindowDimensions(), framed=width>=600, frameHeight=Math.min(844,height-32);
 // The tab bar and action bar run under the home indicator, so pad them by the bottom inset.
 const bottomInset=useSafeAreaInsets().bottom;
 const {state,setState,storageError}=usePrototype();
 const [tab,setTab]=useState<Tab>('Studio'),[manage,setManage]=useState(false);
 const [path,setPathNow]=useState(['home']),screen=path[path.length-1],home=screen==='home';
 const pathRef=useRef(path);pathRef.current=path;
 // Every screen change goes through navigate(), which animates it on web (View Transitions).
 // Deeper = push, shallower = pop, same depth = cross-fade, unless the caller says otherwise.
 const setPath=(next:string[]|((p:string[])=>string[]),kind?:NavKind)=>{
   const cur=pathRef.current,n=typeof next==='function'?next(cur):next;
   if(n.join('/')===cur.join('/'))return;
   navigate(()=>{pathRef.current=n;setPathNow(n);},kind??(n.length>cur.length?'push':n.length<cur.length?'pop':'fade'));
 };
 useEffect(()=>setFramed(framed),[framed]);
 const [post,setPost]=useState<Post>(freshPost),[preview,setPreview]=useState<Channel>('Instagram');
 const [captionBuffer,setCaptionBuffer]=useState<string|null>(null);
 const [entry,setEntry]=useState(''),[mediumId,setMediumId]=useState(''),[photo,setPhoto]=useState(''),[photoName,setPhotoName]=useState('');
 // True after the user switches Talk/Photo/Type in place, so the method pill doesn't replay its entrance.
 const [switched,setSwitched]=useState(false);
 // Unsaved first input kept when the user backs out to Studio, restored if they pick the same start again.
 const abandoned=useRef<{kind:string;entry:string;photo:string;photoName:string}|null>(null);
 const [disconnect,setDisconnect]=useState<Channel>('Instagram'),[when,setWhen]=useState(''),[date,setDate]=useState(nextMarketDate());
 const [target,setTarget]=useState<Channel>('Instagram');
 const connect=(c:Channel)=>{setTarget(c);go('connect');};
 const [msg,setMsg]=useState<Message|null>(null),[reply,setReply]=useState(''),[notice,setNotice]=useState('');
 const [sent,setSent]=useState(false),[arrival,setArrival]=useState<string|null>(null);
 // The post just saved as a draft, highlighted in All posts until the toast goes.
 const [justSaved,setJustSaved]=useState<string|null>(null);
 const [deletingDraft,setDeletingDraft]=useState<Post|null>(null);
 // Destinations picked on the Delete shared post screen.
 const [removeSel,setRemoveSel]=useState<Channel[]>([]);
 const [editingMarket,setEditingMarket]=useState<Market|null>(null);
 const [editingMember,setEditingMember]=useState<Member|null>(null);
 // The saved-draft and sent-reply highlights belong to the toast that announced them. When the toast
 // ends, early (switching tabs clears it) or on its timer, they end too, so they never replay later.
 useEffect(()=>{
   if(!notice){setArrival(null);setJustSaved(null);return;}
   const timer=setTimeout(()=>setNotice(''),4000);
   return ()=>clearTimeout(timer);
 },[notice]);
 const [deletingReply,setDeletingReply]=useState<Message|null>(null);
 const manageReply=(message:Message,remove:boolean)=>{
   if(remove){setDeletingReply(message);return;}
   setMsg(message);setReply(message.reply||'');setArrival(null);go('editReply');
 };
 const [helpOpen,setHelpOpen]=useState(false),[dictating,setDictating]=useState(false);
 const talkInput=useRef<React.ComponentRef<typeof TextInput>>(null);
 // Words dictation is still recognising; shown in the transcript box until they're final.
 const [heard,setHeard]=useState('');
 const [busy,setBusy]=useState(false),lock=useRef(false);
 const [aiTask,setAiTask]=useState<'caption'|'reply'|null>(null),[aiError,setAiError]=useState(''),[aiReplyTarget,setAiReplyTarget]=useState<string|null>(null);
 const replySuggestionCache=useRef(new Map<string,string>());
 const go=(v:string)=>{setNotice('');setSwitched(false);setPath(p=>[...p,v]);};
 const back=()=>{
   setNotice('');setSwitched(false);
   // Backing out of the very first input returns to the Studio card; keep anything typed or picked.
   if(path.length===2&&isMethod(screen)&&!mediumId&&(entry.trim()||photo))abandoned.current={kind:screen,entry,photo,photoName};
   // The method pill flies back into the tile it came from.
   if(isMethod(screen)&&!mediumId)morphTo((path.length===2?'start-':'add-')+screen);
   setPath(p=>p.length<=1?p:p.slice(0,-1));
 };
 const finish=(note='')=>{setPath(['home']);setNotice(note);};
 const persist=(p:Post)=>setState(st=>({...st,posts:upsert(st.posts,p)}));
 const update=(changes:Partial<Post>)=>{const p={...post,...changes};setPost(p);persist(p);};
 const start=(kind:string)=>{
   const kept=abandoned.current?.kind===kind?abandoned.current:null;
   abandoned.current=null;
   setCaptionBuffer(null);setPost(freshPost());setPreview('Instagram');
   setEntry(kept?.entry||'');setPhoto(kept?.photo||'');setPhotoName(kept?.photoName||'');
   setMediumId('');setNotice('');setSwitched(false);setPath(['home',kind]);
 };
 const select=(p:Post)=>{setCaptionBuffer(null);setPost(p);setPreview(p.channels.find(c=>state.accounts.includes(c))||state.accounts[0]||'Instagram');go(p.status==='draft'?(p.caption?'review':'story'):'result');};
 const editMedium=(kind:string,m?:Medium)=>{setMediumId(m?.id||'');setEntry(m&&m.kind!=='photo'?m.text:'');setPhoto(m?.uri||'');setPhotoName(m?.kind==='photo'?m.text:'');go(kind);};
 const saveMedium=()=>{
   const kind=screen==='type'?'note':screen==='talk'?'voice':'photo';
   const m:Medium={id:mediumId||'media-'+Date.now(),kind,text:kind==='photo'?photoName:entry.trim(),...(kind==='photo'?{uri:photo}:{})};
   update({media:mediumId?post.media.map(x=>x.id===mediumId?m:x):[...post.media,m]});
   abandoned.current=null;setSwitched(false);
   // The first input opens the draft in place of the input, so Back from the draft returns to Studio.
   setPath(p=>p.length===2?['home','story']:p.slice(0,-1),path.length===2?'push':'pop');
   setNotice(mediumLabel[m.kind]+(mediumId?' updated.':' added to your post.'));
 };
 const beginWrite=()=>{setEntry(captionBuffer??post.caption);go('write');};
 const editCaption=()=>{setEntry(post.caption);go('edit');};
 // Title from the caption's first sentence, cut at a word break so it never ends mid-word.
 const titleFrom=(text:string)=>{const first=text.trim().split('\n')[0].split(/(?<=[.!?])\s/)[0];if(first.length<=48)return first.replace(/[.]$/,'');const cut=first.slice(0,48);return cut.slice(0,cut.lastIndexOf(' ')>20?cut.lastIndexOf(' '):48).replace(/[\s,.;:–-]+$/,'')+'…';};
 const reviewCaption=()=>{setCaptionBuffer(entry.trim());update({caption:entry.trim(),title:post.title==='New market story'?titleFrom(entry):post.title});if(screen==='edit')back();else go('review');};
 const draftWithTelly=async()=>{
   if(aiTask)return;
   setAiError('');setAiTask('caption');
   try{
     const result=await draftCaption(post.media,{farm:state.farm,markets:state.markets});
     if(!result.ok){setAiError(result.error);return;}
     const caption=result.value.caption.trim();
     if(!caption){setAiError('Telly returned an empty caption. Try again.');return;}
     const title=result.value.title.trim()||titleFrom(caption);
     setEntry(caption);setCaptionBuffer(caption);update({caption,title});
   }catch{setAiError('Telly couldn’t draft that caption. Try again.');}
   finally{setAiTask(null);}
 };
 const draftReplyWithTelly=async(targetMessage:Message)=>{
   if(!backendConfigured||aiTask)return;
   setAiError('');setAiTask('reply');setAiReplyTarget(targetMessage.id);
   try{
     const result=await suggestReply(targetMessage,{farm:state.farm,markets:state.markets},state.savedReplies);
     if(!result.ok){setAiError(result.error);return;}
     replySuggestionCache.current.set(targetMessage.id,result.value);
     setMsg(current=>current?.id===targetMessage.id?{...current,suggestion:result.value}:current);
   }catch{setAiError('Telly couldn’t draft that reply. Try again.');}
   finally{setAiTask(null);setAiReplyTarget(null);}
 };
 const upcoming=nextMarket(state.markets);
 const suggestedTime=upcoming?new Date(Math.max(Date.now()+60000,upcoming.date.getTime()-7200000)).toISOString():nextMarketDate();
 const shareError=validateShare(post,state.accounts);
 const retryMissing=pendingChannels(post).some(c=>!state.accounts.includes(c));
 async function deliver(retry=false){
  if(lock.current)return;
  if((retry?retryMissing:shareError)||(when==='later'&&!retry&&!(Date.parse(date)>Date.now()))){setNotice('⚠ Check the destinations and schedule before confirming.');return;}
  lock.current=true;setBusy(true);
  try{
   // The draft itself becomes the scheduled or shared post, so it never lingers as a duplicate.
   const copy=retry?post:{...post,deliveries:[]};
   const out:Post=when==='later'&&!retry?{...copy,status:'scheduled',scheduledAt:date}:applyDeliveries(copy,await publish(copy,pendingChannels(copy)));
   persist(out);setPost(out);setPreview(out.channels[0]);setManage(true);setPath(['home','result'],'push');
   setNotice(out.status==='scheduled'?'✓ Post scheduled.':out.status==='posted'?'✓ Post shared.':'⚠ Some destinations didn’t go through.');
  }finally{lock.current=false;setBusy(false);}
 }
 const choice=(label:string,fn:()=>void,active=false)=><Button key={label} label={label} secondary={!active} onPress={fn}/>;
 const field=(label:string,value:string,fn:(v:string)=>void,placeholder:string,ref?:React.Ref<React.ComponentRef<typeof TextInput>>,editable=true)=><TextInput ref={ref} editable={editable} multiline accessibilityLabel={label} value={value} onChangeText={fn} placeholder={placeholder} placeholderTextColor={C.muted} style={s.input}/>;
 const previewCard=(edit=false)=> <PostPreview post={post} channel={preview} published={post.deliveries.some(d=>d.channel===preview&&d.status==='success')} onEdit={edit?editCaption:undefined}/>;
 // Previews only exist for connected accounts; unconnected platforms are explained in their destination cards.
 const picker=(channels:Channel[])=><View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{channels.filter(c=>state.accounts.includes(c)).map(c=><Pressable key={c} accessibilityRole="tab" accessibilityLabel={c+' preview'} accessibilityState={{selected:c===preview}} onPress={()=>setPreview(c)} style={{minHeight:44,justifyContent:'center',paddingHorizontal:12,borderRadius:10,borderWidth:1,borderColor:c===preview?C.green:C.line,backgroundColor:c===preview?C.soft:C.paper}}><T style={{fontSize:14,color:c===preview?C.green:C.muted,fontWeight:c===preview?'600':'400'}}>{c}</T></Pressable>)}</View>;
 const beginReply=(m:Message,own=false)=>{
   const suggestion=replySuggestionCache.current.get(m.id),message=suggestion?{...m,suggestion}:m;
   setMsg(message);setReply(own?'':message.suggestion);setAiError('');go('reply');
   if(!suggestion&&backendConfigured&&!aiTask)void draftReplyWithTelly(message);
 };
 // The customer's message sits in a sand panel as an incoming bubble, apart from the reply you write.
 const context=msg&&<View style={{backgroundColor:C.sand,borderRadius:16,padding:14,gap:8}}>
   <T style={{fontSize:13,fontWeight:'600',color:C.muted}}>@{msg.name} · {msg.platform} · {msg.time}</T>
   <View style={{alignSelf:'flex-start',maxWidth:'92%',backgroundColor:C.paper,borderRadius:16,borderTopLeftRadius:4,paddingHorizontal:14,paddingVertical:10}}><T style={s.h3}>{msg.question}</T></View>
 </View>;
 const step=['type','talk','photo','story'].includes(screen)?0:screen==='write'?1:['review','edit'].includes(screen)?2:['share','timing','schedule','confirm'].includes(screen)?3:-1;
 // Gather is shown on the draft and its inputs while creating; it's hidden when editing from Review.
 const showProgress=step>=0&&!(step===0&&path.includes('review'));
 let action:React.ReactNode=null;
 const primary=(label:string,fn:()=>void,disabled=false)=><Button label={label} onPress={fn} disabled={disabled}/>;
 if(isMethod(screen))action=primary(mediumId?'Save changes':'Add to post',saveMedium,screen==='photo'?!photo:dictating||!entry.trim());
 // Once a draft has something in it, every step before Share can be left with it saved.
 const saveDraft=(p:Post)=><View style={{alignSelf:'center'}}><Link label="Save as draft" onPress={()=>{persist(p);setManage(true);setJustSaved(p.id);finish('Draft saved.');}}/></View>;
 if(screen==='story')action=path.at(-2)==='review'?primary('Return to review',back):<View style={{gap:2}}>
   {primary('Write caption',beginWrite,!post.media.length&&!post.caption)}
   {(post.media.length>0||!!post.caption)&&saveDraft(post)}
 </View>;
 if(screen==='write'||screen==='edit')action=screen==='edit'?primary('Save caption',reviewCaption,!entry.trim()):<View style={{gap:2}}>
   {primary('Review post',reviewCaption,!entry.trim()||aiTask==='caption')}
   {saveDraft({...post,caption:entry.trim()||post.caption})}
 </View>;
 if(screen==='review')action=<View style={{gap:2}}>
   {primary('Choose destinations',()=>go('share'))}
   {saveDraft(post)}
 </View>;
 if(screen==='share')action=primary('Continue to timing',()=>go('timing'),!!shareError);
 if(screen==='connect')action=primary('Connect '+target,()=>{
   setState(st=>({...st,accounts:st.accounts.includes(target)?st.accounts:[...st.accounts,target]}));
   // Connecting from destinations selects the new account for this post, so the user lands where they left off.
   if(path.at(-2)==='share'&&!post.channels.includes(target)){update({channels:[...post.channels,target]});setPreview(target);}
   back();setNotice(target+' connected.');
 });
 if(screen==='schedule')action=primary('Review schedule',()=>go('confirm'),!(Date.parse(date)>Date.now()));
 if(screen==='confirm')action=primary(busy?'Sharing…':when==='later'?'Schedule post':'Share post',()=>deliver(),busy||!!shareError);
 if(screen==='editShared')action=primary(busy?'Saving…':'Save caption',async()=>{
   const {updates}=captionEditTargets(post),caption=entry.trim();
   setBusy(true);const result=await editSharedCaption(post,updates,caption);setBusy(false);
   if(!result.ok){setNotice('⚠ '+result.error);return;}
   update({caption});back();setNotice('Caption updated on '+list(updates)+'.');
 },busy||!entry.trim()||entry.trim()===post.caption);
 if(screen==='editScheduled')action=primary('Save changes',()=>{
   if(post.status!=='scheduled'||!entry.trim()||!(Date.parse(date)>Date.now()))return;
   update({caption:entry.trim(),scheduledAt:date});back();setNotice('Changes saved.');
 },!entry.trim()||!(Date.parse(date)>Date.now()));

 if(screen==='reply'&&msg)action=primary('Send reply',()=>{setState(st=>({...st,messages:[{...msg,reply:reply.trim()},...st.messages.filter(m=>m.id!==msg.id)]}));setSent(true);setArrival(msg.id);finish('Reply sent to @'+msg.name+'.');},!reply.trim());
 if(screen==='editReply'&&msg)action=primary('Save reply',()=>{
   setState(st=>({...st,messages:st.messages.map(m=>m.id===msg.id?{...m,reply:reply.trim()}:m)}));
   finish('Sent reply updated.');
 },!reply.trim());
 const headerTitle=screen==='result'?(post.status==='scheduled'?'Scheduled post':post.status==='posted'?'Shared post':'Sharing incomplete')
   :screen==='confirm'?(when==='later'?'Confirm schedule':'Confirm post')
   :mediumId&&isMethod(screen)?editTitles[screen]:titles[screen];
 // Action bars with a Save as draft link under the button are taller; toasts sit above them.
 const tallAction=screen==='review'||screen==='write'||(screen==='story'&&path.at(-2)!=='review'&&(post.media.length>0||!!post.caption));
 const notes=writeFromStory(post.media);
 return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#ECEDE7'}}><SafeAreaView edges={['top','left','right']} style={[{width:'100%',flex:1,backgroundColor:C.bg,overflow:'hidden'},framed&&{flexGrow:0,flexShrink:0,flexBasis:'auto',width:390,height:frameHeight,minHeight:frameHeight,borderWidth:5,borderColor:C.ink,borderRadius:30}]}>
 <View nativeID="telly-screen" style={{flex:1,minHeight:0,backgroundColor:C.bg}}>
 <ScreenTransition route={home?[screen,tab,tab==='Studio'?manage:tab==='Inbox'?sent:''].join('/') : screen} depth={path.length}>
 {!home&&<View style={[s.row,{paddingHorizontal:16,minHeight:58,borderBottomWidth:1,borderColor:C.line,zIndex:10}]}><Pressable accessibilityRole="button" accessibilityLabel={screen==='editScheduled'?'Cancel':'Back'} onPress={back} disabled={busy} style={{minHeight:44,justifyContent:'center',paddingRight:6}}><T style={{color:C.green}}>{screen==='editScheduled'?'Cancel':'‹ Back'}</T></Pressable>{isMethod(screen)&&!mediumId?<SelectedStart key={screen} kind={screen} arriving={!switched}
   onChange={kind=>{setSwitched(true);morphInPlace();setPath(current=>[...current.slice(0,-1),kind],'fade');}}/>:<T style={s.section}>{headerTitle}</T>}{step===0&&<Pressable accessibilityRole="button" accessibilityLabel="Story help" onPress={()=>setHelpOpen(true)} style={{marginLeft:'auto',minWidth:48,minHeight:48,justifyContent:'center',alignItems:'center'}}><T style={{fontWeight:'700',color:C.green,borderWidth:1,borderColor:C.green,borderRadius:12,width:24,textAlign:'center'}}>?</T></Pressable>}</View>}
 <ScrollView key={screen+tab+manage} style={{flex:1,minHeight:0}} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:18,paddingBottom:(home?28:24)+(action||home?0:bottomInset),gap:12}}>
 {storageError&&<T>Storage is full or unavailable, so changes will only last until you close Telly.</T>}
 {showProgress&&<Progress step={step} canJump={i=>path.includes(STEP_SCREENS[i])} jump={i=>setPath(path.slice(0,path.lastIndexOf(STEP_SCREENS[i])+1),'pop')}/>}
 {home&&(tab==='Studio'?<Today highlight={justSaved} openCalendar={()=>go('week')} posts={state.posts} selectPost={select} open={start} manage={manage} setManage={v=>navigate(()=>setManage(v),'fade')}/>:tab==='Inbox'?<Inbox sent={sent} setSent={v=>navigate(()=>{setArrival(null);setSent(v);},'fade')} arrival={arrival} manageReply={manageReply} messages={state.messages} review={beginReply}/>:<Stall farm={state.farm} memberCount={state.members.length+1} marketCount={state.markets.length} accounts={state.accounts} open={go}/>)}
 {screen==='week'&&<Week markets={state.markets} posts={state.posts} selectPost={select}/>}
 {screen==='editReply'&&msg&&<>{context}{field('Sent reply',reply,setReply,'Edit your reply…')}</>}
 {screen==='story'&&<><StoryInputs media={post.media} edit={editMedium} remove={m=>{update({media:post.media.filter(x=>x.id!==m.id)});setNotice('Removed from draft.');}}/>{state.posts.some(p=>p.id===post.id&&p.status==='draft')&&<Button destructive label="Delete draft" onPress={()=>setDeletingDraft(post)}/>}</>}

  {screen==='type'&&<>{field('Story note',entry,setEntry,'e.g., Our small batch of wildflower honey is back.')}</>}
 {screen==='talk'&&<><Dictation append={words=>setEntry(previous=>[previous.trimEnd(),words].filter(Boolean).join(' '))} onActive={setDictating} onPartial={setHeard} focus={()=>talkInput.current?.focus()}/>{field('Voice transcript',dictating&&heard?[entry.trimEnd(),heard].filter(Boolean).join(' '):entry,setEntry,'Type what you would tell a customer…',talkInput,!dictating)}</>}
 {screen==='photo'&&<PhotoScreen photo={photo} photoName={photoName} recent={recentPhotos(state.posts)} choose={(uri,name)=>{setPhoto(uri);setPhotoName(name);}}/>}
 {(screen==='write'||screen==='edit')&&<>
   {screen==='write'&&!!notes&&<View style={{gap:5}}>
     <T style={s.muted}>Your notes</T>
     <View style={{backgroundColor:C.soft,borderRadius:12,padding:12,gap:8}}>
       <T style={s.muted}>{notes}</T>
       {entry.trim()===notes.trim()
         ?<T style={{color:C.green,fontWeight:'600',minHeight:44,textAlignVertical:'center',paddingTop:10}}>✓ Copied into caption. Edit it below.</T>
         :<Pressable accessibilityRole="button" accessibilityLabel={entry.trim()?'Replace caption with notes':'Use notes as caption'} onPress={()=>{setEntry(notes);setCaptionBuffer(notes);}} style={{alignSelf:'flex-start',minHeight:44,justifyContent:'center'}}>
           <T style={{color:C.green,fontWeight:'700'}}>{entry.trim()?'Replace caption with notes':'Use notes as caption'}</T>
         </Pressable>}
     </View>
   </View>}
   <View style={{gap:6}}>
     <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8}}><T style={s.h3}>Caption</T>{screen==='write'&&<Button secondary label={aiTask==='caption'?'Drafting…':'Draft with Telly'} onPress={draftWithTelly} disabled={aiTask==='caption'||!backendConfigured||!post.media.some(m=>m.kind==='photo'||m.text.trim())}/>}</View>
     {screen==='write'&&<T style={s.muted}>Telly uses your notes, transcript, photos and farm details. Review and edit the draft below.</T>}
     {screen==='write'&&!backendConfigured&&<T style={s.muted}>AI drafts need Telly’s server connection.</T>}
     <TextInput multiline accessibilityLabel="Caption" value={entry} onChangeText={v=>{setEntry(v);if(screen==='write')setCaptionBuffer(v);}} placeholder="Write the words customers will see…" placeholderTextColor={C.muted} style={s.input}/>
     {screen==='write'&&!!aiError&&<T style={{color:C.clayText}}>⚠ {aiError}</T>}
   </View>
 </>}
 {screen==='review'&&<ReviewPost post={post} editCaption={editCaption} editStory={()=>go('story')} savedDraft={state.posts.some(p=>p.id===post.id&&p.status==='draft')} onDeleteDraft={()=>setDeletingDraft(post)}/>}
 {/* One list: a checkbox row per account. Accounts that aren't connected are greyed out with a Connect button. */}
 {screen==='share'&&<><T style={s.h2}>Where should it go?</T>
   <View style={{backgroundColor:C.paper,borderRadius:16,borderWidth:1,borderColor:C.line,overflow:'hidden'}}>{CHANNELS.map((c,i)=>{
   const connected=state.accounts.includes(c),chosen=post.channels.includes(c);
   const toggle=()=>{setPreview(c);update({channels:chosen?post.channels.filter(x=>x!==c):[...post.channels,c]});};
   return <View key={c} style={[s.row,{minHeight:64,paddingHorizontal:14,borderTopWidth:i?1:0,borderColor:C.line,backgroundColor:chosen?C.soft:C.paper}]}>
     <Pressable accessibilityRole="checkbox" accessibilityLabel={c} accessibilityState={{checked:chosen,disabled:!connected}} disabled={!connected} onPress={toggle} style={({pressed})=>[s.row,{flex:1,minHeight:56,opacity:pressed?0.7:1}]}>
       <View style={{width:24,height:24,borderRadius:7,borderWidth:2,borderColor:chosen?C.green:connected?C.muted:C.line,backgroundColor:chosen?C.green:connected?C.paper:C.bg,alignItems:'center',justifyContent:'center'}}>{chosen&&<T style={{color:'#FFF',fontSize:14,lineHeight:17,fontWeight:'700'}}>✓</T>}</View>
       <View style={{flex:1}}><T style={{fontWeight:'600',color:connected?C.ink:C.muted}}>{c}</T><T style={{fontSize:14,color:C.muted}}>{audience[c]} · {connected?account(c):'Not connected'}</T></View>
     </Pressable>
     {!connected&&<Pressable accessibilityRole="button" accessibilityLabel={'Connect '+c} hitSlop={6} onPress={()=>connect(c)} style={({pressed})=>({minHeight:40,justifyContent:'center',paddingHorizontal:14,borderRadius:10,borderWidth:1.5,borderColor:C.green,opacity:pressed?0.7:1})}><T style={{color:C.green,fontWeight:'600',fontSize:14}}>Connect</T></Pressable>}
   </View>;})}</View>
   {shareError&&<T style={{color:C.clayText}}>{shareError}</T>}
   {state.accounts.length>0&&<><T style={[s.h3,{marginTop:6}]}>Preview</T>{picker(CHANNELS)}{previewCard()}</>}</>}
 {screen==='timing'&&<>
   {choice('Schedule for later',()=>{setWhen('later');setDate(suggestedTime);go('schedule');})}
   <T style={[s.muted,{marginTop:-6,marginBottom:8}]}>{upcoming?'Suggested: '+formatTime(suggestedTime)+', before '+upcoming.market.name+' opens.':'Pick any future date and time.'}</T>
   {choice('Post now',()=>{setWhen('now');go('confirm');})}</>}
 {screen==='schedule'&&<><T>{upcoming?'Next market: '+upcoming.market.name+' · '+weekdays[upcoming.market.day]+', '+marketTime(upcoming.market.start):'Choose when to schedule this post.'}</T><ScheduleFields value={date} onChange={setDate}/>{!(Date.parse(date)>Date.now())&&<T style={{color:C.clayText}}>Choose a future time.</T>}</>}
 {screen==='confirm'&&<><T style={s.h2}>{when==='later'?'Schedule this post?':'Share this post now?'}</T>
   {/* Where and when in a sand panel; the post itself in a white panel. */}
   <View style={{backgroundColor:C.sand,borderRadius:16,padding:14,gap:6}}>
     <T style={{fontSize:13,fontWeight:'600',color:C.muted}}>{when==='later'?'SCHEDULED FOR':'SHARING TO'}</T>
     {when==='later'&&<View style={[s.row,{gap:6}]}><Icon name="clock" size={16} color={C.ink}/><T style={s.h3}>{formatTime(date)}</T></View>}
     {post.channels.map(c=><T key={c} style={{fontWeight:'600'}}>{c} · {account(c)}</T>)}
     {when!=='later'&&<T style={s.muted}>Immediately</T>}
   </View>
   <View style={{backgroundColor:C.paper,borderRadius:16,borderWidth:1,borderColor:C.line,padding:12,gap:10}}>
     {post.media.filter(m=>m.kind==='photo'&&m.uri).slice(0,1).map(m=><Image key={m.id} source={photoSource(m.uri)} accessibilityLabel={m.text} style={{width:'100%',height:160,borderRadius:10}}/>)}
     <T>{post.caption}</T>
   </View>
 </>}
 {screen==='result'&&<PostDetails post={post} account={account} onDelete={()=>go('deleteScheduled')}
   onEdit={()=>{setEntry(post.caption);setDate(post.scheduledAt||suggestedTime);go('editScheduled');}}
   onPreview={channel=>{setPreview(channel);go('publishedView');}}
   onEditShared={()=>{setEntry(post.caption);go('editShared');}}
   onDeleteShared={()=>{setRemoveSel(liveChannels(post).filter(c=>AFTER_SHARING[c].remove));go('deleteShared');}}
   recovery={post.status==='failed'&&(retryMissing?choice('Reconnect account to retry',()=>go('accounts')):primary(busy?'Retrying…':'Retry failed destinations',()=>deliver(true),busy))}/>}
 {screen==='deleteScheduled'&&<><T style={s.h2}>Delete “{post.title}”?</T><Button secondary label="Keep scheduled post" onPress={back}/><Button destructive label="Confirm deletion" onPress={()=>{setState(st=>({...st,posts:st.posts.filter(p=>p.id!==post.id||p.status!=='scheduled')}));setManage(true);finish('Scheduled post deleted.');}}/></>}
 {screen==='publishedView'&&previewCard()}
 {screen==='editShared'&&<EditSharedCaption post={post} value={entry} onChange={setEntry}/>}
 {screen==='deleteShared'&&<><DeleteSharedPost post={post} selected={removeSel} toggle={c=>setRemoveSel(sel=>sel.includes(c)?sel.filter(x=>x!==c):[...sel,c])}/>
   <Button secondary label="Keep post" onPress={back}/>
   <Button destructive disabled={busy||!removeSel.length} label={busy?'Deleting…':removeSel.length?'Delete from '+list(removeSel):'Choose where to delete it'} onPress={async()=>{
     setBusy(true);const {removed,errors}=await removeShared(post,removeSel);setBusy(false);
     if(removed.length){update(removeFrom(post,removed));back();}
     setNotice(errors.length?'⚠ '+errors.join(' '):'Deleted from '+list(removed)+'.');
   }}/>
 </>}
 {screen==='editScheduled'&&<><T style={s.h3}>Caption</T>{field('Caption',entry,setEntry,'Write your market update…')}<ScheduleFields value={date} onChange={setDate}/>{!(Date.parse(date)>Date.now())&&<T style={{color:C.clayText}}>Choose a future time.</T>}</>}

 {screen==='connect'&&<><T style={s.h2}>{target}</T><Card><T style={s.h3}>{account(target)}</T><T style={s.muted}>{audience[target]}</T></Card><T>Telly will post to this account only when you confirm a post.</T></>}
 {screen==='accounts'&&<>{[true,false].map(connected=>{
  const group=CHANNELS.filter(c=>state.accounts.includes(c)===connected);
  return group.length>0&&<View key={String(connected)} style={{gap:6}}><T style={s.h3}>{connected?'Connected':'Available to connect'}</T><Card>{group.map((c,i)=><View key={c} style={{flexDirection:'row',alignItems:'center',borderTopWidth:i?1:0,borderColor:C.line,paddingVertical:8,gap:8}}><View style={{flex:1}}><T style={s.h3}>{c}</T><T style={{fontSize:13,color:connected?C.green:C.muted}}>{connected?'● Connected':'○ Not connected'}</T>{connected&&<T style={s.muted}>{account(c)}</T>}</View><Link destructive={connected} label={(connected?'Disconnect ':'Connect ')+c} onPress={()=>{if(connected){setDisconnect(c);go('disconnect');}else connect(c);}}/></View>)}</Card></View>;
 })}</>}
 {screen==='disconnect'&&<><T style={s.h2}>Disconnect {disconnect}?</T><T>Telly will stop posting to {account(disconnect)} on {disconnect}. Scheduled posts for it won’t go out.</T>{state.accounts.length===1&&<T style={{color:C.clayText}}>This is your last account. You won’t be able to share until you connect another.</T>}<Button secondary label="Keep connected" onPress={back}/><Button destructive label="Confirm disconnect" onPress={()=>{setState(st=>({...st,accounts:st.accounts.filter(c=>c!==disconnect)}));back();setNotice(disconnect+' disconnected.');}}/></>}
 {screen==='reply'&&msg&&<>{context}<ReplyComposer message={msg} reply={reply} change={setReply} saved={state.savedReplies} suggesting={aiTask==='reply'&&aiReplyTarget===msg.id} suggestionError={aiError} isGenerated={replySuggestionCache.current.has(msg.id)} save={()=>{
   setState(st=>({...st,savedReplies:[...new Set([...st.savedReplies,reply.trim()])]}));setNotice('Saved for future replies.');
 }}/></>}

 {screen==='markets'&&<MarketDays markets={state.markets} onAdd={()=>go('addMarket')} onEdit={m=>{setEditingMarket(m);go('editMarket');}}/>}
 {screen==='addMarket'&&<AddMarket markets={state.markets} onSave={market=>{setState(st=>({...st,markets:[...st.markets,market]}));back();setNotice('Market day saved.');}}/>}
 {screen==='editMarket'&&editingMarket&&<AddMarket key={editingMarket.id} markets={state.markets} initial={editingMarket}
   onSave={market=>{setState(st=>({...st,markets:st.markets.map(m=>m.id===market.id?market:m)}));back();setNotice('Market day updated.');}}
   onDelete={()=>{setState(st=>({...st,markets:st.markets.filter(m=>m.id!==editingMarket.id)}));back();setNotice(editingMarket.name+' deleted.');}}/>}
 {screen==='profile'&&<FarmForm farm={state.farm} posts={state.posts} save={farm=>{setState(st=>({...st,farm}));back();setNotice('Farm profile saved.');}}/>}
 {screen==='team'&&<Team owner={state.farm.owner} members={state.members} add={()=>go('member')} edit={m=>{setEditingMember(m);go('editMember');}}/>}
 {screen==='editMember'&&editingMember&&<AddMember key={editingMember.id} members={state.members} initial={editingMember}
   save={member=>{setState(st=>({...st,members:st.members.map(m=>m.id===member.id?member:m)}));back();setNotice('Changes saved.');}}
   onRemove={()=>{setState(st=>({...st,members:st.members.filter(m=>m.id!==editingMember.id)}));back();setNotice(editingMember.name+' removed from your team.');}}/>}
 {screen==='member'&&<AddMember members={state.members} save={member=>{setState(st=>({...st,members:[...st.members,member]}));back();setNotice('Member added.');}}/>}
 </ScrollView>
 {action&&<View style={{padding:12,paddingBottom:Math.max(12,bottomInset),borderTopWidth:1,borderColor:C.line,backgroundColor:C.paper}}>{action}</View>}
 {home&&<View style={{flexDirection:'row',paddingTop:8,paddingBottom:Math.max(8,bottomInset-6),backgroundColor:C.paper,borderTopWidth:1,borderColor:C.line}}>{(['Studio','Inbox','Stall'] as Tab[]).map((t,i)=><Pressable key={t} accessibilityRole="tab" accessibilityLabel={t} accessibilityState={{selected:t===tab}} onPress={()=>{if(t!==tab)navigate(()=>{setTab(t);setNotice('');},'fade');}} style={{flex:1,alignItems:'center',gap:3}}><View style={{paddingHorizontal:16,paddingVertical:4}}><View nativeID={tab===t?'telly-tab':undefined} style={{position:'absolute',top:0,left:0,right:0,bottom:0,borderRadius:18,backgroundColor:tab===t?C.soft:'transparent'}}/><Icon name={(['sun','mail','home'] as const)[i]} color={tab===t?C.green:C.muted}/></View><T style={s.muted}>{t}</T></Pressable>)}</View>}
 </ScreenTransition>
 {!storageError&&<Toast message={notice} top={false} offset={(home?86:action?(tallAction?132:86):16)+bottomInset}/>}
 {helpOpen&&<StoryHelp voice={screen==='talk'} close={()=>setHelpOpen(false)}/>}
 {deletingReply&&<DeleteReplyDialog recipient={deletingReply.name} cancel={()=>setDeletingReply(null)} remove={()=>{
   setState(st=>({...st,messages:st.messages.map(m=>m.id===deletingReply.id?{...m,reply:undefined}:m)}));setDeletingReply(null);setNotice('Reply deleted. Question returned to Inbox.');
 }}/>}
 {deletingDraft&&<DeleteDraftDialog title={deletingDraft.title} cancel={()=>setDeletingDraft(null)} remove={()=>{
   const draft=deletingDraft;
   setState(st=>({...st,posts:st.posts.filter(p=>p.id!==draft.id||p.status!=='draft')}));
   if(post.id===draft.id){setPost(freshPost());setCaptionBuffer(null);}
   setDeletingDraft(null);setManage(true);setJustSaved(null);finish('Draft deleted.');
 }}/>}

 </View>
 </SafeAreaView></View>;
}
