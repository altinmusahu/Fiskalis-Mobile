/**
 * Request / response contracts of the Fiskalis API (https://fiskalis.ch/api/docs).
 * Keep these in sync with the server; services and view models build on them.
 */

export type Language = 'en' | 'fr' | 'de' | 'it';

// Auth ------------------------------------------------------------------------

export type OtpRequest = { email: string; language: Language };
export type OtpResponse = { resendAfterSeconds: number; expiresInSeconds: number; email: string };

export type VerifyRequest = { email: string; code: string; language: Language };
export type VerifyResponse = {
  /** "/onboarding" for an unfinished account, "/dossier" when onboarding is complete. */
  next: '/onboarding' | '/dossier' | (string & {});
  /** True when the account was created by this call (sign-up). */
  isNew: boolean;
  token: string;
  expiresAt: string;
};

// Me --------------------------------------------------------------------------

export type ClientType = 'new' | 'returning';
export type CivilStatus = 'single' | 'married' | 'separated' | 'widowed' | 'cohabiting';
export type LivesAlone = 'alone' | 'couple';
export type Relationship = 'self' | 'spouse' | 'child';
export type School = 'preschool' | 'compulsory' | 'apprenticeship' | 'higher' | 'none';
export type Custody = 'me' | 'shared' | 'other';
export type SpouseWork = 'employed' | 'self_employed' | 'retired' | 'none';
export type Work = 'employed' | 'self_employed' | 'retired' | 'benefits' | 'none';
export type Commute = 'public_transport' | 'car' | 'walk_bike';
export type Housing = 'tenant' | 'owner';
export type Finance =
  | 'securities'
  | 'pillar3a'
  | 'lpp_buyin'
  | 'life_insurance'
  | 'lump_sum'
  | 'debts'
  | 'alimony'
  | 'medical'
  | 'donations'
  | 'training'
  | 'inheritance'
  | 'lottery'
  | 'vehicle'
  | 'abroad';
export type DossierStatus = 'draft' | (string & {});

export type MeUser = {
  id: string;
  email: string;
  phone: string | null;
  name: string | null;
  language: Language;
  role: string;
  createdAt: string;
};

export type MePerson = {
  id: string;
  relationship: Relationship;
  firstName: string;
  lastName: string;
  /** ISO YYYY-MM-DD */
  dateOfBirth: string;
  school: School | null;
  custody: Custody | null;
};

export type MeDossier = {
  id: string;
  taxYear: number;
  status: DossierStatus;
  clientType: ClientType;
  cantonCode: string;
  street: string;
  zip: string;
  town: string;
  movedDuringYear: boolean;
  civilStatus: CivilStatus | null;
  livesAlone: LivesAlone | null;
};

export type OnboardingProgress = {
  steps: { dossier: boolean; household: boolean; situations: boolean; consent: boolean };
  complete: boolean;
  /** 1–4, or null when complete. */
  nextStep: 1 | 2 | 3 | 4 | null;
};

export type Me = {
  user: MeUser;
  self: MePerson | null;
  persons: MePerson[];
  dossier: MeDossier | null;
  taxYear: number;
  advisor: { id: string; name: string } | null;
  onboarding: OnboardingProgress;
};

export type TaxYears = {
  active: number;
  current: number;
  dossiers: { year: number; status: DossierStatus }[];
  available: number[];
};

// Onboarding steps ------------------------------------------------------------

/** Steps 1–3 answer with the number of documents the user will need. */
export type ChecklistCountResponse = { checklistCount: number };

export type DossierStepRequest = {
  clientType: ClientType;
  cantonCode: string;
  street: string;
  zip: string;
  town: string;
  movedDuringYear: boolean;
};

export type HouseholdStepRequest = {
  self: { firstName: string; lastName: string; dateOfBirth: string };
  civilStatus: CivilStatus;
  spouse: { firstName: string; lastName: string; dateOfBirth: string; work: SpouseWork } | null;
  children: {
    /** Existing child: keep the id to update it. Children missing from the list are deleted. */
    id?: string;
    firstName: string;
    dateOfBirth: string;
    school: School;
    custody: Custody;
  }[];
  livesAlone: LivesAlone | null;
};

export type SituationStepRequest = {
  work: Work[];
  commute: Commute | null;
  housing: Housing;
  owner: { rentsOut: boolean; renovation: boolean; boughtSold: boolean };
  finances: Finance[];
};

export type ConsentStepRequest = { terms: true; privacy: true; smsReminders: boolean };
