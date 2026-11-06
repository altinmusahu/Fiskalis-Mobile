import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { PressableScale } from '@/components/ui/pressable-scale';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen } from '@/components/ui/screen';
import { useDossier } from '@/data/hooks';
import { documentProgress } from '@/lib/dossier';
import { colors, radius, spacing } from '@/theme';
import type { DocumentStatus, DossierDocument } from '@/types';

const STATUS_UI: Record<DocumentStatus, { icon: keyof typeof Ionicons.glyphMap; color: string; text: string }> = {
  received: { icon: 'checkmark-circle', color: colors.green, text: 'Received' },
  needs_attention: { icon: 'alert-circle', color: colors.accent, text: 'Needs attention' },
  missing: { icon: 'ellipse-outline', color: colors.textMuted, text: 'Missing' },
};

/** Documents that still need action first, received ones last. */
const ORDER: DocumentStatus[] = ['needs_attention', 'missing', 'received'];

export default function ChecklistScreen() {
  const dossier = useDossier();
  const progress = documentProgress(dossier);
  const sorted = [...dossier.documents].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="serif">Your checklist</AppText>
        <AppText variant="title">
          {progress.received} of {progress.total} in.
        </AppText>
      </View>

      <ProgressBar value={progress.received / progress.total} height={10} />

      <Card style={styles.list}>
        {sorted.map((doc, i) => (
          <DocumentRow key={doc.id} doc={doc} last={i === sorted.length - 1} />
        ))}
      </Card>
    </Screen>
  );
}

function DocumentRow({ doc, last }: { doc: DossierDocument; last: boolean }) {
  const ui = STATUS_UI[doc.status];
  const actionable = doc.status !== 'received';

  return (
    <PressableScale
      disabled={!actionable}
      scaleTo={0.98}
      haptic
      onPress={() => router.push('/scan')}
      accessibilityRole={actionable ? 'button' : undefined}
      accessibilityLabel={`${doc.title}, ${ui.text}`}
      style={[styles.row, !last && styles.rowDivider]}>
      <Ionicons name={ui.icon} size={24} color={ui.color} />
      <View style={styles.rowText}>
        <AppText variant="bodyMedium">{doc.title}</AppText>
        <AppText variant="caption" color={doc.status === 'needs_attention' ? colors.accent : undefined}>
          {doc.note ?? `${doc.category} · ${ui.text}`}
        </AppText>
      </View>
      {actionable ? (
        <View style={styles.scanChip}>
          <Ionicons name="camera-outline" size={16} color={colors.navy} />
        </View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: 24 },
  list: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 14 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowText: { flex: 1 },
  scanChip: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
