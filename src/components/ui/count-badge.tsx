import { StyleSheet, View } from 'react-native';

import { colors, fonts } from '@/theme';

import { AppText } from './app-text';

export function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <View style={styles.badge} accessibilityLabel={`${count} unread`}>
      <AppText style={styles.text}>{count > 9 ? '9+' : count}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, color: colors.onNavy },
});
