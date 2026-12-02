import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { PericaAvatar } from '@/components/perica';
import { AppText } from '@/components/ui/app-text';
import { useI18n } from '@/i18n';
import { useOnboarding } from '@/state/onboarding';
import { colors, fonts, radius } from '@/theme';

/** "Your checklist so far: 12 documents, made for your situation" — updated after each saved step. */
export function ChecklistCount() {
  const { t } = useI18n();
  const { checklistCount } = useOnboarding();
  if (checklistCount === null) return null;

  return (
    <View style={styles.card}>
      <PericaAvatar size={52} />
      <AppText variant="body" style={styles.text}>
        {t('onboarding.checklist')}{' '}
        <Animated.Text key={checklistCount} entering={ZoomIn.duration(220)} style={styles.count}>
          {t('onboarding.documents', { count: checklistCount })}
        </Animated.Text>
        {t('onboarding.checklistMade')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  text: { flex: 1 },
  count: { fontFamily: fonts.bold, color: colors.navyText },
});
