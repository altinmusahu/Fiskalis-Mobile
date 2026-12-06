import * as Haptics from "expo-haptics";
import { router, type Href } from "expo-router";
import { useState } from "react";

import { useI18n } from "@/i18n";
import { hasErrors, type FieldErrors } from "@/lib/validation";
import { isApiError } from "@/services/api-error";
import { useOnboarding } from "@/state/onboarding";
import { useSession } from "@/state/session";
import { useAsyncAction } from "@/viewmodels/use-async-action";

/**
 * Shared save logic for the 4 onboarding steps:
 * - runs client validation first,
 * - saves, updates the live checklist count, reloads GET /api/me,
 * - maps 400 field errors / 409 conflicts / network errors to the UI,
 * - moves on to the next step.
 */
export function useStepSave<F extends string, B>(options: {
  validate: () => FieldErrors<F>;
  buildBody: () => B;
  save: (body: B) => Promise<unknown>;
  /** Next screen. Omit for the last step: the session guard leaves the wizard. */
  next?: Href;
}) {
  const { t } = useI18n();
  const { refreshMe } = useSession();
  const { setChecklistCount } = useOnboarding();
  const action = useAsyncAction(options.save);
  const [errors, setErrors] = useState<FieldErrors<F>>({});
  const [formError, setFormError] = useState<string | null>(null);

  /** Call when a field changes, so its error disappears while the user fixes it. */
  const clearError = (field: F) => {
    if (errors[field])
      setErrors(({ [field]: _removed, ...rest }) => rest as FieldErrors<F>);
    if (formError) setFormError(null);
  };

  const submit = async () => {
    const clientErrors = options.validate();
    setErrors(clientErrors);
    if (hasErrors(clientErrors)) {
      setFormError(t("onboarding.fixErrors"));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    setFormError(null);

    const result = await action.run(options.buildBody());
    if (!result.ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const error = result.error;
      if (isApiError(error) && error.status === 400) {
        setErrors(error.fieldErrors as FieldErrors<F>);
        setFormError(t("onboarding.fixErrors"));
      } else if (isApiError(error) && error.status === 409) {
        // Either the dossier was already submitted (then the refreshed profile
        // takes the user out of the wizard), or a previous step is missing.
        await refreshMe().catch(() => undefined);
        setFormError(t("onboarding.previousStep"));
      } else if (isApiError(error) && error.status === 401) {
        // Handled globally: back to login.
      } else {
        setFormError(t("common.error"));
      }
      return;
    }

    const count = (result.value as { checklistCount?: unknown } | undefined)
      ?.checklistCount;
    if (typeof count === "number") setChecklistCount(count);

    // Keep the profile (prefill, ids of new children, onboarding progress) current.
    await refreshMe().catch(() => undefined);
    if (options.next) router.push(options.next);
  };

  return { submit, saving: action.pending, errors, formError, clearError };
}
