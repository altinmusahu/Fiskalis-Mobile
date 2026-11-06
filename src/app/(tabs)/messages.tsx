import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { Screen } from '@/components/ui/screen';
import { useAdvisor, useConversation } from '@/data/hooks';
import { timeAgo } from '@/lib/time';
import { colors, radius, spacing } from '@/theme';

export default function MessagesScreen() {
  const advisor = useAdvisor();
  const conversation = useConversation();

  return (
    <Screen>
      <View style={styles.header}>
        <Avatar
          emoji={advisor.avatarEmoji}
          backgroundColor={advisor.avatarColor}
          ringColor={colors.yellow}
          online={advisor.online}
          size={52}
        />
        <View>
          <AppText variant="title">{advisor.name}</AppText>
          <AppText variant="caption">{advisor.online ? 'Online now' : advisor.role}</AppText>
        </View>
      </View>

      <View style={styles.thread}>
        {conversation.messages.map((m) => {
          const mine = m.authorId !== advisor.id;
          return (
            <View key={m.id} style={[styles.bubbleWrap, mine ? styles.right : styles.left]}>
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                <AppText variant="body" color={mine ? colors.onNavy : undefined}>
                  {m.body}
                </AppText>
              </View>
              <AppText variant="caption" style={styles.time}>
                {timeAgo(m.sentAt)}
              </AppText>
            </View>
          );
        })}
      </View>

      <View style={styles.composer}>
        <AppText variant="caption">Replying is coming soon.</AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: 24 },
  thread: { gap: spacing.md, marginTop: spacing.sm },
  bubbleWrap: { maxWidth: '82%', gap: 4 },
  left: { alignSelf: 'flex-start' },
  right: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bubble: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: radius.lg },
  theirs: { backgroundColor: colors.surface, borderBottomLeftRadius: 6 },
  mine: { backgroundColor: colors.navy, borderBottomRightRadius: 6 },
  time: { fontSize: 11.5, paddingHorizontal: 4 },
  composer: {
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
