import Link from "next/link";
import type { MouseEventHandler } from "react";

interface BrandLogoProps {
  href?: string;
  className?: string;
  ariaLabel?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

const BRAND_MARK_GRADIENT =
  "linear-gradient(90deg, #A04D6E 0%, #8E4D7C 25%, #7B4E8C 50%, #6A4E9B 75%, #464FB9 100%)";

export default function BrandLogo({
  href = "/dashboard",
  className = "",
  ariaLabel = "Invoice XD Home",
  onClick,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={`dash-brand ${className}`}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      <span
        role="img"
        aria-label="Invoice XD Logo"
        style={{
          display: "block",
          width: 40,
          height: 28,
          flexShrink: 0,
          background: BRAND_MARK_GRADIENT,
          WebkitMask: "url(/logo.png) center / contain no-repeat",
          mask: "url(/logo.png) center / contain no-repeat",
        }}
      />
      <span
        className="nav-logo-text dash-brand-text"
        style={{ color: "#27216F" }}
      >
        Invoice XD
      </span>
    </Link>
  );
}
