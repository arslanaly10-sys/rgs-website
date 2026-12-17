# RGS website, phase 1

Redesign of rgsksa.com for Resa Gulf Scaffolding (RGS): new identity plus a bilingual (English / Arabic) homepage.

- `/en`, `/ar`: homepage (Arabic is fully right-to-left)
- `/en/brand`: logo concepts, colour and type

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Stack

Next.js 16 (App Router, static), Tailwind CSS 4, Motion, Lenis smooth scroll. Fonts: Big Shoulders, Instrument Sans, IBM Plex Sans Arabic.

## Where things live

- `content/en.ts`, `content/ar.ts`: all copy. Edit text here, not in components.
- `components/Logo.tsx`, `components/logo-geometry.ts`: the scaffold-grid monogram.
- `components/Hero.tsx`: scroll-built scaffold hero.
- `components/Sections.tsx`: services, process, projects, safety tags, clients, Tamimi, careers.
- `components/Quote.tsx`: quote form (opens WhatsApp with the request) and footer.

## To confirm before launch

- Stats (years, projects, man-hours, stock) are placeholders, marked with *.
- ISO certificates and Saudi Aramco approval status are placeholders, marked with *.
- Official Arabic trade name (currently "ريسا الخليج للسقالات").
- Wording of the Tamimi Holdings relationship.
- Cinema Sphere Max 3D location.
- Client names shown in the marquee.
- Stock photos from Unsplash should be replaced with real RGS project photos.
- Arabic copy should get a native copywriter review.
