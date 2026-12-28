import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_Arabic, Inter, Poppins } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/lib/site";
import { CALC, isCalcLocale } from "@/content/calculator";
import "../../globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-poppins" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex-arabic" });

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "ar" }];
}

export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isCalcLocale(lang)) return {};
  const t = CALC[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: t.metaTitle,
    description: t.lead,
    icons: { icon: "/icon.svg" },
    alternates: { canonical: `/calculator/${lang}`, languages: { en: "/calculator/en", ar: "/calculator/ar" } },
    openGraph: { title: t.metaTitle, description: t.lead, locale: lang === "ar" ? "ar_SA" : "en_US", type: "website" },
  };
}

/* Its own root layout: no site header, footer, intro or smooth scroll, so the calculator stays light
   and can be linked from, or framed inside, the existing rgsksa.com. */
export default async function CalcLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isCalcLocale(lang)) notFound();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${poppins.variable} ${inter.variable} ${plexArabic.variable}`}>
      <body className="min-h-screen overflow-x-clip bg-black">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
