import { useState } from 'react';

import { ONBOARDING_ROUTES } from '@/lib/onboarding-steps';
import { compactErrors, rules } from '@/lib/validation';
import { onboardingService } from '@/services/onboarding-service';
import { useSession } from '@/state/session';
import type { Commute, Finance, Housing, SituationStepRequest, Work } from '@/types/api';

import { useStepSave } from './use-step-save';

export const WORK_OPTIONS: Work[] = ['employed', 'self_employed', 'retired', 'benefits', 'none'];
export const COMMUTE_OPTIONS: Commute[] = ['public_transport', 'car', 'walk_bike'];
export const HOUSING_OPTIONS: Housing[] = ['tenant', 'owner'];
export const OWNER_OPTIONS = ['rentsOut', 'renovation', 'boughtSold'] as const;
export const FINANCE_OPTIONS: Finance[] = [
  'securities',
  'pillar3a',
  'lpp_buyin',
  'life_insurance',
  'lump_sum',
  'debts',
  'alimony',
  'medical',
  'donations',
  'training',
  'inheritance',
  'lottery',
  'vehicle',
  'abroad',
];

type OwnerOption = (typeof OWNER_OPTIONS)[number];
type Field = keyof SituationStepRequest;

/** Step 3: work, commute, housing, finances. */
export function useSituationStepViewModel() {
  const { me } = useSession();

  // TODO: GET /api/me does not return the step-3 answers yet, so a resumed
  // wizard starts this step empty. Prefill here once the API exposes them.
  const [work, setWork] = useState<Work[]>([]);
  const [commute, setCommuteValue] = useState<Commute | null>(null);
  const [housing, setHousingValue] = useState<Housing | null>(null);
  const [owner, setOwner] = useState<Record<OwnerOption, boolean>>({
    rentsOut: false,
    renovation: false,
    boughtSold: false,
  });
  const [finances, setFinances] = useState<Finance[]>([]);

  const employed = work.includes('employed');
  const isOwner = housing === 'owner';

  const step = useStepSave<Field, SituationStepRequest>({
    validate: () =>
      compactErrors<Field>({
        work: rules.atLeastOne(work),
        commute: employed ? rules.chosen(commute) : null,
        housing: rules.chosen(housing),
        owner: null,
        finances: null,
      }),
    buildBody: () => ({
      work,
      commute: employed ? commute : null,
      housing: housing!,
      owner: isOwner ? owner : { rentsOut: false, renovation: false, boughtSold: false },
      finances,
    }),
    save: onboardingService.saveSituation,
    next: ONBOARDING_ROUTES[4],
  });

  /** "Not working" excludes the other options, and the other way round. */
  const toggleWork = (value: Work) => {
    setWork((list) => {
      if (list.includes(value)) return list.filter((w) => w !== value);
      if (value === 'none') return ['none'];
      return [...list.filter((w) => w !== 'none'), value];
    });
    step.clearError('work');
    step.clearError('commute');
  };

  return {
    year: me?.taxYear,
    work,
    toggleWork,
    asksCommute: employed,
    commute,
    setCommute: (value: Commute) => {
      setCommuteValue(value);
      step.clearError('commute');
    },
    housing,
    setHousing: (value: Housing) => {
      setHousingValue(value);
      step.clearError('housing');
    },
    asksOwner: isOwner,
    owner,
    toggleOwner: (option: OwnerOption) => setOwner((o) => ({ ...o, [option]: !o[option] })),
    finances,
    toggleFinance: (value: Finance) =>
      setFinances((list) => (list.includes(value) ? list.filter((f) => f !== value) : [...list, value])),
    errors: step.errors,
    formError: step.formError,
    saving: step.saving,
    submit: step.submit,
  };
}
