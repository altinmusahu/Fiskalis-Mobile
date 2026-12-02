import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { CountBadge } from '@/components/ui/count-badge';
import { InitialsAvatar } from '@/components/ui/initials-avatar';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useI18n } from '@/i18n';
import { relativeTime } from '@/lib/time';
import { colors, radius, shadow, spacing } from '@/theme';
import type { MessageSummary } from '@/types/api';

type Props = {
  /** Advisor's name, or "Your advisor" when none is assigned yet. */
  title: string;
  /** Name used in the "{name} will write to you here" placeholder. */
  quietName: string;
  latest: MessageSummary['latest'];
  unread: number;
};

export function AdvisorMessageCard({ title, quietName, latest, unread }: Props) {
  const { t } = useI18n();
  const [firstName, lastName] = title.split(' ');

  return (
    <PressableScale
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityHint={t('advisorCard.openHint')}
      onPress={() => router.navigate('/messages')}
      style={styles.card}>
      <View style={styles.header}>
        <InitialsAvatar firstName={firstName ?? ''} lastName={lastName} backgroundColor={colors.yellow} size={46} />
        <View style={styles.meta}>
          <AppText variant="heading">{title}</AppText>
          <AppText variant="caption">
            {t('advisorCard.role')}
            {latest ? ` · ${relativeTime(latest.createdAt, t)}` : ''}
          </AppText>
        </View>
        <View accessible accessibilityLabel={t('advisorCard.unread', { count: unread })}>
          <CountBadge count={unread} />
        </View>
      </View>

      <View style={styles.bubble}>
        <AppText variant="body" numberOfLines={4} color={latest ? colors.navyText : colors.textSecondary}>
          {latest?.body ?? t('advisorCard.quiet', { name: quietName })}
        </AppText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow(1),
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  meta: { flex: 1 },
  bubble: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});
