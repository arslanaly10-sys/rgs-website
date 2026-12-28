import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "./site";

/** RFQ attachments live in a private Blob store under rfq/. */
/** CVs saved by the careers form. */
export const CV_PATH = /^cv\/\d{4}-\d{2}\/[\w.\-]{1,160}$/;
export const RFQ_PATH = /^rfq\/\d{4}-\d{2}\/(boq|drawing|photo)-[\w.\-]{1,120}$/;

/* The read-write token is already a server-only secret, so it doubles as the signing key:
   no extra environment variable to manage. */
const key = () => process.env.BLOB_READ_WRITE_TOKEN || "";

/** Links expire after 30 days, so a forwarded email does not give lasting access to client files. */
export const LINK_DAYS = 30;

export function signPath(pathname: string, exp: number) {
  return createHmac("sha256", key()).update(`rfq-file:${pathname}:${exp}`).digest("base64url");
}

export function verifyPath(pathname: string, sig: string, exp: number) {
  if (!key() || !(RFQ_PATH.test(pathname) || CV_PATH.test(pathname)) || !Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  const a = Buffer.from(signPath(pathname, exp));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** A link the team can open from the lead email; it streams the private file after checking the signature. */
export function fileLink(pathname: string, days = LINK_DAYS) {
  const exp = Math.floor(Date.now() / 1000) + days * 86400;
  return `${SITE_URL}/api/rfq-file?p=${encodeURIComponent(pathname)}&e=${exp}&s=${signPath(pathname, exp)}`;
}
