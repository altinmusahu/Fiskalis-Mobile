import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PericaAvatar } from '@/components/perica';
import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { Button } from '@/components/ui/button';
import { LanguageSwitch } from '@/components/ui/language-switch';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Sheet } from '@/components/ui/sheet';
import { TextField, fieldLabelStyle } from '@/components/ui/text-field';
import { useI18n } from '@/i18n';
import { COUNTRIES, formatNational, isValidNational, nationalDigits, type CountryCode } from '@/lib/phone';
import { useSession, type CodeChannel } from '@/state/session';
import { colors, fonts, radius, screenPadding } from '@/theme';

export default function PhoneScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const { requestCode } = useSession();

  const [countryCode, setCountryCode] = useState<CountryCode>('CH');
  const [digits, setDigits] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sending, setSending] = useState<CodeChannel | null>(null);

  const country = COUNTRIES.find((c) => c.code === countryCode)!;
  const valid = isValidNational(digits, countryCode);
  const formatted = formatNational(digits, countryCode);

  const send = async (channel: CodeChannel) => {
    if (!valid || sending) return;
    setSending(channel);
    try {
      await requestCode({
        phone: `${country.dial}${digits}`,
        displayPhone: `${country.dial} ${formatted}`,
        channel,
      });
      router.push('/verify');
    } finally {
      setSending(null);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}>
        <View style={styles.topBar}>
          <BackButton />
          <LanguageSwitch />
        </View>

        <Animated.View entering={FadeInDown.duration(400)} style={styles.bubbleRow}>
          <PericaAvatar size={66} />
          <View style={styles.bubble}>
            <AppText variant="body" style={styles.bubbleText}>
              {t('phone.bubble')}
            </AppText>
          </View>
        </Animated.View>

        <View style={styles.titleBlock}>
          <AppText variant="title" style={styles.title}>
            {t('phone.title')}
          </AppText>
          <AppText variant="body" color={colors.textSecondary} style={styles.subtitle}>
            {t('phone.subtitle')}
          </AppText>
        </View>

        <View style={styles.fieldBlock}>
          <AppText style={fieldLabelStyle}>{t('phone.label')}</AppText>
          <View style={styles.phoneRow}>
            <PressableScale
              haptic
              scaleTo={0.95}
              onPress={() => setPickerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`${t('phone.country')}: ${country.dial}`}
              style={styles.countryChip}>
              <AppText style={styles.flag}>{country.flag}</AppText>
              <AppText style={styles.dial}>{country.dial}</AppText>
            </PressableScale>
            <TextField
              value={formatted}
              onChangeText={(text) => setDigits(nationalDigits(text))}
              placeholder={countryCode === 'CH' ? '79 123 45 67' : ''}
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
              autoComplete="tel"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={() => send('sms')}
              accessibilityLabel={t('phone.label')}
              containerStyle={styles.flex}
              inputStyle={styles.phoneInput}
            />
          </View>
          <AppText variant="caption">{t('phone.hint')}</AppText>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          label={t('phone.sms')}
          icon="chatbox-outline"
          disabled={!valid}
          loading={sending === 'sms'}
          onPress={() => send('sms')}
        />
        <Button
          variant="ghost"
          size="md"
          label={t('phone.call')}
          icon="call-outline"
          disabled={!valid}
          loading={sending === 'call'}
          onPress={() => send('call')}
          style={!valid && styles.ghostDisabled}
        />
        <AppText variant="caption" style={styles.legal}>
          {t('phone.legal')}
        </AppText>
      </View>

      <Sheet visible={pickerOpen} onClose={() => setPickerOpen(false)} title={t('phone.country')}>
        {COUNTRIES.map((c) => (
          <PressableScale
            key={c.code}
            haptic
            scaleTo={0.98}
            onPress={() => {
              setCountryCode(c.code);
              setPickerOpen(false);
            }}
            style={[styles.countryRow, c.code === countryCode && styles.countryRowSelected]}>
            <AppText style={styles.flag}>{c.flag}</AppText>
            <AppText variant="bodyMedium" style={styles.flex}>
              {t(`country.${c.code}`)}
            </AppText>
            <AppText variant="caption">{c.dial}</AppText>
            {c.code === countryCode ? <Ionicons name="checkmark" size={20} color={colors.navy} /> : null}
          </PressableScale>
        ))}
      </Sheet>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: screenPadding, gap: 24, paddingBottom: 16 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bubbleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bubble: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderTopLeftRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  bubbleText: { fontSize: 15.5, lineHeight: 22 },
  titleBlock: { gap: 8 },
  title: { fontSize: 31, lineHeight: 37 },
  subtitle: { fontSize: 16, lineHeight: 24 },
  fieldBlock: { gap: 10 },
  phoneRow: { flexDirection: 'row', gap: 10 },
  countryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.surface,
  },
  flag: { fontSize: 20, lineHeight: 26 },
  dial: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, color: colors.navyText },
  phoneInput: { fontFamily: fonts.semibold, fontSize: 20, letterSpacing: 0.5 },
  footer: { paddingHorizontal: screenPadding, paddingTop: 8, gap: 4 },
  ghostDisabled: { backgroundColor: 'transparent' },
  legal: { textAlign: 'center', marginTop: 4 },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  countryRowSelected: { backgroundColor: colors.surface },
});
