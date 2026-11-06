import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PericaHero } from '@/components/perica';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { LanguageSwitch } from '@/components/ui/language-switch';
import { useI18n } from '@/i18n';
import { useSession, type SignInIntent } from '@/state/session';
import { colors, fonts, screenPadding } from '@/theme';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const { setIntent } = useSession();

  const start = (intent: SignInIntent) => {
    setIntent(intent);
    router.push('/phone');
  };

  return (
    <ScrollView
      style={styles.root}
      bounces={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 16) },
      ]}>
      <View style={styles.topBar}>
        <AppText style={styles.logo} accessibilityRole="header">
          fiskalis
        </AppText>
        <LanguageSwitch tone="cream" />
      </View>

      <View style={styles.heroWrap}>
        <PericaHero />
      </View>

      <Animated.View entering={FadeInDown.duration(500).delay(300)} style={styles.copy}>
        <AppText style={styles.title}>{t('welcome.title')}</AppText>
        <AppText variant="serif" style={styles.subtitle}>
          {t('welcome.subtitle')}
        </AppText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(400)} style={styles.actions}>
        <Button
          label={t('welcome.getStarted')}
          icon="arrow-forward"
          iconPosition="right"
          onPress={() => start('signup')}
        />
        <Button variant="ghost" label={t('welcome.haveAccount')} onPress={() => start('login')} />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.accent },
  content: { flexGrow: 1, paddingHorizontal: screenPadding },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logo: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 38, letterSpacing: -1, color: colors.navyText },
  heroWrap: { flex: 1, justifyContent: 'center', marginTop: 16, minHeight: 360 },
  copy: { marginTop: 20, gap: 8 },
  title: { fontFamily: fonts.bold, fontSize: 38, lineHeight: 42, letterSpacing: -1.2, color: colors.navyText },
  subtitle: { fontSize: 25, lineHeight: 30, color: colors.navyText },
  actions: { marginTop: 28, gap: 6 },
});
