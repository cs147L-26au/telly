// Builds before/after comparison slides (1920×1080 PNG) for the Assignment 8 deck.
// Usage: node docs/evidence/tools/compare.cjs   → docs/evidence/comparisons/*.png and template-blank.png
// Before = evaluated Figma med-fi (docs/evidence/before-medfi). After = current build (docs/evidence/after).
// Rationale and usability-goal boxes are deliberately left for the team to write (A8 AI policy).
const fs=require('node:fs'),path=require('node:path');
const {launch}=require('../../../tests/browser.cjs');
const ev=path.resolve(__dirname,'..'), out=path.join(ev,'comparisons');
const font=path.resolve(__dirname,'../../../node_modules/@expo-google-fonts/figtree/700Bold/Figtree_700Bold.ttf');
const S=[ // id(s), heuristics, severities, short problem, before frames, after frames
 {file:'01',ids:'#1',h:'H1 Visibility of system status',sev:'4',title:'No way to see or open a post after it is shared',before:['posted'],after:['all-posts-posted-expanded','posted-details']},
 {file:'02-08',ids:'#2 · #8',h:'H5 Error prevention',sev:'4 · 3',title:'“Post now” fires without a final confirmation; Post now and Post later sit side by side',before:['where-should-it-go'],after:['when-to-share','confirm-share']},
 {file:'03',ids:'#3',h:'H5 Error prevention',sev:'4',title:'You can post with no destination selected',before:['where-should-it-go'],after:['where-should-it-go-empty','where-should-it-go-selected']},
 {file:'04-15',ids:'#4 · #15',h:'H3 User control & freedom · H11 Accessible design',sev:'3 · 3',title:'Inbox sends the AI suggestion directly; Edit and Send are right next to each other',before:['inbox'],after:['inbox','reply-compose']},
 {file:'05',ids:'#5',h:'H3 User control & freedom',sev:'3',title:'Review post can edit the caption but not the photos or voice note',before:['review-post'],after:['review-post','drafting']},
 {file:'06-12-14',ids:'#6 · #12 · #14',h:'H3 User control · H8 Minimalist design · H10 Help',sev:'3 · 3 · 3',title:'Your story: can’t remove items, footer covers “Add more”, no help',before:['your-story'],after:['drafting','story-help']},
 {file:'07',ids:'#7',h:'H3 User control & freedom',sev:'3',title:'Gather stage doesn’t show what the post will become; vendor’s own voice gets lost',before:['your-story','telly-is-writing'],after:['drafting','seq-back-from-review-1-caption']},
 {file:'09-10',ids:'#9 · #10',h:'H5 Error prevention',sev:'3 · 3',title:'Disconnect loops back to the same prompt; you can disconnect every account with no warning',before:['seq-disconnect-2-confirm','seq-disconnect-3-still-on-instagram','seq-disconnect-4-still-connected'],after:['disconnect-confirm','after-disconnect','disconnect-last-account-warning']},
 {file:'11',ids:'#11',h:'H5 Error prevention',sev:'3',title:'Back from Review re-runs “Telly is writing” instead of returning',before:['seq-back-from-review-1-review','seq-back-from-review-2-writing-again'],after:['seq-back-from-review-1-caption','seq-back-from-review-2-review','seq-back-from-review-3-caption-kept']},
 {file:'13',ids:'#13',h:'H9 Help users with errors',sev:'3',title:'No indication of what happens if a post fails to publish',before:['where-should-it-go','posted'],after:['share-partial-failure','share-retried']},
 {file:'16',ids:'#16',h:'H1 Visibility of system status',sev:'2',title:'Save as draft doesn’t say where the draft went',before:['review-post'],after:['review-post','save-draft-highlight']},
 {file:'19-44',ids:'#19 · #44',h:'H1 Visibility · H2 Match with the real world',sev:'2 · 1',title:'Progress skips stages and doesn’t span the screen',before:['your-story','review-post'],after:['drafting','review-post']},
 {file:'25-27-28-37',ids:'#25 · #27 · #28 · #37',h:'H4 Consistency · H8 Minimalist design',sev:'2 · 2 · 2 · 2',title:'Today vs. Manage vs. “See all posts”: overlapping places to find posts',before:['today-create','today-manage'],after:['today-create','all-posts']},
];
const img=(dir,n)=>{const f=path.join(ev,dir,n+'.png');if(!fs.existsSync(f))throw new Error('missing '+f);return 'file://'+f;};
const side=(label,dir,frames)=>{
  // Fit n phones (≈0.46 aspect) plus arrows into a half-slide panel (~846px wide).
  const n=frames.length, h=Math.floor(Math.min(640,((846-(n-1)*58)/n)/0.462));
  return `<div class="side"><div class="lab">${label}</div><div class="row">${frames.map((f,i)=>`${i?'<div class="arr">→</div>':''}<img style="height:${h}px" src="${img(dir,f)}">`).join('')}</div></div>`;};
