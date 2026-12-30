import { useEffect, useState } from 'react';
import { encodeShared } from '../../shareLink';
import { due, formatMoney, shareLinks, sums } from '../lib/invoice';
import Footer from './Footer';
import InvoiceForm from './InvoiceForm';
import useSeen from './useSeen';

export default function Maker({ form, invoice, template, onChange, onTemplate, onPdf, onShare }) {
  const [ref, seen] = useSeen();
  const [shortUrl, setShortUrl] = useState('');
  const tpl = template >= 0 ? template : 0;

  const createShort = async () => {
    const d = encodeShared({
      v: Math.max(0, Math.min(4, Math.floor(+tpl || 0))),
      b: invoice.business,
      c: invoice.client,
      cur: invoice.currency,
      tax: invoice.tax,
      due,
      items: invoice.items.map((i) => [String(i[0] || 'Item'), +i[1] || 0, +i[2] || 0]),
    });
    const res = await fetch('/api/share', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ d }),
    });
    if (!res.ok) return '';
    const data = await res.json();
    return data?.url || '';
  };

  useEffect(() => {
    let active = true;
    createShort()
      .then((url) => {
        if (active && url) setShortUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [invoice, tpl]);

  const handleShareClick = (kind) => async (e) => {
    onShare?.(e);
    if (shortUrl) return;
    e.preventDefault();
    try {
      const url = await createShort();
      if (url) {
        setShortUrl(url);
        const built = shareLinks(invoice, tpl, url);
        if (kind === 'whatsapp') window.open(built.whatsapp, '_blank', 'noopener');
        else window.location.href = built.email;
      }
    } catch {
      // ignore network error
    }
  };

  const links = shareLinks(invoice, tpl, shortUrl);
  const total = formatMoney(sums(invoice).t, invoice.currency);

  return (
    <section id="range" ref={ref} className={seen}>
      <div>
        <h2 className="disp lines">
          <span>
            <b>Now make it yours</b>
          </span>
        </h2>
        <InvoiceForm form={form} template={template} onChange={onChange} onTemplate={onTemplate} />
      </div>
      <div className="out">
        <div className="glow" />
        <div id="sheet">
          <canvas id="live" role="img" aria-label={`Invoice from ${invoice.business} to ${invoice.client}, total due ${total}`} />
        </div>
        <div className="act3">
          <button type="button" id="pdf" onClick={onPdf}>
            Save PDF
          </button>
          <a id="wa" target="_blank" rel="noopener" href={links.whatsapp} onClick={handleShareClick('whatsapp')}>
            WhatsApp
          </a>
          <a id="mail" href={links.email} onClick={handleShareClick('email')}>
            Email
          </a>
        </div>
      </div>
      <Footer />
    </section>
  );
}
