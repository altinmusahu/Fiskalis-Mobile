import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { CantonSheet } from '@/components/onboarding/canton-sheet';
import { ChecklistCount } from '@/components/onboarding/checklist-count';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { OptionCard } from '@/components/onboarding/option-card';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field-error';
import { PressableScale } from '@/components/ui/pressable-scale';
import { TextField, fieldLabelStyle } from '@/components/ui/text-field';
import { useI18n } from '@/i18n';
import { cantonKey } from '@/lib/cantons';
import { errorText } from '@/lib/validation';
import { colors, fonts, radius } from '@/theme';
import { useDossierStepViewModel } from '@/viewmodels/onboarding/use-dossier-step-view-model';

/** Step 1: client type, canton and address on 31 December. */
export default function DossierStep() {
  const { t } = useI18n();
  const vm = useDossierStepViewModel();
  const [cantonOpen, setCantonOpen] = useState(false);
  const year = vm.year;
  const err = (field: keyof typeof vm.errors) => errorText(vm.errors[field], t);
  const cantonName = vm.form.cantonCode ? t(cantonKey(vm.form.cantonCode)) : null;

  return (
    <OnboardingScreen
      step={1}
      title={t('dossier.title', { year: year ?? '' })}
      subtitle={t('dossier.subtitle', { year: year ?? '' })}
      formError={vm.formError}
      footer={
        <>
          <ChecklistCount />
          <Button label={t('common.continue')} loading={vm.saving} onPress={vm.submit} />
        </>
      }>
      <View style={styles.block}>
        <AppText style={fieldLabelStyle}>{t('dossier.clientQ')}</AppText>
        <View style={styles.row} accessibilityRole="radiogroup">
          <OptionCard
            title={t('dossier.new')}
            hint={t('dossier.newHint')}
            selected={vm.form.clientType === 'new'}
            onPress={() => vm.setClientType('new')}
          />
          <OptionCard
            title={t('dossier.returning')}
            hint={t('dossier.returningHint')}
            selected={vm.form.clientType === 'returning'}
            onPress={() => vm.setClientType('returning')}
          />
        </View>
        <FieldError message={err('clientType')} />
      </View>

      <View style={styles.block}>
        <AppText style={fieldLabelStyle}>{t('dossier.canton')}</AppText>
        <PressableScale
          scaleTo={0.98}
          onPress={() => setCantonOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`${t('dossier.canton')}: ${cantonName ?? t('dossier.cantonPlaceholder')}`}
          style={[styles.select, !!err('cantonCode') && styles.selectError]}>
          <AppText style={styles.selectText} color={cantonName ? colors.navyText : colors.textMuted}>
            {cantonName ?? t('dossier.cantonPlaceholder')}
          </AppText>
          <Ionicons name="chevron-down" size={20} color={colors.navy} />
        </PressableScale>
        <FieldError message={err('cantonCode')} />
      </View>

      <TextField
        label={t('dossier.street')}
        value={vm.form.street}
        onChangeText={vm.setStreet}
        error={err('street')}
        textContentType="streetAddressLine1"
        autoComplete="address-line1"
        autoCapitalize="words"
        maxLength={200}
      />

      <View style={styles.row}>
        <TextField
          label={t('dossier.zip')}
          value={vm.form.zip}
          onChangeText={vm.setZip}
          error={err('zip')}
          keyboardType="number-pad"
          textContentType="postalCode"
          autoComplete="postal-code"
          maxLength={4}
          containerStyle={styles.zip}
        />
        <TextField
          label={t('dossier.town')}
          value={vm.form.town}
          onChangeText={vm.setTown}
          error={err('town')}
          textContentType="addressCity"
          autoCapitalize="words"
          maxLength={100}
          containerStyle={styles.flex}
        />
      </View>

      <View style={styles.toggleCard}>
        <View style={styles.flex}>
          <AppText style={styles.toggleTitle}>{t('dossier.moved', { year: year ?? '' })}</AppText>
          <AppText variant="caption">{t('dossier.movedHint')}</AppText>
        </View>
        <Switch
          value={vm.form.movedDuringYear}
          onValueChange={vm.setMoved}
          trackColor={{ false: colors.inputBorder, true: colors.navy }}
          ios_backgroundColor={colors.inputBorder}
          thumbColor={colors.surface}
          accessibilityLabel={t('dossier.moved', { year: year ?? '' })}
        />
      </View>

      <CantonSheet
        visible={cantonOpen}
        value={vm.form.cantonCode}
        onSelect={vm.setCanton}
        onClose={() => setCantonOpen(false)}
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  block: { gap: 10 },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
  zip: { width: '34%' },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.surface,
  },
  selectError: { borderColor: colors.error },
  selectText: { flex: 1, fontFamily: fonts.regular, fontSize: 17 },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  toggleTitle: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: colors.navyText },
});
