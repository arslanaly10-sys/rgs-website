# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, weighted equally:

- **Procurement and project managers** at Saudi Aramco contractors, EPCs, petrochemical operators and developers, shortlisting and hiring a scaffolding contractor for a job.
- **Site and HSE engineers** checking safety record, certifications, inspection practice and technical capability before they recommend a contractor.
- **Rental customers**: contractors who need scaffolding stock (tube and fittings, system scaffold, towers) to rent, lease or buy quickly.

Visitors read in English or Arabic (right to left), on desktop at the office and on phones on site.

## Product Purpose

Marketing and lead site for RGS (Resa Gulf Scaffolding Co. Ltd.), Al Khobar, Saudi Arabia. It explains RGS's scaffolding and access services, proves capability through projects and safety practice, and turns visits into quote requests and rental enquiries. Success means qualified quote requests (main action: **Request a quote**), rental enquiries and WhatsApp conversations.

## Positioning

RGS leads on four things together:

1. **Safety record**: the green / amber / red scaffold tag system, inspections and safe man-hours.
2. **Offshore and industrial depth**: Saudi Aramco General Bid Slate contractor (GBS no. 10046370), two Saudi Aramco awards (health & safety; scaffolding performance), Saudi Aramco offshore platforms (KARAN, Safaniyah), petrochemical complexes (Sadara), tank and marine work.
3. **Tamimi Holdings backing**: part of a large, established Saudi group working across fifteen sectors.
4. **Speed and stock**: fast mobilization from a large in-house stock of scaffolding.

## Operating Context

Buyers compare contractors through prequalification, HSE reviews and tender packs; engineers look for certifications, inspection regimes and method statements; rental customers want stock, quantities and a fast reply. Many conversations move to WhatsApp and phone.

## Capabilities and Constraints

- Next.js 16 App Router + Tailwind 4 + Motion, deployed on Vercel. Routes under `app/[lang]` for `en` and `ar`; content dictionaries in `content/`.
- Pages: home, services and service detail, projects and six case studies, HSE and certifications, rental catalogue, careers, media, about, contact, brand.
- Quote and rental forms post to `/api/lead` (email via Resend, optional webhook); "Ask RGS" AI assistant at `/api/assistant`. Both need API keys not yet set, so leads currently fall back to WhatsApp.
- Bilingual with true RTL Arabic; the Arabic copy still needs a native review.
- Motion-rich by choice (scroll reveals, counters, hero animation). Keep it; respect reduced motion.

## Brand Commitments

- Name **RGS**, full name Resa Gulf Scaffolding Co. Ltd., part of Tamimi Holdings.
- Logo: the RGS wordmark is the primary logo: heavy letters under an amber (#FFB81C) guardrail, with a braced spine (`Monogram` in `components/Logo.tsx`, `public/brand/rgs-logo.svg`). Ink letters on light pages, white on dark. The nav pairs it with the Global Construction logo (`public/images/logo-global-construction.webp`, a 246px source: ask for a vector for large use). Favicon: the R under the rail.
- Client logos: from the client's logo pack, listed in `content/clients.ts` (files in `public/clients/`). Software, training and material-supplier logos appear in a separate Partners strip under the clients; logos from the pack's "For review" folder still need RGS to confirm.
- Theme: the client asked for the rgsksa.com look. White pages, ink text #111827, a darker action amber #B45309 for buttons and links (passes 4.5:1, same family as the logo rail), and an amber-to-brown footer. Photo overlays and the footer use the `.theme-dark` island in `app/globals.css`.
- Voice: warm, human and plain; safety-first ("green tag or no go").

## Evidence on Hand

- Real RGS photos in `public/images/` (offshore, tanks, facade mast climber, marine, crews, stock), mostly low resolution; product renders; client and certification logos (Aramco, ISO, CISRS, Tamimi).
- Six case-study drafts in `content/cases.*.ts`, written from one-line project summaries; they still need RGS verification and client-naming permission.
- **Headline figures (years, projects, safe man-hours, stock tonnage) are placeholders, marked "to confirm". Never invent or change numbers until RGS supplies real ones.**
- No client testimonials, safety statistics or completion letters yet; do not fabricate them.
- Certificates shown as ISO 9001 and ISO 45001 (client decision); certificate numbers and expiry dates still to confirm.

## Product Principles

1. Safety is the proof, not a slogan: show the system (tags, inspections, people) behind every claim.
2. Show the real work: RGS's own sites and crews before stock imagery.
3. Every page ends in a clear next step: quote, rental enquiry or WhatsApp.
4. English and Arabic are equals: every change works in both, RTL included.
5. Only confirmed facts; mark anything unverified.

## Accessibility & Inclusion

Readable contrast on the dark theme, full keyboard use, reduced-motion support, and phone-friendly tap targets for visitors on site.
