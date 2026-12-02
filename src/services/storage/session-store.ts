import { secureStorage } from './secure-storage';

/**
 * Everything the app persists about the session, all in secure storage.
 *
 * The token and tax year are also cached in memory so the API client can read
 * them synchronously on every request. Call `load()` once at app start.
 */

const KEYS = {
  token: 'fiskalis.session.token',
  taxYear: 'fiskalis.session.taxYear',
  biometricsEnabled: 'fiskalis.biometrics.enabled',
  biometricsOffered: 'fiskalis.biometrics.offered',
} as const;

/** The server never defaults to a year before this one. */
const FIRST_TAX_YEAR = 2027;

/** Same default the server applies when the X-Fiskalis-Year header is missing. */
export function defaultTaxYear() {
  return Math.max(FIRST_TAX_YEAR, new Date().getFullYear());
}

let token: string | null = null;
let taxYear: number = defaultTaxYear();

export const sessionStore = {
  async load() {
    const [storedToken, storedYear] = await Promise.all([
      secureStorage.get(KEYS.token),
      secureStorage.get(KEYS.taxYear),
    ]);
    token = storedToken;
    const year = Number(storedYear);
    taxYear = Number.isInteger(year) && year >= FIRST_TAX_YEAR ? year : defaultTaxYear();
  },

  // Token -------------------------------------------------------------------
  getToken: () => token,
  async setToken(value: string) {
    token = value;
    await secureStorage.set(KEYS.token, value);
  },
  async clearToken() {
    token = null;
    await secureStorage.remove(KEYS.token);
  },

  // Tax year ----------------------------------------------------------------
  getTaxYear: () => taxYear,
  async setTaxYear(value: number) {
    taxYear = value;
    await secureStorage.set(KEYS.taxYear, String(value));
  },

  // Biometric unlock (a local lock in front of the token) --------------------
  async isBiometricsEnabled() {
    return (await secureStorage.get(KEYS.biometricsEnabled)) === '1';
  },
  async setBiometricsEnabled(enabled: boolean) {
    if (enabled) await secureStorage.set(KEYS.biometricsEnabled, '1');
    else await secureStorage.remove(KEYS.biometricsEnabled);
  },
  async wasBiometricsOffered() {
    return (await secureStorage.get(KEYS.biometricsOffered)) === '1';
  },
  async markBiometricsOffered() {
    await secureStorage.set(KEYS.biometricsOffered, '1');
  },
};
