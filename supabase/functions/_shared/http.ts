export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MAX_BODY_CHARACTERS = 20_000;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function parseBody(text: string): unknown {
  if (text.length > MAX_BODY_CHARACTERS) throw new HttpError(413, "Request is too large.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "Send a JSON body.");
  }
}

export function postHandler<Input>(read: (body: unknown) => Input, respond: (input: Input) => Promise<unknown>) {
  return async (request: Request) => {
    if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (request.method !== "POST") return json({ error: "Use POST." }, 405);
    try {
      const input = read(parseBody(await request.text()));
      return json(await respond(input));
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status);
      console.error(error);
      return json({ error: "Telly couldn't do that right now. Try again." }, 502);
    }
  };
}
