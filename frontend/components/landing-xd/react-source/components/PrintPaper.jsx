import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import logoUrl from '../assets/logo.png';
import { front } from '../engine/papers';

const PRINT_WIDTH = 2480; // A4 width at 300 DPI for crisp pixel-perfect output

/* Renders the exact same 2D invoice template as the live preview, full-bleed A4. */
export default function PrintPaper({ job }) {
  const canvasRef = useRef(null);
  const [logo, setLogo] = useState(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setLogo(img);
    img.src = logoUrl.src || logoUrl;
  }, []);

  useLayoutEffect(() => {
    const cv = canvasRef.current;
    if (!job || !cv) return;
    front(cv, job.template, PRINT_WIDTH, job.invoice, logo);
  }, [job, logo]);

  return createPortal(
    <div id="print" className="xd-reference">
      {job && (
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />
      )}
    </div>,
    document.body,
  );
}
