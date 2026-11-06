import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { LANGUAGES, useI18n } from '@/i18n';
import { colors, fonts, radius } from '@/theme';

import { AppText } from './app-text';
import { PressableScale } from './pressable-scale';

const ITEM = 50;
const PAD = 4;

/** FR / DE / EN pill with a sliding navy indicator. */
export function LanguageSwitch({ tone = 'light' }: { tone?: 'light' | 'cream' }) {
  const { language, setLanguage, t } = useI18n();
  const index = LANGUAGES.indexOf(language);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(index * ITEM, { damping: 20, stiffness: 260 }) }],
  }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t('common.language')}
      style={[styles.track, { backgroundColor: tone === 'cream' ? colors.background : colors.surface }]}>
      <Animated.View style={[styles.indicator, indicatorStyle]} />
      {LANGUAGES.map((lang) => {
        const selected = lang === language;
        return (
          <PressableScale
            key={lang}
            haptic
            scaleTo={0.92}
            onPress={() => setLanguage(lang)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={styles.item}>
            <AppText style={styles.text} color={selected ? colors.onNavy : colors.navyText}>
              {lang.toUpperCase()}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: PAD, borderRadius: radius.pill },
  indicator: {
    position: 'absolute',
    top: PAD,
    left: PAD,
    width: ITEM,
    bottom: PAD,
    borderRadius: radius.pill,
    backgroundColor: colors.navy,
  },
  item: { width: ITEM, height: 38, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
});
