import { Alert, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { PressableScale } from '@/components/ui/pressable-scale';
import { ProgressBar } from '@/components/ui/progress-bar';
import { colors, fonts, radius, spacing } from '@/theme';

type Props = {
  received: number;
  total: number;
  advisorName: string;
};

export function HandoverCard({ received, total, advisorName }: Props) {
  const ready = received >= total;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="heading" style={styles.title}>
          Ready to hand over?
        </AppText>
        <AppText variant="caption">
          {received} of {total} received
        </AppText>
      </View>

      <ProgressBar value={total ? received / total : 0} />

      <PressableScale
        haptic={ready}
        disabled={!ready}
        accessibilityRole="button"
        accessibilityState={{ disabled: !ready }}
        onPress={() => Alert.alert('Submitted', `Your dossier was sent to ${advisorName}. (mock)`)}
        style={[styles.button, ready && styles.buttonReady]}>
        <AppText style={[styles.buttonText, ready && styles.buttonTextReady]}>
          {ready ? `Submit to ${advisorName}` : `Submit to ${advisorName} — once everything is in`}
        </AppText>
      </PressableScale>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14, paddingVertical: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 15 },
  button: {
    backgroundColor: colors.disabled,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonReady: { backgroundColor: colors.navy },
  buttonText: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.disabledText },
  buttonTextReady: { color: colors.onNavy },
});
