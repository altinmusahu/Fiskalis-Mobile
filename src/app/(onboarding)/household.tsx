import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import { ChecklistCount } from '@/components/onboarding/checklist-count';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { ChildSheet, DateField, SpouseSheet } from '@/components/onboarding/person-sheet';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { FieldError } from '@/components/ui/field-error';
import { InitialsAvatar } from '@/components/ui/initials-avatar';
import { PressableScale } from '@/components/ui/pressable-scale';
import { TextField, fieldLabelStyle } from '@/components/ui/text-field';
import { useI18n } from '@/i18n';
import { errorText } from '@/lib/validation';
import { colors, fonts, radius } from '@/theme';
import type { CivilStatus, LivesAlone } from '@/types/api';
import {
  NAME_MAX,
  newChildKey,
  useHouseholdStepViewModel,
  type ChildForm,
  type SpouseForm,
} from '@/viewmodels/onboarding/use-household-step-view-model';

const CIVIL_STATUSES: CivilStatus[] = ['single', 'married', 'separated', 'widowed', 'cohabiting'];
const LIVES_ALONE: LivesAlone[] = ['alone', 'couple'];
const EMPTY_SPOUSE: SpouseForm = { firstName: '', lastName: '', birth: '', work: null };

/** Step 2: you, civil status, spouse (when married), children. */
export default function HouseholdStep() {
  const { t } = useI18n();
  const vm = useHouseholdStepViewModel();
  const [editingSpouse, setEditingSpouse] = useState<SpouseForm | null>(null);
  const [editingChild, setEditingChild] = useState<{ child: ChildForm; isNew: boolean } | null>(null);
  const err = (field: keyof typeof vm.errors) => errorText(vm.errors[field], t);

  const openNewChild = () =>
    setEditingChild({
      isNew: true,
      child: { key: newChildKey(), firstName: '', birth: '', school: null, custody: null },
    });

  return (
    <OnboardingScreen
      step={2}
      title={t('household.title')}
      formError={vm.formError}
      footer={
        <>
          <ChecklistCount />
          <Button label={t('common.continue')} loading={vm.saving} onPress={vm.submit} />
        </>
      }>
      {/* You */}
      <View style={styles.section}>
        <AppText style={fieldLabelStyle}>{t('household.you')}</AppText>
        <View style={styles.row}>
          <TextField
            label={t('person.firstName')}
            value={vm.self.firstName}
            onChangeText={(v) => vm.setSelfField('firstName', v)}
            error={err('self.firstName')}
            autoCapitalize="words"
            textContentType="givenName"
            autoComplete="name-given"
            maxLength={NAME_MAX}
            containerStyle={styles.flex}
          />
          <TextField
            label={t('person.lastName')}
            value={vm.self.lastName}
            onChangeText={(v) => vm.setSelfField('lastName', v)}
            error={err('self.lastName')}
            autoCapitalize="words"
            textContentType="familyName"
            autoComplete="name-family"
            maxLength={NAME_MAX}
            containerStyle={styles.flex}
          />
        </View>
        <DateField
          value={vm.self.birth}
          onChange={(v) => vm.setSelfField('birth', v)}
          error={err('self.dateOfBirth')}
        />
        <FieldError message={err('self')} />
      </View>

      <ChipGroup<CivilStatus>
        label={t('household.civil')}
        options={CIVIL_STATUSES.map((value) => ({ value, label: t(`civil.${value}`) }))}
        value={vm.civilStatus}
        onChange={vm.setCivilStatus}
        error={err('civilStatus')}
      />

      {/* Spouse — only for "Married or registered partnership" */}
      {vm.married ? (
        <Animated.View entering={FadeInDown.duration(220)} style={styles.section}>
          <AppText style={fieldLabelStyle}>{t('household.spouse')}</AppText>
          {vm.spouse ? (
            <PersonCard
              name={`${vm.spouse.firstName} ${vm.spouse.lastName}`}
              firstName={vm.spouse.firstName}
              lastName={vm.spouse.lastName}
              meta={[
                t('household.born', { date: vm.spouse.birth }),
                vm.spouse.work ? t(`work.${vm.spouse.work}`) : null,
              ]}
              color={colors.softBlue}
              missing={!vm.spouse.work}
              onPress={() => setEditingSpouse(vm.spouse)}
            />
          ) : (
            <AddButton label={t('household.addSpouse')} onPress={() => setEditingSpouse(EMPTY_SPOUSE)} />
          )}
          <FieldError message={err('spouse')} />
        </Animated.View>
      ) : null}

      {/* Children */}
      <View style={styles.section}>
        <AppText style={fieldLabelStyle}>{t('household.children')}</AppText>
        {vm.children.map((child) => (
          <Animated.View
            key={child.key}
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            layout={LinearTransition.duration(220)}>
            <PersonCard
              name={child.firstName}
              firstName={child.firstName}
              lastName={vm.self.lastName}
              meta={[
                t('household.born', { date: child.birth }),
                child.school ? t('school.label', { value: t(`school.${child.school}`) }) : null,
                child.custody ? t('custody.label', { value: t(`custody.${child.custody}`) }) : null,
              ]}
              color={colors.yellow}
              missing={!child.school || !child.custody}
              onPress={() => setEditingChild({ child, isNew: false })}
            />
          </Animated.View>
        ))}
        {vm.canAddChild ? (
          <AddButton label={t('household.addChild')} onPress={openNewChild} />
        ) : (
          <AppText variant="caption">{t('household.maxChildren')}</AppText>
        )}
        <FieldError message={err('children')} />
      </View>

      {/* Alone or as a couple — with children, when not married */}
      {vm.asksLivesAlone ? (
        <Animated.View entering={FadeInDown.duration(220)}>
          <ChipGroup<LivesAlone>
            label={t('household.livesAloneQ')}
            options={LIVES_ALONE.map((value) => ({ value, label: t(`household.livesAlone.${value}`) }))}
            value={vm.livesAlone}
            onChange={vm.setLivesAlone}
            error={err('livesAlone')}
          />
        </Animated.View>
      ) : null}

      <SpouseSheet
        spouse={editingSpouse}
        onSave={vm.setSpouse}
        onRemove={vm.spouse ? () => vm.setSpouse(null) : undefined}
        onClose={() => setEditingSpouse(null)}
      />
      <ChildSheet
        child={editingChild?.child ?? null}
        isNew={editingChild?.isNew ?? false}
        onSave={vm.saveChild}
        onRemove={vm.removeChild}
        onClose={() => setEditingChild(null)}
      />
    </OnboardingScreen>
  );
}

