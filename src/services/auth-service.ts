import { api } from '@/services/http/api-client';
import type { Language, OtpResponse, VerifyResponse } from '@/types/api';

/** Same normalisation as the server, so the code screen shows the same address. */
export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

/** Passwordless sign-in / sign-up: one flow for both. */
export const authService = {
  /** E-mails a 6-digit code. Same answer whether or not the account exists. */
  requestCode(email: string, language: Language) {
    return api.post<OtpResponse>('/api/auth/otp', { email: normalizeEmail(email), language });
  },

  /** Checks the code. Creates the account if the e-mail is new (`isNew`). */
  verifyCode(email: string, code: string, language: Language) {
    return api.post<VerifyResponse>('/api/auth/verify', {
      email: normalizeEmail(email),
      code: code.replace(/\D/g, ''),
      language,
    });
  },

  /** Ends the session on the server. */
  logout() {
    return api.post<void>('/api/auth/logout');
  },
};
