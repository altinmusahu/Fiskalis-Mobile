import { Stack } from 'expo-router/stack';

import { OnboardingProvider } from '@/state/onboarding';
import { colors } from '@/theme';

export const unstable_settings = { initialRouteName: 'dossier' };

/** The draft lives here so answers survive moving back and forth between steps. */
export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="dossier" />
        <Stack.Screen name="household" />
        <Stack.Screen name="about" />
        <Stack.Screen name="paperwork" />
      </Stack>
    </OnboardingProvider>
  );
}
