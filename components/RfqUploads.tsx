"use client";

import { upload } from "@vercel/blob/client";
import { useEffect, useRef, useState } from "react";
import type { P1 } from "@/content/p1";

export type RfqFile = { kind: "boq" | "drawing" | "photo"; name: string; pathname: string };
type Item = { id: string; kind: RfqFile["kind"]; name: string; size: number; state: "uploading" | "done" | "failed" | "toobig"; pathname?: string };

const MAX = 25 * 1024 * 1024;
const LIMIT = 10;
const ACCEPT: Record<RfqFile["kind"], string> = {
  boq: ".pdf,.xlsx,.xls,.csv,.docx,.doc,.zip",
  drawing: ".pdf,.zip,.png,.jpg,.jpeg,.webp",
  photo: "image/*,.heic,.pdf",
};

const safe = (n: string) => n.normalize("NFKD").replace(/[^\w.\-]+/g, "-").replace(/-+/g, "-").slice(-80) || "file";
const mb = (b: number) => `${(b / 1024 / 1024).toFixed(b < 1024 * 1024 ? 2 : 1)} MB`;

/**
 * BOQ, drawing and photo attachments for the detailed RFQ. Files go straight from the browser
 * to a private Vercel Blob store (the server only signs the upload), so large files never pass
 * through a serverless function. The team gets signed download links in the lead email.
 */
export function RfqUploads({ r, onChange, onBusy }: { r: P1["rfq"]; onChange: (f: RfqFile[]) => void; onBusy: (b: boolean) => void }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    fetch("/api/rfq-upload")
      .then((res) => res.json())
      .then((d) => setEnabled(Boolean(d.enabled)))
      .catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    onChange(items.filter((i) => i.state === "done" && i.pathname).map((i) => ({ kind: i.kind, name: i.name, pathname: i.pathname! })));
    onBusy(items.some((i) => i.state === "uploading"));
  }, [items, onChange, onBusy]);

  const patch = (id: string, p: Partial<Item>) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const add = (kind: RfqFile["kind"], files: FileList | null) => {
    if (!files) return;
    const room = LIMIT - items.length;
    Array.from(files)
      .slice(0, Math.max(0, room))
      .forEach((file) => {
        const id = Math.random().toString(36).slice(2);
        const big = file.size > MAX;
        setItems((list) => [...list, { id, kind, name: file.name, size: file.size, state: big ? "toobig" : "uploading" }]);
        if (big) return;
        const d = new Date();
        const path = `rfq/${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}/${kind}-${safe(file.name)}`;
        upload(path, file, { access: "private", handleUploadUrl: "/api/rfq-upload", clientPayload: kind })
          .then((b) => patch(id, { state: "done", pathname: b.pathname }))
          .catch(() => patch(id, { state: "failed" }));
      });
  };

  if (enabled === null) return null;
  if (!enabled) return <p className="rounded-md border border-steel-700 p-4 text-sm text-galv">{r.noUploads}</p>;

  const kinds: [RfqFile["kind"], string][] = [
    ["boq", r.boq],
    ["drawing", r.drawing],
    ["photo", r.photo],
  ];
  return (
    <fieldset>
      <legend className="text-lg font-semibold">{r.files}</legend>
      <p className="mt-1 text-sm text-galv">
        {r.filesHint} {r.filesCad}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {kinds.map(([k, label]) => (
          <span key={k}>
            <input
              ref={(el) => {
                inputs.current[k] = el;
              }}
              type="file"
              multiple
              accept={ACCEPT[k]}
              className="sr-only"
              id={`rfq-${k}`}
              disabled={items.length >= LIMIT}
              onChange={(e) => {
                add(k, e.target.files);
                e.target.value = "";
              }}
            />
            <label
              htmlFor={`rfq-${k}`}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-dashed border-steel-600 px-5 text-sm text-bone/85 transition-colors hover:border-amber hover:text-amber"
            >
              <span aria-hidden>+</span> {label}
            </label>
          </span>
        ))}
      </div>
      {items.length > 0 && (
        <ul className="mt-4 divide-y divide-steel-700 rounded-md border border-steel-700" aria-live="polite">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <span className="shrink-0 rounded-full bg-steel-800 px-2.5 py-0.5 text-xs text-galv">{kinds.find(([k]) => k === i.kind)![1]}</span>
              <span className="min-w-0 flex-1 truncate" dir="auto">
                {i.name} <span className="text-galv">· {mb(i.size)}</span>
              </span>
              <span className={i.state === "done" ? "text-tag-green" : i.state === "uploading" ? "text-galv" : "text-tag-red"}>
                {i.state === "done" ? r.uploaded : i.state === "uploading" ? r.uploading : i.state === "toobig" ? r.tooBig : r.uploadFailed}
              </span>
              {i.state !== "uploading" && (
                <button type="button" onClick={() => setItems((l) => l.filter((x) => x.id !== i.id))} className="min-h-11 px-2 text-galv hover:text-amber">
                  {r.remove}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
}
