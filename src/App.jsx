import { lazy, Suspense, useEffect } from 'react';
import { useI18n } from './lib/i18n.jsx';
import { usePath, match, navigate, scrollToId } from './lib/router.jsx';
import { useReveal } from './lib/hooks.js';
import { trackPage } from './lib/analytics.js';
import { Nav, Footer, Fab } from './components/Layout.jsx';
import { Home, ServicePage, CasePage, BlogPage, PrivacyPage, NotFound } from './pages/Pages.jsx';

const Admin = lazy(() => import('./pages/Admin.jsx'));

function resolve(path) {
  let m;
  if (path === '/') return { el: <Home />, key: 'home' };
  if ((m = match('/xizmat/:slug', path))) return { el: <ServicePage slug={m.slug} />, key: path };
  if ((m = match('/keys/:slug', path))) return { el: <CasePage slug={m.slug} />, key: path };
  if ((m = match('/blog/:slug', path))) return { el: <BlogPage slug={m.slug} />, key: path };
  if (path === '/maxfiylik') return { el: <PrivacyPage />, key: path };
  if (path === '/admin') return { el: <Suspense fallback={null}><Admin /></Suspense>, key: path, bare: true };
  return { el: <NotFound />, key: '404' };
}

export default function App() {
  const path = usePath();
  const { lang, u } = useI18n();
  const route = resolve(path);

  // Sahifa almashganda: tepaga yoki #bo'limga o'tish, sarlavha, analitika
  useEffect(() => {
    const id = location.hash.slice(1);
    if (route.key === 'home') {
      document.title = u('title');
      if (id) requestAnimationFrame(() => scrollToId(id, false)); else scrollTo(0, 0);
    } else scrollTo(0, 0);
    trackPage(document.title);
  }, [route.key]);

  useEffect(() => { if (route.key === 'home') document.title = u('title'); }, [lang]);
  useReveal([route.key, lang]);

  // Matn ichidagi havolalar (#xizmatlar, /maxfiylik, /#aloqa) — sahifani qayta yuklamasdan
  useEffect(() => {
    const onClick = e => {
      const a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return;
      const href = a.getAttribute('href') || '';
      if (/^(https?:|tel:|mailto:|\/\/)/.test(href)) return;
      e.preventDefault();
      const hash = href.startsWith('#') ? href.slice(1) : href.startsWith('/#') ? href.slice(2) : null;
      if (hash === 'maxfiylik') return navigate('/maxfiylik');
      if (hash === 'bosh') return location.pathname === '/' ? scrollTo({ top: 0, behavior: 'smooth' }) : navigate('/');
      if (hash !== null) {
        if (location.pathname === '/') { history.replaceState(null, '', '/#' + hash); scrollToId(hash); }
        else navigate('/#' + hash);
        return;
      }
      navigate(href);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  if (route.bare) return route.el;
  return (
    <>
      <Nav />
      <div key={route.key} className="view">{route.el}</div>
      <Fab />
      <Footer />
    </>
  );
}
