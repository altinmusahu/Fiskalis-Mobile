import { SITE_URL } from '@/config/env';
import type { Language } from '@/types/api';

/** Legal pages on the website. English has no language prefix. */
export function legalUrl(page: 'terms' | 'privacy', language: Language) {
  const prefix = language === 'en' ? '' : `/${language}`;
  return `${SITE_URL}${prefix}/${page}`;
}
