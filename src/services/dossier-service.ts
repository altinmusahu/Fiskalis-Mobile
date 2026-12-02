import { api } from '@/services/http/api-client';
import type { Checklist, Language, MessageSummary, SubmitResponse } from '@/types/api';

/** The client's dossier for the selected tax year (header X-Fiskalis-Year). */
export const dossierService = {
  /** The documents this dossier needs, with their status and counts. Labels in `language`. */
  getChecklist(language: Language) {
    return api.get<Checklist>(`/api/me/checklist?lang=${language}`);
  },

  /**
   * Unread count and latest advisor message, without marking anything as read.
   * Not deployed yet on the backend: callers must treat a failure as "no data".
   */
  getMessageSummary() {
    return api.get<MessageSummary>('/api/me/messages/summary');
  },

  /**
   * Hands the dossier to the advisor. 409 CONFLICT when documents are still
   * missing or it was already sent.
   */
  submit() {
    return api.post<SubmitResponse>('/api/me/submit');
  },
};
