import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { I18nProvider } from './i18n';
import { AppStateProvider } from './state/AppState';
import { AuthProvider } from './state/Auth';
import { initPWA } from './lib/pwa';
import './index.css';

initPWA();

/** Tutup layar pembuka setelah aplikasi siap (minimal ~1,6 detik agar sempat terlihat). */
function hideSplash() {
  const el = document.getElementById('hl-splash');
  if (!el || !document.documentElement.classList.contains('hl-splash-on')) return;
  const started = (window as unknown as { __hlSplashAt?: number }).__hlSplashAt ?? Date.now();
  const wait = Math.max(0, 1600 - (Date.now() - started));
  window.setTimeout(() => {
    el.classList.add('hl-out');
    window.setTimeout(() => {
      document.documentElement.classList.remove('hl-splash-on');
      el.remove();
    }, 600);
  }, wait);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <AppStateProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </AppStateProvider>
      </I18nProvider>
    </BrowserRouter>
  </StrictMode>,
);

requestAnimationFrame(() => requestAnimationFrame(hideSplash));
