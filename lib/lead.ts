import "server-only";
import { z } from "zod";
import { Resend } from "resend";
import { RFQ_PATH, fileLink } from "./rfq-files";
import { makeRef, saveRecord } from "./store";

/** Everything a lead can carry, from the quote form, the rental list or the AI assistant. */
export const LeadSchema = z.object({
  source: z.enum(["quote", "rfq", "rental", "assistant", "prequal", "survey", "tender", "consult", "availability", "shutdown", "scope", "whatsapp"]),
  locale: z.enum(["en", "ar"]),
  name: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .min(6)
    .max(40)
    .regex(/^[+\d\s()-]+$/, "phone"),
  email: z.union([z.literal(""), z.string().trim().email().max(160)]).optional(),
  company: z.string().trim().max(160).optional(),
  services: z.array(z.string().max(80)).max(12).optional(),
  region: z.string().max(80).optional(),
  start: z.string().max(80).optional(),
  items: z.array(z.string().max(120)).max(30).optional(),
  details: z.string().max(4000).optional(),
  /* Detailed project RFQ */
  rfq: z
    .object({
      project: z.string().trim().max(200).optional(),
      tenderRef: z.string().trim().max(120).optional(),
      location: z.string().trim().max(200).optional(),
      quantities: z.string().trim().max(1000).optional(),
      height: z.string().trim().max(80).optional(),
      duration: z.string().trim().max(80).optional(),
      mobilisation: z.string().trim().max(40).optional(),
      deadline: z.string().trim().max(40).optional(),
      technical: z.string().trim().max(4000).optional(),
    })
    .optional(),
  files: z
    .array(z.object({ kind: z.enum(["boq", "drawing", "photo"]), name: z.string().max(200), pathname: z.string().regex(RFQ_PATH) }))
    .max(10)
    .optional(),
  page: z.string().max(300).optional(),
  utm: z.record(z.string(), z.string().max(200)).optional(),
});
export type Lead = z.infer<typeof LeadSchema>;

export type Delivery = { ref: string; emailed: boolean; webhooked: boolean; stored: boolean };

const SOURCE_LABEL: Record<Lead["source"], string> = {
  quote: "Quote request",
  rfq: "Detailed project RFQ",
  survey: "Site survey request",
  tender: "Tender invitation",
  consult: "Technical consultation",
  availability: "Equipment availability",
  shutdown: "Shutdown planning",
  rental: "Rental request",
  assistant: "AI assistant",
  prequal: "Prequalification pack request",
  scope: "Instant Scope request",
  whatsapp: "WhatsApp agent",
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function rows(lead: Lead): [string, string][] {
  return (
    [
      ["Source", SOURCE_LABEL[lead.source]],
      ["Language", lead.locale === "ar" ? "Arabic" : "English"],
      ["Name", lead.name],
      ["Company", lead.company ?? ""],
      ["Phone", lead.phone],
      ["Email", lead.email ?? ""],
      ["Services", lead.services?.join(", ") ?? ""],
      [lead.source === "prequal" ? "Documents" : "Equipment", lead.items?.join(", ") ?? ""],
      ["Site", lead.region ?? ""],
      ["Start", lead.start ?? ""],
      ["Project", lead.rfq?.project ?? ""],
      ["Tender ref", lead.rfq?.tenderRef ?? ""],
      ["Location", lead.rfq?.location ?? ""],
      ["Quantities", lead.rfq?.quantities ?? ""],
      ["Working height", lead.rfq?.height ?? ""],
      ["Duration", lead.rfq?.duration ?? ""],
      ["Mobilisation", lead.rfq?.mobilisation ?? ""],
      ["Tender deadline", lead.rfq?.deadline ?? ""],
      ["Page", lead.page ?? ""],
      ["Campaign", lead.utm ? Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(" ") : ""],
    ] as [string, string][]
  ).filter(([, v]) => v);
}

function teamEmail(lead: Lead, ref: string) {
  const r = rows(lead);
  const html = `<div style="font-family:system-ui,sans-serif;max-width:620px">
<h2 style="margin:0 0 4px">${esc(SOURCE_LABEL[lead.source])} · ${ref}</h2>
<p style="margin:0 0 16px;color:#666">From the RGS website</p>
<table style="border-collapse:collapse;width:100%">${r
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`)
    .join("")}</table>
