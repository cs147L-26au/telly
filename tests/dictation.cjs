// Exercise the browser recognition event contract without capturing anyone's microphone.
const {launch}=require('./browser.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.addInitScript(()=>{window.SpeechRecognition=class{
    start(){window.testSpeech=this;}
    stop(){this.onend?.();}
    abort(){this.onend?.();}
  };});
  await page.goto(process.env.TELLY_URL||'http://127.0.0.1:8184');
  const button=name=>page.getByRole('button',{name,exact:true});
  await button('Talk').click();
  await button('Story help').click();await page.getByText('About dictation',{exact:true}).waitFor();await button('Close help').click();
  const field=page.getByRole('textbox',{name:'Voice transcript'});
  await field.fill('Basil');await button('Start dictation').click();
  assert.ok(await button('Add to post').isDisabled());
  // Words still being recognised show inside the box, not under the button.
  await page.evaluate(()=>window.testSpeech.onresult({resultIndex:0,results:[{0:{transcript:'is rea'},isFinal:false}]}));
  await page.waitForFunction(()=>document.querySelector('[aria-label="Voice transcript"]')?.value==='Basil is rea',null,{timeout:3000});
  await page.evaluate(()=>{const result={0:{transcript:'is ready'},isFinal:true};const e={resultIndex:0,results:[result]};window.testSpeech.onresult(e);window.testSpeech.onresult(e);});
  await button('Stop dictation').click();assert.equal(await field.inputValue(),'Basil is ready');
  await button('Start dictation').click();await page.evaluate(()=>{window.testSpeech.onerror({error:'not-allowed'});window.testSpeech.onend();});
  await page.getByText(/Microphone access was denied/).waitFor();await field.fill('Fresh basil is ready');await button('Add to post').click();
  await page.getByText('Fresh basil is ready',{exact:true}).waitFor();await button('Write caption').click();await button('Use notes as caption').click();
  assert.equal(await page.getByRole('textbox',{name:'Caption'}).inputValue(),'Fresh basil is ready');
  console.log('PASS simulated recognition, live words in the box, no duplicate text, stop, denial, edit, save, caption, modal.');
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
