import Anthropic from "npm:@anthropic-ai/sdk@1.10.0";
import { HttpError } from "./http.ts";

const MODEL = "claude-opus-5-5";

export type ContentBlock = Anthropic.Beta.BetaContentBlockParam;
export type JsonSchema = Record<string, unknown>;

let client: Anthropic | undefined;

function anthropic() {
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) throw new HttpError(503, "The server is missing ANTHROPIC_API_KEY. Run npm run backend:secrets.");
  return (client ??= new Anthropic({ apiKey }));
}

async function send(system: string, content: ContentBlock[], schema: JsonSchema) {
  try {
    return await anthropic().beta.messages.create({
      model: MODEL,
      max_tokens: 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      system,
      messages: [{ role: "user", content }],
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) throw new HttpError(429, "Telly is busy. Try again in a minute.");
    throw error;
  }
}

export async function askForJson<Output>(system: string, content: ContentBlock[], schema: JsonSchema): Promise<Output> {
  const response = await send(system, content, schema);
  console.log(JSON.stringify({ model: response.model, stop_reason: response.stop_reason, usage: response.usage }));
  if (response.stop_reason === "refusal") {
    throw new HttpError(422, "Telly couldn't write this one. Try rewording your notes.");
  }
  const text = response.content.find((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text");
  try {
    return JSON.parse(text?.text ?? "") as Output;
  } catch {
    throw new HttpError(502, "Telly's answer came back incomplete. Try again.");
  }
}
