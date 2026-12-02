import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { useI18n } from '@/i18n';
import { authErrorMessage } from '@/lib/auth-errors';
import { authService } from '@/services/auth-service';
import { isApiError } from '@/services/http/api-error';
import { useSession } from '@/state/session';
import { useAsyncAction } from '@/viewmodels/use-async-action';

import { useBiometricOffer } from './use-biometric-offer';

export const CODE_LENGTH = 6;
const DEFAULT_RESEND_SECONDS = 30;
const TOO_SHORT = 'too_short';

/** Screen B: type the e-mailed code; auto-submits at the 6th digit. */
export function useCodeViewModel() {
  const { t, language } = useI18n();
  const { signIn } = useSession();
  const offerBiometrics = useBiometricOffer();
  const params = useLocalSearchParams<{ email?: string; resendAfter?: string }>();
  const email = params.email ?? '';

  const [code, setCodeValue] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [resent, setResent] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() => Number(params.resendAfter) || DEFAULT_RESEND_SECONDS);

  const verify = useAsyncAction(authService.verifyCode);
  const resendRequest = useAsyncAction(authService.requestCode);
  const busy = verify.pending || resendRequest.pending;

  // Countdown to "Send a new code". Restarts whenever secondsLeft is reset.
  const counting = secondsLeft > 0;
  useEffect(() => {
    if (!counting) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [counting]);

  const submit = async (value = code) => {
    if (value.length !== CODE_LENGTH) {
      setError(TOO_SHORT);
      return;
    }
    setError(null);
    setResent(false);
    const result = await verify.run(email, value, language);
    if (!result.ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(result.error);
      setCodeValue('');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // Stores the token and loads the profile; the session guard then routes
    // to onboarding or home (the server's `next`).
    await signIn(result.value);
    offerBiometrics();
  };

  /** Keeps digits only (autofill may paste "123 456"), max 6; submits at the 6th. */
  const setCode = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCodeValue(digits);
    if (error) setError(null);
    if (digits.length === CODE_LENGTH && !busy) submit(digits);
  };

  const resend = async () => {
    if (busy || secondsLeft > 0) return;
    setError(null);
    setResent(false);
    const result = await resendRequest.run(email, language);
    if (!result.ok) {
      setError(result.error);
      if (isApiError(result.error) && result.error.reason === 'resend_too_soon') {
        setSecondsLeft(result.error.detailNumber('retryAfterSeconds') ?? DEFAULT_RESEND_SECONDS);
      }
      return;
    }
    setCodeValue('');
    setResent(true);
    setSecondsLeft(result.value.resendAfterSeconds || DEFAULT_RESEND_SECONDS);
  };

  const useAnotherEmail = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/email');
  };

  const errorMessage =
    error === null ? null : error === TOO_SHORT ? t('authError.codeLength') : authErrorMessage(error, 'code', t);

  return {
    email,
    code,
    setCode,
    submit: () => submit(),
    verifying: verify.pending,
    resending: resendRequest.pending,
    busy,
    errorMessage,
    resent,
    secondsLeft,
    canResend: secondsLeft === 0 && !busy,
    resend,
    useAnotherEmail,
  };
}
