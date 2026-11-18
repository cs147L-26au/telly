// npm run test:e2e: serve dist/ and run the browser walkthrough and dictation checks against it.
const {spawn}=require('node:child_process');
// The tests run as child processes; spawn (not spawnSync) keeps this process free to serve them.
const run=(file,env)=>new Promise(resolve=>spawn(process.execPath,[file],{stdio:'inherit',env}).on('exit',code=>resolve(code)));
const {serve}=require('./serve.cjs');
(async()=>{
  const port=Number(process.env.PORT)||8184, url='http://127.0.0.1:'+port;
  const server=await serve(port);
  let failed=0;
  for(const t of ['walkthrough.cjs','dictation.cjs']){
    console.log('\n▶ '+t);
    if(await run(require.resolve('./'+t),{...process.env,TELLY_URL:url})!==0)failed++;
  }
  server.close();
  console.log(failed?`\n${failed} browser test file(s) failed`:'\nAll browser tests passed');
  process.exit(failed?1:0);
})().catch(e=>{console.error(e.message);process.exit(1);});
