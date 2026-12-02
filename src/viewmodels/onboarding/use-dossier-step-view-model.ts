import { useState } from 'react';

import { isCantonCode, type CantonCode } from '@/lib/cantons';
import { ONBOARDING_ROUTES } from '@/lib/onboarding-steps';
import { compactErrors, rules } from '@/lib/validation';
import { onboardingService } from '@/services/onboarding-service';
import { useSession } from '@/state/session';
import type { ClientType, DossierStepRequest } from '@/types/api';

import { useStepSave } from './use-step-save';

type Field = keyof DossierStepRequest;

type Form = {
  clientType: ClientType | null;
  cantonCode: CantonCode | null;
  street: string;
  zip: string;
  town: string;
  movedDuringYear: boolean;
};

/** Step 1: client type, canton and address on 31 December. Creates the dossier. */
export function useDossierStepViewModel() {
  const { me } = useSession();
  const dossier = me?.dossier;

  const [form, setForm] = useState<Form>(() => ({
    clientType: dossier?.clientType ?? null,
    cantonCode: isCantonCode(dossier?.cantonCode) ? dossier.cantonCode : null,
    street: dossier?.street ?? '',
    zip: dossier?.zip ?? '',
    town: dossier?.town ?? '',
    movedDuringYear: dossier?.movedDuringYear ?? false,
  }));

  const step = useStepSave<Field, DossierStepRequest>({
    validate: () =>
      compactErrors<Field>({
        clientType: rules.chosen(form.clientType),
        cantonCode: rules.chosen(form.cantonCode),
        street: rules.text(form.street, 200),
        zip: rules.zip(form.zip),
        town: rules.text(form.town, 100),
        movedDuringYear: null,
      }),
    buildBody: () => ({
      clientType: form.clientType!,
      cantonCode: form.cantonCode!,
      street: form.street.trim(),
      zip: form.zip,
      town: form.town.trim(),
      movedDuringYear: form.movedDuringYear,
    }),
    save: onboardingService.saveDossier,
    next: ONBOARDING_ROUTES[2],
  });

  const set = <K extends keyof Form>(field: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [field]: value }));
    step.clearError(field);
  };

  return {
    year: me?.taxYear,
    form,
    setClientType: (value: ClientType) => set('clientType', value),
    setCanton: (value: CantonCode) => set('cantonCode', value),
    setStreet: (value: string) => set('street', value),
    setZip: (value: string) => set('zip', value.replace(/\D/g, '').slice(0, 4)),
    setTown: (value: string) => set('town', value),
    setMoved: (value: boolean) => set('movedDuringYear', value),
    errors: step.errors,
    formError: step.formError,
    saving: step.saving,
    submit: step.submit,
  };
}
