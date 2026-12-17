import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-[80vh] place-items-center bg-elevation px-5 pt-24">
      <div className="max-w-xl text-center">
        <h1 className="t-h2">This page isn&apos;t built yet.</h1>
        <p className="t-lead mx-auto mt-6 text-bone/75">The link may be old or mistyped. Head back home and we&apos;ll get you where you need to go.</p>
        <Link href="/en" className="mt-10 inline-flex h-14 items-center rounded-full bg-amber px-8 font-semibold text-black hover:bg-bone">
          Back to home
        </Link>
      </div>
    </section>
  );
}
