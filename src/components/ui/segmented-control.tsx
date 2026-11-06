import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { colors, fonts, radius, shadow } from '@/theme';

import { AppText } from './app-text';
import { PressableScale } from './pressable-scale';

type Props = {
  segments: { key: string; label: string }[];
  selectedKey: string;
  onChange: (key: string) => void;
};

const PAD = 4;
const SPRING = { damping: 20, stiffness: 260, mass: 0.7 };

/** Tabs with a sliding white indicator. */
export function SegmentedControl({ segments, selectedKey, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const index = Math.max(0, segments.findIndex((s) => s.key === selectedKey));
  const segmentWidth = width > 0 ? (width - PAD * 2) / segments.length : 0;

  const indicatorStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: withSpring(index * segmentWidth, SPRING) }],
  }));

  return (
    <View
      style={styles.track}
      accessibilityRole="tablist"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 ? <Animated.View style={[styles.indicator, indicatorStyle]} /> : null}
      {segments.map((s) => {
        const selected = s.key === selectedKey;
        return (
          <PressableScale
            key={s.key}
            haptic
            scaleTo={0.96}
            onPress={() => onChange(s.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={styles.segment}>
            <AppText
              numberOfLines={2}
              style={styles.text}
              color={selected ? colors.navyText : colors.textSecondary}>
              {s.label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: PAD,
    borderRadius: radius.lg,
    backgroundColor: colors.segmentTrack,
  },
  indicator: {
    position: 'absolute',
    top: PAD,
    bottom: PAD,
    left: PAD,
    borderRadius: 16,
    backgroundColor: colors.surface,
    ...shadow(1),
  },
  segment: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  text: { fontFamily: fonts.semibold, fontSize: 14.5, lineHeight: 20, textAlign: 'center' },
});
