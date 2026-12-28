import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { track } from "@vercel/analytics/server";
import type { ToolEvent } from "@/lib/assistant";
import { agentEnabled, runAgent } from "@/lib/agent/run";
import { decodeItems } from "@/lib/calc/items";
import { clientIp, limited } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const Body = z.object({
  locale: z.enum(["en", "ar"]),
  context: z.enum(["site", "calculator"]).optional(),
  scope: z.string().max(6000).optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(24),
});

type Out = { t: "text"; d: string } | { t: "tool"; name: string } | { t: "error"; code: string } | { t: "done" } | ToolEvent;

/** GET tells the browser whether the real agent is on; without a key it runs its demo mode. */
export function GET() {
  return Response.json({ ai: agentEnabled() }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  if (!agentEnabled()) return Response.json({ error: "offline" }, { status: 503 });
  if (limited(`ai:${clientIp(req)}`, 30, 10 * 60_000)) return Response.json({ error: "rate_limited" }, { status: 429 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.messages[0].role !== "user" || parsed.data.messages.at(-1)!.role !== "user") {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const { locale, messages: history, context = "site" } = parsed.data;
  const scope = (parsed.data.scope && decodeItems(parsed.data.scope)) || [];
  const transcript = history.map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`).join("\n");
  const enc = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (o: Out) => controller.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      try {
        await runAgent({
          history,
          context,
          signal: req.signal,
          ctx: { locale, transcript, channel: "web", scope, emit: (e) => send(e) },
          onText: (d) => send({ t: "text", d }),
          onTool: (name) => {
            send({ t: "tool", name });
            if (name === "set_scope") track("agent_scope", { locale, context }).catch(() => {});
          },
        }).then((r) => r.refused && send({ t: "error", code: "refusal" }));
      } catch (err) {
        if (err instanceof Anthropic.RateLimitError) send({ t: "error", code: "busy" });
        else if (err instanceof Anthropic.APIError) {
          console.error("assistant api error", err.status);
          send({ t: "error", code: "api" });
        } else if (!req.signal.aborted) {
          console.error("assistant error", err);
          send({ t: "error", code: "api" });
        }
      }
      send({ t: "done" });
      controller.close();
    },
  });

  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
