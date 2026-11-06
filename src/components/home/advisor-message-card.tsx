import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { CountBadge } from '@/components/ui/count-badge';
import { PressableScale } from '@/components/ui/pressable-scale';
import { timeAgo } from '@/lib/time';
import { colors, radius, shadow, spacing } from '@/theme';
import type { Advisor, Message } from '@/types';

type Props = {
  advisor: Advisor;
  message: Message;
  unread: number;
};

export function AdvisorMessageCard({ advisor, message, unread }: Props) {
  return (
    <PressableScale
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityHint="Opens your messages"
      onPress={() => router.navigate('/messages')}
      style={styles.card}>
      <View style={styles.header}>
        <Avatar
          emoji={advisor.avatarEmoji}
          backgroundColor={advisor.avatarColor}
          ringColor={colors.yellow}
          online={advisor.online}
          size={46}
        />
        <View style={styles.meta}>
          <AppText variant="heading">{advisor.name}</AppText>
          <AppText variant="caption">
            {advisor.role} · {timeAgo(message.sentAt)}
          </AppText>
        </View>
        <CountBadge count={unread} />
      </View>

      <View style={styles.bubble}>
        <AppText variant="body">{message.body}</AppText>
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
