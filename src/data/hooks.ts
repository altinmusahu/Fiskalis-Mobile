import { useI18n } from '@/i18n';
import { cantonKey, isCantonCode } from '@/lib/cantons';
import { mockAdvisor, mockConversation, mockDossier } from '@/mocks/data';
import { useSession } from '@/state/session';
import type { Advisor, Dossier, User } from '@/types';

/**
 * Data hooks for the tabs that are NOT wired to the API yet (checklist,
 * messages, notifications, tab-bar badge). Home uses
 * `viewmodels/home/use-home-view-model.ts` instead.
 *
 * The user, advisor name, tax year and canton come from GET /api/me; documents
 * and messages are still mock data.
 */

export function useCurrentUser(): User {
  const { me } = useSession();
  const { t } = useI18n();
  const code = me?.dossier?.cantonCode;
  return {
    id: me?.user.id ?? '',
    firstName: me?.self?.firstName ?? me?.user.name ?? '',
    lastName: me?.self?.lastName ?? '',
    email: me?.user.email ?? '',
    canton: isCantonCode(code) ? t(cantonKey(code)) : (code ?? ''),
  };
}

export function useAdvisor(): Advisor {
  const { me } = useSession();
  return me?.advisor
    ? { ...mockAdvisor, id: me.advisor.id, name: me.advisor.name ?? mockAdvisor.name }
    : mockAdvisor;
}

export function useDossier(): Dossier {
  const { me } = useSession();
  const user = useCurrentUser();
  // TODO: documents come from GET /api/me/checklist once the checklist screen is built.
  return {
    ...mockDossier,
    id: me?.dossier?.id ?? mockDossier.id,
    year: me?.taxYear ?? mockDossier.year,
    canton: user.canton || mockDossier.canton,
  };
}

export function useConversation() {
  return mockConversation;
}
