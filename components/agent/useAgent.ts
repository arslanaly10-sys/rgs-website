"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getAgent, DEMOS } from "@/content/agent";
import { aiEnabled, applyAgentScope, readList } from "@/lib/agent/bus";
import { encodeItems, sizeOf, type Item } from "@/lib/calc/items";
import { stat, submitLead, track } from "@/lib/track";

export type ConfirmLead = { name: string; phone: string; email: string; company: string; services: string[]; location: string; start: string; details: string };
export type Card =
  | { kind: "lead"; ref: string; delivered: boolean }
  | { kind: "wa"; url: string }
  | { kind: "scope"; n: number }
  | { kind: "confirm"; lead: ConfirmLead; state: "idle" | "sending" | "sent" | "failed"; ref?: string };
export type Msg = { role: "user" | "assistant"; content: string; cards?: Card[]; error?: string; demo?: boolean };

export type AgentLabels = { thinking: string; tools: Record<string, string>; offline: string; busy: string; refusal: string; error: string };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * The shared agent conversation for the site assistant and the calculator's "Describe your job"
 * bar. With an API key it streams the real agent; without one it runs demo mode, which reads the
 * job with the local parser and answers from fixed wording. Either way the scope lands in the
 * request list, and nothing is sent until the client presses a Send button.
 */
