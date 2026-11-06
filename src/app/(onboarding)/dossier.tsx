import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { CantonSheet } from '@/components/onboarding/canton-sheet';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { OptionCard } from '@/components/onboarding/option-card';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { TextField, fieldLabelStyle } from '@/components/ui/text-field';
import { useI18n } from '@/i18n';
import { useOnboarding } from '@/state/onboarding';
import { colors, fonts, radius } from '@/theme';

export default function DossierStep() {
  const { t } = useI18n();
  const { draft, update } = useOnboarding();
  const [cantonOpen, setCantonOpen] = useState(false);
  const year = draft.taxYear;

  const valid =
    !!draft.canton && draft.street.trim().length > 2 && /^\d{4}$/.test(draft.zip) && draft.town.trim().length > 1;

  return (
    <OnboardingScreen
      step={1}
      title={t('dossier.title', { year })}
      subtitle={t('dossier.subtitle', { year })}
      footer={<Button label={t('common.continue')} disabled={!valid} onPress={() => router.push('/household')} />}>
      <View style={styles.block}>
        <AppText style={fieldLabelStyle}>{t('dossier.clientQ')}</AppText>
        <View style={styles.row} accessibilityRole="radiogroup">
          <OptionCard
            title={t('dossier.new')}
            hint={t('dossier.newHint')}
            selected={draft.clientType === 'new'}
            onPress={() => update({ clientType: 'new' })}
          />
          <OptionCard
            title={t('dossier.returning')}
            hint={t('dossier.returningHint')}
            selected={draft.clientType === 'returning'}
            onPress={() => update({ clientType: 'returning' })}
          />
        </View>
      </View>

      <View style={styles.block}>
        <AppText style={fieldLabelStyle}>{t('dossier.canton')}</AppText>
        <PressableScale
          scaleTo={0.98}
          onPress={() => setCantonOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`${t('dossier.canton')}: ${draft.canton ?? t('dossier.cantonPlaceholder')}`}
          style={styles.select}>
          <AppText style={styles.selectText} color={draft.canton ? colors.navyText : colors.textMuted}>
            {draft.canton ?? t('dossier.cantonPlaceholder')}
          </AppText>
          <Ionicons name="chevron-down" size={20} color={colors.navy} />
        </PressableScale>
      </View>

      <TextField
        label={t('dossier.street')}
        value={draft.street}
        onChangeText={(street) => update({ street })}
        textContentType="streetAddressLine1"
        autoComplete="address-line1"
        autoCapitalize="words"
      />

      <View style={styles.row}>
        <TextField
          label={t('dossier.zip')}
          value={draft.zip}
          onChangeText={(zip) => update({ zip: zip.replace(/\D/g, '') })}
          keyboardType="number-pad"
          textContentType="postalCode"
          autoComplete="postal-code"
          maxLength={4}
          containerStyle={styles.zip}
        />
        <TextField
          label={t('dossier.town')}
          value={draft.town}
          onChangeText={(town) => update({ town })}
          textContentType="addressCity"
          autoCapitalize="words"
          containerStyle={styles.flex}
        />
      </View>

      <View style={styles.toggleCard}>
        <View style={styles.flex}>
          <AppText style={styles.toggleTitle}>{t('dossier.moved', { year })}</AppText>
          <AppText variant="caption">{t('dossier.movedHint')}</AppText>
        </View>
        <Switch
          value={draft.movedDuringYear}
          onValueChange={(movedDuringYear) => update({ movedDuringYear })}
          trackColor={{ false: colors.inputBorder, true: colors.navy }}
          ios_backgroundColor={colors.inputBorder}
          thumbColor={colors.surface}
          accessibilityLabel={t('dossier.moved', { year })}
        />
      </View>

      <CantonSheet
        visible={cantonOpen}
        value={draft.canton}
        onSelect={(canton) => update({ canton })}
        onClose={() => setCantonOpen(false)}
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  block: { gap: 10 },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
  zip: { width: '32%' },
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