${lead.rfq?.technical ? `<h3 style="margin:20px 0 6px">Technical requirements</h3><p style="white-space:pre-wrap;margin:0">${esc(lead.rfq.technical)}</p>` : ""}
${lead.details ? `<h3 style="margin:20px 0 6px">Details</h3><p style="white-space:pre-wrap;margin:0">${esc(lead.details)}</p>` : ""}
${lead.files?.length ? `<h3 style="margin:20px 0 6px">Attachments</h3><ul style="margin:0;padding-left:18px">${lead.files.map((f) => `<li><a href="${fileLink(f.pathname)}">${esc(f.name)}</a> (${f.kind})</li>`).join("")}</ul>` : ""}
<p style="margin-top:24px"><a href="https://wa.me/${lead.phone.replace(/[^\d]/g, "")}">Reply on WhatsApp</a></p>
</div>`;
  const text = [
    `${SOURCE_LABEL[lead.source]} ${ref}`,
    ...r.map(([k, v]) => `${k}: ${v}`),
    lead.rfq?.technical ? `\nTechnical requirements:\n${lead.rfq.technical}` : "",
    lead.details ? `\n${lead.details}` : "",
    ...(lead.files ?? []).map((f) => `Attachment (${f.kind}): ${f.name} ${fileLink(f.pathname)}`),
  ].join("\n");
  return { subject: `[${ref}] ${SOURCE_LABEL[lead.source]} from ${lead.name}${lead.company ? `, ${lead.company}` : ""}`, html, text };
}

function customerEmail(lead: Lead, ref: string) {
  if (lead.locale === "ar") {
    return {
      subject: `استلمنا طلبك ${ref}`,
      text: `مرحباً ${lead.name}،\n\nشكراً لتواصلك مع RGS. استلمنا طلبك (${ref}). سيؤكد فريق التسعير استلام طلبك خلال يوم عمل واحد ويوضح لك الخطوات التالية لعرض السعر.\n\nللحالات العاجلة اتصل على 920016980.\n\nريسا الخليج للسقالات`,
    };
  }
  return {
    subject: `We've got your request (${ref})`,
    text: `Hi ${lead.name},\n\nThanks for contacting RGS. Your request (${ref}) is with us. Our estimating team will acknowledge your enquiry within one working day and confirm the next steps for your quotation.\n\nIf it's urgent, call 9200 16 980.\n\nResa Gulf Scaffolding`,
  };
}

/**
 * Sends the lead to the team inbox (Resend) and to an optional webhook (CRM, Google Sheets,
 * Zapier/Make). Either channel can be left unconfigured; the caller learns what happened.
 */
export async function deliverLead(lead: Lead, opts: { fast?: boolean } = {}): Promise<Delivery> {
  const ref = makeRef();
  let emailed = false;
  let webhooked = false;

  // Save first, so the enquiry survives even if email and webhook both fail.
  const stored = await saveRecord({
    ref,
    kind: "lead",
    phone4: lead.phone.replace(/\D/g, "").slice(-4),
    summary: `${opts.fast ? "[check: sent very fast] " : ""}${SOURCE_LABEL[lead.source]} from ${lead.name}${lead.company ? `, ${lead.company}` : ""}`,
    data: lead as unknown as Record<string, unknown>,
  });

  const key = process.env.RESEND_API_KEY;
  if (key) {
    const resend = new Resend(key);
    const from = process.env.LEAD_FROM_EMAIL || "RGS Website <onboarding@resend.dev>";
    const to = (process.env.LEAD_TO_EMAIL || "info@rgsksa.com").split(",").map((s) => s.trim()).filter(Boolean);
    const m = teamEmail(lead, ref);
    const { error } = await resend.emails.send({ from, to, subject: m.subject, html: m.html, text: m.text, replyTo: lead.email || undefined });
    if (error) console.error("lead email failed", ref, error.name);
    else emailed = true;

    // The auto-reply needs a verified sending domain, so it only runs once LEAD_FROM_EMAIL is set.
    if (emailed && lead.email && process.env.LEAD_FROM_EMAIL && process.env.LEAD_AUTOREPLY !== "off") {
      const c = customerEmail(lead, ref);
      const r = await resend.emails.send({ from, to: [lead.email], subject: c.subject, text: c.text });
      if (r.error) console.error("lead auto-reply failed", ref, r.error.name);
    }
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    try {
      const res = await fetch(hook, {
        method: "POST",
        headers: { "content-type": "application/json", ...(process.env.LEAD_WEBHOOK_SECRET ? { authorization: `Bearer ${process.env.LEAD_WEBHOOK_SECRET}` } : {}) },
        body: JSON.stringify({ ref, receivedAt: new Date().toISOString(), ...lead, files: lead.files?.map((f) => ({ ...f, url: fileLink(f.pathname) })) }),
        signal: AbortSignal.timeout(8000),
      });
      webhooked = res.ok;
      if (!res.ok) console.error("lead webhook failed", ref, res.status);
    } catch {
      console.error("lead webhook unreachable", ref);
    }
  }

  if (!emailed && !webhooked && !stored) console.warn("lead not delivered: no store, RESEND_API_KEY or LEAD_WEBHOOK_URL configured", ref);
  return { ref, emailed, webhooked, stored };
}
