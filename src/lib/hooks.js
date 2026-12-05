import { useEffect } from 'react';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// .rv elementlarini ekranga kirganda bir marta ko'rsatish
let io = null;
export function observeReveals(root = document) {
  if (reducedMotion() || !('IntersectionObserver' in window)) return;
  io = io || new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  root.querySelectorAll('.rv:not(.in)').forEach(el => {
    const sib = [...el.parentElement.children].filter(x => x.classList.contains('rv'));
    el.style.setProperty('--rd', Math.min(sib.indexOf(el), 6) * 0.07 + 's');
    io.observe(el);
  });
}

export function useReveal(deps) {
  useEffect(() => { const id = requestAnimationFrame(() => observeReveals()); return () => cancelAnimationFrame(id); }, deps);
}

export const pad = n => String(n).padStart(2, '0');
export const usd = n => '$' + Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
export const num = n => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
