import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FieldError } from '@/components/ui/field-error';
import { ProgressBar } from '@/components/ui/progress-bar';
import { useI18n } from '@/i18n';
import { formatSwissDate } from '@/lib/date';
import { colors, spacing } from '@/theme';
import type { DossierStatus } from '@/types/api';

type Props = {
  status: DossierStatus;
  year: number;
  received: number;
  total: number;
  advisorName: string;
  submittedAt: string | null;
  canSubmit: boolean;
  submitting: boolean;
  submitError: string | null;
  onSubmit: () => void;
};

/** "Ready to hand over?" while drafting; afterwards, where the dossier stands. */
export function HandoverCard(props: Props) {
  const { t } = useI18n();
  const { status, advisorName } = props;

  if (status !== 'draft') {
    const text =
      status === 'submitted'
        ? t('handover.sent', { name: advisorName, date: formatSwissDate(props.submittedAt) })
        : status === 'in_progress'
          ? t('handover.inProgress', { name: advisorName })
          : status === 'completed'
            ? t('handover.completed', { year: props.year })
            : t('handover.cancelled');
    return (
      <Card style={styles.statusCard}>
        <Ionicons
          name={status === 'cancelled' ? 'close-circle' : 'checkmark-circle'}
          size={26}
          color={status === 'cancelled' ? colors.textMuted : colors.green}
        />
        <AppText variant="bodyMedium" style={styles.flex}>
          {text}
        </AppText>
      </Card>
    );
  }

  const { received, total } = props;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="heading" style={styles.title}>
          {t('handover.title')}
        </AppText>
        <AppText variant="caption">{t('handover.progress', { received, total })}</AppText>
      </View>

      <ProgressBar value={total ? received / total : 0} />

      <Button
        size="md"
        label={
          props.canSubmit
            ? t('handover.submit', { name: advisorName })
            : t('handover.submitBlocked', { name: advisorName })
        }
        disabled={!props.canSubmit}
        loading={props.submitting}
        onPress={props.onSubmit}
      />
      <FieldError message={props.submitError} />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: 14, paddingVertical: spacing.xl },
  statusCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 15, flex: 1 },
});
