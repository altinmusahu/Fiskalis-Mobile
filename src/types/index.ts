/** Domain types. These will later match the backend API contracts. */

export type DossierStatus = 'draft' | 'submitted' | 'in_progress' | 'done';

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  canton: string;
};

export type Advisor = {
  id: string;
  name: string;
  role: string;
  /** Placeholder until we have real photos. */
  avatarEmoji: string;
  avatarColor: string;
  online: boolean;
};

export type DocumentStatus = 'missing' | 'received' | 'needs_attention';

export type DossierDocument = {
  id: string;
  title: string;
  category: string;
  status: DocumentStatus;
  note?: string;
};

export type Dossier = {
  id: string;
  year: number;
  canton: string;
  status: DossierStatus;
  advisorId: string;
  documents: DossierDocument[];
};

export type Message = {
  id: string;
  authorId: string;
  body: string;
  /** ISO timestamp */
  sentAt: string;
  read: boolean;
};

export type Conversation = {
  id: string;
  advisorId: string;
  messages: Message[];
};
