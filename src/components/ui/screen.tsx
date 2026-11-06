import { ScrollView, StyleSheet, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabBarSpace } from '@/components/navigation/tab-bar';
import { colors, screenPadding, spacing } from '@/theme';

/** Scrollable screen body that respects the notch and the floating tab bar. */
export function Screen({ contentContainerStyle, children, ...rest }: ScrollViewProps) {
  const insets = useSafeAreaInsets();
  const bottomSpace = useTabBarSpace();

  return (
    <ScrollView
      {...rest}
      style={styles.root}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.lg, paddingBottom: bottomSpace },
        contentContainerStyle,
      ]}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: screenPadding, gap: spacing.lg },
});
