import type { Href } from 'expo-router';

import type { Me } from '@/types/api';

/** Onboarding step number → screen. */
export const ONBOARDING_ROUTES = {
  1: '/dossier',
  2: '/household',
  3: '/situation',
  4: '/consent',
} as const satisfies Record<number, Href>;

/** Shown before step 1: "Which language should we use?". Not one of the 4 server steps. */
export const LANGUAGE_ROUTE = '/language' as const satisfies Href;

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

/** Where the wizard opens: the language choice for a fresh account, else the next unsaved step. */
export function resumeRoute(me: Me) {
  const next = me.onboarding.nextStep ?? 1;
  return next === 1 ? LANGUAGE_ROUTE : ONBOARDING_ROUTES[next];
}

export function previousStepRoute(step: OnboardingStep) {
  return step > 1 ? ONBOARDING_ROUTES[(step - 1) as OnboardingStep] : LANGUAGE_ROUTE;
}
