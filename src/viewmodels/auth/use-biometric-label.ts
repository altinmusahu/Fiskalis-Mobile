import { useI18n } from '@/i18n';
import { useSession } from '@/state/session';

/** "Face ID", "Touch ID", "your fingerprint"… in the current language. */
export function useBiometricLabel() {
  const { t } = useI18n();
  const { biometrics } = useSession();
  return t(`biometric.${biometrics.kind}`);
}
