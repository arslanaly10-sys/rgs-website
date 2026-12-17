/**
 * The site's public address, used for canonical links, the sitemap, share images and schema.org.
 * Set NEXT_PUBLIC_SITE_URL once rgsksa.com points at this site. Until then Vercel's production
 * domain is used, so link previews work on the address people actually share.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://www.rgsksa.com")
).replace(/\/$/, "");
