import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { useI18n } from '@/i18n';
import { DOSSIER_STAGES, stageIndex } from '@/lib/dossier';
import { colors, fonts, radius, shadow, spacing } from '@/theme';
import type { DossierStatus } from '@/types/api';

/** Decoration: the advisor peeking from the corner — swap for a real illustration later. */
const ADVISOR_EMOJI = '🧔🏻‍♂️';

type Props = {
  year: number;
  cantonName: string;
  status: DossierStatus;
  /** Documents still to send; null while loading. */
  todo: number | null;
};

export function DossierCard({ year, cantonName, status, todo }: Props) {
  const { t } = useI18n();
  const current = stageIndex(status);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <AppText style={styles.eyebrow}>{t('dossierCard.eyebrow', { year, canton: cantonName })}</AppText>
        <View style={styles.pill}>
          <AppText style={styles.pillText}>{t(`status.${status}`)}</AppText>
        </View>
      </View>

      <View style={styles.countRow}>
        {todo === null ? (
          <ActivityIndicator color={colors.onNavy} style={styles.loader} />
        ) : todo === 0 ? (
          <AppText style={styles.allIn}>{t('dossierCard.allIn')}</AppText>
        ) : (
          <>
            <AppText variant="display" color={colors.onNavy}>
              {todo}
            </AppText>
            <AppText style={styles.countLabel}>
              {todo === 1 ? t('dossierCard.toGoOne') : t('dossierCard.toGo')}
            </AppText>
          </>
        )}
      </View>

      <View style={styles.steps}>
        {DOSSIER_STAGES.map((stage, i) => {
          const reached = current >= 0 && i <= current;
          return (
            <View key={stage} style={styles.step}>
              <View style={[styles.segment, reached && styles.segmentActive]} />
              <AppText style={[styles.stepLabel, i === current && styles.stepLabelActive]} numberOfLines={1}>
                {t(`status.${stage}`)}
              </AppText>
            </View>
          );
        })}
      </View>

      <Text style={styles.advisor} accessibilityElementsHidden importantForAccessibility="no">
        {ADVISOR_EMOJI}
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
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  eyebrow: { flex: 1, fontFamily: fonts.semibold, fontSize: 13, color: colors.onNavyMuted },
  pill: {
    backgroundColor: colors.yellow,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  pillText: { fontFamily: fonts.semibold, fontSize: 12.5, lineHeight: 18, color: colors.navyText },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6, minHeight: 62 },
  loader: { marginVertical: 12 },
  allIn: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, color: colors.onNavy, width: '64%' },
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
