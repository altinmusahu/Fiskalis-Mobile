const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const configure = require('../app.config.js');
const { expo: config } = require('../app.json');
const { notificationIdFromPush } = require('../src/features/notifications/push-data.ts');

test('notification data accepts only an opaque UUID', () => {
  const id = '7ba5e0d6-ab6b-4cd2-8b7a-4c84ec1976a6';
  assert.equal(notificationIdFromPush({ notificationId: id }), id);
  assert.equal(notificationIdFromPush({ path: '/messages', userId: id }), undefined);
  assert.equal(notificationIdFromPush({ notificationId: 'https://example.test/' }), undefined);
  assert.equal(notificationIdFromPush({ notificationId: [id] }), undefined);
  assert.equal(notificationIdFromPush(null), undefined);
});

test('Expo config opts in to Android FCM only with a client config file', () => {
  const fixture = mkdtempSync(join(tmpdir(), 'fiskalis-expo-test-'));
  const previous = { ...process.env };
  try {
    delete process.env.GOOGLE_SERVICES_JSON;
    delete process.env.EAS_BUILD_PLATFORM;
    delete process.env.FISKALIS_API_URL;
    // An existing untracked local file may enable Android in a developer checkout.
    const base = configure({ config });
    if (!base.android.googleServicesFile) {
      assert.equal(base.extra.androidPushConfigured, false);
      assert(!base.plugins.includes('expo-notifications'));
    }
    assert.equal(base.extra.apiUrl, 'https://fiskalis.ch');
    assert.equal(base.android.package, config.android.package);
    process.env.GOOGLE_SERVICES_JSON = join(fixture, 'google-services.json');
    process.env.FISKALIS_API_URL = 'https://staging.example.test';
    process.env.EAS_BUILD_PLATFORM = 'android';
    assert.throws(() => configure({ config }), /must point to the Firebase Android client config/);
    writeFileSync(process.env.GOOGLE_SERVICES_JSON, '{}');
    const android = configure({ config });
    assert.equal(android.android.googleServicesFile, process.env.GOOGLE_SERVICES_JSON);
    assert.equal(android.extra.androidPushConfigured, true);
    assert.equal(android.extra.apiUrl, 'https://staging.example.test');
    assert(android.plugins.includes('expo-notifications'));
    process.env.EAS_BUILD_PLATFORM = 'ios';
    const ios = configure({ config });
    assert.equal(ios.extra.androidPushConfigured, false);
    assert(!ios.plugins.includes('expo-notifications'));
  } finally {
    for (const k of ['GOOGLE_SERVICES_JSON', 'FISKALIS_API_URL', 'EAS_BUILD_PLATFORM']) {
      if (previous[k] === undefined) delete process.env[k];
      else process.env[k] = previous[k];
    }
    rmSync(fixture, { recursive: true, force: true });
  }
});
