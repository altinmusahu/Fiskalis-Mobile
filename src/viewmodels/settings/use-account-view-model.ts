import { useState } from 'react';

import { useI18n } from '@/i18n';
import { useSession } from '@/state/session';
import { useBiometricLabel } from '@/viewmodels/auth/use-biometric-label';

/** Account tab: who is signed in, biometric unlock, logout. */
export function useAccountViewModel() {
  const { t } = useI18n();
  const { me, biometrics, setBiometricsEnabled, signOut } = useSession();
  const biometricLabel = useBiometricLabel();
  const [signingOut, setSigningOut] = useState(false);

  const self = me?.self;
  const name = self ? `${self.firstName} ${self.lastName}`.trim() : (me?.user.name ?? '');

  return {
    name: name || (me?.user.email ?? ''),
    email: me?.user.email ?? '',
    initials: initialsOf(name || me?.user.email || ''),
    biometrics: {
      available: biometrics.available,
      enabled: biometrics.enabled,
      label: t('biometric.accountRow', { method: biometricLabel }),
      setEnabled: (enabled: boolean) =>
        setBiometricsEnabled(enabled, { message: t('biometric.prompt'), cancelLabel: t('common.cancel') }),
    },
    signingOut,
    signOut: async () => {
      setSigningOut(true);
      try {
        await signOut();
      } finally {
        setSigningOut(false);
      }
    },
  };
}

function initialsOf(text: string) {
  const parts = text.split(/[\s@.]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
}
