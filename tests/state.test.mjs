import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,validateShare,applyDeliveries,pendingChannels,writeFromStory,liveChannels,captionEditTargets,removeFrom} from '../src/model/prototype.ts';
const draft=initialState().posts[0], p={...draft,channels:['Instagram','Facebook']};
test('every destination must be selected and connected and caption nonempty',()=>{
 assert.ok(validateShare(draft,['Instagram']));assert.ok(validateShare(p,['Facebook']));
 assert.ok(validateShare({...p,caption:' '},p.channels));assert.equal(validateShare(p,p.channels),null);
});
test('retry targets only failed deliveries and retains previous success and draft',()=>{
 const partial=applyDeliveries(p,[{channel:'Instagram',status:'success'},{channel:'Facebook',status:'failed'}]);
 assert.equal(partial.status,'failed');assert.deepEqual(pendingChannels(partial),['Facebook']);
 const done=applyDeliveries(partial,[{channel:'Facebook',status:'success'}]);assert.equal(done.status,'posted');assert.deepEqual(pendingChannels(done),[]);assert.equal(done.deliveries[0],partial.deliveries[0]);assert.equal(p.status,'draft');
});
test('only text goes into suggested caption, in story order',()=>assert.equal(writeFromStory([{kind:'photo',text:'file.png'},{kind:'voice',text:'  Fresh mint  '},{kind:'note',text:'Saturday'}]),'Fresh mint\n\nSaturday'));

test('shared posts: caption edits and removal follow each destination',()=>{
  const shared={...draft,status:'posted',channels:['Instagram','Facebook','TikTok','Newsletter'],deliveries:[{channel:'Instagram',status:'success'},{channel:'Facebook',status:'success'},{channel:'TikTok',status:'success'},{channel:'Newsletter',status:'success'}]};
  assert.deepEqual(captionEditTargets(shared),{updates:['Facebook'],unchanged:['Instagram','TikTok','Newsletter']});
  const removed=removeFrom(shared,['Instagram','Newsletter']);
  assert.deepEqual(liveChannels(removed),['Facebook','TikTok','Newsletter']);
  assert.equal(removed.deliveries.length,4);
  assert.equal(removed.status,'posted');
});