function PersonCard({
  name,
  firstName,
  lastName,
  meta,
  color,
  missing,
  onPress,
}: {
  name: string;
  firstName: string;
  lastName: string;
  meta: (string | null)[];
  color: string;
  /** Some required detail is still missing (e.g. after resuming). */
  missing?: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();
  return (
    <PressableScale
      scaleTo={0.98}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint={t('common.edit')}
      style={[styles.card, missing && styles.cardMissing]}>
      <InitialsAvatar firstName={firstName} lastName={lastName} backgroundColor={color} />
      <View style={styles.flex}>
        <AppText style={styles.name}>{name}</AppText>
        <AppText variant="caption" style={styles.meta}>
          {meta.filter(Boolean).join(' · ')}
        </AppText>
      </View>
      <AppText style={styles.edit}>{t('common.edit')}</AppText>
    </PressableScale>
  );
}

function AddButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale haptic scaleTo={0.98} onPress={onPress} accessibilityRole="button" style={styles.add}>
      <Ionicons name="add-circle-outline" size={22} color={colors.navy} />
      <AppText style={styles.addText}>{label}</AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
    padding: 16,
  },
  cardMissing: { borderColor: colors.error },
  name: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, color: colors.navyText },
  meta: { fontSize: 14 },
  edit: { fontFamily: fonts.semibold, fontSize: 14, color: colors.navyText, textDecorationLine: 'underline' },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 56,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.inputBorder,
  },
  addText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.navyText },
});
