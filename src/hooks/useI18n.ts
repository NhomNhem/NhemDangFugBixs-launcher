import { useState, useEffect } from 'react';
import { translations } from '../types/i18n';
import type { Translation } from '../types/i18n';

export type Lang = 'en' | 'vi';

export function useI18n() {
  const [language, setLanguage] = useState<Lang>('en');

  useEffect(() => {
    const saved = localStorage.getItem('language') as Lang | null;
    if (saved === 'en' || saved === 'vi') setLanguage(saved);
  }, []);

  const t = (key: keyof Translation): string => translations[language][key];

  const changeLanguage = (lang: Lang) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return { t, language, changeLanguage };
}
