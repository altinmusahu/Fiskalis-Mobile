import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors } from '@/theme';

type Props = {
  /** 0 → 1 */
  value: number;
  color?: string;
  trackColor?: string;
  height?: number;
};

/** Progress bar that animates to its value on mount and on change. */
export function ProgressBar({ value, color = colors.green, trackColor = colors.track, height = 8 }: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(
      withTiming(Math.min(1, Math.max(0, value)), {
        duration: 700,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [progress, value]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={[styles.track, { height, borderRadius: height / 2, backgroundColor: trackColor }]}>
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: color }, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
});
