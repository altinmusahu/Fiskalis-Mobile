import { Alert } from 'react-native';

import { useI18n } from '@/i18n';
import { sessionStore } from '@/services/storage/session-store';
import { useSession } from '@/state/session';

import { useBiometricLabel } from './use-biometric-label';

/**
 * After the first successful login on this device, offers to unlock the app
 * with Face ID / fingerprint next time. Asked once; it can be changed later
 * in Account.
 */
export function useBiometricOffer() {
  const { t } = useI18n();
  const { biometrics, setBiometricsEnabled } = useSession();
  const method = useBiometricLabel();

  return async () => {
    if (!biometrics.available || biometrics.enabled) return;
    if (await sessionStore.wasBiometricsOffered()) return;
    await sessionStore.markBiometricsOffered();

    Alert.alert(t('biometric.offerTitle', { method }), t('biometric.offerBody', { method }), [
      { text: t('biometric.offerSkip'), style: 'cancel' },
      {
        text: t('biometric.offerAccept'),
        onPress: () =>
          setBiometricsEnabled(true, { message: t('biometric.prompt'), cancelLabel: t('common.cancel') }),
      },
    ]);
  };
}
