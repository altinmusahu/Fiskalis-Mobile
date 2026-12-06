# Fiskalis-Mobile

Mobile app for Fiskalis, built with **React Native + Expo** (SDK 58, Expo Router, TypeScript).

## Requirements

- Node.js 20+ (developed on Node 24)
- The **Expo Go** app on your phone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779))

## Getting started

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS). Your phone and computer must be on the same network. If they can't connect, use `npx expo start --tunnel`.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npx expo start` | Start the dev server |
| `npx expo install <pkg>` | Add a dependency (always use this instead of `npm install <pkg>` so versions match the Expo SDK) |
| `npx tsc --noEmit` | Typecheck |
| `npx expo lint` | Lint |
| `npx expo-doctor` | Check dependency/config health |

## Project structure

```
src/
  app/          # Screens & navigation (Expo Router — every file is a route)
  components/   # Reusable UI components
  constants/    # Theme, colors, spacing
  hooks/        # Custom hooks
assets/         # Images, icons, fonts
```

## Expo Go note

Expo Go only includes Expo's bundled native modules. If we add a library with custom native code, we'll need a development build (`eas build --profile development`).

## Android notifications

The Notifications modal uses the signed-in backend inbox and opens only
authenticated entries. It can show the actual adviser message for the correct tax
year without changing the app's selected year. The mobile inbox works without
push permission. Native push registration is Android-only in this branch and
does not run in Expo Go. The backend's existing logout revokes that session,
which makes its device ineligible for new push deliveries.

1. Use the Firebase Android **client** file `google-services.json` for
   `com.altinmusahu.fiskalis`. For local work put it next to `app.json`; it is
   ignored by Git. For EAS cloud builds, provide it as the
   `GOOGLE_SERVICES_JSON` file variable in the EAS build's environment. Never
   supply the Firebase service-account private key to the mobile app or repository.
2. For testing, set `FISKALIS_API_URL` in the development build and Metro environment
   to a reachable test instance of the notification backend. The default remains
   `https://fiskalis.ch`. The test backend needs the reviewed standalone SQL applied
   to its test database and its notification worker running. This mobile repo
   performs no database migration.
3. Rebuild with `npx eas-cli@latest build --platform android --profile development`.
   When Metro serves the development build, make sure its environment can also
   resolve the local Firebase client file. Use `npx expo start --dev-client`.
4. Sign in, open Notifications, choose **Enable Android push alerts**, and allow
   the permission. Send a message from the admin panel on the test backend.
   Check foreground, background and cold-start taps, and confirm the signed-in
   inbox displays the message. Check that completing a case creates its own notice
   and a revoked test session no longer receives pushes.

Use Node 24 to run `npm run test:notifications` for payload parsing and config tests.
