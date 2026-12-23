'use client';
import Lenis from 'lenis';
import { useEffect } from 'react';

export default function Extras() {
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = calm ? null : new Lenis({ autoRaf: true, anchors: true });
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    const magnet = (e: PointerEvent) => {
      if (calm || e.pointerType !== 'mouse') return;
      document.querySelectorAll<HTMLElement>('.magnet').forEach(el => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.translate = Math.hypot(x, y) < 110 ? `${x * 0.2}px ${y * 0.2}px` : '0 0';
      });
    };
    addEventListener('pointermove', magnet);
    return () => { lenis?.destroy(); io.disconnect(); removeEventListener('pointermove', magnet); };
  }, []);
  return <div className="loader" aria-hidden="true"><span>STV <b>ADVANCE</b></span></div>;
}
