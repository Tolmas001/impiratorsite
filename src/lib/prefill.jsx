// Test, kalkulyator, xizmat sahifasi va vakansiyalardan aloqa formasini oldindan to'ldirish
import { createContext, useContext, useState } from 'react';

const Ctx = createContext(null);
export function PrefillProvider({ children }) {
  const [state, setState] = useState({ service: '', message: '', source: 'form', n: 0 });
  const prefill = (p) => setState(s => ({ ...s, ...p, n: s.n + 1 }));
  return <Ctx.Provider value={{ ...state, prefill }}>{children}</Ctx.Provider>;
}
export const usePrefill = () => useContext(Ctx);
