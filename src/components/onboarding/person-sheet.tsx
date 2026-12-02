import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { Sheet } from '@/components/ui/sheet';
import { TextField } from '@/components/ui/text-field';
import { useI18n } from '@/i18n';
import { formatSwissDateInput } from '@/lib/date';
import { compactErrors, errorText, hasErrors, rules, type FieldErrors } from '@/lib/validation';
import type { Custody, School, SpouseWork } from '@/types/api';
import { NAME_MAX, type ChildForm, type SpouseForm } from '@/viewmodels/onboarding/use-household-step-view-model';

const SCHOOLS: School[] = ['preschool', 'compulsory', 'apprenticeship', 'higher', 'none'];
const CUSTODIES: Custody[] = ['me', 'shared', 'other'];
const SPOUSE_WORK: SpouseWork[] = ['employed', 'self_employed', 'retired', 'none'];

// Spouse ---------------------------------------------------------------------

type SpouseProps = {
  /** The spouse being edited, or a blank one. `null` hides the sheet. */
  spouse: SpouseForm | null;
  onSave: (spouse: SpouseForm) => void;
  onRemove?: () => void;
  onClose: () => void;
};

export function SpouseSheet({ spouse, ...rest }: SpouseProps) {
  const { t } = useI18n();
  return (
    <Sheet visible={spouse !== null} onClose={rest.onClose} title={t('person.addSpouse')}>
      {spouse ? <SpouseFormView spouse={spouse} {...rest} /> : null}
    </Sheet>
  );
}

function SpouseFormView({ spouse, onSave, onRemove, onClose }: SpouseProps & { spouse: SpouseForm }) {
  const { t } = useI18n();
  const [form, setForm] = useState(spouse);
  const [errors, setErrors] = useState<FieldErrors<keyof SpouseForm>>({});

  const update = (patch: Partial<SpouseForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };

  const save = () => {
    const next = compactErrors<keyof SpouseForm>({
      firstName: rules.text(form.firstName, NAME_MAX),
      lastName: rules.text(form.lastName, NAME_MAX),
      birth: rules.swissDate(form.birth),
      work: rules.chosen(form.work),
    });
    setErrors(next);
    if (hasErrors(next)) return;
    onSave({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim() });
    onClose();
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <TextField
          label={t('person.firstName')}
          value={form.firstName}
          onChangeText={(firstName) => update({ firstName })}
          error={errorText(errors.firstName, t)}
          autoCapitalize="words"
          autoFocus={!spouse.firstName}
          maxLength={NAME_MAX}
          containerStyle={styles.flex}
        />
        <TextField
          label={t('person.lastName')}
          value={form.lastName}
          onChangeText={(lastName) => update({ lastName })}
          error={errorText(errors.lastName, t)}
          autoCapitalize="words"
          maxLength={NAME_MAX}
          containerStyle={styles.flex}
        />
      </View>
      <DateField value={form.birth} onChange={(birth) => update({ birth })} error={errorText(errors.birth, t)} />
      <ChipGroup<SpouseWork>
        size="sm"
        label={t('person.work')}
        options={SPOUSE_WORK.map((value) => ({ value, label: t(`work.${value}`) }))}
        value={form.work}
        onChange={(work) => update({ work })}
        error={errorText(errors.work, t)}
      />
      <Button label={t('common.save')} onPress={save} />
      {onRemove ? (
        <Button
          variant="ghost"
          size="md"
          label={t('common.remove')}
          onPress={() => {
            onRemove();
            onClose();
          }}
        />
      ) : null}
    </ScrollView>
  );
}

// Child ----------------------------------------------------------------------

type ChildProps = {
  child: ChildForm | null;
  isNew: boolean;
  onSave: (child: ChildForm) => void;
  onRemove: (key: string) => void;
  onClose: () => void;
};

export function ChildSheet({ child, ...rest }: ChildProps) {
  const { t } = useI18n();
  return (
    <Sheet visible={child !== null} onClose={rest.onClose} title={rest.isNew ? t('person.addChild') : t('person.edit')}>
      {/* Keyed so the form resets each time a different child opens. */}
      {child ? <ChildFormView key={child.key} child={child} {...rest} /> : null}
    </Sheet>
  );
}

type ChildField = 'firstName' | 'birth' | 'school' | 'custody';

function ChildFormView({ child, isNew, onSave, onRemove, onClose }: ChildProps & { child: ChildForm }) {
  const { t } = useI18n();
  const [form, setForm] = useState(child);
  const [errors, setErrors] = useState<FieldErrors<ChildField>>({});

  const update = (patch: Partial<ChildForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };

  const save = () => {
    const next = compactErrors<ChildField>({
      firstName: rules.text(form.firstName, NAME_MAX),
      birth: rules.swissDate(form.birth),
      school: rules.chosen(form.school),
      custody: rules.chosen(form.custody),
    });
    setErrors(next);
    if (hasErrors(next)) return;
    onSave({ ...form, firstName: form.firstName.trim() });
    onClose();
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      {/* Children get the client's last name automatically. */}
      <TextField
        label={t('person.firstName')}
        value={form.firstName}
        onChangeText={(firstName) => update({ firstName })}
        error={errorText(errors.firstName, t)}
        autoCapitalize="words"
        autoFocus={isNew}
        maxLength={NAME_MAX}
      />
      <DateField value={form.birth} onChange={(birth) => update({ birth })} error={errorText(errors.birth, t)} />
      <ChipGroup<School>
        size="sm"
        label={t('person.school')}
        options={SCHOOLS.map((value) => ({ value, label: t(`school.${value}`) }))}
        value={form.school}
        onChange={(school) => update({ school })}
        error={errorText(errors.school, t)}
      />
      <ChipGroup<Custody>
        size="sm"
        label={t('person.custody')}
        options={CUSTODIES.map((value) => ({ value, label: t(`custody.${value}`) }))}
        value={form.custody}
        onChange={(custody) => update({ custody })}
        error={errorText(errors.custody, t)}
      />
      <Button label={t('common.save')} onPress={save} />
      {!isNew ? (
        <Button
          variant="ghost"
          size="md"
          label={t('common.remove')}
          onPress={() => {
            onRemove(form.key);
            onClose();
          }}
        />
      ) : null}
    </ScrollView>
  );
}

// Shared ---------------------------------------------------------------------

/** DD.MM.YYYY with the dots inserted while typing. */
export function DateField({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  const { t } = useI18n();
  return (
    <TextField
      label={t('person.birth')}
      value={value}
      onChangeText={(text) => onChange(formatSwissDateInput(text))}
      error={error}
      placeholder={t('person.birthPlaceholder')}
      keyboardType="number-pad"
      autoComplete="birthdate-full"
      maxLength={10}
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
});
