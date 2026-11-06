import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useAdvisor, useConversation } from '@/data/hooks';
import { timeAgo } from '@/lib/time';
import { colors, screenPadding, spacing } from '@/theme';

export default function NotificationsScreen() {
  const advisor = useAdvisor();
  const conversation = useConversation();
  const unread = conversation.messages.filter((m) => !m.read);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <AppText variant="title">Notifications</AppText>
        <PressableScale
          scaleTo={0.9}
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={() => router.back()}
          style={styles.close}>
          <Ionicons name="close" size={22} color={colors.navy} />
        </PressableScale>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {unread.length === 0 ? (
          <AppText variant="caption">{"You're all caught up."}</AppText>
        ) : (
          unread.map((m) => (
            <PressableScale
              key={m.id}
              scaleTo={0.98}
              onPress={() => {
                router.back();
                router.navigate('/messages');
              }}>
              <Card style={styles.item}>
                <View style={styles.dot} />
                <View style={styles.itemText}>
                  <AppText variant="heading">New message from {advisor.name}</AppText>
                  <AppText variant="caption" numberOfLines={2}>
                    {m.body}
                  </AppText>
                  <AppText variant="caption" style={styles.time}>
                    {timeAgo(m.sentAt)}
                  </AppText>
                </View>
              </Card>
            </PressableScale>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: screenPadding,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md,
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { paddingHorizontal: screenPadding, gap: spacing.md, paddingBottom: spacing.xxxl },
  item: { flexDirection: 'row', gap: spacing.md },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent, marginTop: 6 },
  itemText: { flex: 1, gap: 2 },
  time: { fontSize: 11.5, marginTop: 4 },
});
