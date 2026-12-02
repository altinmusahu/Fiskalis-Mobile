import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';

import { useI18n } from '@/i18n';
import { legalUrl } from '@/lib/legal';
import { compactErrors, rules } from '@/lib/validation';
import { onboardingService } from '@/services/onboarding-service';
import type { ConsentStepRequest } from '@/types/api';

import { useStepSave } from './use-step-save';

type Field = 'terms' | 'privacy';

/** Step 4: terms and privacy (required), SMS reminders (optional). Completes onboarding. */
export function useConsentStepViewModel() {
  const { language } = useI18n();
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  // TODO: GET /api/me does not return the SMS preference, so it starts unticked.
  const [smsReminders, setSmsReminders] = useState(false);

  const step = useStepSave<Field, ConsentStepRequest>({
    validate: () =>
      compactErrors<Field>({
        terms: rules.accepted(terms),
        privacy: rules.accepted(privacy),
      }),
    buildBody: () => ({ terms: true, privacy: true, smsReminders }),
    save: onboardingService.saveConsent,
    // No `next`: once saved, the refreshed profile says onboarding is complete
    // and the session guard opens the home screen.
  });

  return {
    terms,
    toggleTerms: () => {
      setTerms((v) => !v);
      step.clearError('terms');
    },
    privacy,
    togglePrivacy: () => {
      setPrivacy((v) => !v);
      step.clearError('privacy');
    },
    smsReminders,
    toggleSms: () => setSmsReminders((v) => !v),
    openLegal: (page: 'terms' | 'privacy') => WebBrowser.openBrowserAsync(legalUrl(page, language)),
    canSubmit: terms && privacy,
    errors: step.errors,
    formError: step.formError,
    saving: step.saving,
    submit: step.submit,
  };
}
