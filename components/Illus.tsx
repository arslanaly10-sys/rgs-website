import { isIllustrative } from "@/content";

/* Small corner tag for AI-generated images. The words come from CSS (.illus-tag),
   so it works in server and client components and switches language with the page. */
export function Illus({ src, className = "" }: { src: string; className?: string }) {
  if (!isIllustrative(src)) return null;
  return <span className={`illus-tag pointer-events-none absolute bottom-3 end-3 z-10 rounded-full bg-black/70 px-2.5 py-1 text-[0.7rem] font-medium text-white backdrop-blur ${className}`} />;
}
