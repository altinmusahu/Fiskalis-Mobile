import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PericaAvatar } from '@/components/perica';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { colors, screenPadding } from '@/theme';
import { useUnlockViewModel } from '@/viewmodels/auth/use-unlock-view-model';

/** Biometric lock shown at app start when "Unlock with Face ID / fingerprint" is on. */
export default function UnlockScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const vm = useUnlockViewModel();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <Animated.View entering={FadeInDown.duration(400)} style={styles.body}>
        <PericaAvatar size={96} />
        <AppText variant="title" style={styles.center}>
          {t('biometric.unlockTitle')}
        </AppText>
        <AppText variant="body" color={colors.textSecondary} style={[styles.center, styles.subtitle]}>
          {t('biometric.unlockSubtitle', { method: vm.method })}
        </AppText>
      </Animated.View>

      <View style={styles.actions}>
        <Button
          label={t('biometric.unlockButton', { method: vm.method })}
          icon="lock-open-outline"
          loading={vm.pending}
          onPress={vm.unlock}
        />
        <Button variant="ghost" size="md" label={t('biometric.useEmail')} onPress={vm.useEmailInstead} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: screenPadding },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  center: { textAlign: 'center' },
  subtitle: { fontSize: 16, lineHeight: 24 },
  actions: { gap: 6 },
});
