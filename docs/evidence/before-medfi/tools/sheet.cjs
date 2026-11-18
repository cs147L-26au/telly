const {chromium}=require('playwright');const fs=require('fs');const [dir,prefix]=process.argv.slice(2);
const files=fs.readdirSync(dir).filter(f=>f.startsWith(prefix+'-')&&f.endsWith('.png')).sort();
fs.writeFileSync(dir+'/_s.html','<body style="margin:0;background:#333;display:flex;flex-wrap:wrap;gap:6px;font:12px system-ui;color:#fff">'+files.map(f=>`<div><img src="${f}" style="width:230px;display:block">${f}</div>`).join('')+'</body>');
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1450,height:300}});await p.goto('file://'+dir+'/_s.html');await p.waitForTimeout(500);await p.screenshot({path:dir+'/_'+prefix+'.png',fullPage:true});await b.close();})();
