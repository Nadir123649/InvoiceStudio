import { shareUrl } from '../../shareLink';

export const SAMPLE = 'Invoice XD';
export const NUMBER = 'INV-0042';
export const CURRENCIES = ['USD', 'PKR', 'EUR', 'GBP', 'AED', 'INR'];
export const MAX_LINES = 20;

export const due = new Date(Date.now() + 14 * 864e5).toLocaleDateString('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export function formatMoney(n, currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

/* s: subtotal, x: tax, t: total */
export function sums(d) {
  const s = d.items.reduce((a, r) => a + (+r[1] || 0) * (+r[2] || 0), 0);
  const x = (s * (+d.tax || 0)) / 100;
  return { s, x, t: s + x };
}

/* What the user typed -> what gets drawn. Items become [description, quantity, price]. */
export function toInvoice(form) {
  return {
    business: form.business.trim() || SAMPLE,
    client: form.client.trim() || 'Your client',
    currency: form.currency,
    tax: Math.max(0, +form.tax || 0),
    items: form.items.map((r) => [r.description, r.quantity, r.price]),
  };
}

export function buildShareMessages(d, link = '') {
  const money = (n) => formatMoney(n, d.currency);
  const { t } = sums(d);

  const waMessage = [
    `*Invoice ${NUMBER}*`,
    '',
    `Hi *${d.client}*,`,
    'Your invoice is ready.',
    '',
    `> *Amount due: ${money(t)}*`,
    `> Due date: ${due}`,
    ...(link ? ['', '*Download PDF:*', link] : []),
    '',
    'Thank you,',
    `*${d.business}*`,
  ].join('\n');

  const emailMessage = [
    `Invoice ${NUMBER}`,
    '',
    `Hi ${d.client},`,
    'Your invoice is ready.',
    '',
    `Amount due: ${money(t)}`,
    `Due date: ${due}`,
    ...(link ? ['', 'Download PDF:', link] : []),
    '',
    'Thank you,',
    d.business,
  ].join('\n');

  return {
    whatsapp: 'https://wa.me/?text=' + encodeURIComponent(waMessage),
    email:
      'mailto:?subject=' +
      encodeURIComponent(`Invoice ${NUMBER} from ${d.business}`) +
      '&body=' +
      encodeURIComponent(emailMessage),
  };
}

export function shareLinks(d, template = 0, shortUrl = '') {
  return buildShareMessages(d, shortUrl);
}
