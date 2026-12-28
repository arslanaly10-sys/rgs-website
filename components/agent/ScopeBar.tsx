"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { getAgent } from "@/content/agent";
import { stat, track } from "@/lib/track";
import { useAgent } from "./useAgent";
import { ChatView, MicButton } from "./ChatView";
import { PhotoScan, type PhotoSample } from "./PhotoScan";

const LABELS = {
  en: { thinking: "Working out your scope…", tools: { set_scope: "Filling in the calculator", submit_quote_request: "Preparing your request", get_service: "Checking the service scope" } as Record<string, string>, offline: "", busy: "Lots of requests right now. Try again in a minute.", refusal: "I can't help with that one. Call 9200 16 980.", error: "Something went wrong. Try again, or use the tabs below." },
  ar: { thinking: "أجهّز نطاق عملك…", tools: { set_scope: "أملأ الحاسبة", submit_quote_request: "أجهّز طلبك", get_service: "أراجع نطاق الخدمة" } as Record<string, string>, offline: "", busy: "الطلبات كثيرة الآن. حاول بعد دقيقة.", refusal: "لا أستطيع المساعدة في هذا. اتصل على 920016980.", error: "حدث خطأ. حاول مرة أخرى أو استخدم التبويبات أدناه." },
};

/**
 * "Describe your job": the scope agent at the top of the Site Calculator (also inside the
 * rgsksa.com embed). Typed, spoken or uploaded, the job lands in the request list below.
 */
export function ScopeBar({ locale }: { locale: "en" | "ar" }) {
  const A = getAgent(locale);
  const agent = useAgent(locale, "calculator", LABELS[locale]);
  const { msgs, busy, status, ai, ask, playDemo, say, sendConfirm, applyScope } = agent;
  const [input, setInput] = useState("");
  const [reading, setReading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, status]);

  const go = (t: string) => {
    if (!t.trim()) return;
    setInput("");
    ask(t);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    go(input);
  };

  const onFile = async (file: File) => {
    setReading(true);
    track("agent_upload", { locale, type: file.name.split(".").pop()?.toLowerCase() ?? "" });
    stat("agent_upload", { kind: file.name.split(".").pop()?.toLowerCase().slice(0, 6) ?? "" });
    const { readFile } = await import("./readFile"); // the DXF reader loads only when a file is chosen
    const r = await readFile(file, locale, ai !== false);
    setReading(false);
    if (r.kind === "items") {
      applyScope(r.items, "read");
      const qs = r.questions.length ? `\n\n${A.askIntro}\n${r.questions.map((q) => `- ${q}`).join("\n")}` : "";
      say(`${r.summary ? `${r.summary}\n\n` : ""}${A.readDone(r.items.length)}${qs}`);
    } else if (r.kind === "none") say(r.summary ? `${r.summary}\n\n${A.readNone}` : A.readNone);
    else say(r.text === "dwg" ? A.dwg : r.text === "tooBig" ? A.tooBig : r.text === "demoRead" ? A.demoRead : A.readError);
  };

  // Photo to 3D, scripted sample: the sample's own description runs through the local reader
  const photo = async (p: PhotoSample) => {
    stat("agent_upload", { kind: "photo-demo" });
    const { parseJob } = await import("@/lib/agent/parse");
    const r = parseJob(p.text[locale]);
    if (!r.items.length) return;
    applyScope(r.items, "demo");
    say(`${locale === "ar" ? "صورة نموذجية: " : "Sample photo: "}${p.text[locale]}.\n\n${A.readDone(r.items.length)}`);
  };

  const sample = async () => {
    const res = await fetch("/samples/rgs-sample-tank.dxf");
    const blob = await res.blob();
    onFile(new File([blob], "rgs-sample-tank.dxf", { type: "application/dxf" }));
  };

  return (
    <section aria-labelledby="ax-title" className="theme-blueprint bp-grid bp-panel mb-6 overflow-hidden rounded-2xl">
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-tag-green" aria-hidden />
          <h2 id="ax-title" className="font-display text-xl font-bold text-bone sm:text-2xl">
            {A.barTitle}
          </h2>
          <span className="rounded-full border border-amber/50 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-amber">{ai === false ? A.demo : "AI"}</span>
        </div>
        <p className="mt-1 max-w-3xl text-sm text-galv">{A.barLead}</p>

        {msgs.length > 0 && (
          <div ref={logRef} className="mt-4 max-h-[360px] space-y-3 overflow-y-auto pe-1 text-[0.95rem] leading-relaxed" aria-live="polite" data-lenis-prevent>
            <ChatView locale={locale} msgs={msgs} busy={busy} status={status} onConfirm={sendConfirm} compact />
          </div>
        )}
        {reading && <p className="mt-3 text-sm text-amber" role="status">{A.reading}</p>}

        <form onSubmit={submit} className="mt-4">
          <div className="flex flex-col gap-2 rounded-xl border border-steel-600 bg-black p-2 focus-within:border-amber sm:flex-row sm:items-end">
            <textarea
              id="ax-input"
              rows={2}
              value={input}
              maxLength={2000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  go(input);
                }
              }}
              placeholder={A.placeholder}
              aria-label={A.barTitle}
              className="min-h-[3.25rem] flex-1 resize-none bg-transparent px-2 py-2 text-bone outline-none placeholder:text-steel-400 focus-visible:outline-none"
            />
            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <span className="flex items-center gap-1">
                <MicButton locale={locale} disabled={busy} onText={(t, final) => (final ? go(t) : setInput(t))} />
                <button type="button" onClick={() => fileRef.current?.click()} disabled={busy || reading} title={A.uploadHint} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-steel-600 px-3 text-xs font-semibold text-bone hover:border-amber hover:text-amber disabled:opacity-40">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                    <path d="M12 16V4m0 0l-4 4m4-4l4 4M5 16v3h14v-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {A.upload}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  hidden
                  accept="image/*,application/pdf,.pdf,.dxf,.dwg"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) onFile(f);
                  }}
                />
              </span>
              <button type="submit" disabled={busy || !input.trim()} className="inline-flex min-h-10 items-center rounded-full bg-amber px-5 text-sm font-semibold text-black disabled:bg-steel-700 disabled:text-steel-400">
                {A.send}
              </button>
            </div>
          </div>
        </form>

        {msgs.length === 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-galv">{A.examples}:</span>
            {A.demos.map((c, i) => (
              <button key={c} type="button" onClick={() => playDemo(i)} disabled={busy} className="rounded-full border border-steel-600 px-3 py-1.5 text-xs text-bone/85 transition-colors hover:border-amber hover:text-amber">
                {c}
              </button>
            ))}
            <button type="button" onClick={sample} disabled={busy || reading} className="rounded-full border border-steel-600 px-3 py-1.5 text-xs text-bone/85 transition-colors hover:border-amber hover:text-amber">
              {A.sample}
            </button>
          </div>
        )}
        <PhotoScan locale={locale} disabled={busy || reading} onRead={photo} />
        <p className="mt-3 text-[0.7rem] text-steel-400">{ai === false ? A.demoNote : A.uploadHint}</p>
      </div>
    </section>
  );
}
