import type { MetadataRoute } from "next";
import { en } from "@/content/en";

const BASE = "https://www.rgsksa.com";
const paths = ["", "/services", "/projects", "/safety", "/rental", "/careers", "/media", "/about", "/contact", ...en.services.items.map((s) => `/services/${s.slug}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${BASE}/en${path}`,
    alternates: { languages: { en: `${BASE}/en${path}`, ar: `${BASE}/ar${path}` } },
  }));
}
