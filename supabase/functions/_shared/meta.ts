import { HttpError } from "./http.ts";

const GRAPH_API = "https://graph.facebook.com/v27.0";

export class MetaError extends Error {
  constructor(readonly code: number | undefined, message: string) {
    super(message);
  }
}

function secret(name: "FB_PAGE_TOKEN" | "FB_PAGE_ID" | "IG_USER_ID") {
  const value = Deno.env.get(name);
  if (!value) throw new HttpError(503, `The server is missing ${name}.`);
  return value;
}

export const facebookPageId = () => secret("FB_PAGE_ID");
export const instagramUserId = () => secret("IG_USER_ID");

type Params = Record<string, string>;

async function graph(method: "GET" | "POST" | "DELETE", path: string, params: Params = {}) {
  const url = new URL(`${GRAPH_API}/${path}`);
  const init: RequestInit = { method, headers: { Authorization: `Bearer ${secret("FB_PAGE_TOKEN")}` } };
  if (method === "POST") init.body = new URLSearchParams(params);
  else for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = await fetch(url, init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.error) {
    throw new MetaError(body.error?.code, body.error?.error_user_msg || body.error?.message || `Meta returned HTTP ${response.status}.`);
  }
  return body;
}

export const metaGet = (path: string, params?: Params) => graph("GET", path, params);
export const metaPost = (path: string, params?: Params) => graph("POST", path, params);
export const metaDelete = (path: string) => graph("DELETE", path);
