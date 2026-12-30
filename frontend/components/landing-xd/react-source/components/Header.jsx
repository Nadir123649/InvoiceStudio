import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const LINKS = [
  ['flavors', 'Templates'],
  ['inside', 'Inside'],
  ['shop', 'Pick'],
  ['range', 'Create'],
];

/* `nav` is a new object whenever the section, the theme or the window size changes. */
export default function Header({ nav, made, onNavigate }) {
  const links = useRef([]);
  const [highlight, setHighlight] = useState();

  const active = useRef(-1);
  const measure = () => {
    const a = links.current[active.current];
    if (!a) return;
    /* leave the gap out of the position: the stylesheet adds it back while the gap itself is animating */
    const gap = parseFloat(getComputedStyle(a.parentElement).columnGap) || 0;
    setHighlight({ '--l': a.offsetLeft - active.current * gap, '--i': active.current, width: a.offsetWidth });
  };

  useLayoutEffect(() => {
    active.current = nav.active;
    measure();
  }, [nav]);

  /* late fonts, zoom and resizing move the links without a nav change: keep the highlight on its link */
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    links.current.forEach((a) => ro.observe(a));
    return () => ro.disconnect();
  }, []);

  const go = (id) => (e) => {
    e.preventDefault();
    onNavigate(id);
  };

  return (
    <header className={nav.theme ? `nav ${nav.theme}` : 'nav'} id="nav">
      <a
        className="brand"
        href="#flavors"
        aria-label="Invoice XD home"
        onClick={(event) => {
          event.preventDefault();
          onNavigate('flavors');
        }}
      >
        <i className="mark" />
        <span>Invoice XD</span>
      </a>
      <nav className="pill" id="pill" aria-label="Main">
        <i className="hl" style={highlight} />
        {LINKS.map(([id, label], i) => (
          <a
            key={id}
            ref={(a) => {
              links.current[i] = a;
            }}
            href={`#${id}`}
            className={nav.active === i ? 'act' : undefined}
            aria-current={nav.active === i ? 'true' : undefined}
            onClick={go(id)}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="rt">
        <a className="login" href="/login">Log in</a>
        <a className="start" href="/signup"><span className="start-label">Sign up</span></a>
      </div>
    </header>
  );
}
