import { HttpError } from "./http.ts";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function record(value: unknown, field: string): Record<string, unknown> {
  if (!isRecord(value)) throw new HttpError(400, `${field} must be an object.`);
  return value;
}

export function requireText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `${field} is required.`);
  if (value.length > maxLength) throw new HttpError(400, `${field} is longer than ${maxLength} characters.`);
  return value.trim();
}

export function optionalText(value: unknown, field: string, maxLength: number): string | undefined {
  return value === undefined || value === null || value === "" ? undefined : requireText(value, field, maxLength);
}

export function list(value: unknown, field: string, maxItems: number): unknown[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new HttpError(400, `${field} must be a list.`);
  if (value.length > maxItems) throw new HttpError(400, `${field} can have at most ${maxItems} items.`);
  return value;
}

export function uploadedPhotoPrefix() {
  return `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/post-photos/`;
}
