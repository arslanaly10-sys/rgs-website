import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintScope } from "@/components/calc/PrintScope";
import { isCalcLocale } from "@/content/calculator";

export const metadata: Metadata = { title: "RGS scope", robots: { index: false, follow: false } };

export default async function PrintPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isCalcLocale(lang)) notFound();
  return <PrintScope locale={lang} />;
}
