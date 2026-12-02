import { createContext, use, useState, type ReactNode } from 'react';

/**
 * State shared by the 4 onboarding steps. Answers themselves are saved on the
 * server after each step and prefilled from GET /api/me, so only the live
 * checklist count lives here.
 */
type OnboardingContextValue = {
  /** Documents the user will need, from the last saved step. Null until a step is saved. */
  checklistCount: number | null;
  setChecklistCount: (count: number) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [checklistCount, setChecklistCount] = useState<number | null>(null);
  return <OnboardingContext value={{ checklistCount, setChecklistCount }}>{children}</OnboardingContext>;
}

export function useOnboarding() {
  const ctx = use(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside <OnboardingProvider>');
  return ctx;
}
