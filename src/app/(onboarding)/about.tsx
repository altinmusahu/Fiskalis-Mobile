import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { PericaAvatar } from '@/components/perica';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useI18n } from '@/i18n';
import { estimateDocumentCount } from '@/lib/checklist';
import { getAdults, useOnboarding } from '@/state/onboarding';
import { colors, fonts, radius } from '@/theme';
import type { AdultActivity, Commute, Housing, OnboardingDraft, Work } from '@/types/onboarding';

const HOME_TAB = 'home';
const NEEDS_COMMUTE: Work[] = ['employed', 'selfEmployed'];

function isAdultComplete(a: AdultActivity | undefined) {
  if (!a?.work) return false;
  return !NEEDS_COMMUTE.includes(a.work) || !!a.commute;
}

function isHomeComplete(d: OnboardingDraft) {
  return d.housing !== null && d.pillar3a !== null && d.investments !== null;
}

export default function AboutStep() {
  const { t } = useI18n();
  const { draft, update } = useOnboarding();
  const adults = getAdults(draft);
  const [tab, setTab] = useState(adults[0]?.id ?? HOME_TAB);
  const year = draft.taxYear;
  const docCount = estimateDocumentCount(draft);

  const segments = [
    ...adults.map((a) => ({ key: a.id, label: a.firstName })),
    { key: HOME_TAB, label: t('about.homeMoney') },
  ];

  const setActivity = (id: string, patch: Partial<AdultActivity>) =>
    update({
      activity: { ...draft.activity, [id]: { ...(draft.activity[id] ?? { work: null, commute: null }), ...patch } },
    });

  const yesNo = [
    { value: 'yes' as const, label: t('common.yes') },
    { value: 'no' as const, label: t('common.no') },
  ];
  const toYesNo = (v: boolean | null) => (v === null ? null : v ? 'yes' : 'no');

  const onContinue = () => {
    const incomplete =
      adults.find((a) => !isAdultComplete(draft.activity[a.id]))?.id ?? (isHomeComplete(draft) ? null : HOME_TAB);
    if (incomplete) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setTab(incomplete);
      return;
    }
    router.push('/paperwork');
  };

  const adult = adults.find((a) => a.id === tab);
  const activity = adult ? draft.activity[adult.id] : undefined;
  const isSelf = adult?.role === 'self';

  return (
    <OnboardingScreen
      step={3}
      title={t('about.title', { year })}
      footer={
        <>
          <View style={styles.checklist}>
            <PericaAvatar size={52} />
            <AppText variant="body" style={styles.flex}>
              {t('about.checklist')}{' '}
              <Animated.Text key={docCount} entering={ZoomIn.duration(220)} style={styles.count}>
                {t('about.documents', { count: docCount })}
              </Animated.Text>
            </AppText>
          </View>
          <Button label={t('common.continue')} onPress={onContinue} />
        </>
      }>
      <SegmentedControl segments={segments} selectedKey={tab} onChange={setTab} />

      {adult ? (
        <Animated.View key={adult.id} entering={FadeIn.duration(200)} style={styles.section}>
          <ChipGroup<Work>
            label={isSelf ? t('about.workSelf', { year }) : t('about.workOther', { name: adult.firstName, year })}
            options={[
              { value: 'employed', label: t('work.employed') },
              { value: 'selfEmployed', label: t('work.selfEmployed') },
              { value: 'retired', label: t('work.retired') },
              { value: 'benefits', label: t('work.benefits') },
              { value: 'none', label: t('work.none') },
            ]}
            value={activity?.work ?? null}
            onChange={(work) => setActivity(adult.id, { work })}
          />
          {activity?.work && NEEDS_COMMUTE.includes(activity.work) ? (
            <Animated.View entering={FadeInDown.duration(220)}>
              <ChipGroup<Commute>
                label={isSelf ? t('about.commuteSelf') : t('about.commuteOther', { name: adult.firstName })}
                options={[
                  { value: 'public', label: t('commute.public') },
                  { value: 'car', label: t('commute.car') },
                  { value: 'active', label: t('commute.active') },
                ]}
                value={activity.commute}
                onChange={(commute) => setActivity(adult.id, { commute })}
              />
            </Animated.View>
          ) : null}
        </Animated.View>
      ) : (
        <Animated.View key={HOME_TAB} entering={FadeIn.duration(200)} style={styles.section}>
          <ChipGroup<Housing>
            label={t('about.housingQ')}
            options={[
              { value: 'rent', label: t('housing.rent') },
              { value: 'own', label: t('housing.own') },
            ]}
            value={draft.housing}
            onChange={(housing) => update({ housing })}
          />
          <ChipGroup
            label={t('about.pillar3aQ')}
            options={yesNo}
            value={toYesNo(draft.pillar3a)}
            onChange={(v) => update({ pillar3a: v === 'yes' })}
          />
          <ChipGroup
            label={t('about.investQ')}
            options={yesNo}
            value={toYesNo(draft.investments)}
            onChange={(v) => update({ investments: v === 'yes' })}
          />
        </Animated.View>
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { gap: 24 },
  checklist: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  count: { fontFamily: fonts.bold, color: colors.navyText },
});
