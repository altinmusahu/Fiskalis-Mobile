import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useI18n } from '@/i18n';
import { useSession } from '@/state/session';
import { colors, fonts, radius, screenPadding } from '@/theme';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

type Status = 'idle' | 'checking' | 'error' | 'resent';

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const { pending, verifyCode, requestCode } = useSession();

  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const shake = useSharedValue(0);

  // Count down to "Resend code". Restarts whenever secondsLeft is reset.
  const counting = secondsLeft > 0;
  useEffect(() => {
    if (!counting) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [counting]);

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  const submit = async (value: string) => {
    setStatus('checking');
    const ok = await verifyCode(value);
    if (ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return; // The session guard moves us to onboarding / home.
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    shake.set(
      withSequence(
        withTiming(-10, { duration: 50 }),
        withRepeat(withTiming(10, { duration: 90 }), 4, true),
        withTiming(0, { duration: 50 })
      )
    );
    setStatus('error');
    setCode('');
  };

  const onKey = (key: (typeof KEYS)[number]) => {
    if (status === 'checking' || key === '') return;
    Haptics.selectionAsync();
    if (key === 'del') {
      setCode((c) => c.slice(0, -1));
      return;
    }
    if (code.length >= CODE_LENGTH) return;
    const next = code + key;
    setCode(next);
    if (status !== 'idle') setStatus('idle');
    if (next.length === CODE_LENGTH) submit(next);
  };

  const resend = async (channel: 'sms' | 'call') => {
    if (!pending) return;
    await requestCode({ phone: pending.phone, displayPhone: pending.displayPhone, channel });
    setSecondsLeft(RESEND_SECONDS);
    setStatus('resent');
    setCode('');
  };

  const sentKey = pending?.channel === 'call' ? 'verify.sentCall' : 'verify.sentSms';
  const [before, after] = t(sentKey).split('{phone}');
  const timer = `0:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.top}>
        <BackButton />

        <View style={styles.titleBlock}>
          <AppText variant="title" style={styles.title}>
            {t('verify.title')}
          </AppText>
          <AppText variant="body" color={colors.textSecondary} style={styles.subtitle}>
            {before}
            <AppText style={styles.bold}>{pending?.displayPhone ?? ''}</AppText>
            {after}{' '}
            <AppText style={styles.link} onPress={() => router.back()} accessibilityRole="link">
              {t('verify.change')}
            </AppText>
          </AppText>
        </View>

        <Animated.View
          style={[styles.boxes, shakeStyle]}
          accessible
          accessibilityLabel={`${t('verify.title')}: ${code.length}/${CODE_LENGTH}`}>
          {Array.from({ length: CODE_LENGTH }, (_, i) => {
            const active = i === code.length && status !== 'checking';
            return (
              <View
                key={i}
                style={[styles.box, active && styles.boxActive, status === 'error' && styles.boxError]}>
                {code[i] ? (
                  <Animated.Text entering={FadeIn.duration(120)} style={styles.boxDigit}>
                    {code[i]}
                  </Animated.Text>
                ) : null}
              </View>
            );
          })}
        </Animated.View>

        <View style={styles.resendRow}>
          {secondsLeft > 0 ? (
            <AppText variant="body" color={colors.textSecondary}>
              {t('verify.resendIn')} <AppText style={styles.bold}>{timer}</AppText>
            </AppText>
          ) : (
            <AppText style={styles.link} onPress={() => resend('sms')} accessibilityRole="link">
              {t('verify.resend')}
            </AppText>
          )}
          <Pressable onPress={() => resend('call')} hitSlop={8} style={styles.callRow} accessibilityRole="link">
            <Ionicons name="call-outline" size={17} color={colors.navy} />
            <AppText style={styles.link}>{t('verify.callInstead')}</AppText>
          </Pressable>
        </View>

        <View style={styles.statusRow}>
          {status === 'checking' ? (
            <View style={styles.checking}>
              <ActivityIndicator color={colors.navy} />
              <AppText variant="caption">{t('verify.checking')}</AppText>
            </View>
          ) : status === 'error' ? (
            <AppText variant="caption" color={colors.error}>
              {t('verify.wrong')}
            </AppText>
          ) : status === 'resent' ? (
            <AppText variant="caption" color={colors.green}>
              {t('verify.resent')}
            </AppText>
          ) : (
            <AppText variant="caption" color={colors.textMuted}>
              {t('verify.demo')}
            </AppText>
          )}
        </View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.keypad}>
          {KEYS.map((key, i) =>
            key === '' ? (
              <View key={`empty-${i}`} style={styles.keySlot} />
            ) : (
              <PressableScale
                key={key}
                scaleTo={0.93}
                onPress={() => onKey(key)}
                onLongPress={key === 'del' ? () => setCode('') : undefined}
                accessibilityRole="button"
                accessibilityLabel={key === 'del' ? 'Delete' : key}
                style={[styles.keySlot, key === 'del' ? styles.keyBare : styles.key]}>
                {key === 'del' ? (
                  <Ionicons name="backspace-outline" size={28} color={colors.navy} />
                ) : (
                  <AppText style={styles.keyText}>{key}</AppText>
                )}
              </PressableScale>
            )
          )}
        </View>
        <AppText variant="caption" style={styles.lockout}>
          {t('verify.lockout')}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: screenPadding,
    justifyContent: 'space-between',
  },
  top: { gap: 22 },
  titleBlock: { gap: 6, marginTop: 8 },
  title: { fontSize: 31, lineHeight: 38 },
  subtitle: { fontSize: 16, lineHeight: 24 },
  bold: { fontFamily: fonts.bold, color: colors.navyText },
  link: { fontFamily: fonts.semibold, color: colors.navyText, textDecorationLine: 'underline' },
  boxes: { flexDirection: 'row', gap: 9 },
  box: {
    flex: 1,
    aspectRatio: 0.85,
    maxHeight: 72,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { borderColor: colors.navy, borderWidth: 2 },
  boxError: { borderColor: colors.error },
  boxDigit: { fontFamily: fonts.bold, fontSize: 26, color: colors.navyText },
  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  callRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusRow: { minHeight: 24, justifyContent: 'center' },
  checking: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bottom: { gap: 16 },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, columnGap: '4%' },
  keySlot: { width: '30.66%', height: 60, alignItems: 'center', justifyContent: 'center' },
  key: { backgroundColor: colors.surface, borderRadius: 18 },
  keyBare: { borderRadius: 18 },
  keyText: { fontFamily: fonts.semibold, fontSize: 26, lineHeight: 34, color: colors.navyText },
  lockout: { textAlign: 'center' },
});
