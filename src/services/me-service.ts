import { api } from '@/services/http/api-client';
import type { Language, Me, TaxYears } from '@/types/api';

/** The signed-in user: profile, dossier for the selected year, onboarding progress. */
export const meService = {
  getMe() {
    return api.get<Me>('/api/me');
  },

  getTaxYears() {
    return api.get<TaxYears>('/api/me/year');
  },

  updateLanguage(language: Language) {
    return api.patch<unknown>('/api/me/profile', { language });
  },
};
