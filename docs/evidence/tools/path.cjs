// usage: node path.cjs outdir name "x,y;x,y;..."  -> outdir/name-00.png (start) ... name-NN.png after each click
const {chromium}=require('playwright');const [out,name,seq]=process.argv.slice(2);
const steps=(seq||'').split(';').filter(Boolean).map(s=>s.split(',').map(Number));
const clip={x:256,y:78,width:387,height:842};
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:900,height:1000},deviceScaleFactor:2});
setTimeout(()=>{console.error('timeout');process.exit(1)},180000).unref();
await p.goto('https://www.figma.com/proto/SPXBKfuKD0Lf7EsuV7U0nx/Telly-Medfi?node-id=38-1697&starting-point-node-id=38%3A1697&scaling=scale-down&content-scaling=fixed&hide-ui=1',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(9000);
for(const t of ['Opt out','Accept all']){const x=p.getByRole('button',{name:t});if(await x.count()){await x.first().click().catch(()=>{});break;}}
await p.waitForTimeout(800);
await p.screenshot({path:`${out}/${name}-00.png`,clip});
for(let i=0;i<steps.length;i++){const [x,y,w]=steps[i];await p.mouse.click(x,y);await p.waitForTimeout(w||1600);await p.screenshot({path:`${out}/${name}-${String(i+1).padStart(2,'0')}.png`,clip});}
await b.close();})().catch(e=>{console.error(e);process.exit(1)});
