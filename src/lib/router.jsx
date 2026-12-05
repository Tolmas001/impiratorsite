// Tashqi paketsiz kichik router (History API)
import { useSyncExternalStore } from 'react';

const listeners = new Set();
const notify = () => listeners.forEach(l => l());
window.addEventListener('popstate', notify);

export function navigate(to, { replace = false } = {}) {
  const url = new URL(to, location.href);
  if (url.pathname + url.hash === location.pathname + location.hash) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', url.pathname + url.search + url.hash);
  notify();
}

const subscribe = cb => { listeners.add(cb); return () => listeners.delete(cb); };
export const usePath = () => useSyncExternalStore(subscribe, () => location.pathname);

export function Link({ to, onClick, ...props }) {
  return (
    <a
      href={to}
      onClick={e => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(to);
      }}
      {...props}
    />
  );
}

// '/xizmat/:slug' kabi namuna bilan solishtirish
export function match(pattern, path) {
  const p = pattern.split('/'), a = path.replace(/\/+$/, '').split('/');
  if (path === '/' && pattern === '/') return {};
  if (p.length !== a.length) return null;
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(a[i]);
    else if (p[i] !== a[i]) return null;
  }
  return params;
}

// Bo'limga silliq o'tish (bosh sahifadagi #anchor'lar)
export function scrollToId(id, smooth = true) {
  const el = id && document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: smooth && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'auto' });
  return !!el;
}
