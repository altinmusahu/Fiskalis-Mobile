import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { colors, fonts, radius } from '@/theme';

import { AppText } from './app-text';

type Props = TextInputProps & {
  label?: string;
  /** Rendered inside the field, left of the text. */
  left?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: TextInputProps['style'];
};

export function TextField({ label, left, containerStyle, inputStyle, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <AppText style={styles.label}>{label}</AppText> : null}
      <View style={[styles.field, focused && styles.fieldFocused]}>
        {left}
        <TextInput
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.navy}
          {...rest}
          accessibilityLabel={rest.accessibilityLabel ?? label}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, inputStyle]}
        />
      </View>
    </View>
  );
}

export const fieldLabelStyle = { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.navyText };

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: fieldLabelStyle,
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.surface,
  },
  fieldFocused: { borderColor: colors.navy, borderWidth: 1.5, paddingHorizontal: 15.5 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontFamily: fonts.regular,
    fontSize: 17,
    color: colors.navyText,
  },
});
