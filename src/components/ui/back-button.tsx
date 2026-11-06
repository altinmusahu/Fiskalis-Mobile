import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { useI18n } from '@/i18n';
import { colors } from '@/theme';

import { PressableScale } from './pressable-scale';

export function BackButton({ onPress }: { onPress?: () => void }) {
  const { t } = useI18n();
  return (
    <PressableScale
      haptic
      scaleTo={0.9}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      onPress={onPress ?? (() => router.back())}
      style={styles.button}>
      <Ionicons name="arrow-back" size={22} color={colors.navy} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
