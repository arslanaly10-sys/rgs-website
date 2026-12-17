import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";
import { en } from "@/content/en";
import { projectSlugs } from "@/content";

const BASE = SITE_URL;
const paths = ["", "/services", "/projects", "/safety", "/rental", "/careers", "/media", "/about", "/contact", "/privacy", ...en.services.items.map((s) => `/services/${s.slug}`), ...projectSlugs.map((s) => `/projects/${s}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${BASE}/en${path}`,
    alternates: { languages: { en: `${BASE}/en${path}`, ar: `${BASE}/ar${path}` } },
  }));
}
