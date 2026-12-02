import { Ionicons } from '@expo/vector-icons';
import { Alert, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { LanguageSwitch } from '@/components/ui/language-switch';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { useI18n } from '@/i18n';
import { colors, fonts, radius, spacing } from '@/theme';
import { useAccountViewModel } from '@/viewmodels/settings/use-account-view-model';

const ROWS: { icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { icon: 'person-outline', label: 'Personal details' },
  { icon: 'folder-open-outline', label: 'Past dossiers' },
  { icon: 'notifications-outline', label: 'Notifications' },
  { icon: 'shield-checkmark-outline', label: 'Privacy & security' },
  { icon: 'help-circle-outline', label: 'Help' },
];

const comingSoon = (label: string) => Alert.alert(label, 'Coming soon (mock).');

export default function AccountScreen() {
  const { t } = useI18n();
  const vm = useAccountViewModel();

  return (
    <Screen>
      <AppText variant="title" style={styles.title}>
        Account
      </AppText>

      <Card style={styles.profile}>
        <View style={styles.initials}>
          <AppText style={styles.initialsText}>{vm.initials}</AppText>
        </View>
        <View style={styles.profileText}>
          <AppText variant="heading">{vm.name}</AppText>
          <AppText variant="caption">{vm.email}</AppText>
        </View>
      </Card>

      <Card style={styles.list}>
        <View style={[styles.row, styles.rowDivider]}>
          <Ionicons name="language-outline" size={22} color={colors.navy} />
          <AppText variant="bodyMedium" style={styles.rowLabel}>
            {t('common.language')}
          </AppText>
          <LanguageSwitch tone="cream" />
        </View>

        {vm.biometrics.available ? (
          <View style={[styles.row, styles.rowDivider]}>
            <Ionicons name="finger-print-outline" size={22} color={colors.navy} />
            <AppText variant="bodyMedium" style={styles.rowLabel}>
              {vm.biometrics.label}
            </AppText>
            <Switch
              value={vm.biometrics.enabled}
              onValueChange={(enabled) => {
                vm.biometrics.setEnabled(enabled);
              }}
              trackColor={{ false: colors.inputBorder, true: colors.navy }}
              ios_backgroundColor={colors.inputBorder}
              thumbColor={colors.surface}
              accessibilityLabel={vm.biometrics.label}
            />
          </View>
        ) : null}

        {ROWS.map((row, i) => (
          <PressableScale
            key={row.label}
            scaleTo={0.98}
            onPress={() => comingSoon(row.label)}
            accessibilityRole="button"
            style={[styles.row, i < ROWS.length - 1 && styles.rowDivider]}>
            <Ionicons name={row.icon} size={22} color={colors.navy} />
            <AppText variant="bodyMedium" style={styles.rowLabel}>
              {row.label}
            </AppText>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </PressableScale>
        ))}
      </Card>

      <PressableScale
        onPress={vm.signOut}
        disabled={vm.signingOut}
        accessibilityRole="button"
        style={styles.logout}>
        <AppText variant="bodyMedium" color={colors.accent}>
          Log out
        </AppText>
      </PressableScale>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 24 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  initials: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26, color: colors.onNavy },
  profileText: { flex: 1 },
  list: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 15 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowLabel: { flex: 1 },
  logout: { alignItems: 'center', paddingVertical: spacing.lg, borderRadius: radius.md },
});
