import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Alert, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { InitialsAvatar } from '@/components/ui/initials-avatar';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useI18n } from '@/i18n';
import { getAdults, useOnboarding } from '@/state/onboarding';
import { useSession } from '@/state/session';
import { colors, fonts, radius } from '@/theme';
import type { OnboardingDraft } from '@/types/onboarding';

const TERMS_VERSION = '2025.1';

type ConsentKey = keyof OnboardingDraft['consents'];

export default function PaperworkStep() {
  const { t } = useI18n();
  const { draft, update } = useOnboarding();
  const { completeOnboarding } = useSession();
  const adults = getAdults(draft);
  const self = adults.find((a) => a.role === 'self');

  const ready = draft.consents.terms && draft.consents.privacy && !!self && draft.signatures[self.id] === 'signed';

  const toggle = (key: ConsentKey) => update({ consents: { ...draft.consents, [key]: !draft.consents[key] } });
  const setSignature = (id: string, state: 'signed' | 'linkSent') => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    update({ signatures: { ...draft.signatures, [id]: state } });
  };

  const sign = (id: string) =>
    Alert.alert(t('paperwork.signTitle'), t('paperwork.signBody', { year: draft.taxYear }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('paperwork.signConfirm'), onPress: () => setSignature(id, 'signed') },
    ]);

  const consents: { key: ConsentKey; title: string; hint: string }[] = [
    { key: 'terms', title: t('paperwork.terms'), hint: t('paperwork.termsHint', { version: TERMS_VERSION }) },
    { key: 'privacy', title: t('paperwork.privacy'), hint: t('paperwork.privacyHint') },
    { key: 'sms', title: t('paperwork.sms'), hint: t('paperwork.smsHint') },
  ];

  return (
    <OnboardingScreen
      step={4}
      title={t('paperwork.title')}
      subtitle={t('paperwork.subtitle')}
      footer={
        <Button
          label={ready ? t('paperwork.finish') : t('paperwork.blocked')}
          disabled={!ready}
          icon={ready ? 'arrow-forward' : undefined}
          iconPosition="right"
          onPress={completeOnboarding}
        />
      }>
      <View style={styles.list}>
        {consents.map((c) => (
          <PressableScale
            key={c.key}
            haptic
            scaleTo={0.98}
            onPress={() => toggle(c.key)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: draft.consents[c.key] }}
            style={styles.card}>
            <Checkbox checked={draft.consents[c.key]} />
            <View style={styles.flex}>
              <AppText style={styles.cardTitle}>{c.title}</AppText>
              <AppText variant="caption" style={styles.hint}>
                {c.hint}
              </AppText>
            </View>
          </PressableScale>
        ))}
      </View>

      <View style={[styles.card, styles.mandate]}>
        <AppText style={styles.cardTitle}>{t('paperwork.mandate')}</AppText>
        <AppText variant="caption" style={styles.hint}>
          {t('paperwork.mandateHint')}
        </AppText>

        <View style={styles.signers}>
          {adults.map((a) => {
            const isSelf = a.role === 'self';
            const state = draft.signatures[a.id];
            return (
              <View key={a.id} style={styles.signer}>
                <InitialsAvatar
                  firstName={a.firstName}
                  lastName={a.lastName}
                  size={46}
                  backgroundColor={isSelf ? colors.accent : colors.softBlue}
                />
                <AppText style={[styles.cardTitle, styles.flex]} numberOfLines={1}>
                  {isSelf ? t('paperwork.you', { name: a.firstName }) : a.firstName}
                </AppText>
                {state ? (
                  <Animated.View entering={FadeIn.duration(200)} style={styles.done}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.green} />
                    <AppText style={styles.doneText}>
                      {state === 'signed' ? t('paperwork.signed') : t('paperwork.linkSent')}
                    </AppText>
                  </Animated.View>
                ) : isSelf ? (
                  <Button size="sm" variant="accent" label={t('paperwork.signNow')} onPress={() => sign(a.id)} />
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    label={t('paperwork.sendLink')}
                    onPress={() => setSignature(a.id, 'linkSent')}
                  />
                )}
              </View>
            );
          })}
        </View>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  cardTitle: { fontFamily: fonts.semibold, fontSize: 16.5, lineHeight: 23, color: colors.navyText },
  hint: { fontSize: 14, lineHeight: 20 },
  mandate: { flexDirection: 'column', alignItems: 'stretch', gap: 4 },
  signers: { gap: 12, marginTop: 12 },
  signer: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  done: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  doneText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.green },
});
