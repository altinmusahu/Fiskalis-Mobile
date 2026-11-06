import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius } from '@/theme';

import { AppText } from './app-text';
import { PressableScale } from './pressable-scale';

type Variant = 'primary' | 'accent' | 'outline' | 'ghost';
type Size = 'lg' | 'md' | 'sm';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const VARIANT = {
  primary: { bg: colors.navy, fg: colors.onNavy, border: 'transparent' },
  accent: { bg: colors.accent, fg: colors.navyText, border: 'transparent' },
  outline: { bg: colors.surface, fg: colors.navyText, border: colors.navy },
  ghost: { bg: 'transparent', fg: colors.navyText, border: 'transparent' },
} as const;

const SIZE = {
  lg: { height: 58, font: 17, icon: 21, radius: radius.lg, px: 20 },
  md: { height: 48, font: 15, icon: 18, radius: radius.md, px: 16 },
  sm: { height: 40, font: 14, icon: 16, radius: 12, px: 14 },
} as const;

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon,
  iconPosition = 'left',
  disabled = false,
  loading = false,
  style,
}: Props) {
  const v = VARIANT[variant];
  const s = SIZE[size];
  const inactive = disabled || loading;
  const fg = disabled ? colors.disabledText : v.fg;

  const iconEl = icon ? <Ionicons name={icon} size={s.icon} color={fg} /> : null;

  return (
    <PressableScale
      haptic={!inactive}
      disabled={inactive}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      accessibilityLabel={label}
      style={[
        styles.base,
        {
          minHeight: s.height,
          borderRadius: s.radius,
          paddingHorizontal: s.px,
          backgroundColor: disabled ? colors.disabled : v.bg,
          borderColor: disabled ? 'transparent' : v.border,
          borderWidth: variant === 'outline' ? 1.5 : 0,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.content}>
          {iconPosition === 'left' ? iconEl : null}
          <AppText style={[styles.label, { fontSize: s.font, color: fg }]}>{label}</AppText>
          {iconPosition === 'right' ? iconEl : null}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  content: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { fontFamily: fonts.semibold, lineHeight: 24, textAlign: 'center' },
});
