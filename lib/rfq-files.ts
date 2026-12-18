import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "./site";

/** RFQ attachments live in a private Blob store under rfq/. */
export const RFQ_PATH = /^rfq\/\d{4}-\d{2}\/(boq|drawing|photo)-[\w.\-]{1,120}$/;

/* The read-write token is already a server-only secret, so it doubles as the signing key:
   no extra environment variable to manage. */
const key = () => process.env.BLOB_READ_WRITE_TOKEN || "";

export function signPath(pathname: string) {
  return createHmac("sha256", key()).update(`rfq-file:${pathname}`).digest("base64url");
}

export function verifyPath(pathname: string, sig: string) {
  if (!key() || !RFQ_PATH.test(pathname)) return false;
  const a = Buffer.from(signPath(pathname));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** A link the team can open from the lead email; it streams the private file after checking the signature. */
export const fileLink = (pathname: string) => `${SITE_URL}/api/rfq-file?p=${encodeURIComponent(pathname)}&s=${signPath(pathname)}`;
