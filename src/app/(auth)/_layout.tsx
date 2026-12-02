import { Stack } from 'expo-router/stack';

import { colors } from '@/theme';

export const unstable_settings = { anchor: 'welcome' };

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="welcome" options={{ contentStyle: { backgroundColor: colors.accent } }} />
      <Stack.Screen name="email" />
      <Stack.Screen name="code" />
    </Stack>
  );
}
