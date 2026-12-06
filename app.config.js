const { existsSync } = require('node:fs');
const { resolve } = require('node:path');

module.exports = ({ config }) => {
  // EAS can supply the Firebase client config as a file variable. Never use
  // the Firebase service-account private key here.
  const supplied = process.env.GOOGLE_SERVICES_JSON?.trim();
  const local = './google-services.json';
  const explicitFile = supplied && existsSync(resolve(__dirname, supplied));
  const localFile = existsSync(resolve(__dirname, local));
  const googleServicesFile = explicitFile ? supplied : localFile ? local : undefined;
  if (process.env.EAS_BUILD_PLATFORM === 'android' && supplied && !explicitFile) {
    throw new Error('GOOGLE_SERVICES_JSON must point to the Firebase Android client config file.');
  }

  const androidPushConfigured = Boolean(googleServicesFile) && process.env.EAS_BUILD_PLATFORM !== 'ios';
  return {
    ...config,
    android: { ...config.android, ...(googleServicesFile ? { googleServicesFile } : {}) },
    plugins: [...(config.plugins ?? []), ...(androidPushConfigured ? ['expo-notifications'] : [])],
    extra: {
      ...config.extra,
      apiUrl: process.env.FISKALIS_API_URL?.trim() || config.extra?.apiUrl,
      androidPushConfigured,
    },
  };
};
