import React from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Button, C, Card, s, T } from '../components/ui';
import { AFTER_SHARING, captionEditTargets, liveChannels, type Channel, type Post } from '../model/prototype';

// Editing and deleting a post that is already live. Each destination's own rules decide what can
// change (see AFTER_SHARING); the screens say plainly which accounts will and won't be affected.
// Instagram and Facebook changes go to the team's Meta test accounts through services/publishing.

export const list = (items: string[]) => items.length <= 1 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items.at(-1);

export function EditSharedCaption({ post, value, onChange }: { post: Post; value: string; onChange: (v: string) => void }) {
  const { updates, unchanged } = captionEditTargets(post);
  return <>
    <T style={s.h3}>Caption</T>
    <TextInput multiline accessibilityLabel="Caption" value={value} onChangeText={onChange} placeholder="Write your market update…" placeholderTextColor={C.muted} style={s.input} />
    <Card style={{ gap: 6, padding: 14 }}>
      <T>✓ Updates on {list(updates)}.</T>
      {unchanged.map(c => <T key={c} style={s.muted}>{c === 'Newsletter' ? 'The newsletter was already sent, so it keeps the original wording.' : c === 'Instagram' ? 'Instagram doesn’t let Telly change a caption after posting, so Instagram keeps the original. You can still edit it in the Instagram app.' : `${c} captions can’t be changed after posting, so ${c} keeps the original.`}</T>)}
    </Card>
  </>;
}

export function DeleteSharedPost({ post, selected, toggle }: { post: Post; selected: Channel[]; toggle: (c: Channel) => void }) {
  const live = liveChannels(post);
  return <>
    <T style={s.h2}>Delete “{post.title}”?</T>
    <T>Choose where to delete it. Customers won’t see it on those accounts anymore. This can’t be undone.</T>
    <View style={{ gap: 8 }}>
      {live.map(c => {
        const canRemove = AFTER_SHARING[c].remove, on = canRemove && selected.includes(c);
        return <Pressable key={c} disabled={!canRemove} onPress={() => toggle(c)} accessibilityRole="checkbox" accessibilityLabel={'Delete from ' + c} accessibilityState={{ checked: on, disabled: !canRemove }}
          style={({ pressed }) => [s.row, { minHeight: 56, padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: on ? C.clayText : C.line, backgroundColor: on ? C.clayTint : C.paper, opacity: pressed ? 0.8 : 1 }]}>
          <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: canRemove ? (on ? C.clayText : C.muted) : C.line, backgroundColor: on ? C.clayText : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            {on && <T style={{ color: '#fff', fontSize: 13, lineHeight: 15, fontWeight: '700' }}>✓</T>}
          </View>
          <View style={{ flex: 1 }}>
            <T style={s.h3}>{c}</T>
            {!canRemove && <T style={s.muted}>Already in subscribers’ inboxes. It can’t be recalled.</T>}
          </View>
        </Pressable>;
      })}
    </View>
  </>;
}
