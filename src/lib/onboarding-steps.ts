import type { Href } from 'expo-router';

import type { Me } from '@/types/api';

/** Onboarding step number → screen. */
export const ONBOARDING_ROUTES = {
  1: '/dossier',
  2: '/household',
  3: '/situation',
  4: '/consent',
} as const satisfies Record<number, Href>;

export type OnboardingStep = keyof typeof ONBOARDING_ROUTES;

export const ONBOARDING_STEP_COUNT = 4;

/**
 * The wizard is shown only while onboarding is incomplete and the dossier has
 * not been submitted (after that, every step answers 409).
 */
export function needsOnboarding(me: Me) {
  if (me.onboarding.complete) return false;
  if (me.dossier && me.dossier.status !== 'draft') return false;
  return true;
}

export function resumeRoute(me: Me) {
  return ONBOARDING_ROUTES[me.onboarding.nextStep ?? 1];
}

export function previousStepRoute(step: OnboardingStep) {
  return step > 1 ? ONBOARDING_ROUTES[(step - 1) as OnboardingStep] : null;
}
