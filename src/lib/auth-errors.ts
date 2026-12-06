import type { TranslationKey } from "@/i18n";
import { isApiError } from "@/services/api-error";

type T = (
  key: TranslationKey,
  vars?: Record<string, string | number>,
) => string;

/**
 * Maps errors from POST /api/auth/otp and /api/auth/verify to the message the
 * user sees. Same rules as the web app. Never reveals whether an account exists.
 *
 * @param step which screen the error happened on: a plain 400 means
 *             "invalid e-mail" on the e-mail step.
 */
export function authErrorMessage(
  error: unknown,
  step: "email" | "code",
  t: T,
): string {
  if (!isApiError(error)) return t("common.error");

  if (error.isNetworkError || error.status === 503)
    return t("authError.unavailable");

  const retryAfter = error.detailNumber("retryAfterSeconds");

  if (error.status === 429) {
    switch (error.reason) {
      case "locked":
        return t("authError.locked", {
          min: Math.max(1, Math.ceil((retryAfter ?? 900) / 60)),
        });
      case "resend_too_soon":
        return t("authError.resendTooSoon", {
          s: Math.max(1, retryAfter ?? 30),
        });
      default:
        return t("authError.tooManyCodes");
    }
  }

  if (error.status === 400) {
    if (error.reason === "wrong_code") {
      const left = error.detailNumber("attemptsLeft");
      if (left === 1) return t("authError.wrongCodeLast");
      return t("authError.wrongCode", { n: left ?? 0 });
    }
    if (error.reason === "expired") return t("authError.expired");
    if (step === "email") return t("authError.invalidEmail");
    return t("authError.codeLength");
  }

  return t("common.error");
}