export function useAgent(locale: "en" | "ar", context: "site" | "calculator", labels: AgentLabels) {
  const A = getAgent(locale);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [ai, setAi] = useState<boolean | null>(null);
  const owned = useRef<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const msgsRef = useRef<Msg[]>([]);
  msgsRef.current = msgs;

  useEffect(() => {
    let live = true;
    aiEnabled().then((v) => live && setAi(v));
    return () => {
      live = false;
      abortRef.current?.abort();
    };
  }, []);

  const patch = (fn: (m: Msg) => Msg) => setMsgs((all) => [...all.slice(0, -1), fn(all[all.length - 1])]);
  const addCard = (c: Card) => patch((m) => ({ ...m, cards: [...(m.cards ?? []), c] }));

  const applyScope = useCallback(
    (items: Item[], via: "ai" | "demo" | "read") => {
      const r = applyAgentScope(owned.current, items);
      owned.current = r.owned;
      stat("agent_scope", { kind: via, svc: [...new Set(items.map((i) => i.s))].join("+") });
      items.forEach((i) => stat("item_added", { svc: i.s, kind: via === "read" ? "upload" : "agent", size: sizeOf(i) }));
      return r.list.length;
    },
    [],
  );

  /** Demo mode: parse everything the client has said so far, so a later answer completes the scope. */
  const local = async (q: string) => {
    const said = [...msgsRef.current.filter((m) => m.role === "user").map((m) => m.content), q].join(". ");
    const { parseJob } = await import("@/lib/agent/parse"); // loaded on first use, not with the page
    const p = parseJob(said);
    let reply: string;
    let n = 0;
    if (!p.items.length) reply = A.nothing;
    else {
      n = applyScope(p.items, "demo");
      const names = [...new Set(p.items.filter((i) => !(p.autoScaffold && i.s === "scaffold")).map((i) => A.svc[i.s]))];
      const lines = [A.added(names)];
      if (p.autoScaffold) lines.push(A.scaffoldToo);
      if (p.asks.length) lines.push(`${A.askIntro}\n${p.asks.slice(0, 3).map((a) => `- ${A.asks[a]}`).join("\n")}`);
      else lines.push(A.ready);
      reply = lines.join("\n\n");
    }
    await wait(350);
    setStatus("");
    // type it out, so the demo reads like the real thing
    for (let i = 0; i < reply.length; i += 6) {
      const part = reply.slice(0, i + 6);
      patch((m) => ({ ...m, content: part, demo: true }));
      await wait(14);
    }
    if (n && context === "site") addCard({ kind: "scope", n });
  };

  const ask = async (text: string) => {
    const q = text.trim().slice(0, 2000);
    if (!q || busy) return;
    const history: Msg[] = [...msgsRef.current, { role: "user", content: q }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    msgsRef.current = history;
    setBusy(true);
    setStatus(labels.thinking);
    track("assistant_message", { locale, context, turn: history.filter((m) => m.role === "user").length });
    stat("agent_message", { kind: context });

    try {
      const on = ai ?? (await aiEnabled());
      if (!on) return void (await local(q));

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const list = readList();
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          locale,
          context,
          scope: list.length ? encodeItems(list) : undefined,
          messages: history
            .filter((m) => m.content && !m.error)
            .slice(-20)
            .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
            .filter((m, i, a) => !(i === 0 && m.role === "assistant") && !(i > 0 && a[i - 1].role === m.role)),
        }),
      });
      if (res.status === 503) {
        setAi(false);
        return void (await local(q));
      }
      if (!res.ok || !res.body) {
        patch((m) => ({ ...m, error: res.status === 429 ? labels.busy : labels.error }));
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const ev = JSON.parse(line);
          if (ev.t === "text") {
            setStatus("");
            patch((m) => ({ ...m, content: m.content + ev.d }));
          } else if (ev.t === "tool") setStatus(labels.tools[ev.name] ?? labels.thinking);
          else if (ev.t === "scope") {
            const n = applyScope(ev.items as Item[], "ai");
            if (context === "site") addCard({ kind: "scope", n });
          } else if (ev.t === "confirm") addCard({ kind: "confirm", lead: ev.lead, state: "idle" });
          else if (ev.t === "lead") addCard({ kind: "lead", ref: ev.ref, delivered: ev.delivered });
          else if (ev.t === "wa") addCard({ kind: "wa", url: ev.url });
          else if (ev.t === "error") {
            const code = ev.code === "busy" ? labels.busy : ev.code === "refusal" ? labels.refusal : labels.error;
            patch((m) => ({ ...m, error: m.content ? undefined : code }));
          }
        }
      }
    } catch {
      if (!abortRef.current?.signal.aborted) patch((m) => ({ ...m, error: labels.error }));
    } finally {
      setBusy(false);
      setStatus("");
    }
  };

  /** Plays one of the scripted example jobs, turn by turn. */
  const playDemo = async (i: number) => {
    const script = DEMOS[locale][i];
    track("agent_demo", { locale, demo: i });
    for (const turn of script) {
      await ask(turn.user);
      await wait(700);
    }
  };

  /** Adds an assistant message from outside the chat, e.g. the result of reading a drawing. */
  const say = (content: string, cards?: Card[]) => setMsgs((all) => [...all, { role: "assistant", content, cards, demo: ai === false }]);

  /** The client pressed Send on a confirmation card. */
  const sendConfirm = async (mi: number, ci: number) => {
    const card = msgsRef.current[mi]?.cards?.[ci];
    if (!card || card.kind !== "confirm" || card.state === "sending" || card.state === "sent") return;
    const setCard = (c: Partial<Extract<Card, { kind: "confirm" }>>) =>
      setMsgs((all) => all.map((m, k) => (k !== mi ? m : { ...m, cards: m.cards?.map((x, j) => (j === ci && x.kind === "confirm" ? { ...x, ...c } : x)) })));
    setCard({ state: "sending" });
    const l = card.lead;
    const res = await submitLead({ source: "assistant", locale, name: l.name, phone: l.phone, email: l.email, company: l.company || undefined, services: l.services.slice(0, 12), region: l.location || undefined, start: l.start || undefined, details: l.details });
    if (res.ok && res.delivered) {
      setCard({ state: "sent", ref: res.ref });
      stat("request_sent", { kind: "agent" });
      track("assistant_lead", { locale, delivered: true });
    } else setCard({ state: "failed" });
  };

  const reset = () => {
    abortRef.current?.abort();
    setMsgs([]);
    owned.current = [];
  };

  return { msgs, busy, status, ai, ask, playDemo, say, sendConfirm, reset, applyScope };
}
