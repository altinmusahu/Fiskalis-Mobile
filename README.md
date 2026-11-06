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
