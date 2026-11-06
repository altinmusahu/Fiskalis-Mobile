import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts } from '@/theme';

type Variant = 'display' | 'title' | 'serif' | 'heading' | 'body' | 'bodyMedium' | 'caption' | 'label';

type Props = TextProps & {
  variant?: Variant;
  color?: string;
};

export function AppText({ variant = 'body', color, style, ...rest }: Props) {
  return <Text {...rest} style={[styles[variant], color ? { color } : null, style]} />;
}

const styles = StyleSheet.create({
  display: { fontFamily: fonts.bold, fontSize: 56, lineHeight: 62, color: colors.navyText },
  title: {
    fontFamily: fonts.bold,
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: colors.navyText,
  },
  serif: { fontFamily: fonts.serifItalic, fontSize: 26, lineHeight: 30, color: colors.navyText },
  heading: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: colors.navyText },
  body: { fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 22, color: colors.navyText },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 14.5, lineHeight: 22, color: colors.navyText },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  label: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14, color: colors.navyText },
});
