import { SITE_URL } from "@/lib/site";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Big_Shoulders, IBM_Plex_Sans_Arabic, Instrument_Sans } from "next/font/google";
import { getDict, isLocale, locales } from "@/content";
import { Shell } from "@/components/Shell";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";

const shoulders = Big_Shoulders({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-shoulders" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex-arabic" });

/* Business details for Google search and Maps (schema.org) */
function orgJsonLd(lang: "en" | "ar") {
  const t = getDict(lang);
  return {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    "@id": `${SITE_URL}/#org`,
    name: "Resa Gulf Scaffolding Co. Ltd.",
    alternateName: ["RGS", "ريسا الخليج للسقالات"],
    url: `${SITE_URL}/${lang}`,
    logo: `${SITE_URL}/brand/rgs-logo-black.svg`,
    image: `${SITE_URL}/images/offshore-night.webp`,
    description: t.meta.description,
    telephone: "+966-920016980",
    email: "info@rgsksa.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Khobar Pavilion, 2nd floor, King Faisal Ibn Abdulaziz St., Rawabi",
      addressLocality: "Al Khobar",
      postalCode: "34421",
      addressRegion: "Eastern Province",
      addressCountry: "SA",
    },
    areaServed: { "@type": "Country", name: "Saudi Arabia" },
    parentOrganization: { "@type": "Organization", name: "Tamimi Holdings" },
    award: ["Saudi Aramco award for health and safety", "Saudi Aramco award for scaffolding performance"],
    knowsLanguage: ["en", "ar"],
    sameAs: [
      "https://www.linkedin.com/company/resa-gulf-scaffolding-co-ltd",
      "https://www.instagram.com/resagulf",
      "https://twitter.com/ResaGulf",
      "https://www.facebook.com/Resagulf",
    ],
  };
}

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#000000" };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: `%s | RGS` },
    description: t.meta.description,
    
    openGraph: { title: t.meta.title, description: t.meta.description, locale: lang === "ar" ? "ar_SA" : "en_US", type: "website" },
    icons: { icon: "/icon.svg" },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${shoulders.variable} ${instrument.variable} ${plexArabic.variable}`}>
      <body className="min-h-screen overflow-x-clip bg-black">
        <noscript>
          {/* Without JavaScript, show every animated element in its finished state */}
          <style>{`[style*="opacity:0"],[style*="opacity: 0"]{opacity:1!important}[style*="transform"]{transform:none!important}[style*="clip-path"]{clip-path:none!important}`}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd(lang)).replace(/</g, "\\u003c") }} />
        <Shell t={getDict(lang)} locale={lang}>
          {children}
        </Shell>
        <Analytics />
      </body>
    </html>
  );
}
