import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const GRAPH_API = 'https://graph.facebook.com/v27.0';
const CONFIG_FILE = 'supabase/.env.local';
const NEEDED_PERMISSIONS = ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'instagram_basic', 'instagram_content_publish', 'instagram_manage_contents'];

function fail(message) {
  console.error(message);
  process.exit(1);
}

function readConfig() {
  let text;
  try {
    text = readFileSync(CONFIG_FILE, 'utf8');
  } catch {
    fail(`Create ${CONFIG_FILE} with META_APP_ID, META_APP_SECRET and META_USER_TOKEN. docs/PROJECT.md explains where each comes from.`);
  }
  const values = Object.fromEntries(text.split('\n')
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#') && line.includes('='))
    .map(line => [line.slice(0, line.indexOf('=')).trim(), line.slice(line.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]));
  for (const name of ['META_APP_ID', 'META_APP_SECRET', 'META_USER_TOKEN']) if (!values[name]) fail(`${CONFIG_FILE} is missing ${name}.`);
  return values;
}

async function graph(path, params) {
  const url = new URL(`${GRAPH_API}/${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const body = await (await fetch(url)).json();
  if (body.error) fail(`Meta: ${body.error.message}`);
  return body;
}

function choosePage(pages, pageId) {
  if (!pages?.length) fail('This Facebook user doesn’t manage any Page the token can see. When generating the token, choose the test Page.');
  const listed = pages.map(page => `${page.name} (${page.id})`).join(', ');
  if (pageId) return pages.find(page => page.id === pageId) ?? fail(`Page ${pageId} isn’t one of this user’s Pages: ${listed}.`);
  if (pages.length > 1) fail(`This user manages several Pages. Add FB_PAGE_ID=<id> to ${CONFIG_FILE}. Pages: ${listed}.`);
  return pages[0];
}

function saveSecrets(secrets) {
  const folder = mkdtempSync(join(tmpdir(), 'telly-meta-'));
  const file = join(folder, 'meta.env');
  try {
    writeFileSync(file, Object.entries(secrets).map(([name, value]) => `${name}=${value}`).join('\n') + '\n', { mode: 0o600 });
    execFileSync('supabase', ['secrets', 'set', '--env-file', file], { stdio: ['ignore', 'ignore', 'inherit'] });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const config = readConfig();
const { access_token: longLivedUserToken } = await graph('oauth/access_token', {
  grant_type: 'fb_exchange_token',
  client_id: config.META_APP_ID,
  client_secret: config.META_APP_SECRET,
  fb_exchange_token: config.META_USER_TOKEN,
});
const { data: pages } = await graph('me/accounts', { fields: 'id,name,access_token,instagram_business_account{id,username}', access_token: longLivedUserToken });
const page = choosePage(pages, config.FB_PAGE_ID);
const instagram = page.instagram_business_account ?? fail(`${page.name} has no Instagram professional account linked to it. Link one in the Page’s settings, then run this again.`);
const { data: token } = await graph('debug_token', { input_token: page.access_token, access_token: `${config.META_APP_ID}|${config.META_APP_SECRET}` });

saveSecrets({ FB_PAGE_ID: page.id, FB_PAGE_TOKEN: page.access_token, IG_USER_ID: instagram.id });

console.log(`Connected the ${page.name} Page and @${instagram.username} on Instagram. Saved FB_PAGE_ID, FB_PAGE_TOKEN and IG_USER_ID in Supabase.`);
console.log(token.expires_at ? `The Page token expires ${new Date(token.expires_at * 1000).toLocaleString()}.` : 'The Page token doesn’t expire.');
if (token.data_access_expires_at) console.log(`Meta’s data access for it lasts until ${new Date(token.data_access_expires_at * 1000).toLocaleDateString()}; run this again before then.`);
const missing = NEEDED_PERMISSIONS.filter(permission => !token.scopes?.includes(permission));
if (missing.length) console.log(`Missing permissions: ${missing.join(', ')}. Generate a new user token with them ticked and run this again.`);
