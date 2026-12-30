import type { Metadata } from "next";
import { readShared } from "../../../components/landing-xd/shareLink";
import { publicSiteOrigin } from "../../../lib/seo";
import SharedInvoiceView from "./SharedInvoiceView";

type SharedPageProps = {
  searchParams: Promise<{ d?: string }>;
};

export async function generateMetadata({ searchParams }: SharedPageProps): Promise<Metadata> {
  const { d } = await searchParams;
  const invoice = readShared(d);
  const origin = publicSiteOrigin || "https://www.invoicexd.com";

  if (!invoice || !d) {
    return {
      title: "Invoice | Invoice XD",
      robots: { index: false },
    };
  }

  const subtotal = invoice.items.reduce((acc, row) => acc + row[1] * row[2], 0);
  const total = subtotal + (subtotal * invoice.tax) / 100;
  const formattedTotal = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: invoice.cur,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(total);

  const title = `Invoice INV-0042 from ${invoice.b}`;
  const description = `Hi ${invoice.c}, your invoice is ready. Amount due: ${formattedTotal}${invoice.due ? ` · Due: ${invoice.due}` : ""}`;
  const ogImage = `${origin}/api/og/invoice?d=${encodeURIComponent(d)}`;

  return {
    title: `${title} | Invoice XD`,
    description,
    robots: { index: false },
    openGraph: {
      type: "website",
      siteName: "Invoice XD",
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default function SharedInvoicePage() {
  return <SharedInvoiceView />;
}
