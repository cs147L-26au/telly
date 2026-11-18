import {photoSource} from '../components/PhotoLibrary';
import React from 'react';
import { Image, View } from 'react-native';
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

export default function PostDetails({ post, account, onDelete, onEdit, onPreview, onEditShared, onDeleteShared, recovery }: Props) {
  const scheduled = post.status === 'scheduled';
  const photos = post.media.filter(item => item.kind === 'photo' && item.uri);
  const live = liveChannels(post), shared = post.status === 'posted';
  const canEdit = shared && captionEditTargets(post).updates.length > 0, canDelete = shared && live.some(c => AFTER_SHARING[c].remove);
  return <>
    <T style={s.title}>{post.title}</T>
    {scheduled && post.scheduledAt && <View style={[s.row,{alignSelf:"flex-start",backgroundColor:C.line,paddingHorizontal:12,paddingVertical:5,borderRadius:16}]}>
      <Icon name="clock" size={16} color={C.ink}/><T>{formatTime(post.scheduledAt)}</T>
    </View>}
    {post.status === 'posted' && <View style={{alignSelf:'flex-start',backgroundColor:C.soft,paddingHorizontal:12,paddingVertical:5,borderRadius:16}}><T style={{color:C.green,fontWeight:'600'}}>✓ Shared</T></View>}
    {post.status === 'failed' && <View style={{alignSelf:'flex-start',backgroundColor:C.clayTint,paddingHorizontal:12,paddingVertical:5,borderRadius:16}}><T style={{color:C.clayText,fontWeight:'600'}}>⚠ Needs attention</T></View>}
    {post.channels.map(channel => {
      const delivery = post.deliveries.find(item => item.channel === channel);
      return <View key={channel} style={{gap:3}}>
        <T style={s.h3}>{channel} · {account(channel)}</T>
        {shared && <T style={{ color: live.includes(channel) ? C.green : C.muted, fontSize: 14 }}>{!live.includes(channel) ? 'Deleted from ' + channel : channel === 'Newsletter' ? '✓ Sent to subscribers' : '✓ Live'}</T>}
        {post.status === 'failed' && <View style={{backgroundColor:delivery?.status==='success'?C.soft:C.clayTint,padding:10,borderRadius:10}}><T style={{color:delivery?.status==='success'?C.green:C.clayText}}>{delivery?.status === 'success' ? '✓ Shared' : '⚠ '+(delivery?.error || 'Awaiting retry')}</T></View>}
      </View>;
    })}
    <View style={{borderTopWidth:1,borderColor:C.line,paddingTop:16,gap:12}}>
      {photos.map(photo => <Image key={photo.id} source={photoSource(photo.uri)} accessibilityLabel={photo.text} style={{width:'100%',height:200,borderRadius:10}}/>)}
      <T>{post.caption}</T>
    </View>
    {scheduled && <View style={{gap:2}}><Button label="Edit scheduled post" icon="edit" onPress={onEdit}/>
      <View style={{alignItems:'center'}}><Link destructive label="Delete scheduled post" onPress={onDelete}/></View>
    </View>}
    {recovery}
    {!scheduled && post.deliveries.filter(item => item.status==='success' && !item.removed).map(item =>
      <Link key={item.channel} label={'View '+item.channel+' post'} onPress={()=>onPreview(item.channel)}/>)}
    {(canEdit || canDelete) && <View style={{ gap: 2, marginTop: 4 }}>
      {canEdit && <Button secondary label="Edit caption" icon="edit" onPress={onEditShared}/>}
      {canDelete && <View style={{ alignItems: 'center' }}><Link destructive label="Delete post" onPress={onDeleteShared}/></View>}
    </View>}
  </>;
}
