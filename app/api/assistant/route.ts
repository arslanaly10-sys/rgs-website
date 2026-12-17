import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { track } from "@vercel/analytics/server";
import { runTool, systemPrompt, tools, type ToolEvent } from "@/lib/assistant";
import { clientIp, limited } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.RGS_ASSISTANT_MODEL || "claude-opus-5-5";
const MAX_STEPS = 6;

const Body = z.object({
  locale: z.enum(["en", "ar"]),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(24),
});

type Out = { t: "text"; d: string } | { t: "tool"; name: string } | { t: "error"; code: string } | { t: "done" } | ToolEvent;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "offline" }, { status: 503 });
  if (limited(`ai:${clientIp(req)}`, 30, 10 * 60_000)) return Response.json({ error: "rate_limited" }, { status: 429 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.messages[0].role !== "user" || parsed.data.messages.at(-1)!.role !== "user") {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const { locale, messages: history } = parsed.data;

  // Earlier turns come back as plain text from the browser; this turn's tool calls stay server-side.
  const messages: Anthropic.Beta.BetaMessageParam[] = history.map((m) => ({ role: m.role, content: m.content }));
  if (locale === "ar") messages.push({ role: "system", content: "The visitor is browsing the Arabic site." } as unknown as Anthropic.Beta.BetaMessageParam);
  const transcript = history.map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`).join("\n");

  const client = new Anthropic();
  const enc = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (o: Out) => controller.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      const ctx = { locale, transcript, emit: (e: ToolEvent) => send(e) };
      let retries = 0;
      try {
        for (let step = 0; step < MAX_STEPS; step++) {
          const s = client.beta.messages.stream(
            {
              model: MODEL,
              max_tokens: 8000,
              betas: ["server-side-fallback-2026-07-01"],
              fallbacks: "default",
              output_config: { effort: "low" },
              cache_control: { type: "ephemeral" },
              system: systemPrompt(),
              tools,
              messages,
            },
            { signal: req.signal },
          );
          s.on("text", (d) => send({ t: "text", d }));

          let msg: Anthropic.Beta.BetaMessage;
          try {
            msg = await s.finalMessage();
            retries = 0;
          } catch (err) {
            // A tool input that could not be parsed, or a dropped connection: re-issue the turn once or twice.
            if (err instanceof Anthropic.APIError || retries++ >= 2) throw err;
            continue;
          }

          if (msg.stop_reason === "refusal") {
            send({ t: "error", code: "refusal" });
            break;
          }
          if (msg.stop_reason === "pause_turn") {
            messages.push({ role: "assistant", content: msg.content });
            continue;
          }
          const calls = msg.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
          if (calls.length === 0 || msg.stop_reason === "end_turn") break;
          if (msg.stop_reason === "max_tokens") {
            send({ t: "error", code: "too_long" });
            break;
          }

          messages.push({ role: "assistant", content: msg.content });
          const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
          for (const call of calls) {
            send({ t: "tool", name: call.name });
            const r = await runTool(call.name, call.input, ctx);
            results.push({ type: "tool_result", tool_use_id: call.id, content: r.content, is_error: r.isError });
            if (call.name === "submit_quote_request" && !r.isError) {
              await track("lead_submitted", { source: "assistant", locale }).catch(() => {});
            }
          }
          messages.push({ role: "user", content: results });
        }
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
