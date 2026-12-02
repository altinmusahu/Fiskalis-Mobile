import { StyleSheet, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';

import { AppText } from './app-text';
import { FieldError } from './field-error';
import { PressableScale } from './pressable-scale';

export type ChipOption<T extends string> = { value: T; label: string };

type Common<T extends string> = {
  options: ChipOption<T>[];
  label?: string;
  hint?: string;
  error?: string;
  size?: 'md' | 'sm';
};

type Single<T extends string> = Common<T> & {
  multiple?: false;
  value: T | null;
  onChange: (value: T) => void;
};

/** Several values can be selected; `onToggle` flips one. */
type Multiple<T extends string> = Common<T> & {
  multiple: true;
  value: readonly T[];
  onToggle: (value: T) => void;
};

/** Pills that wrap onto multiple lines: single choice, or multiple with `multiple`. */
export function ChipGroup<T extends string>(props: Single<T> | Multiple<T>) {
  const { options, label, hint, error, size = 'md' } = props;
  const isSelected = (v: T) => (props.multiple ? props.value.includes(v) : props.value === v);
  const press = (v: T) => (props.multiple ? props.onToggle(v) : props.onChange(v));

  return (
    <View style={styles.wrap} accessibilityRole={props.multiple ? undefined : 'radiogroup'} accessibilityLabel={label}>
      {label ? <AppText style={styles.label}>{label}</AppText> : null}
      {hint ? <AppText variant="caption">{hint}</AppText> : null}
      <View style={styles.row}>
        {options.map((o) => {
          const selected = isSelected(o.value);
          return (
            <PressableScale
              key={o.value}
              haptic
              scaleTo={0.95}
              onPress={() => press(o.value)}
              accessibilityRole={props.multiple ? 'checkbox' : 'radio'}
              accessibilityState={{ checked: selected }}
              style={[
                styles.chip,
                size === 'sm' && styles.chipSm,
                selected && styles.chipSelected,
                !!error && !selected && styles.chipError,
              ]}>
              <AppText
                style={[styles.text, size === 'sm' && styles.textSm]}
                color={selected ? colors.onNavy : colors.navyText}>
                {o.label}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
      <FieldError message={error} />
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
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: colors.surface,
  },
  chipSm: { paddingHorizontal: 14, paddingVertical: 8 },
  chipSelected: { backgroundColor: colors.navy },
  chipError: { borderColor: colors.error },
  text: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 },
  textSm: { fontSize: 13.5, lineHeight: 19 },
});
