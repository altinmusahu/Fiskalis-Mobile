import { useState } from 'react';

import { isoToSwiss, swissToIso } from '@/lib/date';
import { ONBOARDING_ROUTES } from '@/lib/onboarding-steps';
import { compactErrors, rules } from '@/lib/validation';
import { onboardingService } from '@/services/onboarding-service';
import { useSession } from '@/state/session';
import type { CivilStatus, Custody, HouseholdStepRequest, LivesAlone, School, SpouseWork } from '@/types/api';

import { useStepSave } from './use-step-save';

export const MAX_CHILDREN = 12;
export const NAME_MAX = 60;

/** Dates in these forms are typed as DD.MM.YYYY; they are sent as ISO. */
export type SelfForm = { firstName: string; lastName: string; birth: string };
export type SpouseForm = { firstName: string; lastName: string; birth: string; work: SpouseWork | null };
export type ChildForm = {
  /** Local key for lists. */
  key: string;
  /** Server id of an existing child: sent back so the child is updated, not re-created. */
  id?: string;
  firstName: string;
  birth: string;
  school: School | null;
  custody: Custody | null;
};

/** Field paths: the server keys errors by top-level field (`self`, `spouse`, `children`…). */
type Field =
  | 'self'
  | 'self.firstName'
  | 'self.lastName'
  | 'self.dateOfBirth'
  | 'civilStatus'
  | 'spouse'
  | 'children'
  | 'livesAlone';

let keySeq = 0;
export const newChildKey = () => `child_${Date.now().toString(36)}_${keySeq++}`;

/** Step 2: you, civil status, spouse, children. */
export function useHouseholdStepViewModel() {
  const { me } = useSession();

  const [self, setSelf] = useState<SelfForm>(() => {
    const person = me?.self ?? me?.persons.find((p) => p.relationship === 'self');
    return {
      firstName: person?.firstName ?? '',
      lastName: person?.lastName ?? '',
      birth: isoToSwiss(person?.dateOfBirth),
    };
  });
  const [civilStatus, setCivilStatusValue] = useState<CivilStatus | null>(me?.dossier?.civilStatus ?? null);
  const [spouse, setSpouseValue] = useState<SpouseForm | null>(() => {
    const person = me?.persons.find((p) => p.relationship === 'spouse');
    if (!person) return null;
    // TODO: GET /api/me does not return the spouse's work yet, so it has to be picked again.
    return { firstName: person.firstName, lastName: person.lastName, birth: isoToSwiss(person.dateOfBirth), work: null };
  });
  const [children, setChildren] = useState<ChildForm[]>(() =>
    (me?.persons ?? [])
      .filter((p) => p.relationship === 'child')
      .map((p) => ({
        key: p.id,
        id: p.id,
        firstName: p.firstName,
        birth: isoToSwiss(p.dateOfBirth),
        school: p.school,
        custody: p.custody,
      }))
  );
  const [livesAlone, setLivesAloneValue] = useState<LivesAlone | null>(me?.dossier?.livesAlone ?? null);

  const married = civilStatus === 'married';
  /** "Alone or as a couple?" is asked when there are children and the client is not married. */
  const asksLivesAlone = children.length > 0 && civilStatus !== null && !married;

  const step = useStepSave<Field, HouseholdStepRequest>({
    validate: () =>
      compactErrors<Field>({
        self: null,
        'self.firstName': rules.text(self.firstName, NAME_MAX),
        'self.lastName': rules.text(self.lastName, NAME_MAX),
        'self.dateOfBirth': rules.swissDate(self.birth),
        civilStatus: rules.chosen(civilStatus),
        spouse: married ? (spouse && spouse.work ? null : { key: 'common.required' }) : null,
        children:
          children.length > MAX_CHILDREN
            ? { key: 'household.maxChildren' }
            : children.some((c) => !c.school || !c.custody || !swissToIso(c.birth))
              ? { key: 'common.required' }
              : null,
        livesAlone: asksLivesAlone ? rules.chosen(livesAlone) : null,
      }),
    buildBody: () => ({
      self: {
        firstName: self.firstName.trim(),
        lastName: self.lastName.trim(),
        dateOfBirth: swissToIso(self.birth)!,
      },
      civilStatus: civilStatus!,
      // Switching away from married deletes the spouse on the server.
      spouse:
        married && spouse
          ? {
              firstName: spouse.firstName.trim(),
              lastName: spouse.lastName.trim(),
              dateOfBirth: swissToIso(spouse.birth)!,
              work: spouse.work!,
            }
          : null,
      // Children missing from this list are deleted; an `id` updates an existing child.
      children: children.map((c) => ({
        ...(c.id ? { id: c.id } : null),
        firstName: c.firstName.trim(),
        dateOfBirth: swissToIso(c.birth)!,
        school: c.school!,
        custody: c.custody!,
      })),
      livesAlone: asksLivesAlone ? livesAlone : null,
    }),
    save: onboardingService.saveHousehold,
    next: ONBOARDING_ROUTES[3],
  });

  const setSelfField = (field: keyof SelfForm, value: string) => {
    setSelf((s) => ({ ...s, [field]: value }));
    step.clearError('self');
    step.clearError(field === 'birth' ? 'self.dateOfBirth' : `self.${field}`);
  };

  return {
    self,
    setSelfField,
    civilStatus,
    setCivilStatus: (value: CivilStatus) => {
      setCivilStatusValue(value);
      step.clearError('civilStatus');
      step.clearError('spouse');
      step.clearError('livesAlone');
    },
    married,
    spouse,
    setSpouse: (value: SpouseForm | null) => {
      setSpouseValue(value);
      step.clearError('spouse');
    },
    children,
    canAddChild: children.length < MAX_CHILDREN,
    saveChild: (child: ChildForm) => {
      setChildren((list) =>
        list.some((c) => c.key === child.key) ? list.map((c) => (c.key === child.key ? child : c)) : [...list, child]
      );
      step.clearError('children');
      step.clearError('livesAlone');
    },
    removeChild: (key: string) => {
      setChildren((list) => list.filter((c) => c.key !== key));
      step.clearError('children');
    },
    asksLivesAlone,
    livesAlone,
    setLivesAlone: (value: LivesAlone) => {
      setLivesAloneValue(value);
      step.clearError('livesAlone');
    },
    errors: step.errors,
    formError: step.formError,
    saving: step.saving,
    submit: step.submit,
  };
}
