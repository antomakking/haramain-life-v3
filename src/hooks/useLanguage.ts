import { useEffect, useState } from 'react';
import type { Language } from '../translations';

type LangWindow = Window & { currentLang?: string };

/**
 * Bahasa aktif (id/en) yang tersinkron dengan portal HTML utama.
 * Sumber perubahan: event `languagechange` / `haramain_language_change`,
 * localStorage `haramain_lang`, dan polling `window.currentLang` sebagai cadangan.
 */
export function useLanguage(): Language {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('haramain_lang');
      if (saved === 'en' || saved === 'id') return saved;
      if (typeof window !== 'undefined' && (window as LangWindow).currentLang) {
        return (window as LangWindow).currentLang === 'en' ? 'en' : 'id';
      }
    } catch (e) {}
    return 'id';
  });

  useEffect(() => {
    const handleLangChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ lang?: Language }>;
      const newLang = customEvent?.detail?.lang || (window as LangWindow).currentLang;
      if (newLang === 'en' || newLang === 'id') {
        setLang(newLang);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'haramain_lang' && (e.newValue === 'id' || e.newValue === 'en')) {
        setLang(e.newValue as Language);
      }
    };

    window.addEventListener('languagechange', handleLangChange);
    window.addEventListener('haramain_language_change', handleLangChange);
    window.addEventListener('storage', handleStorage);

    // Cadangan: polling jika window.currentLang diubah langsung tanpa event
    const interval = setInterval(() => {
      const cur = (window as LangWindow).currentLang;
      if ((cur === 'en' || cur === 'id') && cur !== lang) {
        setLang(cur as Language);
      }
    }, 400);

    return () => {
      window.removeEventListener('languagechange', handleLangChange);
      window.removeEventListener('haramain_language_change', handleLangChange);
      window.removeEventListener('storage', handleStorage);
      clearInterval(interval);
    };
  }, [lang]);

  return lang;
}
