"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  isInvoiceTemplateId,
  type InvoiceTemplateId,
} from "../../lib/invoice/theme";
import GalleryInvoicePreview from "./GalleryInvoicePreview";
import type { GalleryInvoiceData } from "./GalleryInvoicePreview";
import {
  GALLERY_CATEGORIES,
  LISTED_GALLERY_TEMPLATES,
  type GalleryCategory,
  type GalleryLayout,
} from "../../lib/invoice/galleryTemplates";
import styles from "./PublicTemplateGallery.module.css";

const COLOR_PRESETS = [
  { label: "Original", hex: "", dot: "#1c1916" },
  { label: "Sunset", hex: "#e8743b", dot: "#e8743b" },
  { label: "Indigo", hex: "#3a4fc4", dot: "#3a4fc4" },
  { label: "Lime", hex: "#a9cf45", dot: "#a9cf45" },
  { label: "Rose", hex: "#a84d65", dot: "#a84d65" },
  { label: "Teal", hex: "#2f9384", dot: "#2f9384" },
] as const;

type GalleryStyle = GalleryCategory;

interface PublicTemplate {
  id: InvoiceTemplateId;
  name: string;
  layout: GalleryLayout;
  style: GalleryStyle;
  color: string;
  primary: string;
  secondary: string;
  colorHex: string;
  font: string;
}

const TEMPLATES: PublicTemplate[] = LISTED_GALLERY_TEMPLATES.map((template) => {
  if (!isInvoiceTemplateId(template.id)) {
    throw new Error(`Unknown invoice template: ${template.id}`);
  }
  return {
    id: template.id,
    name: template.name,
    layout: template.layout,
    style: template.category,
    color: template.color,
    primary: template.primary,
    secondary: template.secondary,
    colorHex: template.hex,
    font: template.font,
  };
});

export default function PublicTemplateGallery() {
  const [style, setStyle] = useState<"All" | GalleryStyle>("All");
  const [selectedTemplate, setSelectedTemplate] = useState<PublicTemplate | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [company, setCompany] = useState("");
  const [brandColor, setBrandColor] = useState("");

  const previewData = useMemo<GalleryInvoiceData>(() => ({
    senderName: company || "Northline Studio",
    senderLine: "billing@northline.example",
    senderAddress: "14 Canal Street\nLahore, Pakistan",
    logoInitial: (company || "N").trim().charAt(0).toUpperCase(),
    invoiceNumber: "INV-0042",
    issued: "05 Dec 2026",
    due: "19 Dec 2026",
    clientName: "Harbor & Pine Ltd.",
    clientAddress: "88 Market Road\nKarachi, Pakistan",
    items: [
      { id: "brand", description: "Brand identity design", detail: "Logo, palette, usage guide", quantity: "1", rate: "$1,200.00", amount: "$1,200.00" },
      { id: "web", description: "Website layout", detail: "5 responsive pages", quantity: "5", rate: "$240.00", amount: "$1,200.00" },
      { id: "copy", description: "Copywriting", detail: "Per page", quantity: "5", rate: "$60.00", amount: "$300.00" },
    ],
    totals: [
      { label: "Subtotal", value: "$2,700.00" },
      { label: "Tax (5%)", value: "$135.00" },
    ],
    totalDue: "$2,835.00",
    terms: "Pay within 14 days by bank transfer.",
    notes: "We appreciate your business.",
  }), [company]);

  const filteredTemplates = useMemo(
    () => TEMPLATES.filter((template) => style === "All" || template.style === style),
    [style],
  );

  useEffect(() => {
    if (!selectedTemplate) return;
    const root = document.documentElement;
    const previous = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    root.style.overflow = "hidden";
    root.style.scrollbarGutter = "auto";
    return () => {
      root.style.overflow = previous.overflow;
      root.style.scrollbarGutter = previous.gutter;
    };
  }, [selectedTemplate]);

  const openedByPointer = useRef(false);

  function openPreview(template: PublicTemplate, byPointer = false) {
    openedByPointer.current = byPointer;
    setSelectedTemplate(template);
    dialogRef.current?.showModal();
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Pick your invoice template</h1>
          <p className={styles.subtitle}>
            Add your business name and choose a color. Every preview updates.
          </p>

          <section className={styles.controlsBar} aria-label="Customize previews">
            <label className={styles.companyField}>
              <span>Company name</span>
              <input
                type="text"
                maxLength={60}
                value={company}
                placeholder="e.g. Acme Corp"
                onChange={(event) => setCompany(event.target.value)}
              />
            </label>

            <div className={styles.colorChips} role="group" aria-label="Preview color">
              {COLOR_PRESETS.map((preset) => {
                const isActive = brandColor === preset.hex;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={styles.colorChip}
                    aria-pressed={isActive}
                    onClick={() => setBrandColor(preset.hex)}
                  >
                    <span
                      className={styles.colorDot}
                      style={{ backgroundColor: preset.dot }}
                      aria-hidden="true"
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <nav className={styles.filterRow} aria-label="Filter by style">
            {(["All", ...GALLERY_CATEGORIES] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={styles.filterPill}
                aria-pressed={style === value}
                onClick={() => setStyle(value)}
              >
                {value}
              </button>
            ))}
          </nav>
        </header>

        <section className={styles.gridSection} aria-label="Invoice templates">
          {filteredTemplates.length > 0 ? (
            <div className={styles.grid}>
              {filteredTemplates.map((template) => (
                <article key={template.id} className={styles.card}>
                  <button
                    type="button"
                    className={styles.previewFrame}
                    aria-label={`Preview ${template.name}`}
                    onClick={(event) => openPreview(template, event.detail > 0)}
                  >
                    <div className={styles.previewInner}>
                      <GalleryInvoicePreview
                        layout={template.layout}
                        primaryColor={brandColor || template.primary}
                        secondaryColor={template.secondary}
                        fontFamily={template.font}
                        decorative
                        data={previewData}
                      />
                    </div>
                  </button>

                  <div className={styles.cardFooter}>
                    <div className={styles.cardMeta}>
                      <span className={styles.cardName}>{template.name}</span>
                      <span className={styles.cardStyle}>{template.style}</span>
                    </div>
                    <Link href={`/templates/${template.id}`} className={styles.useBtn}>
                      Use template
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className={styles.empty} role="status">
              No templates match this style. Choose another filter to see more.
            </p>
          )}
        </section>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.modal}
        data-lenis-prevent
        aria-labelledby="template-preview-title"
        onClose={() => {
          setSelectedTemplate(null);
          if (openedByPointer.current && document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          dialogRef.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            dialogRef.current?.close();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        {selectedTemplate ? (
          <div className={styles.modalContent}>
            <div className={styles.modalBar}>
              <strong id="template-preview-title">{selectedTemplate.name}</strong>
              <div className={styles.modalActions}>
                <Link
                  className={styles.modalPrimary}
                  href={`/templates/${selectedTemplate.id}`}
                >
                  Use template
                </Link>
                <button
                  type="button"
                  className={styles.modalClose}
                  onClick={() => dialogRef.current?.close()}
                >
                  Close
                </button>
              </div>
            </div>
            <div className={styles.modalSheet}>
              <GalleryInvoicePreview
                layout={selectedTemplate.layout}
                primaryColor={brandColor || selectedTemplate.primary}
                secondaryColor={selectedTemplate.secondary}
                fontFamily={selectedTemplate.font}
                data={previewData}
              />
            </div>
          </div>
        ) : null}
      </dialog>
    </main>
  );
}
