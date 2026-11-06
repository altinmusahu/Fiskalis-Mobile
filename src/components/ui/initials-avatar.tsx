import { StyleSheet, View } from 'react-native';

import { colors, fonts } from '@/theme';

import { AppText } from './app-text';

type Props = {
  firstName: string;
  lastName?: string;
  backgroundColor?: string;
  size?: number;
};

export function InitialsAvatar({ firstName, lastName = '', backgroundColor = colors.softBlue, size = 48 }: Props) {
  const initials = `${firstName.trim()[0] ?? ''}${lastName.trim()[0] ?? ''}`.toUpperCase() || '?';
  return (
    <View
      style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden>
      <AppText style={[styles.text, { fontSize: size * 0.32 }]}>{initials}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.semibold, color: colors.navyText },
});
