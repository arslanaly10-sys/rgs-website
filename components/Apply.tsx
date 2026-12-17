"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/content";
import { getExtras } from "@/content/extras";
import { track } from "@/lib/track";

const MAX = 4 * 1024 * 1024;
const input =
  "h-12 w-full rounded-md border border-steel-600 bg-black px-4 text-bone outline-none placeholder:text-steel-400 focus:border-amber";

/** Job application with a CV upload. The CV is emailed to HR as an attachment; nothing is stored. */
export function Apply({ locale, roles, role, setRole }: { locale: Locale; roles: string[]; role: string; setRole: (r: string) => void }) {
  const x = getExtras(locale).apply;
  const [f, setF] = useState({ name: "", phone: "", email: "", experience: "" });
  const [cv, setCv] = useState<File | null>(null);
  const [state, setState] = useState<"idle" | "error" | "tooBig" | "badType" | "sending" | "sent" | "failed">("idle");
  const [ref, setRef] = useState("");
  const [trap, setTrap] = useState("");
  const started = useRef<number | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (started.current === null) started.current = Date.now();
    setF((v) => ({ ...v, [k]: e.target.value }));
  };

  const pick = (file: File | null) => {
    if (started.current === null) started.current = Date.now();
    if (!file) return setCv(null);
    if (file.size > MAX) {
      setCv(null);
      return setState("tooBig");
    }
    if (!/\.(pdf|docx?)$/i.test(file.name)) {
      setCv(null);
      return setState("badType");
    }
    setCv(file);
    if (state !== "sending") setState("idle");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    if (f.name.trim().length < 2 || f.phone.replace(/[^\d]/g, "").length < 6 || !/\S+@\S+\.\S+/.test(f.email) || !cv) return setState("error");
    setState("sending");
    const body = new FormData();
    body.set("locale", locale);
    body.set("role", role);
    Object.entries(f).forEach(([k, v]) => body.set(k, v));
    body.set("cv", cv);
    body.set("website", trap);
    body.set("elapsed", String(started.current ? Date.now() - started.current : 0));
    try {
      const res = await fetch("/api/apply", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string; delivered?: boolean; error?: string };
      if (res.ok && data.ok && data.delivered) {
        setRef(data.ref ?? "");
        setState("sent");
        track("application_submitted", { locale });
      } else {
        setState(data.error === "too_big" ? "tooBig" : data.error === "bad_type" ? "badType" : "failed");
        track("application_failed", { locale });
      }
    } catch {
      setState("failed");
    }
  };

  if (state === "sent") {
    return (
      <p role="status" className="rounded-md border border-tag-green/40 bg-tag-green/10 p-6 text-lg text-bone">
        {x.sent.replace("{name}", f.name.trim().split(" ")[0]).replace("{ref}", ref)}
      </p>
    );
  }

  const msg = state === "error" ? x.error : state === "tooBig" ? x.tooBig : state === "badType" ? x.badType : state === "failed" ? x.failed : "";

  return (
    <form id="apply" onSubmit={submit} noValidate lang={locale} className="relative scroll-mt-28 space-y-3">
      <label className="block">
        <span className="mb-2 block text-sm text-galv">{x.role}</span>
        <select value={role} onChange={(e) => setRole(e.target.value)} className={input}>
          <option value="">{x.roleAny}</option>
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <input aria-label={x.name} placeholder={x.name} autoComplete="name" value={f.name} onChange={set("name")} className={input} />
        <input aria-label={x.experience} placeholder={x.experience} inputMode="numeric" value={f.experience} onChange={set("experience")} className={input} />
        <input aria-label={x.phone} placeholder={x.phone} type="tel" dir="ltr" autoComplete="tel" value={f.phone} onChange={set("phone")} className={`${input} rtl:text-right`} />
        <input aria-label={x.email} placeholder={x.email} type="email" dir="ltr" autoComplete="email" value={f.email} onChange={set("email")} className={`${input} rtl:text-right`} />
      </div>
      <label className="flex min-h-14 cursor-pointer flex-wrap items-center gap-3 rounded-md border border-dashed border-steel-600 px-4 py-3 transition-colors hover:border-amber focus-within:border-amber">
        <span className="inline-flex h-9 items-center rounded-full bg-steel-700 px-4 text-sm font-semibold">{x.cvChoose}</span>
        <span className="min-w-0 flex-1 truncate text-sm text-bone/80">{cv ? cv.name : `${x.cv} · ${x.cvHint}`}</span>
        <input
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
          className="sr-only"
        />
      </label>
      <div className="flex flex-col gap-4 pt-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={state === "sending"} className="inline-flex h-14 items-center justify-center rounded-full bg-amber px-8 font-semibold text-black transition-colors hover:bg-bone disabled:opacity-60">
          {state === "sending" ? x.sending : x.send}
        </button>
        <Link href={`/${locale}/privacy`} className="text-xs text-steel-400 underline underline-offset-4 hover:text-bone">
          {x.privacy}
        </Link>
      </div>
      {msg && (
        <p role="alert" className="text-sm text-tag-red">
          {msg}
        </p>
      )}
      <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" />
        </label>
      </div>
    </form>
  );
}
