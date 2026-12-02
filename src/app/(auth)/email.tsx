import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PericaAvatar } from '@/components/perica';
import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { Button } from '@/components/ui/button';
import { LanguageSwitch } from '@/components/ui/language-switch';
import { TextField } from '@/components/ui/text-field';
import { useI18n } from '@/i18n';
import { colors, radius, screenPadding } from '@/theme';
import { useEmailViewModel } from '@/viewmodels/auth/use-email-view-model';

/** Screen A: "Sign in or sign up" — one e-mail step for new and returning clients. */
export default function EmailScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const vm = useEmailViewModel();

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
              {t('email.bubble')}
            </AppText>
          </View>
        </Animated.View>

        <View style={styles.titleBlock}>
          <AppText variant="title" style={styles.title} accessibilityRole="header">
            {t('email.title')}
          </AppText>
          <AppText variant="body" color={colors.textSecondary} style={styles.subtitle}>
            {t('email.subtitle')}
          </AppText>
        </View>

        <TextField
          label={t('email.label')}
          value={vm.email}
          onChangeText={vm.setEmail}
          error={vm.errorMessage ?? undefined}
          placeholder={t('email.placeholder')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          autoComplete="email"
          autoFocus
          returnKeyType="send"
          onSubmitEditing={vm.submit}
          editable={!vm.submitting}
          maxLength={254}
        />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          label={t('email.submit')}
          icon="mail-outline"
          disabled={!vm.canSubmit}
          loading={vm.submitting}
          onPress={vm.submit}
        />
      </View>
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
  footer: { paddingHorizontal: screenPadding, paddingTop: 8 },
});
