import { router } from "expo-router";
import { useState } from "react";

import { LANGUAGES, useI18n, type Language } from "@/i18n";
import { ONBOARDING_ROUTES } from "@/lib/onboarding-steps";
import { isApiError } from "@/services/api-error";
import { meService } from "@/services/me-service";
import { useSession } from "@/state/session";
import { useAsyncAction } from "@/viewmodels/use-async-action";

/**
 * First screen of sign-up: which language the questions (and e-mails) use.
 * Tapping a language switches the UI right away; "Continue" saves it on the
 * account (PATCH /api/me/profile) and opens step 1.
 */
export function useLanguageStepViewModel() {
  const { t, language, setLanguage } = useI18n();
  const { me, refreshMe } = useSession();
  const save = useAsyncAction(meService.updateLanguage);
  const [error, setError] = useState<string | null>(null);

  const select = (value: Language) => {
    setLanguage(value);
    setError(null);
  };

  const submit = async () => {
    setError(null);
    // Already the account's language (it was sent at sign-up): nothing to save.
    if (me?.user.language !== language) {
      const result = await save.run(language);
      if (!result.ok) {
        if (!(isApiError(result.error) && result.error.status === 401))
          setError(t("common.error"));
        return;
      }
      refreshMe().catch(() => undefined);
    }
    router.push(ONBOARDING_ROUTES[1]);
  };

  return {
    language,
    languages: LANGUAGES,
    select,
    saving: save.pending,
    error,
    submit,
  };
}
