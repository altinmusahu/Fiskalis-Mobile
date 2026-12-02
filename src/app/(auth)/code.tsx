import { Redirect } from 'expo-router';
import { useRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field-error';
import { useI18n } from '@/i18n';
import { colors, fonts, radius, screenPadding } from '@/theme';
import { CODE_LENGTH, useCodeViewModel } from '@/viewmodels/auth/use-code-view-model';

/** Screen B: "Check your e-mail" — the 6-digit code, auto-submitted at the 6th digit. */
export default function CodeScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const vm = useCodeViewModel();
  const input = useRef<TextInputInstance>(null);

  if (!vm.email) return <Redirect href="/email" />;

  const [before, after] = t('code.sent').split('{email}');

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}>
        <BackButton onPress={vm.useAnotherEmail} />

        <View style={styles.titleBlock}>
          <AppText variant="title" style={styles.title} accessibilityRole="header">
            {t('code.title')}
          </AppText>
          <AppText variant="body" color={colors.textSecondary} style={styles.subtitle}>
            {before}
            <AppText style={styles.bold}>{vm.email}</AppText>
            {after}
          </AppText>
        </View>

        {/* One real (invisible) input on top of 6 boxes, so iOS / Android one-time-code autofill works. */}
        <Pressable onPress={() => input.current?.focus()} style={styles.boxes} accessible={false}>
          {Array.from({ length: CODE_LENGTH }, (_, i) => {
            const active = i === vm.code.length && !vm.verifying;
            return (
              <View key={i} style={[styles.box, active && styles.boxActive, !!vm.errorMessage && styles.boxError]}>
                {vm.code[i] ? (
                  <Animated.Text entering={FadeIn.duration(120)} style={styles.boxDigit}>
                    {vm.code[i]}
                  </Animated.Text>
                ) : null}
              </View>
            );
          })}
          <TextInput
            ref={input}
            value={vm.code}
            onChangeText={vm.setCode}
            editable={!vm.verifying}
            autoFocus
            keyboardType="number-pad"
            inputMode="numeric"
            textContentType="oneTimeCode"
            autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
            maxLength={CODE_LENGTH + 2 /* autofill may paste "123 456" */}
            caretHidden
            selectionColor="transparent"
            accessibilityLabel={t('code.label')}
            style={styles.hiddenInput}
          />
        </Pressable>

        <View style={styles.statusRow}>
          {vm.verifying ? (
            <ActivityIndicator color={colors.navy} />
          ) : vm.errorMessage ? (
            <FieldError message={vm.errorMessage} />
          ) : vm.resent ? (
            <AppText variant="caption" color={colors.green}>
              {t('code.resent')}
            </AppText>
          ) : null}
        </View>

        <View style={styles.resendRow}>
          {vm.secondsLeft > 0 ? (
            <AppText variant="body" color={colors.textSecondary}>
              {t('code.resendIn', { s: vm.secondsLeft })}
            </AppText>
          ) : (
            <Button
              variant="outline"
              size="md"
              label={t('code.resend')}
              icon="refresh"
              disabled={!vm.canResend}
              loading={vm.resending}
              onPress={vm.resend}
            />
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          label={t('code.confirm')}
          disabled={vm.code.length !== CODE_LENGTH || vm.busy}
          loading={vm.verifying}
          onPress={vm.submit}
        />
        <Button variant="ghost" size="md" label={t('code.otherEmail')} disabled={vm.busy} onPress={vm.useAnotherEmail} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: screenPadding, gap: 22, paddingBottom: 16 },
  titleBlock: { gap: 6, marginTop: 8 },
  title: { fontSize: 31, lineHeight: 38 },
  subtitle: { fontSize: 16, lineHeight: 24 },
  bold: { fontFamily: fonts.bold, color: colors.navyText },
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
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    color: 'transparent',
    fontSize: 1,
    opacity: Platform.OS === 'web' ? 0 : 0.02,
  },
  statusRow: { minHeight: 24, justifyContent: 'center' },
  resendRow: { alignItems: 'flex-start' },
  footer: { paddingHorizontal: screenPadding, paddingTop: 8, gap: 4 },
});
