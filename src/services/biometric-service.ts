import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export type BiometricKind = 'faceId' | 'touchId' | 'face' | 'fingerprint' | 'other';

/**
 * Face ID / fingerprint, as a local lock in front of the stored token.
 * The server knows nothing about it.
 */
export const biometricService = {
  /** True when the device has biometric hardware and the user enrolled a face or finger. */
  async isAvailable(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    try {
      const [hardware, enrolled] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
      ]);
      return hardware && enrolled;
    } catch {
      return false;
    }
  },

  /** Which biometric the device uses, to name it in the UI. */
  async kind(): Promise<BiometricKind> {
    try {
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const ios = Platform.OS === 'ios';
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        return ios ? 'faceId' : 'face';
      }
      if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        return ios ? 'touchId' : 'fingerprint';
      }
    } catch {
      // Fall through.
    }
    return 'other';
  },

  /** Shows the system prompt. Resolves true only on success. */
  async authenticate(prompt: { message: string; cancelLabel: string }): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: prompt.message,
        cancelLabel: prompt.cancelLabel,
      });
      return result.success;
    } catch {
      return false;
    }
  },
};