const page=s=>`<!doctype html><html><head><style>
@font-face{font-family:Fig;src:url(file://${font})}
*{box-sizing:border-box}body{margin:0;width:1920px;height:1080px;background:#FAF6EC;font:22px -apple-system,system-ui;color:#26261C;padding:44px 56px;display:flex;flex-direction:column;gap:22px}
.top{display:flex;align-items:baseline;gap:18px;flex-wrap:wrap}.ids{font-family:Fig;font-size:44px;color:#1F5230}.chip{background:#E3EEE4;color:#1F5230;border-radius:20px;padding:6px 16px;font-weight:600;font-size:20px}.sev{background:#F6E1DA;color:#9A3B1F}
.title{font-family:Fig;font-size:30px;margin-top:-6px}
.cols{flex:1;display:flex;gap:36px;min-height:0}.side{flex:1 1 0;min-width:0;background:#fff;border:2px solid #E2DCCB;border-radius:24px;padding:18px 20px;display:flex;flex-direction:column;gap:12px}
.lab{font-weight:700;font-size:20px;color:#6B6A5C;letter-spacing:.02em}.row{flex:1;display:flex;align-items:center;justify-content:center;gap:12px}
.row img{border-radius:22px;border:3px solid #26261C;max-width:${1920/2-140}px;object-fit:contain}.arr{font-size:34px;color:#1F5230;font-weight:700}
.notes{display:flex;gap:36px}.box{flex:1;border:2px dashed #B9B49F;border-radius:16px;padding:14px 18px;min-height:96px;color:#8a887a;font-size:19px}
</style></head><body>
<div class="top"><span class="ids">${s.ids}</span><span class="chip">${s.h}</span><span class="chip sev">Severity ${s.sev}</span></div>
<div class="title">${s.title}</div>
<div class="cols">${s.blank?'<div class="side"><div class="lab">BEFORE · evaluated med-fi (Figma)</div><div class="row" style="color:#B9B49F">screenshot(s)</div></div><div class="side"><div class="lab">AFTER · high-fi (commit ______)</div><div class="row" style="color:#B9B49F">screenshot(s)</div></div>':side('BEFORE · evaluated med-fi (Figma)','before-medfi',s.before)+side('AFTER · high-fi, current build','after',s.after)}</div>
<div class="notes"><div class="box"><b>Rationale</b> — team to write</div><div class="box"><b>Usability goal affected &amp; progress</b> — team to write</div></div>
</body></html>`;
(async()=>{
  const b=await launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
  for(const s of [...S,{file:'template-blank',ids:'#__',h:'H_ heuristic',sev:'_',title:'Problem title from the HE sheet',blank:true}]){
    const html=path.join(out,'.tmp.html');fs.writeFileSync(html,page(s));
    await p.goto('file://'+html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);
    await p.screenshot({path:path.join(out,(s.blank?s.file:'HE-'+s.file)+'.png')});console.log('saved',s.file);
  }
  fs.unlinkSync(path.join(out,'.tmp.html'));await b.close();
})().catch(e=>{console.error(e.message);process.exit(1);});
