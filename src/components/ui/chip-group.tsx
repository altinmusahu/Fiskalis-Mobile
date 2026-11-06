import { StyleSheet, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';

import { AppText } from './app-text';
import { PressableScale } from './pressable-scale';

export type ChipOption<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: ChipOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  label?: string;
  size?: 'md' | 'sm';
};

/** Single-choice pills that wrap onto multiple lines. */
export function ChipGroup<T extends string>({ options, value, onChange, label, size = 'md' }: Props<T>) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {label ? <AppText style={styles.label}>{label}</AppText> : null}
      <View style={styles.row}>
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <PressableScale
              key={o.value}
              haptic
              scaleTo={0.95}
              onPress={() => onChange(o.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[styles.chip, size === 'sm' && styles.chipSm, selected && styles.chipSelected]}>
              <AppText
                style={[styles.text, size === 'sm' && styles.textSm]}
                color={selected ? colors.onNavy : colors.navyText}>
                {o.label}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.navyText },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  chipSm: { paddingHorizontal: 14, paddingVertical: 8 },
  chipSelected: { backgroundColor: colors.navy },
  text: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 },
  textSm: { fontSize: 13.5, lineHeight: 19 },
});
