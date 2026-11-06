import { createContext, use, useState, type ReactNode } from 'react';

import { de, en, fr, type TranslationKey } from './translations';

export type Language = 'fr' | 'de' | 'en';
export const LANGUAGES: Language[] = ['fr', 'de', 'en'];

const dictionaries = { en, fr, de } as const;

type Vars = Record<string, string | number>;

type I18nContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Translate a key; `{name}` placeholders are filled from `vars`. */
  t: (key: TranslationKey, vars?: Vars) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

/** Start in the device language if we support it, otherwise English. */
function detectLanguage(): Language {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
    if (locale.startsWith('fr')) return 'fr';
    if (locale.startsWith('de')) return 'de';
  } catch {
    // Intl unavailable — fall through.
  }
  return 'en';
}

function interpolate(text: string, vars?: Vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match
  );
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(detectLanguage);

  const t = (key: TranslationKey, vars?: Vars) =>
    interpolate(dictionaries[language][key] ?? en[key], vars);

  return <I18nContext value={{ language, setLanguage, t }}>{children}</I18nContext>;
}

export function useI18n() {
  const ctx = use(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

export type { TranslationKey };
