import { api } from '@/services/http/api-client';

export type FiskalisNotice = {
  id: string;
  kind: 'advisor_message' | 'dossier_completed';
  dossierId: string;
  taxYear: number;
  messageId: string | null;
  createdAt: string;
  readAt: string | null;
};

type InboxPage = { items: FiskalisNotice[]; nextCursor: string | null };
type Message = { id: string; body: string; senderName: string | null };

export const notificationService = {
  list: (before?: string) => api.get<InboxPage>(
    `/api/me/notifications${before ? `?before=${encodeURIComponent(before)}` : ''}`,
  ),
  markRead: (id: string) => api.patch<{ id: string; readAt: string }>(
    `/api/me/notifications/${encodeURIComponent(id)}/read`, undefined,
  ),
  registerAndroid: (token: string) => api.put<void>('/api/me/push-device', { token, platform: 'android' }),
  removeDevice: () => api.delete<void>('/api/me/push-device'),
  async readAdvisorMessage(notice: FiskalisNotice) {
    if (notice.kind !== 'advisor_message' || !notice.messageId) return null;
    // Scope just this request to the notice's year; don't change the selected year in the rest of the app.
    const thread = await api.getForTaxYear<Message[]>('/api/me/messages', notice.taxYear);
    return thread.find(message => message.id === notice.messageId) ?? null;
  },
};
