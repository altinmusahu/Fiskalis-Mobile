import { useEffect, useRef, useState } from 'react';

import { useI18n } from '@/i18n';
import { useSession } from '@/state/session';

import { useBiometricLabel } from './use-biometric-label';

/** Biometric lock in front of the stored token. Falls back to e-mail + code. */
export function useUnlockViewModel() {
  const { t } = useI18n();
  const { unlock: unlockSession, signOut } = useSession();
  const method = useBiometricLabel();
  const [pending, setPending] = useState(false);
  const prompted = useRef(false);

  const unlock = async () => {
    if (pending) return;
    setPending(true);
    try {
      await unlockSession({ message: t('biometric.prompt'), cancelLabel: t('common.cancel') });
    } finally {
      setPending(false);
    }
  };

  // Prompt once as soon as the screen opens.
  useEffect(() => {
    if (prompted.current) return;
    prompted.current = true;
    unlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    method,
    pending,
    unlock,
    /** Forget the token and sign in again with e-mail + code. */
    useEmailInstead: () => signOut(),
  };
}
