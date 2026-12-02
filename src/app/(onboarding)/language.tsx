import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { PericaAvatar } from '@/components/perica';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { LANGUAGE_NATIVE, useI18n } from '@/i18n';
import { colors, fonts, radius } from '@/theme';
import { useLanguageStepViewModel } from '@/viewmodels/onboarding/use-language-step-view-model';

/** Before step 1: "Which language should we use?" */
export default function LanguageStep() {
  const { t } = useI18n();
  const vm = useLanguageStepViewModel();

  return (
    <OnboardingScreen
      title={t('languageStep.title')}
      subtitle={t('languageStep.subtitle')}
      formError={vm.error}
      footer={
        <Button
          label={t('common.continue')}
          icon="arrow-forward"
          iconPosition="right"
          loading={vm.saving}
          onPress={vm.submit}
        />
      }>
      <Animated.View entering={FadeInDown.duration(400)} style={styles.bubbleRow}>
        <PericaAvatar size={56} />
        <View style={styles.bubble}>
          <AppText variant="body">{t('languageStep.bubble')}</AppText>
        </View>
      </Animated.View>

      <View style={styles.list} accessibilityRole="radiogroup">
        {vm.languages.map((lang) => {
          const selected = lang === vm.language;
          const { name, hint } = LANGUAGE_NATIVE[lang];
          return (
            <PressableScale
              key={lang}
              haptic
              scaleTo={0.98}
              onPress={() => vm.select(lang)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={name}
              accessibilityLanguage={lang}
              style={[styles.option, selected && styles.optionSelected]}>
              <View style={styles.code}>
                <AppText style={styles.codeText}>{lang.toUpperCase()}</AppText>
              </View>
              <View style={styles.text}>
                <AppText style={styles.name} color={selected ? colors.onNavy : colors.navyText}>
                  {name}
                </AppText>
                <AppText style={styles.hint} color={selected ? colors.onNavyMuted : colors.textSecondary}>
                  {hint}
                </AppText>
              </View>
              {selected ? <Ionicons name="checkmark-circle" size={24} color={colors.accent} /> : null}
            </PressableScale>
          );
        })}
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  bubbleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bubble: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderTopLeftRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  list: { gap: 12 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  optionSelected: { backgroundColor: colors.navy },
  code: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeText: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20 },
  text: { flex: 1 },
  name: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24 },
  hint: { fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 19 },
});
