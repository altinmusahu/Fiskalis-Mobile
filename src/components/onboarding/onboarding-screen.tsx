import { useCanGoBack } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { colors, fonts, screenPadding, spacing } from '@/theme';

export const ONBOARDING_STEPS = 4;

type Props = {
  step: number;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Pinned to the bottom, above the keyboard. */
  footer: ReactNode;
};

/** Shared frame for the 4 onboarding steps: back + progress, title, scroll body, sticky footer. */
export function OnboardingScreen({ step, title, subtitle, children, footer }: Props) {
  const insets = useSafeAreaInsets();
  const canGoBack = useCanGoBack();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        {canGoBack ? <BackButton /> : <View style={styles.backPlaceholder} />}
        <StepBar step={step} />
        <AppText style={styles.counter}>
          {step}/{ONBOARDING_STEPS}
        </AppText>
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}>
        <View style={styles.titleBlock}>
          <AppText variant="title" style={styles.title}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="serif" style={styles.subtitle} color={colors.textSecondary}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {children}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>{footer}</View>
    </KeyboardAvoidingView>
  );
}

function StepBar({ step }: { step: number }) {
  return (
    <View
      style={styles.bar}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: ONBOARDING_STEPS, now: step }}>
      {Array.from({ length: ONBOARDING_STEPS }, (_, i) => {
        const n = i + 1;
        const color = n < step ? colors.navy : n === step ? colors.accent : colors.stepTrack;
        return <View key={n} style={[styles.segment, { backgroundColor: color }]} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: screenPadding,
    paddingBottom: 8,
  },
  backPlaceholder: { width: 48, height: 48 },
  bar: { flex: 1, flexDirection: 'row', gap: 5 },
  segment: { flex: 1, height: 6, borderRadius: 3 },
  counter: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textSecondary },
  content: { paddingHorizontal: screenPadding, paddingBottom: spacing.xxl, gap: 22 },
  titleBlock: { marginTop: 14, gap: 4 },
  title: { fontSize: 30, lineHeight: 37 },
  subtitle: { fontSize: 22, lineHeight: 28 },
  footer: { paddingHorizontal: screenPadding, paddingTop: 10, gap: 10, backgroundColor: colors.background },
});
