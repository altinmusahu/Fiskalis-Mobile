import { api } from '@/services/http/api-client';
import type {
  ChecklistCountResponse,
  ConsentStepRequest,
  DossierStepRequest,
  HouseholdStepRequest,
  SituationStepRequest,
} from '@/types/api';

/**
 * The 4 onboarding steps. Each one saves immediately, so the user can stop and
 * continue later (here or on the website). Order matters: the server answers
 * 409 CONFLICT when a step comes before the previous one, or once the dossier
 * has been submitted.
 */
export const onboardingService = {
  /** Step 1: creates the dossier for the tax year (an advisor is assigned). */
  saveDossier(body: DossierStepRequest) {
    return api.put<ChecklistCountResponse>('/api/me/dossier', body);
  },

  /** Step 2: you, civil status, spouse, children. */
  saveHousehold(body: HouseholdStepRequest) {
    return api.put<ChecklistCountResponse>('/api/me/household', body);
  },

  /** Step 3: work, commute, housing, finances. */
  saveSituation(body: SituationStepRequest) {
    return api.put<ChecklistCountResponse>('/api/me/situation', body);
  },

  /** Step 4: terms and privacy (required), SMS reminders. Completes onboarding. */
  saveConsent(body: ConsentStepRequest) {
    return api.post<unknown>('/api/me/consent', body);
  },
};
