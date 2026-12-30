"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearAuthSession,
  getCachedAuthUser,
  getValidAccessToken,
  restoreAuthSession,
} from "../../lib/auth/auth-api";
import {
  listInvoices,
  updateInvoiceStatus,
  type InvoiceSummary,
} from "../../lib/api/invoices";
import type { InvoiceStatus } from "../../lib/dashboard/types";
import { fetchUserProfile } from "../../lib/api/settings";
import NotificationBell from "../notifications/NotificationBell";
import { useWorkspaceSidebarState } from "../layout/WorkspaceSidebarState";
import AppProfileMenu from "../layout/AppProfileMenu";
import { useToast } from "../ui/ToastProvider";
import DashboardOverview from "./DashboardOverview";

function readLocalInvoices(): InvoiceSummary[] {
  try {
    const raw = localStorage.getItem("invoicestudio_local_invoices");
    const stored: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(stored) ? (stored as InvoiceSummary[]) : [];
  } catch {
    return [];
  }
}

function saveLocalInvoices(items: InvoiceSummary[]): void {
  try {
    localStorage.setItem("invoicestudio_local_invoices", JSON.stringify(items));
  } catch {
    // Ignore storage quota errors.
  }
}

export default function DashboardHome() {
  const router = useRouter();
  const showToast = useToast();
  const {
    isMobileOpen: mobileNavigationOpen,
    toggleMobileOpen: toggleMobileNavigation,
    closeMobile: closeMobileNavigation,
  } = useWorkspaceSidebarState();

  const [displayName, setDisplayName] = useState("—");
  const [userPhotoURL, setUserPhotoURL] = useState<string | undefined>(undefined);
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [staleInvoices, setStaleInvoices] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");

  async function handleStatusChange(invoiceId: string, newStatus: InvoiceStatus) {
    const previous = invoices.find((inv) => inv.id === invoiceId);
    if (!previous || previous.status === newStatus) return;

    const updatedList = invoices.map((inv) =>
      inv.id === invoiceId ? { ...inv, status: newStatus } : inv,
    );
    setInvoices(updatedList);

    const localInvoices = readLocalInvoices();
    if (localInvoices.some((inv) => inv.id === invoiceId)) {
      saveLocalInvoices(
        localInvoices.map((inv) =>
          inv.id === invoiceId ? { ...inv, status: newStatus } : inv,
        ),
      );
      showToast(`Invoice marked ${newStatus.toLowerCase()}.`, { type: "success" });
      return;
    }

    try {
      await updateInvoiceStatus(invoiceId, newStatus);
      showToast(`Invoice marked ${newStatus.toLowerCase()}.`, { type: "success" });
    } catch (err) {
      setInvoices((current) =>
        current.map((inv) =>
          inv.id === invoiceId ? { ...inv, status: previous.status } : inv,
        ),
      );
      showToast(
        err instanceof Error
          ? err.message
          : "Could not update invoice status. Please try again.",
        { type: "error" },
      );
    }
  }

  useEffect(() => {
    const cached = getCachedAuthUser();
    if (cached) {
      setDisplayName(
        cached.fullName?.trim() || cached.email.split("@")[0] || "—",
      );
      setUserPhotoURL(cached.photoURL);
    }

    const controller = new AbortController();
    let active = true;

    const loadSession = async () => {
      const existing = await getValidAccessToken();
      if (existing) {
        const user = getCachedAuthUser();
        if (user) return { accessToken: existing, user };
      }
      return restoreAuthSession();
    };

    loadSession()
      .then((session) => {
        if (!active) return;
        if (!session?.accessToken) {
          const localInvoices = readLocalInvoices();
          if (localInvoices.length > 0) {
            setDisplayName("Guest");
            setStaleInvoices(true);
            setInvoices(localInvoices);
          } else {
            router.replace("/login");
          }
          return;
        }

        setDisplayName(
          session.user.fullName?.trim() || session.user.email.split("@")[0],
        );
        setUserPhotoURL(session.user.photoURL);

        void fetchUserProfile().then((profile) => {
          if (!active || !profile) return;
          setDisplayName(profile.name || profile.email.split("@")[0]);
          setUserPhotoURL(profile.photoURL);
        });

        return listInvoices(controller.signal).then((backendInvoices) => {
          if (!active) return;
          const localInvoices = readLocalInvoices();
          const backendIds = new Set(backendInvoices.map((i) => i.id));
          const uniqueLocal = localInvoices.filter((i) => !backendIds.has(i.id));
          setStaleInvoices(uniqueLocal.length > 0);
          setInvoices([...uniqueLocal, ...backendInvoices]);
        });
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof DOMException && loadError.name === "AbortError") {
          return;
        }
        const localInvoices = readLocalInvoices();
        if (localInvoices.length > 0) {
          setStaleInvoices(true);
          setInvoices(localInvoices);
          return;
        }
        const message =
          loadError instanceof Error ? loadError.message : "";
        if (
          message.toLowerCase().includes("access token") ||
          message.toLowerCase().includes("session has expired") ||
          message.includes("401") ||
          message.toLowerCase().includes("unauthorized")
        ) {
          clearAuthSession();
          router.replace("/login");
          return;
        }
        showToast(message || "We could not load your invoices. Please try again.", {
          type: "error",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [router, showToast]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMobileNavigation();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeMobileNavigation]);

  return (
    <div className="app-workspace-pane">
      <div className="dash-main">
        <header className="dash-topbar">
          <label className="dash-global-search">
            <img src="/figma/dashboard/table-search.svg" alt="" />
            <input
              type="search"
              value={globalQuery}
              onChange={(event) => setGlobalQuery(event.target.value)}
              placeholder="Search invoices or clients"
              aria-label="Search all invoices and clients"
            />
          </label>
          <div className="dash-topbar-actions">
            <button
              className="dash-mobile-menu"
              type="button"
              aria-label={
                mobileNavigationOpen
                  ? "Close workspace navigation"
                  : "Open workspace navigation"
              }
              aria-expanded={mobileNavigationOpen}
              onClick={toggleMobileNavigation}
            >
              <span />
              <span />
              <span />
            </button>
            <NotificationBell className="dash-notification" />
            <AppProfileMenu
              name={displayName}
              photoURL={userPhotoURL}
              triggerClassName="dash-account"
              avatarClassName="dash-account-avatar"
            />
          </div>
        </header>

        <main className="dash-content">
          <DashboardOverview
            invoices={invoices}
            loading={loading}
            offline={staleInvoices}
            displayName={displayName}
            searchQuery={globalQuery}
            onStatusChange={(inv, newStatus) =>
              handleStatusChange(inv.id, newStatus)
            }
          />
        </main>
      </div>
    </div>
  );
}
