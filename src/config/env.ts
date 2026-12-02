import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Runtime configuration, read from `expo.extra` in app.json.
 * There is a single backend: change `extra.apiUrl` to point the app elsewhere.
 */
const extra = (Constants.expoConfig?.extra ?? {}) as { apiUrl?: string };

if (!extra.apiUrl) {
  throw new Error('Missing `expo.extra.apiUrl` in app.json');
}

/** The Fiskalis website / API host, without a trailing slash (e.g. for legal pages). */
export const SITE_URL = extra.apiUrl.replace(/\/+$/, '');

/**
 * Base URL for API calls.
 * - Native: the Fiskalis API directly.
 * - Web: same origin. Browsers would block cross-origin calls (CORS), so the
 *   app's own server forwards `/api/*` to SITE_URL (see src/app/api/[...path]+api.ts).
 */
export const API_URL = Platform.OS === 'web' ? '' : SITE_URL;

/** App version, sent in the User-Agent. */
export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';
