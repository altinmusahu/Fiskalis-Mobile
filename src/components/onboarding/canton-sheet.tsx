import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Sheet } from '@/components/ui/sheet';
import { useI18n } from '@/i18n';
import { sortedCantons, type CantonCode } from '@/lib/cantons';
import { colors, radius } from '@/theme';

type Props = {
  visible: boolean;
  value: CantonCode | null;
  onSelect: (canton: CantonCode) => void;
  onClose: () => void;
};

/** The 26 cantons, sorted by their name in the current language. */
export function CantonSheet({ visible, value, onSelect, onClose }: Props) {
  const { t, language } = useI18n();
  const cantons = sortedCantons(t, language);

  return (
    <Sheet visible={visible} onClose={onClose} title={t('dossier.cantonPlaceholder')}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {cantons.map(({ code, name }) => {
          const selected = code === value;
          return (
            <PressableScale
              key={code}
              haptic
              scaleTo={0.98}
              onPress={() => {
                onSelect(code);
                onClose();
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[styles.row, selected && styles.rowSelected]}>
              <AppText variant="bodyMedium" style={styles.label}>
                {name}
              </AppText>
              <AppText variant="caption">{code}</AppText>
              {selected ? <Ionicons name="checkmark" size={20} color={colors.navy} /> : null}
            </PressableScale>
          );
        })}
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  rowSelected: { backgroundColor: colors.surface },
  label: { flex: 1, fontSize: 16 },
});
