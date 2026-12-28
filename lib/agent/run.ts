import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { runTool, systemPrompt, tools, type AgentCtx } from "@/lib/assistant";
import type { Item } from "@/lib/calc/items";

export const AGENT_MODEL = process.env.RGS_ASSISTANT_MODEL || "claude-opus-5-5";
const MAX_STEPS = 6;

export const agentEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

export type Turn = { role: "user" | "assistant"; content: string };

/**
 * One agent turn: the model may call tools several times before it answers. Used by the website
 * assistant (streamed) and the WhatsApp webhook (collected). Throws Anthropic API errors.
 */
export async function runAgent(opts: {
  history: Turn[];
  ctx: AgentCtx;
  onText?: (d: string) => void;
  onTool?: (name: string) => void;
  signal?: AbortSignal;
  context?: "site" | "calculator" | "whatsapp";
}): Promise<{ text: string; refused: boolean; scope: Item[] }> {
  const { history, ctx } = opts;
  const messages: Anthropic.Beta.BetaMessageParam[] = history.map((m) => ({ role: m.role, content: m.content }));
  // Situation for this turn goes in a system message after the cached history, not in the system prompt.
  const where = opts.context === "calculator" ? "The visitor is using the Site Calculator's 'Describe your job' bar. Focus on building the scope." : opts.context === "whatsapp" ? "The visitor is messaging on WhatsApp. Plain text only, no markdown; keep replies under 600 characters." : "The visitor is using the site assistant.";
  const scopeNote = ctx.scope.length ? `Current Site Calculator request list (items may have been added by hand; keep them unless the visitor asks):\n${JSON.stringify(ctx.scope.map((it) => ({ service: it.s, values: it.v })))}` : "The Site Calculator request list is empty.";
  messages.push({ role: "system", content: `${where} Page language: ${ctx.locale === "ar" ? "Arabic" : "English"} (reply in the visitor's own language). ${scopeNote}` } as unknown as Anthropic.Beta.BetaMessageParam);

  const client = new Anthropic();
  let text = "";
  let retries = 0;
  for (let step = 0; step < MAX_STEPS; step++) {
    const s = client.beta.messages.stream(
      {
        model: AGENT_MODEL,
        max_tokens: 8000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low" },
        cache_control: { type: "ephemeral" },
        system: systemPrompt(),
        tools,
        messages,
      },
      { signal: opts.signal },
    );
    s.on("text", (d) => {
      text += d;
      opts.onText?.(d);
    });
    let msg: Anthropic.Beta.BetaMessage;
    try {
      msg = await s.finalMessage();
      retries = 0;
    } catch (err) {
      if (err instanceof Anthropic.APIError || retries++ >= 2) throw err;
      continue;
    }
    if (msg.stop_reason === "refusal") return { text, refused: true, scope: ctx.scope };
    if (msg.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: msg.content });
      continue;
    }
    const calls = msg.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
    if (calls.length === 0 || msg.stop_reason === "end_turn" || msg.stop_reason === "max_tokens") break;
    messages.push({ role: "assistant", content: msg.content });
    const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
    for (const call of calls) {
      opts.onTool?.(call.name);
      const r = await runTool(call.name, call.input, ctx);
      results.push({ type: "tool_result", tool_use_id: call.id, content: r.content, is_error: r.isError });
    }
    messages.push({ role: "user", content: results });
    if (text) text += "\n";
  }
  return { text, refused: false, scope: ctx.scope };
}
