/*
 * A link to an invoice with no server behind it: the invoice travels in the "?d=" query string
 * so link crawlers (like WhatsApp) can render a live preview banner of the user's selected template.
 * Legacy "#hash" links are still supported when reading.
 */

export type SharedInvoice = {
  v: number; // design (0: sunset, 1: indigo, 2: lime, 3: rose, 4: teal)
  b: string; // business
  c: string; // client
  cur: string;
  tax: number;
  due: string;
  items: [string, number, number][];
  col?: string; // brand colour taken from a logo
};

export const SHARE_PATH = "/public/shared";

function toBase64Url(json: string): string {
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(code: string): string {
  const normalized = code.replace(/^#/, "").replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeShared(invoice: SharedInvoice): string {
  return toBase64Url(JSON.stringify(invoice));
}

export function shareUrl(invoice: SharedInvoice, options?: { pdf?: boolean }) {
  const code = encodeShared(invoice);
  const suffix = options?.pdf ? "&pdf=1" : "";
  return `${window.location.origin}${SHARE_PATH}?d=${code}${suffix}`;
}

/* anyone can edit a link, so every field is checked before it reaches the page */
export function readShared(raw: string | null | undefined): SharedInvoice | null {
  if (!raw) return null;
  try {
    const x = JSON.parse(fromBase64Url(raw));
    const text = (value: unknown) => String(value ?? "").slice(0, 60);
    const amount = (value: unknown) => (Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0);
    if (!Array.isArray(x.items) || !x.items.length) return null;
    return {
      v: Math.min(4, Math.floor(amount(x.v))),
      b: text(x.b),
      c: text(x.c),
      cur: /^[A-Z]{3}$/.test(x.cur) ? x.cur : "USD",
      tax: amount(x.tax),
      due: text(x.due),
      items: x.items.slice(0, 20).map((row: unknown[]) => [text(row[0]), amount(row[1]), amount(row[2])]),
      col: /^#[0-9a-f]{6}$/i.test(x.col) ? x.col : undefined,
    };
  } catch {
    return null;
  }
}
