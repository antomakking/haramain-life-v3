import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { I18nProvider } from './i18n';
import { AppStateProvider } from './state/AppState';
import { initPWA } from './lib/pwa';
import './index.css';

initPWA();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <AppStateProvider>
          <App />
        </AppStateProvider>
      </I18nProvider>
    </BrowserRouter>
  </StrictMode>,
);
