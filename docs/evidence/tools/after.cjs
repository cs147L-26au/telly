// Captures the "after" screenshots from the current web build.
// Usage (from the repo root): npm run build:web && node docs/evidence/tools/after.cjs
// Saves docs/evidence/after/*.png at 390×844 (2x) with Reduce Motion on so every frame is settled.
const path=require('node:path');
const {launch}=require('../../../tests/browser.cjs');
const {serve}=require('../../../tests/serve.cjs');
const out=path.resolve(__dirname,'..','after');
(async()=>{
  const server=await serve(8185);
  const browser=await launch();
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'reduce'});
  const p=await ctx.newPage();p.setDefaultTimeout(6000);
  const b=n=>p.getByRole('button',{name:n,exact:true});
  const wait=ms=>p.waitForTimeout(ms);
  const tap=async n=>{await b(n).click();await wait(450);};
  const tab=async n=>{await p.getByRole('tab',{name:n,exact:true}).click();await wait(450);};
  const snap=async name=>{await wait(250);await p.screenshot({path:path.join(out,name+'.png')});console.log('saved',name);};
  await p.goto('http://127.0.0.1:8185/?failPublish=Facebook');await wait(1500);

  await snap('today-create');
  await tab('All posts');await snap('all-posts');
  await p.getByRole('button',{name:/^Posted, \d+ posts?$/}).click();await wait(400);await p.mouse.wheel(0,900);await snap('all-posts-posted-expanded');
  await p.getByRole('button',{name:'First spring harvest',exact:true}).click();await wait(500);await snap('posted-details');
  // Shared posts: edit the caption where the platform allows it; delete from chosen accounts
  await tap('Edit caption');await snap('edit-shared-caption');
  await p.getByRole('textbox',{name:'Caption',exact:true}).fill('Our first spring harvest is in! Thank you, bees. 🐝 Find it at Palo Alto Market on Saturday.');await tap('Save caption');await wait(300);await snap('posted-details-caption-updated');
  await tap('Delete post');await snap('delete-shared');
  await p.getByRole('checkbox',{name:'Delete from Facebook',exact:true}).click();await wait(250);await snap('delete-shared-instagram-only');
  await tap('Delete from Instagram');await wait(300);await snap('posted-details-after-delete');
  await tap('Back');await tab('Create');

  // Simple task: review → destinations → timing → confirm → partial failure → retry
  await tap('Review draft: Wildflower honey is back');await snap('review-post');
  await tap('Choose destinations');await snap('where-should-it-go-empty');
  await p.getByRole('checkbox',{name:'Instagram',exact:true}).click();await p.getByRole('checkbox',{name:'Facebook',exact:true}).click();await wait(450);await snap('where-should-it-go-selected');
  await tap('Continue to timing');await snap('when-to-share');
  await tap('Post now');await snap('confirm-share');
  await tap('Share post');await wait(1200);await snap('share-partial-failure');
  await tap('Retry failed destinations');await wait(1200);await snap('share-retried');
  await tap('Back');await wait(400);

  // Moderate task: Inbox → compose → review
  await tab('Inbox');await snap('inbox');
  await tap('Reply to maria.eats');await snap('reply-compose');

  // Complex task: Photo → add → drafting → caption → help
  await p.goto('http://127.0.0.1:8185/');await wait(1500);
  await tap('Photo');await snap('add-photo');
  await tap('Lavender tasting');await snap('add-photo-selected');
  await tap('Change input method, current Photo');await snap('method-switch-open');await tap('Close input method choices');
  await tap('Add to post');await wait(4300);await snap('drafting');
  await tap('Story help');await snap('story-help');await p.keyboard.press('Escape');await wait(300);
  const close=b('Close help');if(await close.count())await close.click();await wait(300);
  await tap('Write caption');await snap('write-caption');
  // Back from Review returns to the caption you wrote (nothing regenerates)
  await p.getByRole('textbox',{name:'Caption',exact:true}).fill('Lavender honey tasting this Saturday. Come say hi!');await wait(200);
  await snap('seq-back-from-review-1-caption');
  await tap('Review post');await snap('seq-back-from-review-2-review');
  await tap('Back');await snap('seq-back-from-review-3-caption-kept');
  // Save as draft lands in All posts with the saved draft highlighted
  await tap('Save as draft');await wait(500);await snap('save-draft-highlight');

  // Stall: accounts → disconnect confirm → back on accounts
  await p.goto('http://127.0.0.1:8185/');await wait(1500);
  await tab('Stall');await snap('stall');
  await p.getByText('Market days',{exact:true}).click();await wait(450);await snap('market-days');
  await tap('Edit Palo Alto Market, Saturday');await snap('edit-market-day');
  await tap('Delete market day');await p.mouse.wheel(0,900);await wait(300);await snap('edit-market-day-delete-confirm');
  await tap('Keep market day');await tap('Back');await tap('Back');
  await p.getByText('Connected accounts',{exact:true}).click();await wait(450);await snap('connected-accounts');
  await tap('Disconnect Facebook');await snap('disconnect-confirm');
  await tap('Confirm disconnect');await wait(500);await snap('after-disconnect');
  await tap('Disconnect Instagram');await snap('disconnect-last-account-warning');

  await browser.close();server.close();
})().catch(async e=>{console.error(e.message);process.exit(1);});
