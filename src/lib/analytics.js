import { CFG } from '../config.js';

const addScript = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); };

export function initAnalytics() {
  const a = CFG.analytics;
  if (a.ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', a.ga, { send_page_view: false });
    addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(a.ga));
  }
  if (a.ym) {
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = +new Date();
    addScript('https://mc.yandex.ru/metrika/tag.js');
    window.ym(+a.ym, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }
  if (a.pixel) {
    const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    addScript('https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', a.pixel);
  }
}

export function trackPage(title) {
  try {
    window.gtag?.('event', 'page_view', { page_title: title, page_location: location.href });
    if (window.ym && CFG.analytics.ym) window.ym(+CFG.analytics.ym, 'hit', location.href, { title });
    window.fbq?.('track', 'PageView');
  } catch {}
}

export function track(name, params = {}) {
  try {
    window.gtag?.('event', name, params);
    if (window.ym && CFG.analytics.ym) window.ym(+CFG.analytics.ym, 'reachGoal', name);
    if (name === 'lead') window.fbq?.('track', 'Lead');
  } catch {}
}
