export const reducedMotion = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export const pad = n => String(n).padStart(2, '0');
export const usd = n => '$' + Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
export const num = n => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
