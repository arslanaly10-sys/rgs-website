# RGS website

Redesign of rgsksa.com for Resa Gulf Scaffolding (RGS): new identity and a full bilingual (English / Arabic) site. Every page exists at `/en/...` and `/ar/...` (Arabic is fully right-to-left).

| Page | Path |
| --- | --- |
| Home | `/en` |
| Services overview and 9 service pages | `/en/services`, `/en/services/[slug]` |
| Projects (filter by sector) | `/en/projects` |
| Project case studies (6) | `/en/projects/[slug]` |
| Safety & certifications | `/en/safety` |
| Equipment rental (build a request, send on WhatsApp) | `/en/rental` |
| Careers | `/en/careers` |
| Media (gallery with viewer) | `/en/media` |
| About (incl. Tamimi Holdings) | `/en/about` |
| Contact (quote form) | `/en/contact` |
| Logo concepts (not indexed) | `/en/brand` |

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Stack

Next.js 16 (App Router, static), Tailwind CSS 4, Motion, Lenis smooth scroll. Fonts: Poppins (headings), Inter (text) and IBM Plex Sans Arabic, matching the rgsksa.com theme.

## Leads, AI assistant and tracking

Copy `.env.example` to `.env.local` (or add the same keys in Vercel). Everything still works without keys: forms fall back to WhatsApp and the assistant shows an offline message.

- **Lead backend** `app/api/lead/route.ts` + `lib/lead.ts`: the quote form, rental list and assistant all post here. Validation (Zod), spam traps (hidden field + minimum fill time), per-IP rate limit, a reference number (`RGS-YYMMDD-XXXX`), email to the team via Resend, optional auto-reply to the customer, optional JSON webhook for a CRM or Google Sheets. Campaign parameters (UTM, gclid) and landing page travel with each lead.
- **Prequalification pack** `components/Prequal.tsx` (About and Contact, `#prequal`): visitors pick documents; sent through the lead backend as `source: prequal`.
- **Job applications** `components/Apply.tsx` + `app/api/apply/route.ts`: careers form with a CV upload (PDF or Word, up to 4 MB, checked by its first bytes). The CV is emailed to `HR_TO_EMAIL` (or `LEAD_TO_EMAIL`) as an attachment and never stored.
- **Rental list**: quantities per item, kept in `localStorage` (`rgs-rental`) so it survives reloads.
- **Privacy and consent** `app/[lang]/privacy`, `content/legal.ts`, `components/Consent.tsx`: PDPL-style policy (gaps in [brackets]) and a cookie banner; GA4 only loads after "Accept". "Cookie settings" in the footer reopens it.
- **AI assistant** `components/Assistant.tsx`, `app/api/assistant/route.ts`, `lib/assistant.ts`: a bilingual chat agent on Claude (`claude-opus-5-5`, low effort, server-side refusal fallback on). It looks up services, rental equipment and past projects with tools, collects job details, shows a summary, and only after the visitor confirms sends the quote request through the same lead backend. It can hand off to WhatsApp. It never quotes prices or gives engineering sign-off.
- **Tracking** `lib/track.ts`: Vercel Analytics (enable in the Vercel dashboard) and optional GA4. Events: `quote_started`, `quote_submitted`, `quote_failed`, `rental_submitted`, `rental_failed`, `whatsapp_click`, `assistant_open`, `assistant_message`, `assistant_lead`, and server-side `lead_submitted`, `prequal_submitted`, `application_submitted`.

## Where things live

- `content/en.ts`, `content/ar.ts`: homepage and shared copy. Edit text here, not in components.
- `content/cases.en.ts`, `content/cases.ar.ts`: project case studies (challenge, approach, scope, safety, gallery). Figures RGS has not confirmed are `null` and show as "To confirm".
- `content/pages.en.ts`, `content/pages.ar.ts`: copy for inner pages (service details, rental catalogue, roles, etc.).
- `components/Shell.tsx`: nav, footer, smooth scroll and cursor shared by every page.
- `components/Page.tsx`: page header, closing call-to-action band, reveal helper.
- `components/pages/`: page bodies.
- `components/Logo.tsx`, `components/logo-geometry.ts`: the scaffold-grid monogram.
- `components/Hero.tsx`: scroll-built scaffold hero.
- `components/Sections.tsx`: services, process, projects, safety tags, clients, Tamimi, careers.
- `components/Quote.tsx`: quote form (opens WhatsApp with the request) and footer.

## To confirm before launch

- Case studies: each story is written from the project summaries and normal practice for that kind of job. RGS must check every one, fill in client, year, duration and crew size, and approve naming the client.

- Stats (years, projects, man-hours, stock) are placeholders, marked with *.
- Saudi Aramco GBS no. 10046370 and the two Aramco awards come from the old rgsksa.com blog and news; keep certificate copies ready for the prequal pack.
- Official Arabic trade name (currently "ريسا الخليج للسقالات").
- Wording of the Tamimi Holdings relationship.
- Cinema Sphere Max 3D location.
- Client names shown in the marquee.
- Photos: `public/images/` holds RGS's own photos, product renders and certification/client logos, taken from rgsksa.com and converted to WebP. Most are only 848px wide, so full-width heroes still use Unsplash stock (hotlinked through `unsplash()` in `content/index.ts`). Replace those with a new high-resolution RGS shoot.
- Client logos (Saudi Aramco, Tamimi Group) and certification logos need written permission or confirmation before launch.
- Arabic copy should get a native copywriter review.
- Safety page record (man-hours, inspections, certified scaffolders) and office hours are placeholders, marked with *.
- Open roles on the careers page are examples until a real job board is connected. Applications go to info@rgsksa.com.
- The news section is an empty state until there are real posts.
- Rental catalogue items and specs are indicative.
