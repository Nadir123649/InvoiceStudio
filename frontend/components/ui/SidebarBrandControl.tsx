"use client";

import BrandLogo from "./BrandLogo";

interface SidebarBrandControlProps {
  isCollapsed: boolean;
  onToggle: () => void;
  toggleClassName: string;
}

export default function SidebarBrandControl({
  isCollapsed,
  onToggle,
  toggleClassName,
}: SidebarBrandControlProps) {
  const toggleIcon = (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="4" />
      <path d="M9 3v18" />
    </svg>
  );

  return (
    <div
      className={`sidebar-brand-control${isCollapsed ? " is-collapsed" : ""}`}
    >
      {isCollapsed ? (
        <button
          className={`${toggleClassName} sidebar-brand-control-toggle`}
          type="button"
          aria-label="Expand sidebar"
          title="Expand sidebar"
          onClick={onToggle}
        >
          <span
            aria-hidden="true"
            style={{
              display: "block",
              width: 36,
              height: 22,
              background:
                "linear-gradient(90deg, #A04D6E 0%, #8E4D7C 25%, #7B4E8C 50%, #6A4E9B 75%, #464FB9 100%)",
              WebkitMask: "url(/logo.png) center / contain no-repeat",
              mask: "url(/logo.png) center / contain no-repeat",
            }}
          />
          {toggleIcon}
        </button>
      ) : (
        <>
          <BrandLogo href="/dashboard" />
          <button
            className={`${toggleClassName} sidebar-brand-control-toggle`}
            type="button"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            onClick={onToggle}
          >
            {toggleIcon}
          </button>
        </>
      )}
    </div>
  );
}
