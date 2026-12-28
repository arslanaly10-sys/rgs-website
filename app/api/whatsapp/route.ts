import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { get, put } from "@vercel/blob";
import Anthropic from "@anthropic-ai/sdk";
import { runAgent, agentEnabled, type Turn } from "@/lib/agent/run";
import { parseJob } from "@/lib/agent/parse";
import { encodeItems, type Item } from "@/lib/calc/items";
import { SITE_URL } from "@/lib/site";
import { storeEnabled } from "@/lib/store";
import { limited } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

/*
 * WhatsApp agent (WhatsApp Business Cloud API). Built ready and switched off: it answers only
 * once WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, WHATSAPP_VERIFY_TOKEN and WHATSAPP_APP_SECRET are set.
 * Meta's webhook is checked with the app secret; each chat keeps its last 20 turns for 7 days in
 * the private Blob store under a hash of the number. The agent may send a request to the team
 * only after the client confirms the summary in the chat.
 */

const env = () => ({ token: process.env.WHATSAPP_TOKEN, phoneId: process.env.WHATSAPP_PHONE_ID, verify: process.env.WHATSAPP_VERIFY_TOKEN, secret: process.env.WHATSAPP_APP_SECRET });
const enabled = () => {
  const e = env();
  return Boolean(e.token && e.phoneId && e.verify && e.secret);
};

/** Meta's one-time subscription check. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const e = env();
  if (!enabled()) return new Response("WhatsApp agent is switched off", { status: 503 });
  if (u.searchParams.get("hub.mode") === "subscribe" && u.searchParams.get("hub.verify_token") === e.verify) return new Response(u.searchParams.get("hub.challenge") ?? "", { status: 200 });
  return new Response("Forbidden", { status: 403 });
}

type Thread = { turns: Turn[]; scope: Item[]; locale: "en" | "ar"; at: string };
const seen = new Set<string>();

export async function POST(req: Request) {
  if (!enabled()) return new Response(null, { status: 503 });
  const raw = await req.text();
  const sig = req.headers.get("x-hub-signature-256") ?? "";
  const want = `sha256=${createHmac("sha256", env().secret!).update(raw).digest("hex")}`;
  if (sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return new Response("Bad signature", { status: 401 });

  let body: { entry?: { changes?: { value?: { messages?: { id: string; from: string; type: string; text?: { body: string } }[] } }[] }[] };
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  const msgs = (body.entry ?? []).flatMap((e) => e.changes ?? []).flatMap((c) => c.value?.messages ?? []);
  // Answer Meta straight away; the agent replies after the response, so slow turns are not retried.
  after(async () => {
    for (const m of msgs) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      if (seen.size > 2000) seen.clear();
      if (limited(`wa:${m.from}`, 20, 10 * 60_000)) continue;
      await handle(m.from, m.type === "text" ? (m.text?.body ?? "").slice(0, 2000) : "", m.type).catch((e) => console.error("whatsapp turn failed", e instanceof Anthropic.APIError ? e.status : (e as Error).name));
    }
  });
  return new Response(null, { status: 200 });
}

const isArabic = (s: string) => /[\u0600-\u06FF]/.test(s);
const threadPath = (from: string) => `wa/${createHash("sha256").update(`rgs-wa:${from}`).digest("hex").slice(0, 40)}.json`;

async function load(from: string): Promise<Thread | null> {
  if (!storeEnabled()) return null;
  const r = await get(threadPath(from), { access: "private", useCache: false }).catch(() => null);
  if (!r || r.statusCode !== 200) return null;
  try {
    const t = JSON.parse(await new Response(r.stream).text()) as Thread;
    return Date.now() - +new Date(t.at) < 7 * 86_400_000 ? t : null;
  } catch {
    return null;
  }
}

async function save(from: string, t: Thread) {
  if (!storeEnabled()) return;
  await put(threadPath(from), JSON.stringify({ ...t, turns: t.turns.slice(-20), at: new Date().toISOString() }), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true }).catch(() => {});
}

async function send(to: string, text: string) {
  const e = env();
  await fetch(`https://graph.facebook.com/v21.0/${e.phoneId}/messages`, {
    method: "POST",
    headers: { authorization: `Bearer ${e.token}`, "content-type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text.slice(0, 4000), preview_url: true } }),
    signal: AbortSignal.timeout(15_000),
  });
}

async function handle(from: string, text: string, type: string) {
  const t: Thread = (await load(from)) ?? { turns: [], scope: [], locale: "en", at: new Date().toISOString() };
  if (text) t.locale = isArabic(text) ? "ar" : "en";
  const ar = t.locale === "ar";
  const calc = (items: Item[]) => `${SITE_URL}/calculator/${t.locale}${items.length ? `?s=${encodeItems(items)}` : ""}`;

  if (!text) {
    await send(from, ar ? `أستطيع قراءة الرسائل النصية فقط هنا. لقراءة مخطط أو ملف PDF، ارفعه في الحاسبة: ${calc(t.scope)}` : `I can only read text here. To have a drawing or PDF read, upload it in the Site Calculator: ${calc(t.scope)}`);
    return void type;
  }

  if (!agentEnabled()) {
    // No API key: the simple reader builds the scope and links to the calculator.
    const said = [...t.turns.filter((x) => x.role === "user").map((x) => x.content), text].join(". ");
    const p = parseJob(said);
    t.scope = p.items;
    const reply = p.items.length
      ? ar
        ? `جهّزت نطاقاً مبدئياً لعملك. راجعه وأرسله من هنا: ${calc(p.items)}\nأو اتصل على 920016980.`
        : `I've drafted an indicative scope for your job. Check it and send it from here: ${calc(p.items)}\nOr call 9200 16 980.`
      : ar
        ? "صف العمل بالمقاسات، مثل: عزل خزان قطره ٢٠ م وارتفاعه ١٥ م. أو اتصل على 920016980."
        : "Describe the job with sizes, e.g. insulate a tank 20 m diameter, 15 m high. Or call 9200 16 980.";
    t.turns.push({ role: "user", content: text }, { role: "assistant", content: reply });
    await save(from, t);
    await send(from, reply);
    return;
  }

  t.turns.push({ role: "user", content: text });
  const r = await runAgent({
    history: t.turns,
    context: "whatsapp",
    ctx: {
      locale: t.locale,
      channel: "whatsapp",
      from,
      transcript: t.turns.map((x) => `${x.role === "user" ? "Client" : "RGS assistant"}: ${x.content}`).join("\n").slice(-6000),
      scope: t.scope,
      emit: (e) => {
        if (e.t === "scope") t.scope = e.items;
      },
    },
  });
  let reply = r.refused ? (ar ? "لا أستطيع المساعدة في هذا. اتصل على 920016980." : "I can't help with that one. Please call 9200 16 980.") : r.text.trim();
  if (r.scope.length) {
    t.scope = r.scope;
    reply += ar ? `\n\nنطاقك في الحاسبة: ${calc(t.scope)}` : `\n\nYour scope in the calculator: ${calc(t.scope)}`;
  }
  t.turns.push({ role: "assistant", content: reply || "…" });
  await save(from, t);
  if (reply) await send(from, reply);
}
