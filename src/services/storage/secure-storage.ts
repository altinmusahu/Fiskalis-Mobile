import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Thin wrapper around expo-secure-store (iOS Keychain / Android Keystore).
 *
 * SecureStore does not exist on web. There we keep values in memory only, so a
 * session token is never written to localStorage; a reload signs the user out.
 */
const memory = new Map<string, string>();
const isWeb = Platform.OS === 'web';

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
};

export const secureStorage = {
  async get(key: string): Promise<string | null> {
    if (isWeb) return memory.get(key) ?? null;
    try {
      return await SecureStore.getItemAsync(key, OPTIONS);
    } catch {
      // Unreadable entry (e.g. keychain reset): treat it as absent.
      return null;
    }
  },

  async set(key: string, value: string): Promise<void> {
    if (isWeb) {
      memory.set(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value, OPTIONS);
  },

  async remove(key: string): Promise<void> {
    if (isWeb) {
      memory.delete(key);
      return;
    }
    try {
      await SecureStore.deleteItemAsync(key, OPTIONS);
    } catch {
      // Already gone.
    }
  },
};
