import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useI18n } from '@/i18n';
import { colors, shadow } from '@/theme';

type Props = {
  firstName: string;
  subtitle: string;
  hasNotifications: boolean;
};

export function HomeHeader({ firstName, subtitle, hasNotifications }: Props) {
  const { t } = useI18n();

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="serif">{t('home.hi', { name: firstName })}</AppText>
        {subtitle ? <AppText variant="title">{subtitle}</AppText> : null}
      </View>

      <PressableScale
        haptic
        scaleTo={0.9}
        accessibilityRole="button"
        accessibilityLabel={hasNotifications ? t('home.notificationsNew') : t('home.notifications')}
        onPress={() => router.push('/notifications')}
        style={styles.bell}>
        <Ionicons name="notifications-outline" size={22} color={colors.navy} />
        {hasNotifications ? <View style={styles.dot} /> : null}
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: 24 },
  text: { flex: 1, paddingRight: 12 },
  bell: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow(1),
  },
  dot: {
    position: 'absolute',
    top: 11,
    right: 12,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.accent,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
});
