import { useEffect, useRef, useState } from 'react';
import { F } from '../data/templates';
import { MAX_LINES } from '../lib/invoice';

const CURRENCY_META = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'PKR', symbol: 'Rs', name: 'Pakistani Rupee' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'AED', symbol: 'Dh', name: 'UAE Dirham' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
];

const FIELDS = [
  ['description', 'Description', { type: 'text', maxLength: 40 }],
  ['quantity', 'Quantity', { type: 'number', min: 0, step: 'any', inputMode: 'decimal' }],
  ['price', 'Price', { type: 'number', min: 0, step: 'any', inputMode: 'decimal' }],
];

function LineItems({ items, onChange }) {
  const list = useRef(null);
  const nextId = useRef(items.length);
  const added = useRef(false);

  useEffect(() => {
    if (!added.current) return;
    added.current = false;
    list.current.lastChild.querySelector('input').focus();
  }, [items.length]);

  const edit = (id, key, value) => onChange(items.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  const remove = (id) => items.length > 1 && onChange(items.filter((r) => r.id !== id));
  const add = () => {
    added.current = true;
    onChange([...items, { id: nextId.current++, description: '', quantity: 1, price: 0 }]);
  };

  return (
    <>
      <div>
        <div className="ith">What you did, how many, price each</div>
        <div id="items" ref={list}>
          {items.map((item, n) => (
            <div className="it" key={item.id}>
              {FIELDS.map(([key, label, props]) => (
                <input
                  key={key}
                  {...props}
                  aria-label={`${label}, line ${n + 1}`}
                  value={item[key]}
                  onChange={(e) => edit(item.id, key, e.target.value)}
                />
              ))}
              <button type="button" aria-label={`Remove line ${n + 1}`} onClick={() => remove(item.id)}>
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
      <button className="plus" id="add" type="button" disabled={items.length >= MAX_LINES} onClick={add}>
        Add a line
      </button>
    </>
  );
}

function CurrencyDropdown({ value, template, onChange }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const active = F[template >= 0 ? template : 0] || F[0];
  const selected = CURRENCY_META.find((c) => c.code === value) || CURRENCY_META[0];
  const isLight = active.id === 'lime';
  const accentText = isLight ? '#1c1916' : '#ffffff';

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div
      className={`cur-dd${open ? ' is-open' : ''}`}
      ref={rootRef}
      style={{
        '--cur-accent': active.sw,
        '--cur-ring': active.c,
        '--cur-text': accentText,
        '--cur-soft': `color-mix(in srgb, ${active.sw} 14%, #ffffff)`,
      }}
    >
      <span className="cur-dd-label">Currency</span>
      <button
        type="button"
        id="fcur"
        className="cur-dd-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Currency: ${selected.code} ${selected.name}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="cur-dd-badge">{selected.symbol}</span>
        <span className="cur-dd-code">{selected.code}</span>
        <span className="cur-dd-name">{selected.name}</span>
        <svg className="cur-dd-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul className="cur-dd-menu" role="listbox" aria-label="Select currency">
          {CURRENCY_META.map((item) => {
            const isSelected = item.code === selected.code;
            return (
              <li key={item.code} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  className={`cur-dd-option${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    onChange(item.code);
                    setOpen(false);
                  }}
                >
                  <span className="cur-dd-badge">{item.symbol}</span>
                  <span className="cur-dd-code">{item.code}</span>
                  <span className="cur-dd-name">{item.name}</span>
                  {isSelected && (
                    <svg className="cur-dd-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function InvoiceForm({ form, template, onChange, onTemplate }) {
  const set = (key) => (e) => onChange({ [key]: e.target.value });

  return (
    <form className="form" id="form" autoComplete="off" onSubmit={(e) => e.preventDefault()}>
      <div className="sw" id="sw" role="group" aria-label="Template">
        {F.map((f, i) => (
          <button
            key={f.id}
            type="button"
            style={{ background: f.sw }}
            title={f.n.join(' ')}
            aria-label={f.n.join(' ')}
            aria-pressed={template === i}
            onClick={() => onTemplate(i)}
          />
        ))}
      </div>
      <div className="f2">
        <label>
          Your business
          <input id="fz" maxLength={32} placeholder="Invoice XD" value={form.business} onChange={set('business')} />
        </label>
        <label>
          Client
          <input id="fc" maxLength={34} value={form.client} onChange={set('client')} />
        </label>
      </div>
      <LineItems items={form.items} onChange={(items) => onChange({ items })} />
      <div className="f2">
        <CurrencyDropdown
          value={form.currency}
          template={template}
          onChange={(currency) => onChange({ currency })}
        />
        <label>
          Tax %
          <input
            id="ftax"
            type="number"
            min="0"
            max="100"
            step="any"
            inputMode="decimal"
            value={form.tax}
            onChange={set('tax')}
          />
        </label>
      </div>
    </form>
  );
}
