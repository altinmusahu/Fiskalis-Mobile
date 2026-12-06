import Constants, { ExecutionEnvironment } from 'expo-constants';
import type { DevicePushToken } from 'expo-notifications';
import { Platform } from 'react-native';

import { notificationService } from '@/services/notification-service';
import { sessionStore } from '@/services/storage/session-store';

export const isAndroidPushAvailable = Platform.OS === 'android'
  && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient
  && Constants.expoConfig?.extra?.androidPushConfigured === true;

type SyncResult = 'enabled' | 'notAllowed' | 'unavailable';
let lastRegistration: { session: string; token: string } | undefined;
let deniedSession: string | undefined;

export async function syncAndroidPush(
  askPermission = false, devicePushToken?: DevicePushToken,
): Promise<SyncResult> {
  const session = sessionStore.getToken();
  if (!isAndroidPushAvailable || !session) return 'unavailable';
  const push = await import('expo-notifications');
  const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
  if (typeof projectId !== 'string') return 'unavailable';
  await push.setNotificationChannelAsync('default', {
    name: 'Fiskalis',
    importance: push.AndroidImportance.DEFAULT,
  });
  if (sessionStore.getToken() !== session) return 'unavailable';

  let permission = await push.getPermissionsAsync();
  if (askPermission && !permission.granted && permission.canAskAgain) {
    permission = await push.requestPermissionsAsync();
  }
  if (sessionStore.getToken() !== session) return 'unavailable';
  if (!permission.granted) {
    if (permission.status !== 'undetermined' && deniedSession !== session) {
      await notificationService.removeDevice();
      deniedSession = session;
    }
    lastRegistration = undefined;
    return 'notAllowed';
  }

  const expoToken = await push.getExpoPushTokenAsync({ projectId, devicePushToken });
  if (sessionStore.getToken() !== session) return 'unavailable';
  if (lastRegistration?.session !== session || lastRegistration.token !== expoToken.data) {
    await notificationService.registerAndroid(expoToken.data);
    if (sessionStore.getToken() !== session) return 'unavailable';
    lastRegistration = { session, token: expoToken.data };
  }
  deniedSession = undefined;
  return 'enabled';
}
