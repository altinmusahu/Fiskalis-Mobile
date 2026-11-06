import { createContext, use, useState, type ReactNode } from 'react';

import type { CivilStatus, OnboardingDraft, Person } from '@/types/onboarding';

/**
 * Pre-filled sample draft so the flow can be demoed quickly.
 * Real users will start empty (or pre-filled from the backend for returning clients).
 */
const initialDraft: OnboardingDraft = {
  taxYear: 2025,
  clientType: 'new',
  canton: 'Vaud',
  street: 'Avenue de Cour 12',
  zip: '1007',
  town: 'Lausanne',
  movedDuringYear: false,
  civilStatus: 'married',
  people: [
    { id: 'p_self', role: 'self', firstName: 'Léa', lastName: 'Rochat', birth: '14.03.1990' },
    { id: 'p_spouse', role: 'spouse', firstName: 'Marc', lastName: 'Rochat', birth: '02.07.1988' },
    {
      id: 'p_noe',
      role: 'child',
      firstName: 'Noé',
      lastName: '',
      birth: '2019',
      school: 'compulsory',
      custody: 'withMe',
    },
    {
      id: 'p_emma',
      role: 'child',
      firstName: 'Emma',
      lastName: '',
      birth: '2023',
      school: 'preschool',
      custody: 'withMe',
    },
  ],
  activity: {
    p_self: { work: 'employed', commute: 'public' },
    p_spouse: { work: 'employed', commute: 'car' },
  },
  housing: 'rent',
  pillar3a: true,
  investments: true,
  consents: { terms: false, privacy: false, sms: false },
  signatures: {},
};

const PARTNERED: CivilStatus[] = ['married', 'partnership'];

export function isPartnered(status: CivilStatus) {
  return PARTNERED.includes(status);
}

/** Adults in the dossier: you, plus your spouse/partner if your civil status includes one. */
export function getAdults(draft: OnboardingDraft): Person[] {
  return draft.people.filter(
    (p) => p.role === 'self' || (p.role === 'spouse' && isPartnered(draft.civilStatus))
  );
}

type OnboardingContextValue = {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
  upsertPerson: (person: Person) => void;
  removePerson: (id: string) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<OnboardingDraft>(initialDraft);

  const value: OnboardingContextValue = {
    draft,
    update: (patch) => setDraft((d) => ({ ...d, ...patch })),
    upsertPerson: (person) =>
      setDraft((d) => {
        const exists = d.people.some((p) => p.id === person.id);
        return {
          ...d,
          people: exists ? d.people.map((p) => (p.id === person.id ? person : p)) : [...d.people, person],
        };
      }),
    removePerson: (id) =>
      setDraft((d) => {
        const activity = { ...d.activity };
        delete activity[id];
        return { ...d, people: d.people.filter((p) => p.id !== id), activity };
      }),
  };

  return <OnboardingContext value={value}>{children}</OnboardingContext>;
}

export function useOnboarding() {
  const ctx = use(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside <OnboardingProvider>');
  return ctx;
}
