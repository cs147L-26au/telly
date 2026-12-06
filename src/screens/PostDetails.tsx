import {photoSource} from '../components/PhotoLibrary';
import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { Button, C, Icon, Link, s, T } from '../components/ui';
import { captionEditTargets, formatTime, liveChannels, AFTER_SHARING, type Channel, type Post } from '../model/prototype';

type Props = {
  post: Post;
  account: (channel: Channel) => string;
  onDelete: () => void;
  onEdit: () => void;
  onPreview: (channel: Channel) => void;
  onEditShared: () => void;
  onDeleteShared: () => void;
  recovery: React.ReactNode;
};

// Two chunks: a sand panel for where the post is going (each account with its status and its own
// View link), then a white panel with the post itself. Actions sit underneath.
export default function PostDetails({ post, account, onDelete, onEdit, onPreview, onEditShared, onDeleteShared, recovery }: Props) {
  const scheduled = post.status === 'scheduled', failed = post.status === 'failed';
  const photos = post.media.filter(item => item.kind === 'photo' && item.uri);
  const live = liveChannels(post), shared = post.status === 'posted';
  const canEdit = shared && captionEditTargets(post).updates.length > 0, canDelete = shared && live.some(c => AFTER_SHARING[c].remove);
  const status = (channel: Channel): { text: string; color: string } => {
    const d = post.deliveries.find(item => item.channel === channel);
    if (scheduled) return { text: 'Scheduled', color: C.muted };
    if (failed) return d?.status === 'success' ? { text: '✓ Shared', color: C.green } : { text: '⚠ ' + (d?.error || 'Awaiting retry'), color: C.clayText };
    if (!live.includes(channel)) return { text: 'Deleted from ' + channel, color: C.muted };
    return { text: channel === 'Newsletter' ? '✓ Sent to subscribers' : '✓ Live', color: C.green };
  };
  return <>
    <T style={s.title}>{post.title}</T>
    {shared && <View style={{alignSelf:'flex-start',backgroundColor:C.soft,paddingHorizontal:12,paddingVertical:5,borderRadius:16}}><T style={{color:C.green,fontWeight:'600'}}>✓ Shared to {live.join(' · ')}</T></View>}
    {failed && <View style={{alignSelf:'flex-start',backgroundColor:C.clayTint,paddingHorizontal:12,paddingVertical:5,borderRadius:16}}><T style={{color:C.clayText,fontWeight:'600'}}>⚠ Needs attention</T></View>}

    <View style={{backgroundColor:C.sand,borderRadius:16,padding:14,gap:4}}>
      <T style={{fontSize:13,fontWeight:'600',color:C.muted}}>{scheduled ? 'SCHEDULED FOR' : shared ? 'SHARED TO' : 'SHARING STATUS'}</T>
      {scheduled && post.scheduledAt && <View style={[s.row,{gap:6,marginBottom:4}]}><Icon name="clock" size={16} color={C.ink}/><T style={s.h3}>{formatTime(post.scheduledAt)}</T></View>}
      {post.channels.map((channel, i) => {
        const st = status(channel), viewable = !scheduled && post.deliveries.some(d => d.channel === channel && d.status === 'success' && !d.removed);
        return <View key={channel} style={[s.row,{minHeight:52,paddingVertical:6,borderTopWidth:i?1:0,borderColor:'#E2D8C2'}]}>
          <View style={{flex:1,gap:2}}>
            <T style={{fontWeight:'600'}}>{channel} <T style={s.muted}>· {account(channel)}</T></T>
            <T style={{color:st.color,fontSize:14}}>{st.text}</T>
          </View>
          {viewable && <Pressable accessibilityRole="button" accessibilityLabel={'View '+channel+' post'} hitSlop={6} onPress={()=>onPreview(channel)} style={({pressed})=>({minHeight:44,justifyContent:'center',paddingHorizontal:12,borderRadius:10,backgroundColor:C.paper,opacity:pressed?0.7:1})}>
            <T style={{color:C.green,fontWeight:'600',fontSize:14}}>View ›</T>
          </Pressable>}
        </View>;
      })}
    </View>

    <View style={{backgroundColor:C.paper,borderRadius:16,borderWidth:1,borderColor:C.line,padding:12,gap:10}}>
      {photos.map(photo => <Image key={photo.id} source={photoSource(photo.uri)} accessibilityLabel={photo.text} style={{width:'100%',height:200,borderRadius:10}}/>)}
      <T>{post.caption}</T>
    </View>

    {scheduled && <View style={{gap:2}}><Button label="Edit scheduled post" icon="edit" onPress={onEdit}/>
      <View style={{alignItems:'center'}}><Link destructive label="Delete scheduled post" onPress={onDelete}/></View>
    </View>}
    {recovery}
    {(canEdit || canDelete) && <View style={{ gap: 2 }}>
      {canEdit && <Button secondary label="Edit caption" icon="edit" onPress={onEditShared}/>}
      {canDelete && <View style={{ alignItems: 'center' }}><Link destructive label="Delete post" onPress={onDeleteShared}/></View>}
    </View>}
  </>;
}
