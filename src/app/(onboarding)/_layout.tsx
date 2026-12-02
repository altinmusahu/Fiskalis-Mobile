import { Stack } from 'expo-router/stack';

import { OnboardingProvider } from '@/state/onboarding';
import { colors } from '@/theme';

/**
 * The 4 onboarding steps, preceded by the language choice for a fresh account.
 * The wizard opens at `onboarding.nextStep` (see lib/onboarding-steps.ts);
 * each step saves on the server before moving on.
 */
export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="language" />
        <Stack.Screen name="dossier" />
        <Stack.Screen name="household" />
        <Stack.Screen name="situation" />
        <Stack.Screen name="consent" />
      </Stack>
    </OnboardingProvider>
  );
}
