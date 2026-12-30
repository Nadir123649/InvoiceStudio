import { NextResponse, type NextRequest } from "next/server";
import { encodeShared, readShared } from "../../../components/landing-xd/shareLink";
import { createShortLink } from "../../../lib/share/shortLinks";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const encoded =
    typeof (body as { d?: unknown })?.d === "string"
      ? (body as { d: string }).d
      : encodeShared(body as Parameters<typeof encodeShared>[0]);

  const valid = readShared(encoded);
  if (!valid) {
    return NextResponse.json({ error: "Invalid invoice payload" }, { status: 400 });
  }

  const canonical = encodeShared(valid);
  const id = createShortLink(canonical);
  const origin = request.nextUrl.origin;

  return NextResponse.json({ id, url: `${origin}/i/${id}` });
}
