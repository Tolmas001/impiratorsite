import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { LangProvider } from './lib/i18n.jsx';
import { PrefillProvider } from './lib/prefill.jsx';
import { initAnalytics } from './lib/analytics.js';
import './styles.css';

initAnalytics();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LangProvider>
      <PrefillProvider>
        <App />
      </PrefillProvider>
    </LangProvider>
  </StrictMode>
);
