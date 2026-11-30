const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');
const {serve} = require('../../tests/serve.cjs');

const VIEWPORT = {width: 390, height: 844};
const SHARP = ['--force-device-scale-factor=2'];
const outDir = path.resolve(__dirname, '..', 'public');
const rawDir = path.resolve(__dirname, '..', 'out', 'raw-frames');

async function launchBrowser() {
  try {
    return await chromium.launch({channel: 'chrome', headless: true, args: SHARP});
  } catch {
    return chromium.launch({headless: true, args: SHARP});
  }
}

(async () => {
  const server = await serve(8191);
  const browser = await launchBrowser();
  const shutDown = async () => { await browser.close().catch(() => {}); server.close(); };
  process.on('uncaughtException', async error => { console.error(error); await shutDown(); process.exit(1); });
  fs.rmSync(rawDir, {recursive: true, force: true});
  fs.mkdirSync(rawDir, {recursive: true});
  const context = await browser.newContext({viewport: VIEWPORT, deviceScaleFactor: 2});
  await context.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      const dot = document.createElement('div');
      dot.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;z-index:2147483647;pointer-events:none';
      document.body.appendChild(dot);
      let flip = false;
      window.nudgeRepaint = () => {
        let count = 0;
        const timer = setInterval(() => {
          flip = !flip;
          dot.style.background = flip ? 'rgba(0,0,0,0.01)' : 'rgba(0,0,0,0.02)';
          if (++count > 14) clearInterval(timer);
        }, 50);
      };
    });
  });
  const page = await context.newPage();
  const screencast = await context.newCDPSession(page);
  const shots = [];
  screencast.on('Page.screencastFrame', async ({data, metadata, sessionId}) => {
    const file = path.join(rawDir, `s${String(shots.length).padStart(5, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    shots.push({file, time: metadata.timestamp * 1000});
    await screencast.send('Page.screencastFrameAck', {sessionId}).catch(() => {});
  });
  await screencast.send('Page.startScreencast', {format: 'jpeg', quality: 92, maxWidth: VIEWPORT.width * 2, maxHeight: VIEWPORT.height * 2, everyNthFrame: 1});
  const startedAt = Date.now();
  const log = [];
  const seconds = () => Number(((Date.now() - startedAt) / 1000).toFixed(2));
  page.setDefaultTimeout(8000);

  const settled = () => page.waitForFunction(() => !('vtPending' in document.documentElement.dataset));
  const pause = ms => page.waitForTimeout(ms);
  const tapLocator = async (locator, name) => {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    log.push({
      at: seconds(),
      tap: name,
      x: Number(((box.x + box.width / 2) / VIEWPORT.width).toFixed(3)),
      y: Number(((box.y + box.height / 2) / VIEWPORT.height).toFixed(3)),
    });
    await locator.click();
    await settled();
    await page.evaluate(() => window.nudgeRepaint?.());
  };
  const tap = name => tapLocator(page.getByRole('button', {name, exact: true}), name);
  const tab = name => tapLocator(page.getByRole('tab', {name, exact: true}), name);
  const check = name => tapLocator(page.getByRole('checkbox', {name, exact: true}), name);
  const mark = label => log.push({at: seconds(), mark: label});
  const see = text => page.getByText(text, {exact: true}).first().waitFor();

  try {
    await page.goto('http://127.0.0.1:8191/');
    await see("What's special this week?");
    await pause(2600);

    mark('task 1 start');
    await tap('Review draft: Wildflower honey is back');
    await pause(2800);
    await tap('Choose destinations');
    await pause(1600);
    await check('Instagram');
    await pause(700);
    await check('Facebook');
    await pause(1100);
    await tap('Continue to timing');
    await pause(1500);
    await tap('Post now');
    await pause(2200);
    await tap('Share post');
    await see('Shared post');
    mark('shared');
    await pause(3200);
    await tap('Back');
    mark('all posts');
    await pause(2400);

    mark('task 2 start');
    await tab('Inbox');
    await pause(2200);
    await tap('Reply to maria.eats');
    await pause(1800);
    await tap('Use suggested reply');
    await pause(2200);
    await tap('Send reply');
    await see('Reply sent to @maria.eats.');
    mark('reply sent');
    await pause(2600);

    mark('task 3 start');
    await tab('Studio');
    await pause(700);
    await tab('Create');
    await pause(1100);
    await tap('Talk');
    await pause(1000);
    const transcript = page.getByRole('textbox', {name: 'Voice transcript', exact: true});
    await transcript.click();
    mark('typing transcript');
    await transcript.pressSequentially('Lavender is blooming! First jars of lavender honey at the market Saturday.', {delay: 38});
    await pause(1100);
    await tap('Add to post');
    await pause(2000);
    await tap('Add photo');
    await pause(1400);
    await tap('Lavender tasting');
    await pause(1500);
    await tap('Add to post');
    await pause(1700);
    await tap('Write caption');
    await pause(1300);
    await tap('Use notes as caption');
    await pause(2200);
    await tap('Review post');
    await pause(2600);
    await tap('Choose destinations');
    await pause(1200);
    await check('Instagram');
    await pause(600);
    await check('Facebook');
    await pause(900);
    await tap('Continue to timing');
    await pause(1300);
    await tap('Schedule for later');
    await pause(2400);
    await tap('Review schedule');
    await pause(2000);
    await tap('Schedule post');
    await see('Scheduled post');
    mark('scheduled');
    await pause(3200);
    mark('end');
  } catch (error) {
    await page.screenshot({path: path.join(rawDir, 'failure.png')}).catch(() => {});
    console.error('Failed after', seconds(), 's; last steps:', JSON.stringify(log.slice(-3)));
    await shutDown();
    throw error;
  }

  await screencast.send('Page.stopScreencast');
  await browser.close();
  server.close();

  const endedAt = startedAt + log[log.length - 1].at * 1000;
  const lead = shots.filter(shot => shot.time < startedAt).pop();
  const frames = [...(lead ? [{...lead, time: startedAt}] : []), ...shots.filter(shot => shot.time >= startedAt && shot.time <= endedAt)];
  const list = [];
  frames.forEach((shot, i) => {
    const to = i + 1 < frames.length ? frames[i + 1].time : endedAt;
    list.push(`file '${shot.file}'`, `duration ${Math.max(0.001, (to - shot.time) / 1000).toFixed(4)}`);
  });
  list.push(`file '${frames[frames.length - 1].file}'`);
  const listFile = path.join(rawDir, 'frames.txt');
  fs.writeFileSync(listFile, list.join('\n'));
  fs.mkdirSync(outDir, {recursive: true});
  const mp4 = path.join(outDir, 'placeholder.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-vf', `scale=${VIEWPORT.width * 2}:${VIEWPORT.height * 2},fps=30,format=yuv420p`, '-c:v', 'libx264', '-crf', '16', '-movflags', '+faststart', mp4]);
  fs.writeFileSync(path.resolve(__dirname, '..', 'out', 'placeholder-log.json'), JSON.stringify(log, null, 1));
  console.log('Wrote', mp4);
  console.log(JSON.stringify(log));
})().catch(error => {
  console.error(error);
  process.exit(1);
});
