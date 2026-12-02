import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';

import { AppText } from './app-text';
import { Checkbox } from './checkbox';
import { FieldError } from './field-error';
import { PressableScale } from './pressable-scale';

type Props = {
  title: string;
  hint?: string;
  checked: boolean;
  onToggle: () => void;
  error?: string;
  /** Extra content on the right, e.g. a "Read" link. */
  accessory?: ReactNode;
};

/** A white card with a checkbox and a title. */
export function CheckRow({ title, hint, checked, onToggle, error, accessory }: Props) {
  return (
    <View style={styles.wrap}>
      <PressableScale
        haptic
        scaleTo={0.98}
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={title}
        style={[styles.card, !!error && styles.cardError]}>
        <Checkbox checked={checked} />
        <View style={styles.text}>
          <AppText style={styles.title}>{title}</AppText>
          {hint ? <AppText variant="caption">{hint}</AppText> : null}
        </View>
        {accessory}
      </PressableScale>
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: colors.surface,
  },
  cardError: { borderColor: colors.error },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: colors.navyText },
});
