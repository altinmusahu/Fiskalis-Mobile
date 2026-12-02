import type { TranslationKey } from '@/i18n';

import { swissToIso } from './date';

/**
 * Client-side rules that mirror the server, so most errors never reach it.
 * Each rule returns a translation key (plus vars) or null when valid.
 */
export type ValidationMessage = { key: TranslationKey; vars?: Record<string, string | number> };
export type FieldErrors<F extends string = string> = Partial<Record<F, ValidationMessage | string>>;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string) {
  return EMAIL_PATTERN.test(email.trim());
}

export const rules = {
  required(value: string): ValidationMessage | null {
    return value.trim() ? null : { key: 'common.required' };
  },

  text(value: string, max: number): ValidationMessage | null {
    const trimmed = value.trim();
    if (!trimmed) return { key: 'common.required' };
    if (trimmed.length > max) return { key: 'validation.tooLong', vars: { max } };
    return null;
  },

  zip(value: string): ValidationMessage | null {
    return /^\d{4}$/.test(value) ? null : { key: 'validation.zip' };
  },

  swissDate(value: string): ValidationMessage | null {
    if (!value.trim()) return { key: 'common.required' };
    return swissToIso(value) ? null : { key: 'validation.date' };
  },

  chosen(value: unknown): ValidationMessage | null {
    return value === null || value === undefined ? { key: 'validation.chooseOne' } : null;
  },

  atLeastOne(values: readonly unknown[]): ValidationMessage | null {
    return values.length > 0 ? null : { key: 'validation.chooseAtLeastOne' };
  },

  /** A required checkbox (terms, privacy). */
  accepted(value: boolean): ValidationMessage | null {
    return value ? null : { key: 'common.required' };
  },
};

/** Drops the fields that are valid. */
export function compactErrors<F extends string>(
  errors: Record<F, ValidationMessage | null>
): FieldErrors<F> {
  const result: FieldErrors<F> = {};
  for (const field of Object.keys(errors) as F[]) {
    const error = errors[field];
    if (error) result[field] = error;
  }
  return result;
}

export function hasErrors(errors: FieldErrors) {
  return Object.keys(errors).length > 0;
}

/** Turns a client rule (translation key) or a server message (string) into display text. */
export function errorText(
  error: ValidationMessage | string | undefined,
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string
): string | undefined {
  if (!error) return undefined;
  return typeof error === 'string' ? error : t(error.key, error.vars);
}
