// Til: uz darhol yuklanadi, ru/en kerak bo'lganda alohida fayl sifatida
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import uz from '../content/uz.json';

const loaders = { ru: () => import('../content/ru.json'), en: () => import('../content/en.json') };
const Ctx = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('uz');
  const [packs, setPacks] = useState({ uz });

  const setLang = async l => {
    if (!packs[l] && loaders[l]) {
      const mod = await loaders[l]();
      setPacks(p => ({ ...p, [l]: mod.default }));
    }
    setLangState(l);
    try { localStorage.setItem('imp-lang', l); } catch {}
  };

  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem('imp-lang'); } catch {}
    if (saved && saved !== 'uz' && loaders[saved]) setLang(saved);
  }, []);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const value = useMemo(() => {
    const pack = packs[lang] || uz;
    const d = { ...uz, ...pack };
    const T = { ...uz.t, ...(pack.t || {}) };
    const UI = { ...uz.UI, ...(pack.UI || {}) };
    return { lang, setLang, d, t: k => T[k] ?? '', u: k => UI[k] ?? '' };
  }, [lang, packs]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);

// Matnda <b>, <em>, <a> bo'lishi mumkin — kontent bizniki, shuning uchun HTML sifatida chiqaramiz
export function T({ k, as: Tag = 'span', ...props }) {
  const { t } = useI18n();
  return <Tag {...props} dangerouslySetInnerHTML={{ __html: t(k) }} />;
}
export function Html({ html, as: Tag = 'span', ...props }) {
  return <Tag {...props} dangerouslySetInnerHTML={{ __html: html }} />;
}
