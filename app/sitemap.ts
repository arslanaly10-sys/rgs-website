import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";
import { en } from "@/content/en";
import { projectSlugs } from "@/content";
import { mediaEn } from "@/content/media";
import { getP1 } from "@/content/p1";

const BASE = SITE_URL;
const paths = ["", "/services", "/projects", "/safety", "/rental", "/careers", "/media", "/about", "/contact", "/privacy", "/gallery", "/videos", "/news", "/blog", "/brochures", "/engineering", "/equipment", "/certifications", "/industries", "/shutdowns", "/vision-2030", "/portal", "/instant-scope", ...getP1("en").industries.items.map((x) => `/industries/${x.id}`), ...mediaEn.news.items.map((x) => `/news/${x.slug}`), ...mediaEn.blog.items.map((x) => `/blog/${x.slug}`), ...en.services.items.map((s) => `/services/${s.slug}`), ...projectSlugs.map((s) => `/projects/${s}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${BASE}/en${path}`,
    alternates: { languages: { en: `${BASE}/en${path}`, ar: `${BASE}/ar${path}` } },
  }));
}
