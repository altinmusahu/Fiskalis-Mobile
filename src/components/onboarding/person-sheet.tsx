import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ChipGroup } from '@/components/ui/chip-group';
import { Sheet } from '@/components/ui/sheet';
import { TextField } from '@/components/ui/text-field';
import { useI18n } from '@/i18n';
import type { Custody, Person, School } from '@/types/onboarding';

type Props = {
  /** The person being edited, or a blank one being added. `null` hides the sheet. */
  person: Person | null;
  isNew: boolean;
  title: string;
  onSave: (person: Person) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
};

const BIRTH = /^(\d{2}\.\d{2}\.\d{4}|\d{4})$/;

export function PersonSheet({ person, ...rest }: Props) {
  return (
    <Sheet visible={person !== null} onClose={rest.onClose} title={rest.title}>
      {/* Keyed so the form resets each time a different person opens. */}
      {person ? <PersonForm key={person.id} person={person} {...rest} /> : null}
    </Sheet>
  );
}

function PersonForm({ person, isNew, onSave, onRemove, onClose }: Omit<Props, 'person' | 'title'> & { person: Person }) {
  const { t } = useI18n();
  const [form, setForm] = useState(person);
  const isChild = form.role === 'child';
  const valid = form.firstName.trim().length > 0 && BIRTH.test(form.birth.trim());

  const schools: { value: School; label: string }[] = [
    { value: 'preschool', label: t('school.preschool') },
    { value: 'compulsory', label: t('school.compulsory') },
    { value: 'post', label: t('school.post') },
    { value: 'none', label: t('school.none') },
  ];
  const custodies: { value: Custody; label: string }[] = [
    { value: 'withMe', label: t('custody.withMe') },
    { value: 'shared', label: t('custody.shared') },
    { value: 'other', label: t('custody.other') },
  ];

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <TextField
          label={t('person.firstName')}
          value={form.firstName}
          onChangeText={(firstName) => setForm({ ...form, firstName })}
          autoCapitalize="words"
          autoFocus={isNew}
          containerStyle={styles.flex}
        />
        <TextField
          label={t('person.lastName')}
          value={form.lastName}
          onChangeText={(lastName) => setForm({ ...form, lastName })}
          autoCapitalize="words"
          containerStyle={styles.flex}
        />
      </View>
      <TextField
        label={t('person.birth')}
        value={form.birth}
        onChangeText={(birth) => setForm({ ...form, birth })}
        placeholder={isChild ? 'YYYY' : t('person.birthPlaceholder')}
        keyboardType="numbers-and-punctuation"
        maxLength={10}
      />
      {isChild ? (
        <>
          <ChipGroup
            size="sm"
            label={t('person.school')}
            options={schools}
            value={form.school ?? null}
            onChange={(school) => setForm({ ...form, school })}
          />
          <ChipGroup
            size="sm"
            label={t('person.custody')}
            options={custodies}
            value={form.custody ?? null}
            onChange={(custody) => setForm({ ...form, custody })}
          />
        </>
      ) : null}

      <Button
        label={t('common.save')}
        disabled={!valid}
        onPress={() => {
          onSave({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), birth: form.birth.trim() });
          onClose();
        }}
      />
      {!isNew && form.role !== 'self' ? (
        <Button
          variant="ghost"
          size="md"
          label={t('common.remove')}
          onPress={() => {
            onRemove(form.id);
            onClose();
          }}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
});
