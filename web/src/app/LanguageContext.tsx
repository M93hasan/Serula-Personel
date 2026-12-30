import React, { createContext, useContext, useEffect, useState } from 'react';
import { getTranslations, type SupportedLanguage, type TranslationDict } from '@/locales';

interface LanguageContextValue {
  lang: SupportedLanguage;
  isRtl: boolean;
  t: TranslationDict;
  setLang: (lang: SupportedLanguage) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const LANG_STORAGE_KEY = 'serula_language';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'ar' ? 'ar' : 'tr';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const setLang = (next: SupportedLanguage) => {
    localStorage.setItem(LANG_STORAGE_KEY, next);
    setLangState(next);
  };

  const toggleLang = () => {
    setLang(lang === 'tr' ? 'ar' : 'tr');
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isRtl: lang === 'ar',
        t: getTranslations(lang),
        setLang,
        toggleLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
