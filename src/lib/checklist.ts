import { getAdults } from '@/state/onboarding';
import type { OnboardingDraft } from '@/types/onboarding';

/**
 * Rough estimate of how many documents the client will need, shown live during
 * onboarding. The real checklist will come from the backend.
 */
export function estimateDocumentCount(draft: OnboardingDraft) {
  let count = 2; // health insurance premiums + bank statements

  if (draft.clientType === 'new') count += 1; // last year's return

  for (const adult of getAdults(draft)) {
    const a = draft.activity[adult.id];
    if (a?.work === 'employed') count += 1; // salary certificate
    if (a?.work === 'selfEmployed') count += 2; // accounts + AVS statement
    if (a?.work === 'retired') count += 1; // pension statement
    if (a?.work === 'benefits') count += 1; // benefits statement
    if (a?.commute === 'public') count += 1; // travel pass receipt
  }

  const childcareAgeLimit = draft.taxYear - 14;
  for (const child of draft.people.filter((p) => p.role === 'child')) {
    const year = Number(child.birth.slice(-4));
    if (year >= childcareAgeLimit) count += 1; // childcare invoices
  }

  if (draft.housing === 'rent') count += 1; // rental contract
  if (draft.housing === 'own') count += 2; // mortgage statement + property costs
  if (draft.pillar3a) count += 1;
  if (draft.investments) count += 1;

  return count;
}
