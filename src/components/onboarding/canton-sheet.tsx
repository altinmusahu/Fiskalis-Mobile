import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Sheet } from '@/components/ui/sheet';
import { useI18n } from '@/i18n';
import { CANTONS } from '@/lib/cantons';
import { colors, radius } from '@/theme';

type Props = {
  visible: boolean;
  value: string | null;
  onSelect: (canton: string) => void;
  onClose: () => void;
};

export function CantonSheet({ visible, value, onSelect, onClose }: Props) {
  const { t } = useI18n();
  return (
    <Sheet visible={visible} onClose={onClose} title={t('dossier.cantonPlaceholder')}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {CANTONS.map((canton) => {
          const selected = canton === value;
          return (
            <PressableScale
              key={canton}
              haptic
              scaleTo={0.98}
              onPress={() => {
                onSelect(canton);
                onClose();
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[styles.row, selected && styles.rowSelected]}>
              <AppText variant="bodyMedium" style={styles.label}>
                {canton}
              </AppText>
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
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  rowSelected: { backgroundColor: colors.surface },
  label: { flex: 1, fontSize: 16 },
});
