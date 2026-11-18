// Launch for the browser tests: installed Google Chrome if present, otherwise Playwright's own
// Chromium (install once with `npx playwright install chromium`). Set PW_CHANNEL=chromium to force it.
const {chromium}=require('playwright');
exports.launch=async()=>{
  if(process.env.PW_CHANNEL!=='chromium'){
    try{return await chromium.launch({channel:'chrome',headless:true});}catch{}
  }
  return chromium.launch({headless:true});
};
