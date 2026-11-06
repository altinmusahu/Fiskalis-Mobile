import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { PersonSheet } from '@/components/onboarding/person-sheet';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { InitialsAvatar } from '@/components/ui/initials-avatar';
import { PressableScale } from '@/components/ui/pressable-scale';
import { fieldLabelStyle } from '@/components/ui/text-field';
import { useI18n } from '@/i18n';
import { isPartnered, useOnboarding } from '@/state/onboarding';
import { colors, fonts, radius } from '@/theme';
import type { CivilStatus, Person, PersonRole } from '@/types/onboarding';

const AVATAR_BG: Record<PersonRole, string> = {
  self: colors.accent,
  spouse: colors.softBlue,
  child: colors.yellow,
};

const newId = () => `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export default function HouseholdStep() {
  const { t } = useI18n();
  const { draft, update, upsertPerson, removePerson } = useOnboarding();
  const [editing, setEditing] = useState<{ person: Person; isNew: boolean } | null>(null);

  const partnered = isPartnered(draft.civilStatus);
  const spouse = draft.people.find((p) => p.role === 'spouse');
  const visiblePeople = draft.people.filter((p) => p.role !== 'spouse' || partnered);
  const partnerLabel = draft.civilStatus === 'married' ? t('role.spouse') : t('role.partner');
  const valid = !partnered || !!spouse;

  const statuses: { value: CivilStatus; label: string }[] = [
    { value: 'single', label: t('civil.single') },
    { value: 'married', label: t('civil.married') },
    { value: 'separated', label: t('civil.separated') },
    { value: 'widowed', label: t('civil.widowed') },
    { value: 'partnership', label: t('civil.partnership') },
  ];

  const roleLabel = (p: Person) =>
    p.role === 'self' ? t('role.self') : p.role === 'spouse' ? partnerLabel : t('role.child');

  const openNew = (role: 'spouse' | 'child') =>
    setEditing({
      isNew: true,
      person: {
        id: newId(),
        role,
        firstName: '',
        lastName: role === 'spouse' ? '' : (draft.people.find((p) => p.role === 'self')?.lastName ?? ''),
        birth: '',
        ...(role === 'child' ? { school: 'compulsory' as const, custody: 'withMe' as const } : null),
      },
    });

  return (
    <OnboardingScreen
      step={2}
      title={t('household.title')}
      footer={<Button label={t('common.continue')} disabled={!valid} onPress={() => router.push('/about')} />}>
      <ChipGroup
        label={t('household.civil')}
        options={statuses}
        value={draft.civilStatus}
        onChange={(civilStatus) => update({ civilStatus })}
      />

      <View style={styles.people}>
        <AppText style={fieldLabelStyle}>{t('household.people')}</AppText>

        {visiblePeople.map((p) => (
          <Animated.View
            key={p.id}
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            layout={LinearTransition.duration(220)}>
            <PressableScale
              scaleTo={0.98}
              onPress={() => setEditing({ person: p, isNew: false })}
              accessibilityRole="button"
              accessibilityHint={t('common.edit')}
              style={styles.card}>
              <View style={styles.cardRow}>
                <InitialsAvatar firstName={p.firstName} lastName={p.lastName} backgroundColor={AVATAR_BG[p.role]} />
                <View style={styles.flex}>
                  <AppText style={styles.name}>
                    {p.firstName} {p.role !== 'child' ? p.lastName : ''}
                  </AppText>
                  <AppText variant="caption" style={styles.meta}>
                    {roleLabel(p)} · {t('household.born', { date: p.birth })}
                  </AppText>
                </View>
                <AppText style={styles.edit}>{t('common.edit')}</AppText>
              </View>
              {p.role === 'child' ? (
                <View style={styles.tags}>
                  {p.school ? (
                    <Tag text={t('school.label', { value: t(`school.${p.school}`) })} />
                  ) : null}
                  {p.custody ? (
                    <Tag text={t('custody.label', { value: t(`custody.${p.custody}`) })} />
                  ) : null}
                </View>
              ) : null}
            </PressableScale>
          </Animated.View>
        ))}

        {partnered && !spouse ? (
          <AddButton
            label={draft.civilStatus === 'married' ? t('household.addSpouse') : t('household.addPartner')}
            onPress={() => openNew('spouse')}
          />
        ) : null}
        <AddButton label={t('household.addChild')} onPress={() => openNew('child')} />
      </View>

      <PersonSheet
        person={editing?.person ?? null}
        isNew={editing?.isNew ?? false}
        title={editing?.isNew ? (editing.person.role === 'child' ? t('person.addChild') : partnerLabel) : t('person.edit')}
        onSave={upsertPerson}
        onRemove={removePerson}
        onClose={() => setEditing(null)}
      />
    </OnboardingScreen>
  );
}

function Tag({ text }: { text: string }) {
  return (
    <View style={styles.tag}>
      <AppText style={styles.tagText}>{text}</AppText>
    </View>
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
  people: { gap: 12 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, gap: 12 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, color: colors.navyText },
  meta: { fontSize: 14 },
  edit: { fontFamily: fonts.semibold, fontSize: 14, color: colors.navyText, textDecorationLine: 'underline' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  tagText: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.navyText },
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
