import { Redirect } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PericaAvatar } from '@/components/perica';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { resumeRoute } from '@/lib/onboarding-steps';
import { useSession } from '@/state/session';
import { colors, screenPadding } from '@/theme';

/** Entry point: send the user to the right place for their session state. */
export default function Index() {
  const { status, me, retry } = useSession();

  if (status === 'active') return <Redirect href="/home" />;
  if (status === 'onboarding' && me) return <Redirect href={resumeRoute(me)} />;
  if (status === 'locked') return <Redirect href="/unlock" />;
  if (status === 'signedOut') return <Redirect href="/welcome" />;
  if (status === 'error') return <OfflineScreen onRetry={retry} />;
  return null; // loading: the splash screen is still visible
}

/** A token exists but GET /api/me could not be reached. */
function OfflineScreen({ onRetry }: { onRetry: () => Promise<void> }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [retrying, setRetrying] = useState(false);
  const retry = async () => {
    setRetrying(true);
    try {
      await onRetry();
    } finally {
      setRetrying(false);
    }
  };
  return (
    <View style={[styles.root, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={styles.body}>
        <PericaAvatar size={88} />
        <AppText variant="body" style={styles.text}>
          {t('boot.error')}
        </AppText>
      </View>
      <Button label={t('common.retry')} icon="refresh" loading={retrying} onPress={retry} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: screenPadding },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  text: { textAlign: 'center', fontSize: 16, lineHeight: 24 },
});
