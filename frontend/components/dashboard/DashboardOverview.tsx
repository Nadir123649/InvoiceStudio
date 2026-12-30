"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { InvoiceSummary } from "../../lib/api/invoices";
import type { InvoiceStatus } from "../../lib/dashboard/types";
import { Skeleton } from "../ui/Skeleton";

type BucketStatus = "Paid" | "Pending" | "Overdue";

const STATUS_STYLE: Record<BucketStatus, { text: string; bg: string }> = {
  Paid: { text: "#1F6B5F", bg: "#E3F4F1" },
  Pending: { text: "#9A4515", bg: "#FDEDE2" },
  Overdue: { text: "#8C3650", bg: "#FBE3E8" },
};

const BADGE_BG = ["#C3CBFA", "#B4E5DC", "#FCD0B1", "#F6CBD3"];

function toBucket(status: InvoiceStatus | string): BucketStatus {
  if (status === "PAID") return "Paid";
  if (status === "OVERDUE") return "Overdue";
  return "Pending";
}

function toApiStatus(bucket: BucketStatus): InvoiceStatus {
  if (bucket === "Paid") return "PAID";
  if (bucket === "Overdue") return "OVERDUE";
  return "SENT";
}

function num(v: string | number | null | undefined): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function money(value: number, cur: string): string {
  const prefix =
    cur === "PKR" ? "Rs " : cur === "GBP" ? "£" : cur === "EUR" ? "€" : "$";
  return `${prefix}${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function formatDay(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

interface DashboardOverviewProps {
  invoices: InvoiceSummary[];
  loading: boolean;
  offline: boolean;
  displayName: string;
  searchQuery: string;
  onStatusChange: (invoice: InvoiceSummary, status: InvoiceStatus) => Promise<void> | void;
}

export default function DashboardOverview({
  invoices,
  loading,
  offline,
  displayName,
  searchQuery,
  onStatusChange,
}: DashboardOverviewProps) {
  const currencies = useMemo(() => {
    const found = Array.from(
      new Set(invoices.map((i) => (i.currency || "USD").toUpperCase())),
    );
    return found.length > 0 ? found : ["USD"];
  }, [invoices]);

  const [selectedCurrency, setSelectedCurrency] = useState<string>("");
  const cur = currencies.includes(selectedCurrency) ? selectedCurrency : currencies[0];
  const [filter, setFilter] = useState<"All" | BucketStatus>("All");

  const mine = useMemo(
    () =>
      invoices.filter(
        (i) => (i.currency || "USD").toUpperCase() === cur && i.status !== "CANCELLED",
      ),
    [invoices, cur],
  );

  const byBucket = useMemo(() => {
    return {
      Paid: mine.filter((i) => toBucket(i.status) === "Paid"),
      Pending: mine.filter((i) => toBucket(i.status) === "Pending"),
      Overdue: mine.filter((i) => toBucket(i.status) === "Overdue"),
    };
  }, [mine]);

  const sumList = (list: InvoiceSummary[]) =>
    list.reduce((acc, item) => acc + num(item.totalAmount), 0);

  const rows = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return mine.filter((inv) => {
      const b = toBucket(inv.status);
      if (filter !== "All" && b !== filter) return false;
      if (!needle) return true;
      return `${inv.invoiceNumber} ${inv.clientName} ${inv.clientEmail ?? ""} ${inv.clientCompany ?? ""}`
        .toLowerCase()
        .includes(needle);
    });
  }, [mine, filter, searchQuery]);

  const lastName = (displayName || "").trim().split(/\s+/).pop() || "there";

  const cards: Array<{
    key: "All" | BucketStatus;
    label: string;
    list: InvoiceSummary[];
    mod: string;
    icon: React.ReactNode;
  }> = [
    {
      key: "All",
      label: "Total invoiced",
      list: mine,
      mod: "all",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 2 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 17 9 5 9-5" />
        </svg>
      ),
    },
    {
      key: "Paid",
      label: "Collected",
      list: byBucket.Paid,
      mod: "paid",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      ),
    },
    {
      key: "Pending",
      label: "Pending",
      list: byBucket.Pending,
      mod: "pending",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      ),
    },
    {
      key: "Overdue",
      label: "Overdue",
      list: byBucket.Overdue,
      mod: "overdue",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      ),
    },
  ];

  return (
    <div className="xd-dash-inner">
      <div className="xd-dash-header">
        <h1 className="xd-dash-title">Welcome back, {lastName}</h1>
        <div className="xd-dash-actions">
          {currencies.length > 0 && (
            <div className="xd-cur-toggle" role="group" aria-label="Currency">
              {currencies.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={cur === c}
                  onClick={() => setSelectedCurrency(c)}
                  className={`xd-cur-btn${cur === c ? " is-active" : ""}`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          <Link href="/create" className="xd-create-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Create invoice
          </Link>
        </div>
      </div>

      {offline && (
        <div role="alert" className="xd-offline-banner">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 2l20 20" />
            <path d="M8.5 16.5a5 5 0 0 1 7 0" />
            <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
            <path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
            <line x1="12" y1="20" x2="12.01" y2="20" />
          </svg>
          <span>
            You&apos;re offline. These figures come from invoices saved on this device and may be out of date.
          </span>
        </div>
      )}

      {/* 4 Pastel Gradient Stat Cards */}
      <div className="xd-stats-grid">
        {cards.map((card) => (
          <button
            key={card.key}
            type="button"
            aria-pressed={filter === card.key}
            onClick={() => setFilter(card.key)}
            className={`xd-stat-card xd-stat-card--${card.mod}${filter === card.key ? " is-selected" : ""}`}
          >
            <span className="xd-stat-top">
              <span>{card.label}</span>
              {card.icon}
            </span>
            <span className="xd-stat-value">
              {loading && invoices.length === 0 ? (
                <Skeleton width={96} height={30} />
              ) : (
                money(sumList(card.list), cur)
              )}
            </span>
            <span className="xd-stat-count">
              {card.list.length} {card.list.length === 1 ? "invoice" : "invoices"}
            </span>
          </button>
        ))}
      </div>

      {/* Invoices Table */}
      <section className="xd-table-card" id="invoice-list">
        <div className="xd-table-head">
          <h2>{filter === "All" ? "All" : filter} invoices</h2>
          <select
            aria-label="Filter by status"
            value={filter}
            onChange={(e) => setFilter(e.target.value as "All" | BucketStatus)}
            className="xd-filter-select"
          >
            <option value="All">All</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        <div className="xd-table-scroll">
          <table className="xd-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Issued</th>
                <th>Due</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((inv) => {
                const bucket = toBucket(inv.status);
                const clientInitial = (inv.clientName || "?").trim()[0]?.toUpperCase() || "?";
                const badgeBg = BADGE_BG[clientInitial.charCodeAt(0) % 4];
                return (
                  <tr key={inv.id}>
                    <td style={{ fontWeight: 600 }}>{inv.invoiceNumber}</td>
                    <td>
                      <div className="xd-client-cell">
                        <span className="xd-client-badge" style={{ background: badgeBg }}>
                          {clientInitial}
                        </span>
                        <div>
                          <div>{inv.clientName}</div>
                          <div className="xd-client-email">{inv.clientEmail || "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td>{formatDay(inv.issuedAt)}</td>
                    <td>{formatDay(inv.dueAt)}</td>
                    <td>
                      <select
                        aria-label={`Status of ${inv.invoiceNumber}`}
                        value={bucket}
                        onChange={(e) =>
                          onStatusChange(inv, toApiStatus(e.target.value as BucketStatus))
                        }
                        className="xd-status-select"
                        style={{
                          background: STATUS_STYLE[bucket].bg,
                          color: STATUS_STYLE[bucket].text,
                        }}
                      >
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                    </td>
                    <td className="xd-num" style={{ fontWeight: 700 }}>
                      {money(num(inv.totalAmount), cur)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {rows.length === 0 && (
            <p className="xd-table-empty">
              {loading
                ? "Loading invoices..."
                : "No invoices match. Clear the search or choose another status."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
