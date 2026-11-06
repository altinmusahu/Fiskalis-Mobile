import { StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { DOSSIER_STEPS, statusLabel, stepIndex } from '@/lib/dossier';
import { colors, fonts, radius, shadow, spacing } from '@/theme';
import type { DossierStatus } from '@/types';

type Props = {
  year: number;
  canton: string;
  status: DossierStatus;
  remaining: number;
  advisorEmoji: string;
};

export function DossierCard({ year, canton, status, remaining, advisorEmoji }: Props) {
  const current = stepIndex(status);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <AppText style={styles.eyebrow}>
          {year} dossier · {canton}
        </AppText>
        <View style={styles.pill}>
          <AppText style={styles.pillText}>{statusLabel(status)}</AppText>
        </View>
      </View>

      <View style={styles.countRow}>
        <AppText variant="display" color={colors.onNavy}>
          {remaining}
        </AppText>
        <AppText style={styles.countLabel}>
          {remaining === 1 ? 'document' : 'documents'}
          {'\n'}to go
        </AppText>
      </View>

      <View style={styles.steps}>
        {DOSSIER_STEPS.map((step, i) => {
          const reached = i <= current;
          return (
            <View key={step.status} style={styles.step}>
              <View style={[styles.segment, reached && styles.segmentActive]} />
              <AppText style={[styles.stepLabel, i === current && styles.stepLabelActive]}>
                {step.label}
              </AppText>
            </View>
          );
        })}
      </View>

      {/* Advisor peeking from the corner — swap for a real illustration later. */}
      <Text style={styles.advisor} accessibilityElementsHidden importantForAccessibility="no">
        {advisorEmoji}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.navy,
    borderRadius: radius.xxl,
    padding: spacing.xl,
    paddingBottom: spacing.lg,
    overflow: 'hidden',
    ...shadow(2, colors.navy),
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 13, color: colors.onNavyMuted },
  pill: {
    backgroundColor: colors.yellow,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  pillText: { fontFamily: fonts.semibold, fontSize: 12.5, lineHeight: 18, color: colors.navyText },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6 },
  countLabel: {
    fontFamily: fonts.semibold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.onNavy,
    marginTop: 8,
  },
  steps: { flexDirection: 'row', gap: 4, marginTop: 10, width: '64%' },
  step: { flex: 1, gap: 6 },
  segment: { height: 5, borderRadius: 3, backgroundColor: colors.onNavyTrack },
  segmentActive: { backgroundColor: colors.accent },
  stepLabel: { fontFamily: fonts.medium, fontSize: 10.5, lineHeight: 14, color: colors.onNavyMuted },
  stepLabelActive: { fontFamily: fonts.semibold, color: colors.onNavy },
  advisor: {
    position: 'absolute',
    right: 4,
    bottom: -14,
    fontSize: 84,
    lineHeight: 104,
  },
});
