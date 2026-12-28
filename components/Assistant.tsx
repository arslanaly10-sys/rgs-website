"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { PHONE, WHATSAPP, type Locale } from "@/content";
import { track } from "@/lib/track";
import { getAgent } from "@/content/agent";
import { useAgent } from "./agent/useAgent";
import { ChatView, MicButton } from "./agent/ChatView";

const S = {
  en: {
    open: "Ask RGS",
    title: "RGS assistant",
    badge: "AI",
    hello: "Hi, I'm the RGS assistant. Tell me about your site and I'll point you to the right access solution, or put a quote request together for our team.",
    chips: ["Which scaffold do I need?", "Rent cuplock scaffold", "Get a quote", "Your certifications"],
    hello2: "Describe a job, like \"insulate a 20 m tank, 15 m high\", and I'll build the scope in the calculator.",
    placeholder: "Ask about scaffolding, rental or a quote…",
    send: "Send",
    close: "Close assistant",
    reset: "New chat",
    thinking: "Looking that up…",
    tools: { get_service: "Checking the service scope", search_rental: "Searching the rental catalogue", find_projects: "Finding similar projects", set_scope: "Building your scope in the calculator", submit_quote_request: "Preparing your request", whatsapp_handoff: "Opening WhatsApp" } as Record<string, string>,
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
    hello2: "صف عملاً، مثل \"عزل خزان بقطر ٢٠ م وارتفاع ١٥ م\"، وسأجهّز النطاق في الحاسبة.",
    placeholder: "اسأل عن السقالات أو التأجير أو عرض سعر…",
    send: "إرسال",
    close: "إغلاق المساعد",
    reset: "محادثة جديدة",
    thinking: "أبحث عن ذلك…",
    tools: { get_service: "أراجع نطاق الخدمة", search_rental: "أبحث في كتالوج التأجير", find_projects: "أبحث عن مشاريع مشابهة", set_scope: "أجهّز نطاقك في الحاسبة", submit_quote_request: "أجهّز طلبك", whatsapp_handoff: "أفتح واتساب" } as Record<string, string>,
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

export function Assistant({ locale }: { locale: Locale }) {
  const s = S[locale];
  const reduce = useReducedMotion();
  const lift = /\/(rental|instant-scope)$/.test(usePathname() ?? ""); // these pages have their own bottom bar on mobile
  const [open, setOpen] = useState(false);
  const A = getAgent(locale);
  const { msgs, busy, status, ai, ask: askAgent, playDemo, sendConfirm, reset } = useAgent(locale, "site", s);
  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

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

  const ask = (text: string) => {
    setInput("");
    askAgent(text);
  };
  // the calculator is on this page (Instant Scope): jump to it; elsewhere open it
  const scopeHref = `/${locale}/instant-scope#calculator`;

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
        className={`fixed end-5 z-[60] flex h-14 ${lift ? "bottom-20 lg:bottom-5" : "bottom-5"} items-center gap-3 rounded-full border border-amber/40 bg-black/85 ps-3 pe-5 text-sm font-semibold text-bone shadow-[0_10px_40px_-10px_rgba(180,83,9,0.35)] backdrop-blur-xl transition-colors hover:border-amber`}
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
                <span className="rounded-full border border-amber/50 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-amber">{ai === false ? A.demo : s.badge}</span>
              </div>
              <div className="flex items-center gap-1">
                {msgs.length > 0 && (
                  <button type="button" onClick={reset} className="rounded-full px-3 py-1.5 text-xs text-galv hover:text-amber">
                    {s.reset}
                  </button>
                )}
                <a href={`tel:${PHONE}`} className="rounded-full px-3 py-1.5 text-xs text-galv hover:text-amber">{s.call}</a>
              </div>
            </header>

            <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5 text-[0.95rem] leading-relaxed" aria-live="polite">
              <div className="max-w-[90%] rounded-2xl rounded-ss-sm bg-steel-800 px-4 py-3 text-bone/90">{s.hello}</div>
              {msgs.length === 0 && <div className="max-w-[90%] rounded-2xl rounded-ss-sm bg-steel-800 px-4 py-3 text-bone/90">{s.hello2}</div>}
              {msgs.length === 0 && ai === false && <p className="text-xs text-galv">{A.demoNote}</p>}
              {msgs.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {A.demos.map((c, i) => (
                    <button key={c} type="button" onClick={() => playDemo(i)} className="rounded-full border border-amber/60 px-3.5 py-2 text-sm text-amber transition-colors hover:bg-amber hover:text-black">
                      {c}
                    </button>
                  ))}
                  {s.chips.map((c) => (
                    <button key={c} type="button" onClick={() => ask(c)} className="rounded-full border border-steel-600 px-3.5 py-2 text-sm text-bone/85 transition-colors hover:border-amber hover:text-amber">
                      {c}
                    </button>
                  ))}
                </div>
              )}
              <ChatView locale={locale} msgs={msgs} busy={busy} status={status} onConfirm={sendConfirm} scopeHref={scopeHref} />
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
                <MicButton locale={locale} disabled={busy} onText={(t, final) => (final ? ask(t) : setInput(t))} />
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
