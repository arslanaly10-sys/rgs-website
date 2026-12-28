"use client";

import { Fragment, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { getAgent } from "@/content/agent";
import { track } from "@/lib/track";
import type { Msg } from "./useAgent";
import { useVoice } from "./useVoice";

/** Minimal formatting for agent replies: paragraphs, "- " lists and **bold**. Text only, no HTML. */
export function Rich({ text }: { text: string }) {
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

const L = {
  en: { lead: "Request sent", leadRef: "Reference", leadFail: "We couldn't send it automatically. Use WhatsApp below.", wa: "Continue on WhatsApp", sending: "Sending…", failed: "It didn't send. Try again, or use WhatsApp." },
  ar: { lead: "أُرسل الطلب", leadRef: "الرقم المرجعي", leadFail: "تعذّر الإرسال تلقائياً. استخدم واتساب أدناه.", wa: "تابع عبر واتساب", sending: "جارٍ الإرسال…", failed: "لم يُرسل. حاول مرة أخرى أو استخدم واتساب." },
};

export function ChatView({
  locale,
  msgs,
  busy,
  status,
  onConfirm,
  scopeHref,
  compact = false,
}: {
  locale: "en" | "ar";
  msgs: Msg[];
  busy: boolean;
  status: string;
  onConfirm: (mi: number, ci: number) => void;
  scopeHref?: string;
  compact?: boolean;
}) {
  const A = getAgent(locale);
  const s = L[locale];
  const reduce = useReducedMotion();
  const bubble = compact ? "px-3.5 py-2.5" : "px-4 py-3";
  return (
    <>
      {msgs.map((m, i) =>
        m.role === "user" ? (
          <div key={i} className={`ms-auto max-w-[85%] rounded-2xl rounded-se-sm bg-amber ${bubble} text-black`}>{m.content}</div>
        ) : (
          <div key={i} className="max-w-[94%] space-y-3">
            {m.content && (
              <div className={`rounded-2xl rounded-ss-sm bg-steel-800 ${bubble} text-bone/90`}>
                {m.demo && <span className="mb-1.5 inline-block rounded-full border border-amber/50 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-amber">{A.demo}</span>}
                <Rich text={m.content} />
              </div>
            )}
            {m.error && <div className={`rounded-2xl rounded-ss-sm border border-tag-red/40 bg-tag-red/10 ${bubble} text-bone/90`}>{m.error}</div>}
            {m.cards?.map((c, j) =>
              c.kind === "lead" ? (
                <div key={j} className={`rounded-lg border p-4 ${c.delivered ? "border-tag-green/50 bg-tag-green/10" : "border-tag-red/40 bg-tag-red/10"}`}>
                  <p className="font-semibold">{c.delivered ? s.lead : s.leadFail}</p>
                  {c.delivered && <p className="mt-1 text-sm text-galv">{s.leadRef}: <span className="font-mono text-bone" dir="ltr">{c.ref}</span></p>}
                </div>
              ) : c.kind === "wa" ? (
                <a key={j} href={c.url} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { from: "assistant", locale })} className="inline-flex h-11 items-center gap-2 rounded-full bg-tag-green px-5 text-sm font-semibold text-black hover:bg-bone">
                  {s.wa}
                </a>
              ) : c.kind === "scope" ? (
                scopeHref ? (
                  <a key={j} href={scopeHref} data-scope-link className="flex items-center justify-between gap-3 rounded-lg border border-amber/50 bg-amber/10 p-3 text-sm font-semibold text-bone hover:border-amber">
                    <span>{A.scopeCount(c.n)}</span>
                    <span className="text-amber">{A.openCalc} →</span>
                  </a>
                ) : null
              ) : (
                <div key={j} className="rounded-lg border border-amber/50 bg-steel-900 p-4 text-sm">
                  <p className="font-semibold text-bone">{c.state === "sent" ? A.sentAs : A.confirmTitle}</p>
                  <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-galv">
                    <dt>{locale === "ar" ? "الاسم" : "Name"}</dt>
                    <dd className="text-bone">{c.lead.name}</dd>
                    <dt>{locale === "ar" ? "الهاتف" : "Phone"}</dt>
                    <dd className="text-bone" dir="ltr">{c.lead.phone}</dd>
                    {c.lead.services.length > 0 && (
                      <>
                        <dt>{locale === "ar" ? "الخدمات" : "Services"}</dt>
                        <dd className="text-bone">{c.lead.services.join(", ")}</dd>
                      </>
                    )}
                  </dl>
                  {c.state === "sent" ? (
                    <p className="mt-3 text-galv">{s.leadRef}: <span className="font-mono text-bone" dir="ltr">{c.ref}</span></p>
                  ) : (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button type="button" onClick={() => onConfirm(i, j)} disabled={c.state === "sending"} className="inline-flex min-h-10 items-center rounded-full bg-amber px-5 font-semibold text-black disabled:opacity-60">
                        {c.state === "sending" ? s.sending : A.confirmSend}
                      </button>
                      {c.state === "failed" && <span className="text-tag-red">{s.failed}</span>}
                    </div>
                  )}
                </div>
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
    </>
  );
}

/** Microphone button: speak in the page language, or switch to the other one. */
export function MicButton({ locale, onText, disabled }: { locale: "en" | "ar"; onText: (t: string, final: boolean) => void; disabled?: boolean }) {
  const A = getAgent(locale);
  const v = useVoice(onText);
  if (!v.supported) return null;
  const other = locale === "ar" ? "en" : "ar";
  return (
    <span className="flex items-center gap-1">
      <button
        type="button"
        disabled={disabled}
        onClick={() => (v.on ? v.stop() : v.start(locale))}
        aria-pressed={v.on}
        aria-label={v.on ? A.micStop : `${A.mic} (${A.micLang(locale)})`}
        title={v.error ? A.micDenied : `${A.mic} (${A.micLang(locale)})`}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${v.on ? "animate-pulse border-tag-red bg-tag-red text-black" : "border-steel-600 text-bone hover:border-amber hover:text-amber"} disabled:opacity-40`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
          <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {!v.on && (
        <button type="button" disabled={disabled} onClick={() => v.start(other)} className="h-9 rounded-full px-2 text-[11px] font-semibold text-galv hover:text-amber" aria-label={`${A.mic} (${A.micLang(other)})`}>
          {other === "ar" ? "ع" : "EN"}
        </button>
      )}
      {v.on && <span className="text-xs text-tag-red" role="status">{A.listening}</span>}
      {v.error && !v.on && <span className="sr-only" role="status">{A.micDenied}</span>}
    </span>
  );
}
