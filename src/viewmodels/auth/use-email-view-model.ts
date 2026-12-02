import { router } from 'expo-router';
import { useState } from 'react';

import { useI18n } from '@/i18n';
import { authErrorMessage } from '@/lib/auth-errors';
import { isValidEmail } from '@/lib/validation';
import { authService, normalizeEmail } from '@/services/auth-service';
import { useAsyncAction } from '@/viewmodels/use-async-action';

const INVALID = 'invalid';

/** Screen A: type an e-mail, get a 6-digit code. */
export function useEmailViewModel() {
  const { t, language } = useI18n();
  const [email, setEmailValue] = useState('');
  const [error, setError] = useState<unknown>(null);
  const request = useAsyncAction(authService.requestCode);

  const setEmail = (value: string) => {
    setEmailValue(value);
    if (error) setError(null);
  };

  const submit = async () => {
    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setError(INVALID);
      return;
    }
    setError(null);
    const result = await request.run(normalized, language);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push({
      pathname: '/code',
      params: { email: result.value.email || normalized, resendAfter: String(result.value.resendAfterSeconds) },
    });
  };

  const errorMessage =
    error === null ? null : error === INVALID ? t('authError.invalidEmail') : authErrorMessage(error, 'email', t);

  return {
    email,
    setEmail,
    canSubmit: email.trim().length > 0,
    submitting: request.pending,
    errorMessage,
    submit,
  };
}
