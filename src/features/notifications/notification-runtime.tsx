import { router, useRootNavigationState } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import type { EventSubscription, NotificationResponse } from 'expo-notifications';

import { sessionStore } from '@/services/storage/session-store';
import { useSession } from '@/state/session';
import { notificationIdFromPush } from './push-data';
import { isAndroidPushAvailable, syncAndroidPush } from './push-device';

/** Only listens in a signed-in native build with Android push configured. */
export function NotificationRuntime() {
  const { status, me } = useSession();
  const navigationReady = Boolean(useRootNavigationState()?.key);
  const lastHandled = useRef<string | undefined>(undefined);
  const userId = me?.user.id;

  useEffect(() => {
    if (!isAndroidPushAvailable || status !== 'active' || !navigationReady || !userId) return;
    const session = sessionStore.getToken();
    let active = true;
    let responseSubscription: EventSubscription | undefined;
    let tokenSubscription: EventSubscription | undefined;
    const current = () => active && !!session && sessionStore.getToken() === session;
    const sync = () => { if (current()) void syncAndroidPush().catch(() => undefined); };

    void import('expo-notifications').then(async push => {
      if (!current()) return;
      push.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
        }),
      });
      const respond = (response: NotificationResponse) => {
        if (!current()) return;
        const eventId = response.notification.request.identifier;
        const id = notificationIdFromPush(response.notification.request.content.data);
        if (!id || lastHandled.current === eventId) return;
        lastHandled.current = eventId;
        // Only open the authenticated inbox; the push does not grant access.
        router.navigate({ pathname: '/notifications', params: { notificationId: id } });
        void push.clearLastNotificationResponseAsync().catch(() => undefined);
      };
      responseSubscription = push.addNotificationResponseReceivedListener(respond);
      tokenSubscription = push.addPushTokenListener(token => {
        if (current()) void syncAndroidPush(false, token).catch(() => undefined);
      });
      sync();
      const last = await push.getLastNotificationResponseAsync();
      if (last) respond(last);
    }).catch(() => undefined);
    const foregroundSubscription = AppState.addEventListener('change', state => {
      if (state === 'active') sync();
    });
    return () => {
      active = false;
      foregroundSubscription.remove();
      responseSubscription?.remove();
      tokenSubscription?.remove();
    };
  }, [status, navigationReady, userId]);

  return null;
}
