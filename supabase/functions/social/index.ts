import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { HttpError, postHandler } from "../_shared/http.ts";
import { facebookPageId, instagramUserId, MetaError, metaDelete, metaGet, metaPost } from "../_shared/meta.ts";
import { isRecord, list, optionalText, requireText, uploadedPhotoPrefix } from "../_shared/validate.ts";

const PLATFORMS = ["Instagram", "Facebook"] as const;
type Platform = typeof PLATFORMS[number];

const SAMPLE_PHOTO_IDS = ["wildflower", "spring", "lavender", "calave"];
const MAX_CAPTION_LENGTH = 2200;
const CONTAINER_CHECKS = 10;
const CONTAINER_CHECK_INTERVAL_MS = 1500;

type Photo = { sampleId?: string; url?: string };
type Target = { postId: string; platforms: Platform[] };
type SocialRequest =
  | ({ action: "publish"; caption: string; photo?: Photo } & Target)
  | ({ action: "edit"; caption: string } & Target)
  | ({ action: "remove" } & Target)
  | { action: "status" };
type PlatformResult = { platform: Platform; ok: true; permalink?: string } | { platform: Platform; ok: false; error: string };
type StoredPost = { platform: Platform; platform_post_id: string; permalink: string | null; removed_at: string | null };

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

function isPlatform(value: unknown): value is Platform {
  return PLATFORMS.includes(value as Platform);
}

function readPlatforms(value: unknown): Platform[] {
  const platforms = list(value, "platforms", PLATFORMS.length);
  if (!platforms.length) throw new HttpError(400, "Choose Instagram, Facebook or both.");
  if (!platforms.every(isPlatform)) throw new HttpError(400, "Telly posts only to Instagram and Facebook.");
  return [...new Set(platforms)];
}

function readPhoto(value: unknown): Photo | undefined {
  if (value === undefined || value === null) return undefined;
  if (!isRecord(value)) throw new HttpError(400, "photo must be an object.");
  const sampleId = optionalText(value.sampleId, "photo.sampleId", 40);
  const url = optionalText(value.url, "photo.url", 600);
  if (sampleId && !SAMPLE_PHOTO_IDS.includes(sampleId)) throw new HttpError(400, "That sample photo doesn't exist.");
  if (url && !url.startsWith(uploadedPhotoPrefix())) throw new HttpError(400, "Photos must be uploaded to Telly's photo storage first.");
  return { sampleId, url };
}

function readCaption(value: unknown): string {
  const caption = requireText(value, "caption", 100_000);
  if (caption.length > MAX_CAPTION_LENGTH) throw new HttpError(400, `Captions can be at most ${MAX_CAPTION_LENGTH.toLocaleString("en-US")} characters.`);
  return caption;
}

function read(body: unknown): SocialRequest {
  if (!isRecord(body)) throw new HttpError(400, "Send a JSON object.");
  if (body.action === "status") return { action: "status" };
  if (body.action !== "publish" && body.action !== "edit" && body.action !== "remove") {
    throw new HttpError(400, "action must be publish, edit, remove or status.");
  }
  const target = { postId: requireText(body.postId, "postId", 100), platforms: readPlatforms(body.platforms) };
  if (body.action === "remove") return { action: "remove", ...target };
  if (body.action === "edit") return { action: "edit", ...target, caption: readCaption(body.caption) };
  return { action: "publish", ...target, caption: readCaption(body.caption), photo: readPhoto(body.photo) };
}

function photoAddress(photo?: Photo) {
  if (photo?.url) return photo.url;
  if (photo?.sampleId) return `${uploadedPhotoPrefix()}samples/${photo.sampleId}.jpg`;
  return undefined;
}

function explain(platform: Platform, error: unknown): string {
  if (error instanceof HttpError) return error.message;
  if (error instanceof MetaError) {
    if (error.code === 190) return `Meta rejected Telly's ${platform} token (${error.message}). Make a new Page token and update FB_PAGE_TOKEN.`;
    if (error.code === 10 || (error.code !== undefined && error.code >= 200 && error.code < 300)) {
      return `Telly's ${platform} connection is missing a permission. ${error.message}`;
    }
    if (error.code !== undefined && [4, 17, 32, 613].includes(error.code)) return `${platform} is limiting how often Telly can post. Try again in a few minutes.`;
    return `${platform} said: ${error.message}`;
  }
  console.error(error);
  return `Telly couldn't reach ${platform}. Try again.`;
}

async function eachPlatform(platforms: Platform[], work: (platform: Platform) => Promise<string | undefined>): Promise<PlatformResult[]> {
  return await Promise.all(platforms.map(async (platform): Promise<PlatformResult> => {
    try {
      return { platform, ok: true, permalink: await work(platform) };
    } catch (error) {
      return { platform, ok: false, error: explain(platform, error) };
    }
  }));
}

async function storedPost(postId: string, platform: Platform): Promise<StoredPost | null> {
  const { data, error } = await db.from("platform_posts").select("platform, platform_post_id, permalink, removed_at")
    .eq("telly_post_id", postId).eq("platform", platform).maybeSingle();
  if (error) throw error;
  return data;
}

