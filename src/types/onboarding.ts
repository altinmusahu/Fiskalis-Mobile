export type ClientType = 'new' | 'returning';
export type CivilStatus = 'single' | 'married' | 'separated' | 'widowed' | 'partnership';
export type PersonRole = 'self' | 'spouse' | 'child';
export type School = 'preschool' | 'compulsory' | 'post' | 'none';
export type Custody = 'withMe' | 'shared' | 'other';
export type Work = 'employed' | 'selfEmployed' | 'retired' | 'benefits' | 'none';
export type Commute = 'public' | 'car' | 'active';
export type Housing = 'rent' | 'own';
export type SignatureState = 'signed' | 'linkSent';

export type Person = {
  id: string;
  role: PersonRole;
  firstName: string;
  lastName: string;
  /** "DD.MM.YYYY" or just "YYYY" */
  birth: string;
  school?: School;
  custody?: Custody;
};

export type AdultActivity = { work: Work | null; commute: Commute | null };

export type OnboardingDraft = {
  taxYear: number;
  clientType: ClientType;
  canton: string | null;
  street: string;
  zip: string;
  town: string;
  movedDuringYear: boolean;
  civilStatus: CivilStatus;
  people: Person[];
  activity: Record<string, AdultActivity>;
  housing: Housing | null;
  pillar3a: boolean | null;
  investments: boolean | null;
  consents: { terms: boolean; privacy: boolean; sms: boolean };
  signatures: Record<string, SignatureState | undefined>;
};
