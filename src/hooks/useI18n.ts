import { useState, useEffect } from 'react';
import { Translation, translations } from '../types/i18n';

export function useI18n() {
  const [language, setLanguage] = useState<'en' | 'vi'>('vi');
  const [t, setT] = useState<Translation>(translations.vi);

  useEffect(() => {
    const savedLang = localStorage.getItem('language') as 'en' | 'vi';
    if (savedLang && translations[savedLang]) {
      setLanguage(savedLang);
      setT(translations[savedLang]);
    }
  }, []);

  const changeLanguage = (lang: 'en' | 'vi') => {
    setLanguage(lang);
    setT(translations[lang]);
    localStorage.setItem('language', lang);
  };

  return { t, language, changeLanguage };
}