async function livePost(postId: string, platform: Platform): Promise<StoredPost> {
  const post = await storedPost(postId, platform);
  if (!post || post.removed_at) throw new HttpError(409, `Telly didn't post this to ${platform}, so it can't change it there.`);
  return post;
}

async function record(postId: string, platform: Platform, changes: Record<string, unknown>) {
  const { error } = await db.from("platform_posts").upsert({ telly_post_id: postId, platform, ...changes }, { onConflict: "telly_post_id,platform" });
  if (error) throw error;
}

const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function waitForInstagramContainer(containerId: string) {
  for (let check = 0; check < CONTAINER_CHECKS; check++) {
    const { status_code } = await metaGet(containerId, { fields: "status_code" });
    if (status_code === "FINISHED") return;
    if (status_code === "ERROR" || status_code === "EXPIRED") throw new HttpError(502, "Instagram couldn't process the photo.");
    await pause(CONTAINER_CHECK_INTERVAL_MS);
  }
  throw new HttpError(504, "Instagram is taking too long to process the photo. Try again.");
}

async function publishToFacebook(caption: string, image?: string) {
  const pageId = facebookPageId();
  const created = image ? await metaPost(`${pageId}/photos`, { url: image, caption }) : await metaPost(`${pageId}/feed`, { message: caption });
  return String(created.post_id ?? created.id);
}

async function publishToInstagram(caption: string, image?: string) {
  if (!image) throw new HttpError(400, "Instagram posts need a photo.");
  if (!/\.jpe?g$/i.test(new URL(image).pathname)) throw new HttpError(400, "Instagram only accepts JPEG photos. Choose a JPEG and try again.");
  const container = await metaPost(`${instagramUserId()}/media`, { image_url: image, caption });
  await waitForInstagramContainer(container.id);
  const published = await metaPost(`${instagramUserId()}/media_publish`, { creation_id: container.id });
  return String(published.id);
}

async function permalinkFor(platform: Platform, platformPostId: string) {
  if (platform === "Facebook") return `https://www.facebook.com/${platformPostId}`;
  try {
    return (await metaGet(platformPostId, { fields: "permalink" })).permalink as string | undefined;
  } catch {
    return undefined;
  }
}

function publish(request: Extract<SocialRequest, { action: "publish" }>) {
  const image = photoAddress(request.photo);
  return eachPlatform(request.platforms, async platform => {
    const existing = await storedPost(request.postId, platform);
    if (existing && !existing.removed_at) return existing.permalink ?? undefined;
    const platformPostId = platform === "Facebook" ? await publishToFacebook(request.caption, image) : await publishToInstagram(request.caption, image);
    const permalink = await permalinkFor(platform, platformPostId);
    await record(request.postId, platform, { platform_post_id: platformPostId, permalink, published_at: new Date().toISOString(), edited_at: null, removed_at: null });
    return permalink;
  });
}

function edit(request: Extract<SocialRequest, { action: "edit" }>) {
  return eachPlatform(request.platforms, async platform => {
    if (platform === "Instagram") throw new HttpError(400, "Instagram doesn't let apps change a caption after posting.");
    const post = await livePost(request.postId, platform);
    await metaPost(post.platform_post_id, { message: request.caption });
    await record(request.postId, platform, { platform_post_id: post.platform_post_id, edited_at: new Date().toISOString() });
    return post.permalink ?? undefined;
  });
}

function remove(request: Extract<SocialRequest, { action: "remove" }>) {
  return eachPlatform(request.platforms, async platform => {
    const post = await livePost(request.postId, platform);
    try {
      await metaDelete(post.platform_post_id);
    } catch (error) {
      if (platform === "Instagram" && error instanceof MetaError && error.code === 10) {
        throw new HttpError(403, "Telly can't delete Instagram posts yet: its Meta token needs the instagram_manage_contents permission. Delete it in the Instagram app for now.");
      }
      throw error;
    }
    await record(request.postId, platform, { platform_post_id: post.platform_post_id, removed_at: new Date().toISOString() });
    return undefined;
  });
}

async function status() {
  const [page, instagram] = await Promise.allSettled([
    metaGet(facebookPageId(), { fields: "name,instagram_business_account" }),
    metaGet(instagramUserId(), { fields: "username" }),
  ]);
  const describe = (result: PromiseSettledResult<Record<string, unknown>>, platform: Platform) =>
    result.status === "fulfilled" ? { ok: true, ...result.value } : { ok: false, error: explain(platform, result.reason) };
  const linkedInstagram = page.status === "fulfilled" ? (page.value.instagram_business_account as { id?: string } | undefined)?.id : undefined;
  return {
    facebook: describe(page, "Facebook"),
    instagram: describe(instagram, "Instagram"),
    instagramLinkedToPage: linkedInstagram === Deno.env.get("IG_USER_ID"),
  };
}

async function respond(request: SocialRequest) {
  if (request.action === "status") return await status();
  const results = request.action === "publish" ? await publish(request) : request.action === "edit" ? await edit(request) : await remove(request);
  return { results };
}

Deno.serve(postHandler(read, respond));
