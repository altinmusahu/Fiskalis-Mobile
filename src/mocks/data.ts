import type { Advisor, Conversation, Dossier, User } from '@/types';

/**
 * Mock data — stands in for the backend until the API exists.
 * Screens read it through `src/services/api.ts`, never directly.
 */

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

export const mockUser: User = {
  id: 'u_1',
  firstName: 'Léa',
  lastName: 'Martin',
  email: 'lea.martin@example.ch',
  canton: 'Vaud',
};

export const mockAdvisor: Advisor = {
  id: 'a_1',
  name: 'Perica',
  role: 'Your advisor',
  avatarEmoji: '🧔🏻‍♂️',
  avatarColor: '#F3C9A8',
  online: true,
};

export const mockDossier: Dossier = {
  id: 'd_2025',
  year: 2025,
  canton: 'Vaud',
  status: 'draft',
  advisorId: mockAdvisor.id,
  documents: [
    { id: 'doc_1', title: 'Salary certificate', category: 'Income', status: 'received' },
    { id: 'doc_2', title: 'Bank statement (31 Dec)', category: 'Assets', status: 'received' },
    { id: 'doc_3', title: 'Pillar 3a certificate', category: 'Deductions', status: 'received' },
    { id: 'doc_4', title: 'Health insurance premiums', category: 'Deductions', status: 'received' },
    { id: 'doc_5', title: 'Rental contract', category: 'Housing', status: 'received' },
    { id: 'doc_6', title: 'Previous tax assessment', category: 'General', status: 'received' },
    {
      id: 'doc_7',
      title: 'Childcare invoice',
      category: 'Deductions',
      status: 'needs_attention',
      note: 'Photo is blurry — please retake',
    },
    { id: 'doc_8', title: 'Medical expenses', category: 'Deductions', status: 'missing' },
    { id: 'doc_9', title: 'Commuting costs', category: 'Deductions', status: 'missing' },
    { id: 'doc_10', title: 'Donations receipts', category: 'Deductions', status: 'missing' },
    { id: 'doc_11', title: 'Securities statement', category: 'Assets', status: 'missing' },
  ],
};

export const mockConversation: Conversation = {
  id: 'c_1',
  advisorId: mockAdvisor.id,
  messages: [
    {
      id: 'm_1',
      authorId: mockAdvisor.id,
      body: "Hi Léa! I've started on your 2025 return. I'll let you know what's missing.",
      sentAt: minutesAgo(60 * 26),
      read: true,
    },
    {
      id: 'm_2',
      authorId: mockUser.id,
      body: 'Great, thanks! I uploaded the salary certificate this morning.',
      sentAt: minutesAgo(60 * 3),
      read: true,
    },
    {
      id: 'm_3',
      authorId: mockAdvisor.id,
      body: 'Good news: your childcare costs count. I just need a sharper photo of the invoice.',
      sentAt: minutesAgo(12),
      read: false,
    },
  ],
};
