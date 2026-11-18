// Before/after images for the five evidence placeholders in the team's HE slides (Telly_HE_GoogleSlides_Ready).
// Usage: node docs/evidence/tools/groups.cjs → docs/evidence/deck-groups/<n>-<group>-before.png / -after.png
// IDs are the HE sheet's Problem #. The deck's earlier numbering is Problem # − 9 (deck −8 = sheet #1).
const fs=require('node:fs'),path=require('node:path');
const {launch}=require('../../../tests/browser.cjs');
const ev=path.resolve(__dirname,'..'),out=path.join(ev,'deck-groups');
const G=[
 {n:1,slug:'safer-publishing',ids:'#2 · #3 · #8 · #13',before:['where-should-it-go','posted'],after:['confirm-share','share-partial-failure']},
 {n:2,slug:'story-editing-and-control',ids:'#5 · #6 · #7 · #12 · #14',before:['your-story','review-post'],after:['drafting','story-help']},
 {n:3,slug:'inbox-reply-safety',ids:'#4 · #15 · #23 · #43',before:['inbox','reply-edit'],after:['inbox','reply-compose']},
 {n:4,slug:'accounts-and-return-paths',ids:'#9 · #10 · #11 · #31',before:['seq-disconnect-3-still-on-instagram','seq-disconnect-4-still-connected'],after:['after-disconnect','disconnect-last-account-warning']},
 {n:5,slug:'navigation-and-accessibility',ids:'#25 · #27 · #28 · #40 · #41',before:['today-create','today-manage'],after:['today-create','all-posts']},
];
const html=(dir,frames)=>`<!doctype html><body style="margin:0;width:1000px;height:1000px;background:#FAF6EC;display:flex;align-items:center;justify-content:center;gap:40px">${frames.map(f=>`<img src="file://${path.join(ev,dir,f+'.png')}" style="height:880px;border-radius:30px;border:4px solid #26261C">`).join('')}</body>`;
(async()=>{
  const b=await launch();const p=await b.newPage({viewport:{width:1000,height:1000}});
  const tmp=path.join(out,'.tmp.html');
  for(const g of G)for(const side of ['before','after']){
    fs.writeFileSync(tmp,html(side==='before'?'before-medfi':'after',g[side]));
    await p.goto('file://'+tmp);await p.waitForTimeout(200);
    await p.screenshot({path:path.join(out,`${g.n}-${g.slug}-${side}.png`)});
  }
  fs.unlinkSync(tmp);await b.close();console.log('saved',G.length*2,'images');
})().catch(e=>{console.error(e.message);process.exit(1);});
