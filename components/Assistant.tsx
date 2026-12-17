"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { PHONE, WHATSAPP, type Locale } from "@/content";
import { track } from "@/lib/track";

const S = {
  en: {
    open: "Ask RGS",
    title: "RGS assistant",
    badge: "AI",
    hello: "Hi, I'm the RGS assistant. Tell me about your site and I'll point you to the right access solution, or put a quote request together for our team.",
    chips: ["Which scaffold do I need?", "Rent cuplock scaffold", "Get a quote", "Your certifications"],
    placeholder: "Ask about scaffolding, rental or a quote…",
    send: "Send",
    close: "Close assistant",
    reset: "New chat",
    thinking: "Looking that up…",
    tools: { get_service: "Checking the service scope", search_rental: "Searching the rental catalogue", find_projects: "Finding similar projects", submit_quote_request: "Sending your request to the team", whatsapp_handoff: "Opening WhatsApp" } as Record<string, string>,
    lead: "Request sent",
    leadRef: "Reference",
    leadFail: "We couldn't send it automatically. Use WhatsApp below.",
    wa: "Continue on WhatsApp",
    note: "AI can make mistakes. Our team confirms every quote.",
    offline: "The assistant is offline right now. Call 9200 16 980 or message us on WhatsApp.",
    busy: "Lots of questions right now. Try again in a minute, or call 9200 16 980.",
    refusal: "I can't help with that one. Our team can: call 9200 16 980.",
    error: "Something went wrong. Try again, or message us on WhatsApp.",
    call: "Call",
  },
  ar: {
    open: "اسأل RGS",
    title: "مساعد RGS",
    badge: "ذكاء اصطناعي",
    hello: "مرحباً، أنا مساعد RGS. أخبرني عن موقعك وسأرشدك إلى حل الوصول المناسب، أو أجهّز طلب عرض سعر لفريقنا.",
    chips: ["ما نوع السقالة المناسبة لي؟", "استئجار سقالات كبلوك", "أريد عرض سعر", "ما شهاداتكم؟"],
    placeholder: "اسأل عن السقالات أو التأجير أو عرض سعر…",
    send: "إرسال",
    close: "إغلاق المساعد",
    reset: "محادثة جديدة",
    thinking: "أبحث عن ذلك…",
    tools: { get_service: "أراجع نطاق الخدمة", search_rental: "أبحث في كتالوج التأجير", find_projects: "أبحث عن مشاريع مشابهة", submit_quote_request: "أرسل طلبك إلى الفريق", whatsapp_handoff: "أفتح واتساب" } as Record<string, string>,
    lead: "أُرسل الطلب",
    leadRef: "الرقم المرجعي",
    leadFail: "تعذّر الإرسال تلقائياً. استخدم واتساب أدناه.",
    wa: "تابع عبر واتساب",
    note: "قد يخطئ الذكاء الاصطناعي. فريقنا يؤكد كل عرض سعر.",
    offline: "المساعد غير متاح الآن. اتصل على 920016980 أو راسلنا عبر واتساب.",
    busy: "الأسئلة كثيرة الآن. حاول بعد دقيقة أو اتصل على 920016980.",
    refusal: "لا أستطيع المساعدة في هذا. فريقنا يستطيع: اتصل على 920016980.",
    error: "حدث خطأ. حاول مرة أخرى أو راسلنا عبر واتساب.",
    call: "اتصال",
  },
};

type Card = { kind: "lead"; ref: string; delivered: boolean } | { kind: "wa"; url: string };
type Msg = { role: "user" | "assistant"; content: string; cards?: Card[]; error?: string };

