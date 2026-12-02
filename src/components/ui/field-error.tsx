import { StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { colors } from '@/theme';

import { AppText } from './app-text';

/** Red inline message under a field or section. Renders nothing without a message. */
export function FieldError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <Animated.View entering={FadeIn.duration(160)}>
      <AppText variant="caption" color={colors.error} style={styles.text} accessibilityLiveRegion="polite">
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 13.5, lineHeight: 19 },
});
