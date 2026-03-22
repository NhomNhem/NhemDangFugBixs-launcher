import { createContext, useContext, ReactNode } from 'react';
import { useI18n } from '../hooks/useI18n';
import type { Lang } from '../hooks/useI18n';
import type { Translation } from '../types/i18n';

interface I18nContextValue {
  t: (key: keyof Translation) => string;
  language: Lang;
  changeLanguage: (lang: Lang) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const i18n = useI18n();
  return <I18nContext.Provider value={i18n}>{children}</I18nContext.Provider>;
}

export function useI18nContext(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18nContext must be used within I18nProvider');
  return ctx;
}
