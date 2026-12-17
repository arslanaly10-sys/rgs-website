import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Big_Shoulders, IBM_Plex_Sans_Arabic, Instrument_Sans } from "next/font/google";
import { getDict, isLocale, locales } from "@/content";
import { Shell } from "@/components/Shell";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import "../globals.css";

const shoulders = Big_Shoulders({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-shoulders" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex-arabic" });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#000000" };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL("https://www.rgsksa.com"),
    title: { default: t.meta.title, template: `%s | RGS` },
    description: t.meta.description,
    
    openGraph: { title: t.meta.title, description: t.meta.description, locale: lang === "ar" ? "ar_SA" : "en_US", type: "website" },
    icons: { icon: "/icon.svg" },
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
        <Shell t={getDict(lang)} locale={lang}>
          {children}
        </Shell>
        <Analytics />
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${process.env.NEXT_PUBLIC_GA_ID}',{anonymize_ip:true});`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
