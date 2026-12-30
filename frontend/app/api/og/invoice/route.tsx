import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { readShared } from "../../../../components/landing-xd/shareLink";

export const runtime = "edge";

const THEMES = [
  // 0: Sunset Editorial
  { bg: "linear-gradient(135deg, #f0a861 0%, #db5f3c 100%)", text: "#ffffff", sub: "#fff6e6", bottom: "#fdf8f1", accent: "#ffd684" },
  // 1: Indigo Architect
  { bg: "linear-gradient(120deg, #22337f 0%, #3247ab 100%)", text: "#ffffff", sub: "#e3e8ff", bottom: "#f6f7ff", accent: "#4a5cbb" },
  // 2: Lime Geometric
  { bg: "#1f2a1f", text: "#ffffff", sub: "#d3ec77", bottom: "#fafcf2", accent: "#97c23e" },
  // 3: Rose Modern
  { bg: "#8f4a5c", text: "#ffffff", sub: "#f9dde2", bottom: "#fff8f6", accent: "#a96073" },
  // 4: Teal Horizon
  { bg: "#d6efea", text: "#1d3a36", sub: "#1f5048", bottom: "#f3fcfa", accent: "#4aa79b" },
];

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("d");
  const invoice = readShared(raw);
  const variant = invoice ? Math.max(0, Math.min(4, invoice.v)) : 0;
  const theme = THEMES[variant];
  const business = invoice?.b?.trim() || "Invoice XD";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          overflow: "hidden",
          background: theme.bg,
          fontFamily: "sans-serif",
        }}
      >
        {/* Template-specific signature glow / shape */}
        {variant === 0 && (
          <div
            style={{
              position: "absolute",
              right: "180px",
              top: "140px",
              width: "420px",
              height: "420px",
              borderRadius: "50%",
              background: "radial-gradient(circle, #fff6d6 0%, #ffd684 48%, rgba(255,214,132,0) 72%)",
            }}
          />
        )}
        {variant === 1 && (
          <div
            style={{
              position: "absolute",
              right: "-100px",
              top: "-140px",
              width: "560px",
              height: "560px",
              borderRadius: "50%",
              background: "rgba(98, 116, 207, 0.55)",
            }}
          />
        )}
        {variant === 2 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: "32px",
              height: "44px",
              background: "linear-gradient(90deg, #d3ec77 0%, #97c23e 100%)",
              transform: "skewY(1.8deg)",
            }}
          />
        )}
        {variant === 3 && (
          <div
            style={{
              position: "absolute",
              right: "-80px",
              top: "-120px",
              width: "460px",
              height: "460px",
              borderRadius: "50%",
              background: "#a96073",
            }}
          />
        )}
        {variant === 4 && (
          <div
            style={{
              position: "absolute",
              right: "-60px",
              bottom: "24px",
              width: "540px",
              height: "240px",
              borderRadius: "100% 0 0 0",
              background: "#4aa79b",
            }}
          />
        )}

        {/* Header content */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "88px 96px 104px",
          }}
        >
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              color: theme.text,
              letterSpacing: "-0.02em",
              lineHeight: 1.08,
            }}
          >
            {business}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                fontSize: "96px",
                fontWeight: 700,
                color: theme.text,
                letterSpacing: "-0.03em",
                lineHeight: 1,
              }}
            >
              Invoice
            </div>
            <div
              style={{
                fontSize: "40px",
                fontWeight: 700,
                color: theme.sub,
                letterSpacing: "0.06em",
                paddingBottom: "14px",
              }}
            >
              INV-0042
            </div>
          </div>
        </div>

        {/* Soft bottom paper curve lip */}
        <div
          style={{
            position: "absolute",
            left: "-12%",
            right: "-12%",
            bottom: "-105px",
            height: "140px",
            borderRadius: "50%",
            background: theme.bottom,
          }}
        />
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
