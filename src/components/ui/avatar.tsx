import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

type Props = {
  emoji: string;
  backgroundColor: string;
  size?: number;
  /** Colored ring around the avatar. */
  ringColor?: string;
  online?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Placeholder avatar (emoji on a colored circle) until real photos exist. */
export function Avatar({ emoji, backgroundColor, size = 44, ringColor, online, style }: Props) {
  const ring = ringColor ? 2 : 0;
  const dot = Math.max(10, size * 0.28);

  return (
    <View style={[{ width: size, height: size }, style]}>
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor,
            borderWidth: ring,
            borderColor: ringColor,
          },
        ]}>
        <Text style={{ fontSize: size * 0.58, lineHeight: size * 0.75 }}>{emoji}</Text>
      </View>
      {online ? (
        <View
          style={[
            styles.dot,
            { width: dot, height: dot, borderRadius: dot / 2, right: -1, bottom: -1 },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  dot: {
    position: 'absolute',
    backgroundColor: colors.online,
    borderWidth: 2,
    borderColor: colors.surface,
  },
});
