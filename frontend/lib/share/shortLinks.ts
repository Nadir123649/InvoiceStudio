import crypto from "crypto";
import fs from "fs";
import path from "path";

const STORE_PATH = path.join(process.cwd(), ".next", "short-invoice-links.json");
const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

type LinkMap = Record<string, string>;

const g = globalThis as typeof globalThis & { __xdShortLinks?: LinkMap };

function loadStore(): LinkMap {
  if (g.__xdShortLinks) return g.__xdShortLinks;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
      if (parsed && typeof parsed === "object") {
        g.__xdShortLinks = parsed as LinkMap;
        return g.__xdShortLinks;
      }
    }
  } catch {
    // ignore read errors and start fresh
  }
  g.__xdShortLinks = {};
  return g.__xdShortLinks;
}

function saveStore(map: LinkMap): void {
  try {
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(map), "utf8");
  } catch {
    // in read-only environments (e.g. serverless), keep in-memory copy
  }
}

export function generateShortId(length = 10): string {
  const bytes = crypto.randomBytes(length);
  let id = "";
  for (let i = 0; i < length; i++) {
    id += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return id;
}

export function createShortLink(encodedPayload: string): string {
  const store = loadStore();
  // Reuse existing ID for the exact same invoice payload
  for (const [existingId, value] of Object.entries(store)) {
    if (value === encodedPayload) return existingId;
  }
  let id = generateShortId(10);
  while (store[id]) id = generateShortId(10);
  store[id] = encodedPayload;
  saveStore(store);
  return id;
}

export function getShortLink(id: string): string | null {
  if (!/^[A-Za-z0-9]{6,16}$/.test(id)) return null;
  const store = loadStore();
  return store[id] ?? null;
}