/** Minimal formatting for model replies: paragraphs, "- " lists and **bold**. Text only, no HTML. */
function Rich({ text }: { text: string }) {
  const bold = (line: string) =>
    line.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") && p.endsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <Fragment key={i}>{p}</Fragment>));
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) blocks.push(<ul key={blocks.length} className="my-1 list-disc space-y-1 ps-5">{list.map((l, i) => <li key={i}>{bold(l)}</li>)}</ul>);
    list = [];
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (/^[-*•]\s+/.test(line)) list.push(line.replace(/^[-*•]\s+/, ""));
    else {
      flush();
      if (line) blocks.push(<p key={blocks.length}>{bold(line.replace(/^#+\s*/, ""))}</p>);
    }
  }
  flush();
  return <div className="space-y-2">{blocks}</div>;
}

export function Assistant({ locale }: { locale: Locale }) {
  const s = S[locale];
  const reduce = useReducedMotion();
  const lift = /\/rental$/.test(usePathname() ?? ""); // the rental page has its own bottom bar on mobile
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [msgs, status, reduce]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const ask = async (text: string) => {
    const q = text.trim().slice(0, 2000);
    if (!q || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    setStatus(s.thinking);
    track("assistant_message", { locale, turn: history.filter((m) => m.role === "user").length });

    const patch = (fn: (m: Msg) => Msg) => setMsgs((all) => [...all.slice(0, -1), fn(all[all.length - 1])]);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          locale,
          messages: history
            .filter((m) => m.content && !m.error)
            .slice(-20)
            .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
            .filter((m, i, a) => !(i === 0 && m.role === "assistant") && !(i > 0 && a[i - 1].role === m.role)),
        }),
      });
      if (!res.ok || !res.body) {
        const code = res.status === 503 ? s.offline : res.status === 429 ? s.busy : s.error;
        patch((m) => ({ ...m, error: code, cards: [{ kind: "wa", url: `https://wa.me/${WHATSAPP}` }] }));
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
          } else if (ev.t === "tool") setStatus(s.tools[ev.name] ?? s.thinking);
          else if (ev.t === "lead") {
            patch((m) => ({ ...m, cards: [...(m.cards ?? []), { kind: "lead", ref: ev.ref, delivered: ev.delivered }] }));
            track("assistant_lead", { locale, delivered: ev.delivered });
          } else if (ev.t === "wa") patch((m) => ({ ...m, cards: [...(m.cards ?? []), { kind: "wa", url: ev.url }] }));
          else if (ev.t === "error") {
            const code = ev.code === "busy" ? s.busy : ev.code === "refusal" ? s.refusal : s.error;
            patch((m) => ({ ...m, error: m.content ? undefined : code }));
          }
        }
      }
    } catch {
      if (!ctrl.signal.aborted) patch((m) => ({ ...m, error: s.error }));
    } finally {
      setBusy(false);
      setStatus("");
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  const toggle = () => {
    setOpen((o) => {
      if (!o) track("assistant_open", { locale });
      return !o;
    });
  };

  return (
    <>
      <motion.button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="rgs-assistant"
        data-assistant-launcher
        className={`fixed end-5 z-[60] flex h-14 ${lift ? "bottom-20 lg:bottom-5" : "bottom-5"} items-center gap-3 rounded-full border border-amber/40 bg-black/85 ps-3 pe-5 text-sm font-semibold text-bone shadow-[0_10px_40px_-10px_rgba(255,184,28,0.45)] backdrop-blur-xl transition-colors hover:border-amber`}
        initial={reduce ? false : { y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-amber text-black">
          {open ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
              <path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="9" cy="10.5" r="1.3" fill="currentColor" /><circle cx="15" cy="10.5" r="1.3" fill="currentColor" />
            </svg>
          )}
          {!open && <span className="absolute -end-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-black bg-tag-green" aria-hidden />}
        </span>
        {open ? s.close : s.open}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section
            id="rgs-assistant"
            role="dialog"
            aria-label={s.title}
            data-lenis-prevent
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed inset-x-3 top-20 z-[60] ${lift ? "bottom-40" : "bottom-24"} flex flex-col overflow-hidden rounded-xl border border-steel-700 bg-steel-900/95 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:end-5 sm:top-auto sm:bottom-24 sm:h-[min(640px,calc(100svh-8rem))] sm:w-[420px] lg:bottom-24`}
          >
            <header className="flex items-center justify-between gap-3 border-b border-steel-700 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-tag-green" aria-hidden />
                <h2 className="font-display text-xl font-bold uppercase">{s.title}</h2>
                <span className="rounded-full border border-amber/50 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-amber">{s.badge}</span>
              </div>
              <div className="flex items-center gap-1">
                {msgs.length > 0 && (
                  <button type="button" onClick={() => { abortRef.current?.abort(); setMsgs([]); }} className="rounded-full px-3 py-1.5 text-xs text-galv hover:text-amber">
                    {s.reset}
                  </button>
                )}
                <a href={`tel:${PHONE}`} className="rounded-full px-3 py-1.5 text-xs text-galv hover:text-amber">{s.call}</a>
              </div>
            </header>

            <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5 text-[0.95rem] leading-relaxed" aria-live="polite">
              <div className="max-w-[90%] rounded-2xl rounded-ss-sm bg-steel-800 px-4 py-3 text-bone/90">{s.hello}</div>
              {msgs.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {s.chips.map((c) => (
                    <button key={c} type="button" onClick={() => ask(c)} className="rounded-full border border-steel-600 px-3.5 py-2 text-sm text-bone/85 transition-colors hover:border-amber hover:text-amber">
                      {c}
                    </button>
                  ))}
                </div>
              )}
              {msgs.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="ms-auto max-w-[85%] rounded-2xl rounded-se-sm bg-amber px-4 py-3 text-black">{m.content}</div>
                ) : (
                  <div key={i} className="max-w-[92%] space-y-3">
                    {m.content && <div className="rounded-2xl rounded-ss-sm bg-steel-800 px-4 py-3 text-bone/90"><Rich text={m.content} /></div>}
                    {m.error && <div className="rounded-2xl rounded-ss-sm border border-tag-red/40 bg-tag-red/10 px-4 py-3 text-bone/90">{m.error}</div>}
                    {m.cards?.map((c, j) =>
                      c.kind === "lead" ? (
                        <div key={j} className={`rounded-lg border p-4 ${c.delivered ? "border-tag-green/50 bg-tag-green/10" : "border-tag-red/40 bg-tag-red/10"}`}>
                          <p className="font-semibold">{c.delivered ? s.lead : s.leadFail}</p>
                          {c.delivered && <p className="mt-1 text-sm text-galv">{s.leadRef}: <span className="font-mono text-bone" dir="ltr">{c.ref}</span></p>}
                        </div>
                      ) : (
                        <a key={j} href={c.url} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { from: "assistant", locale })} className="inline-flex h-11 items-center gap-2 rounded-full bg-tag-green px-5 text-sm font-semibold text-black hover:bg-bone">
                          {s.wa}
                        </a>
                      ),
                    )}
                  </div>
                ),
              )}
              {busy && status && (
                <p className="flex items-center gap-2 text-sm text-galv">
                  <span className="flex gap-1" aria-hidden>
                    {[0, 1, 2].map((d) => (
                      <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-amber" animate={reduce ? {} : { opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }} />
                    ))}
                  </span>
                  {status}
                </p>
              )}
            </div>

            <form onSubmit={submit} className="border-t border-steel-700 p-3">
              <div className="flex items-end gap-2 rounded-xl border border-steel-600 bg-black px-3 py-2 focus-within:border-amber">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  maxLength={2000}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      ask(input);
                    }
                  }}
                  placeholder={s.placeholder}
                  aria-label={s.placeholder}
                  className="max-h-32 min-h-[2.5rem] flex-1 resize-none bg-transparent py-2 text-bone outline-none placeholder:text-steel-400 focus-visible:outline-none"
                />
                <button type="submit" disabled={busy || !input.trim()} className="mb-0.5 inline-flex h-9 items-center rounded-full bg-amber px-4 text-sm font-semibold text-black disabled:bg-steel-700 disabled:text-steel-400">
                  {s.send}
                </button>
              </div>
              <p className="mt-2 px-1 text-[0.7rem] text-steel-400">{s.note}</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
