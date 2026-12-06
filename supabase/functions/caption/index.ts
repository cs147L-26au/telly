import { askForJson, type ContentBlock } from "../_shared/claude.ts";
import { describeFarm, type FarmContext, readFarmContext } from "../_shared/farm.ts";
import { HttpError, postHandler } from "../_shared/http.ts";
import { isRecord, list, optionalText, requireText, uploadedPhotoPrefix } from "../_shared/validate.ts";

type Photo = { description?: string; url?: string };
type CaptionRequest = FarmContext & { notes: string[]; photos: Photo[] };
type CaptionDraft = { title: string; caption: string };

const SYSTEM = `You write social media posts for a small farm that sells at farmers markets. The vendor gives you this week's notes, voice transcripts and photos, and you turn them into one post. The vendor reviews and edits it before sharing it on Instagram and Facebook.

Write in the farm's own voice: warm, plain and specific, the way the vendor would talk to a regular at the stall. Use "we" for the farm.

Use only what the vendor told you or what is clearly visible in the photos. Never invent prices, quantities, varieties, awards, health benefits or market details. If the vendor names a market, use it. Otherwise, if a next market is listed, invite people to it with its day and hours, and the stall if one is given.

Keep the caption under 60 words, with at most two emoji and no hashtags. Transcripts are spoken, so leave out filler words and false starts.

Also write a title of two to six words that helps the vendor recognize this draft in their list of posts. Customers never see the title.`;

const SCHEMA = {
  type: "object",
  properties: { title: { type: "string" }, caption: { type: "string" } },
  required: ["title", "caption"],
  additionalProperties: false,
};

function readPhoto(value: unknown, index: number): Photo {
  if (!isRecord(value)) throw new HttpError(400, `photos[${index}] must be an object.`);
  const url = optionalText(value.url, `photos[${index}].url`, 600);
  if (url && !url.startsWith(uploadedPhotoPrefix())) {
    throw new HttpError(400, "Photos must be uploaded to Telly's photo storage first.");
  }
  return { url, description: optionalText(value.description, `photos[${index}].description`, 300) };
}

function read(body: unknown): CaptionRequest {
  if (!isRecord(body)) throw new HttpError(400, "Send a JSON object.");
  const notes = list(body.notes, "notes", 12).map((note, index) => requireText(note, `notes[${index}]`, 2000));
  const photos = list(body.photos, "photos", 4).map(readPhoto);
  if (!notes.length && !photos.length) throw new HttpError(400, "Add a note, transcript or photo first.");
  return { ...readFarmContext(body), notes, photos };
}

function describeMaterial({ notes, photos }: CaptionRequest): string {
  const photoLines = photos.map((photo, index) => `- Photo ${index + 1}${photo.description ? `: ${photo.description}` : ""}`);
  return [
    notes.length ? `The vendor's notes and transcripts:\n${notes.map(note => `- ${note}`).join("\n")}` : "The vendor wrote no notes.",
    photoLines.length && `Photos (labels the vendor gave them):\n${photoLines.join("\n")}`,
  ].filter(Boolean).join("\n\n");
}

Deno.serve(postHandler(read, input => {
  const images: ContentBlock[] = input.photos.flatMap(photo =>
    photo.url ? [{ type: "image", source: { type: "url", url: photo.url } }] : []
  );
  const text: ContentBlock = { type: "text", text: `${describeFarm(input)}\n\n${describeMaterial(input)}` };
  return askForJson<CaptionDraft>(SYSTEM, [...images, text], SCHEMA);
}));
