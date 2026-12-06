import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PressableScale } from '@/components/ui/pressable-scale';
import { notificationIdFromPush } from '@/features/notifications/push-data';
import { isAndroidPushAvailable, syncAndroidPush } from '@/features/notifications/push-device';
import { useI18n } from '@/i18n';
import { isApiError } from '@/services/api-error';
import { notificationService, type FiskalisNotice } from '@/services/notification-service';
import { sessionStore } from '@/services/storage/session-store';
import { colors, screenPadding, spacing } from '@/theme';

export default function NotificationsScreen() {
  const { t, language } = useI18n();
  const params = useLocalSearchParams<{ notificationId?: string }>();
  const highlightedId = notificationIdFromPush(params);
  const [items, setItems] = useState<FiskalisNotice[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<'unavailable' | 'load' | null>(null);
  const [selected, setSelected] = useState<{ id: string; body: string | null } | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [openError, setOpenError] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [pushFeedback, setPushFeedback] = useState<'enabled' | 'notAllowed' | 'unavailable' | null>(null);
  const listRequest = useRef(0);
  const selectionRequest = useRef(0);

  const load = useCallback(async (before?: string) => {
    const request = ++listRequest.current;
    const session = sessionStore.getToken();
    if (before) setLoadingMore(true);
    else {
      setLoading(true);
      setLoadingMore(false);
    }
    setError(null);
    const current = () => request === listRequest.current && sessionStore.getToken() === session;
    try {
      const page = await notificationService.list(before);
      if (!current()) return;
      setItems(previous => before ? [
        ...previous, ...page.items.filter(item => !previous.some(old => old.id === item.id)),
      ] : page.items);
      setCursor(page.nextCursor);
    } catch (cause) {
      if (current()) setError(isApiError(cause) && cause.status === 404 ? 'unavailable' : 'load');
    } finally {
      if (current()) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);

  useFocusEffect(useCallback(() => {
    setOpening(null);
    if (highlightedId) setSelected(null);
    void load();
    return () => { listRequest.current++; selectionRequest.current++; };
  }, [load, highlightedId]));

  async function openNotice(item: FiskalisNotice) {
    const request = ++selectionRequest.current;
    const session = sessionStore.getToken();
    const current = () => request === selectionRequest.current && sessionStore.getToken() === session;
    setSelected(null);
    setOpenError(false);
    setOpening(item.id);
    try {
      const body = item.kind === 'advisor_message'
        ? (await notificationService.readAdvisorMessage(item))?.body ?? null
        : null;
      if (!current()) return;
      setSelected({ id: item.id, body });
      if (item.readAt === null) {
        const { readAt } = await notificationService.markRead(item.id);
        if (current()) setItems(previous => previous.map(row => row.id === item.id ? { ...row, readAt } : row));
      }
    } catch {
      if (current()) setOpenError(true);
    } finally {
      if (current()) setOpening(null);
    }
  }

  async function enablePush() {
    setEnrolling(true);
    try { setPushFeedback(await syncAndroidPush(true)); }
    catch { setPushFeedback('unavailable'); }
    finally { setEnrolling(false); }
  }

  const formatter = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <AppText variant="title">{t('home.notifications')}</AppText>
        <PressableScale
          scaleTo={0.9}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          onPress={() => router.canGoBack() ? router.back() : router.replace('/home')}
          style={styles.close}>
          <Ionicons name="close" size={22} color={colors.navy} />
        </PressableScale>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}>
        {isAndroidPushAvailable && pushFeedback !== 'enabled' && error !== 'unavailable' ? (
          <Button size="sm" variant="outline" label={t('notification.enable')} loading={enrolling} onPress={() => void enablePush()} />
        ) : null}
        {pushFeedback ? <AppText variant="caption">{t(`notification.${pushFeedback}`)}</AppText> : null}
        {error ? (
          <View style={styles.content}>
            <AppText variant="caption" accessibilityRole="alert">
              {t(error === 'unavailable' ? 'notification.unavailable' : 'common.error')}
            </AppText>
            <Button size="sm" variant="outline" label={t('common.retry')} onPress={() => void load()} />
          </View>
        ) : null}
        {openError ? <AppText variant="caption" accessibilityRole="alert">{t('common.error')}</AppText> : null}
        {!error && !loading && items.length === 0 ? (
          <AppText variant="caption">{t('notification.empty')}</AppText>
        ) : null}
        {items.map(item => (
          <PressableScale
            key={item.id}
            scaleTo={0.98}
            accessibilityRole="button"
            accessibilityState={{ selected: selected?.id === item.id, busy: opening === item.id }}
            disabled={opening === item.id}
            onPress={() => void openNotice(item)}>
            <Card style={[styles.item, highlightedId === item.id && styles.highlight]}>
              <View style={[styles.dot, item.readAt && styles.dotRead]} />
              <View style={styles.itemText}>
                <AppText variant="heading">
                  {t(item.kind === 'advisor_message' ? 'notification.advisorMessage' : 'notification.dossierCompleted')}
                </AppText>
                <AppText variant="caption">{t('notification.year', { year: item.taxYear })}</AppText>
                <AppText variant="caption">{formatter.format(new Date(item.createdAt))}</AppText>
                {opening === item.id ? <ActivityIndicator color={colors.navy} /> : null}
                {selected?.id === item.id ? (
                  <AppText variant="body">{item.kind === 'advisor_message'
                    ? selected.body ?? t('notification.messageUnavailable')
                    : t('notification.dossierDetail')}</AppText>
                ) : null}
              </View>
            </Card>
          </PressableScale>
        ))}
        {cursor && !loading ? (
          <Button size="sm" variant="outline" label={t('notification.older')} loading={loadingMore} onPress={() => void load(cursor)} />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: screenPadding, paddingTop: spacing.xxl, paddingBottom: spacing.md,
  },
  close: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  content: { paddingHorizontal: screenPadding, gap: spacing.md, paddingBottom: spacing.xxxl },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  highlight: { borderWidth: 1, borderColor: colors.navy },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent, marginTop: 6 },
  dotRead: { backgroundColor: colors.border },
  itemText: { flex: 1, gap: spacing.xs },
});
