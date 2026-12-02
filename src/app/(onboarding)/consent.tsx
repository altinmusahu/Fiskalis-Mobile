import { StyleSheet, View } from 'react-native';

import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { CheckRow } from '@/components/ui/check-row';
import { useI18n } from '@/i18n';
import { errorText } from '@/lib/validation';
import { colors, fonts } from '@/theme';
import { useConsentStepViewModel } from '@/viewmodels/onboarding/use-consent-step-view-model';

/** Step 4: terms and privacy (required), SMS reminders (optional). */
export default function ConsentStep() {
  const { t } = useI18n();
  const vm = useConsentStepViewModel();
  const err = (field: keyof typeof vm.errors) => errorText(vm.errors[field], t);

  return (
    <OnboardingScreen
      step={4}
      title={t('consent.title')}
      subtitle={t('consent.subtitle')}
      formError={vm.formError}
      footer={
        <Button
          label={t('consent.submit')}
          icon="arrow-forward"
          iconPosition="right"
          loading={vm.saving}
          onPress={vm.submit}
        />
      }>
      <View style={styles.list}>
        <CheckRow
          title={t('consent.terms')}
          checked={vm.terms}
          onToggle={vm.toggleTerms}
          error={err('terms')}
          accessory={<ReadLink onPress={() => vm.openLegal('terms')} />}
        />
        <CheckRow
          title={t('consent.privacy')}
          checked={vm.privacy}
          onToggle={vm.togglePrivacy}
          error={err('privacy')}
          accessory={<ReadLink onPress={() => vm.openLegal('privacy')} />}
        />
        <CheckRow
          title={t('consent.sms')}
          hint={t('consent.smsHint')}
          checked={vm.smsReminders}
          onToggle={vm.toggleSms}
        />
      </View>
    </OnboardingScreen>
  );
}

/** Opens the legal page in the in-app browser. */
function ReadLink({ onPress }: { onPress: () => void }) {
  const { t } = useI18n();
  return (
    <AppText style={styles.link} onPress={onPress} accessibilityRole="link" suppressHighlighting>
      {t('consent.read')}
    </AppText>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  link: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.navyText,
    textDecorationLine: 'underline',
    padding: 6,
  },
});
