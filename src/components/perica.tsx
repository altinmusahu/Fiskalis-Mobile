import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Avatar } from '@/components/ui/avatar';
import { AppText } from '@/components/ui/app-text';
import { useI18n, type TranslationKey } from '@/i18n';
import { colors, fonts, radius, shadow } from '@/theme';

/**
 * Perica, the advisor mascot. Rendered with an emoji for now — when the real
 * illustration exists, swap it here and every screen picks it up.
 */
const PERICA_EMOJI = '🧔🏻‍♂️';

export function PericaAvatar({ size = 64 }: { size?: number }) {
  return <Avatar emoji={PERICA_EMOJI} backgroundColor={colors.yellow} size={size} />;
}

const TAP_LINES: TranslationKey[] = ['welcome.tap1', 'welcome.tap2', 'welcome.tap3'];

/** Welcome-screen hero: speech bubble, floating papers, waving Perica. Tap him to talk. */
export function PericaHero() {
  const { t } = useI18n();
  const [taps, setTaps] = useState(0);

  const float = useSharedValue(0);
  const wiggle = useSharedValue(0);

  useEffect(() => {
    float.set(withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [float]);

  const pericaStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.get() * -8 }, { rotate: `${wiggle.get()}deg` }],
  }));
  const paperLeftStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.get() * 6 }, { rotate: '-14deg' }],
  }));
  const paperRightStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.get() * -5 }, { rotate: '11deg' }],
  }));

  const onTap = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    wiggle.set(
      withSequence(
        withTiming(-7, { duration: 90 }),
        withTiming(7, { duration: 120 }),
        withTiming(-4, { duration: 110 }),
        withTiming(0, { duration: 100 })
      )
    );
    setTaps((n) => n + 1);
  };

  const line = taps === 0 ? t('welcome.bubble') : t(TAP_LINES[(taps - 1) % TAP_LINES.length]);

  return (
    <View style={styles.hero}>
      {/* Entering and floating animations live on separate views so their transforms don't clash. */}
      <Animated.View entering={FadeInDown.duration(500).delay(150)} style={styles.paperLeft}>
        <Animated.View style={[styles.paper, { backgroundColor: '#F4EFE6' }, paperLeftStyle]}>
          <PaperLines color="#D8D1C4" />
          <AppText style={styles.paperLabel}>{t('welcome.paper1')}</AppText>
        </Animated.View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(500).delay(250)} style={styles.paperRight}>
        <Animated.View style={[styles.paper, { backgroundColor: colors.yellow }, paperRightStyle]}>
          <PaperLines color="#E5AE2E" />
          <AppText style={styles.paperLabel}>{t('welcome.paper2')}</AppText>
        </Animated.View>
      </Animated.View>

      <Pressable
        onPress={onTap}
        accessibilityRole="button"
        accessibilityLabel={line}
        style={styles.pericaArea}>
        <Animated.View entering={FadeIn.duration(600).delay(100)} style={styles.circle}>
          <View style={styles.circleGlow} />
        </Animated.View>
        <Animated.View style={pericaStyle}>
          <Text style={styles.perica}>{PERICA_EMOJI}</Text>
          <Text style={styles.wave}>👋</Text>
        </Animated.View>
      </Pressable>

      <Animated.View entering={FadeInDown.duration(450)} style={styles.bubble} pointerEvents="none">
        <Animated.View key={taps} entering={FadeIn.duration(220)}>
          <AppText style={styles.bubbleText}>{line}</AppText>
        </Animated.View>
        {taps === 0 ? (
          <AppText variant="serif" style={styles.tapMe}>
            {t('welcome.tapMe')}
          </AppText>
        ) : null}
      </Animated.View>
    </View>
  );
}

function PaperLines({ color }: { color: string }) {
  return (
    <View style={styles.lines}>
      <View style={[styles.line, { backgroundColor: color, width: '80%' }]} />
      <View style={[styles.line, { backgroundColor: color, width: '62%' }]} />
      <View style={[styles.line, { backgroundColor: color, width: '72%' }]} />
    </View>
  );
}

const CIRCLE = 230;

const styles = StyleSheet.create({
  hero: { height: 360, width: '100%' },
  bubble: {
    position: 'absolute',
    top: 0,
    left: 0,
    maxWidth: '68%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: 18,
    paddingVertical: 14,
    ...shadow(2),
  },
  bubbleText: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: colors.navyText },
  tapMe: { fontSize: 17, lineHeight: 22, color: colors.textSecondary, marginTop: 2 },
  paper: {
    width: 140,
    height: 175,
    borderRadius: 6,
    padding: 16,
    justifyContent: 'space-between',
    ...shadow(2),
  },
  paperLeft: { position: 'absolute', left: 12, top: 70 },
  paperRight: { position: 'absolute', right: 8, top: 60 },
  paperLabel: { fontFamily: fonts.semibold, fontSize: 12.5, lineHeight: 16, color: colors.navyText },
  lines: { gap: 7 },
  line: { height: 6, borderRadius: 3 },
  pericaArea: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    width: CIRCLE,
    height: CIRCLE + 20,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  circle: {
    position: 'absolute',
    bottom: 10,
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    backgroundColor: colors.yellow,
    overflow: 'hidden',
  },
  circleGlow: {
    position: 'absolute',
    right: -CIRCLE * 0.35,
    top: CIRCLE * 0.1,
    width: CIRCLE * 0.8,
    height: CIRCLE * 0.8,
    borderRadius: CIRCLE * 0.4,
    backgroundColor: '#F2708A',
    opacity: 0.55,
  },
  perica: { fontSize: 150, lineHeight: 190, textAlign: 'center' },
  wave: { position: 'absolute', right: -14, top: 40, fontSize: 44, lineHeight: 54 },
});
