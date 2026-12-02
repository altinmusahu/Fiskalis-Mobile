import { createContext, use, useState, type ReactNode } from 'react';

import type { Language } from '@/types/api';

import { de, en, fr, it, type TranslationKey } from './translations';

export type { Language };
/** Order shown in the language switch. */
export const LANGUAGES: Language[] = ['fr', 'de', 'it', 'en'];

/** Each language named in itself, so anyone can find theirs whatever the UI shows. */
export const LANGUAGE_NATIVE: Record<Language, { name: string; hint: string }> = {
  fr: { name: 'Français', hint: 'Continuer en français' },
  de: { name: 'Deutsch', hint: 'Auf Deutsch weiter' },
  it: { name: 'Italiano', hint: 'Continua in italiano' },
  en: { name: 'English', hint: 'Continue in English' },
};

const dictionaries = { en, fr, de, it } as const;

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
    const match = LANGUAGES.find((lang) => locale.startsWith(lang));
    if (match) return match;
  } catch {
    // Intl unavailable — fall through.
  }
  return 'en';
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as string[]).includes(value);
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
