import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ChecklistCount } from '@/components/onboarding/checklist-count';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { CheckRow } from '@/components/ui/check-row';
import { ChipGroup } from '@/components/ui/chip-group';
import { fieldLabelStyle } from '@/components/ui/text-field';
import { useI18n } from '@/i18n';
import { errorText } from '@/lib/validation';
import type { Commute, Finance, Housing, Work } from '@/types/api';
import {
  COMMUTE_OPTIONS,
  FINANCE_OPTIONS,
  HOUSING_OPTIONS,
  OWNER_OPTIONS,
  WORK_OPTIONS,
  useSituationStepViewModel,
} from '@/viewmodels/onboarding/use-situation-step-view-model';

/** Step 3: work, commute (when employed), housing (+ owner options), finances. */
export default function SituationStep() {
  const { t } = useI18n();
  const vm = useSituationStepViewModel();
  const year = vm.year ?? '';
  const err = (field: keyof typeof vm.errors) => errorText(vm.errors[field], t);

  return (
    <OnboardingScreen
      step={3}
      title={t('situation.title', { year })}
      formError={vm.formError}
      footer={
        <>
          <ChecklistCount />
          <Button label={t('common.continue')} loading={vm.saving} onPress={vm.submit} />
        </>
      }>
      <ChipGroup<Work>
        multiple
        label={t('situation.workQ', { year })}
        hint={t('situation.workHint')}
        options={WORK_OPTIONS.map((value) => ({ value, label: t(`work.${value}`) }))}
        value={vm.work}
        onToggle={vm.toggleWork}
        error={err('work')}
      />

      {vm.asksCommute ? (
        <Animated.View entering={FadeInDown.duration(220)}>
          <ChipGroup<Commute>
            label={t('situation.commuteQ')}
            options={COMMUTE_OPTIONS.map((value) => ({ value, label: t(`commute.${value}`) }))}
            value={vm.commute}
            onChange={vm.setCommute}
            error={err('commute')}
          />
        </Animated.View>
      ) : null}

      <ChipGroup<Housing>
        label={t('situation.housingQ')}
        options={HOUSING_OPTIONS.map((value) => ({ value, label: t(`housing.${value}`) }))}
        value={vm.housing}
        onChange={vm.setHousing}
        error={err('housing')}
      />

      {vm.asksOwner ? (
        <Animated.View entering={FadeInDown.duration(220)} style={styles.list}>
          <AppText style={fieldLabelStyle}>{t('situation.ownerQ')}</AppText>
          {OWNER_OPTIONS.map((option) => (
            <CheckRow
              key={option}
              title={t(`owner.${option}`)}
              checked={vm.owner[option]}
              onToggle={() => vm.toggleOwner(option)}
            />
          ))}
        </Animated.View>
      ) : null}

      <View style={styles.list}>
        <ChipGroup<Finance>
          multiple
          size="sm"
          label={t('situation.financesQ', { year })}
          hint={t('situation.financesHint')}
          options={FINANCE_OPTIONS.map((value) => ({ value, label: t(`finance.${value}`) }))}
          value={vm.finances}
          onToggle={vm.toggleFinance}
        />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
});
