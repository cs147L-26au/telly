import { askForJson } from "../_shared/claude.ts";
import { describeFarm, type FarmContext, readFarmContext } from "../_shared/farm.ts";
import { HttpError, postHandler } from "../_shared/http.ts";
import { isRecord, list, requireText } from "../_shared/validate.ts";

type ReplyRequest = FarmContext & { customer: string; platform: string; question: string; savedReplies: string[] };
type ReplySuggestion = { suggestion: string };

const SYSTEM = `You draft replies to customers who message a small farm that sells at farmers markets. The vendor reviews and edits every reply before it is sent.

Answer the customer's question in one or two short sentences, warmly and plainly, as the farm ("we"). Use only the farm details and market days you are given. If they don't answer the question, don't guess: say you'll check, or invite the customer to ask at the stall. Never invent prices, stock, shipping options or health claims. Use at most one emoji.

If the vendor has saved replies, match their tone.`;

const SCHEMA = {
  type: "object",
  properties: { suggestion: { type: "string" } },
  required: ["suggestion"],
  additionalProperties: false,
};

function read(body: unknown): ReplyRequest {
  if (!isRecord(body)) throw new HttpError(400, "Send a JSON object.");
  return {
    ...readFarmContext(body),
    customer: requireText(body.customer, "customer", 80),
    platform: requireText(body.platform, "platform", 40),
    question: requireText(body.question, "question", 2000),
    savedReplies: list(body.savedReplies, "savedReplies", 10).map((reply, index) => requireText(reply, `savedReplies[${index}]`, 600)),
  };
}

function describeConversation({ customer, platform, question, savedReplies }: ReplyRequest): string {
  return [
    `Message from ${customer} on ${platform}:\n${question}`,
    savedReplies.length && `The vendor's saved replies:\n${savedReplies.map(reply => `- ${reply}`).join("\n")}`,
  ].filter(Boolean).join("\n\n");
}

Deno.serve(postHandler(read, input =>
  askForJson<ReplySuggestion>(SYSTEM, [{ type: "text", text: `${describeFarm(input)}\n\n${describeConversation(input)}` }], SCHEMA)
));
