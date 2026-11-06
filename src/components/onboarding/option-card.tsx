import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, radius } from '@/theme';

type Props = {
  title: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
};

/** Big selectable card (e.g. New client / Returning). */
export function OptionCard({ title, hint, selected, onPress }: Props) {
  return (
    <PressableScale
      haptic
      scaleTo={0.97}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      style={[styles.card, selected && styles.selected]}>
      <AppText style={styles.title} color={selected ? colors.onNavy : colors.navyText}>
        {title}
      </AppText>
      <AppText style={styles.hint} color={selected ? colors.onNavyMuted : colors.textSecondary}>
        {hint}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 4,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.navy },
  title: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24 },
  hint: { fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 19 },
});
