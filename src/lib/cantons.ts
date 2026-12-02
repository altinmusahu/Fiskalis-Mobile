import type { TranslationKey } from '@/i18n';

/**
 * The 26 Swiss cantons by code. Fixed list: the API only exposes it to staff.
 * Names come from the translations (`canton.XX`).
 */
export const CANTON_CODES = [
  'AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE',
  'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH',
] as const;

export type CantonCode = (typeof CANTON_CODES)[number];

export function isCantonCode(value: unknown): value is CantonCode {
  return typeof value === 'string' && (CANTON_CODES as readonly string[]).includes(value);
}

export function cantonKey(code: CantonCode): TranslationKey {
  return `canton.${code}`;
}

/** Cantons sorted by their name in the current language. */
export function sortedCantons(t: (key: TranslationKey) => string, language: string) {
  return CANTON_CODES.map((code) => ({ code, name: t(cantonKey(code)) })).sort((a, b) =>
    a.name.localeCompare(b.name, language)
  );
}
