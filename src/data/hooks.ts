import { mockAdvisor, mockConversation, mockDossier, mockUser } from '@/mocks/data';

/**
 * Data hooks used by screens.
 *
 * Today they return mock data synchronously. When the backend is ready, these
 * become real queries (e.g. TanStack Query) with the same return shape, so
 * screens don't need to change.
 */

export function useCurrentUser() {
  return mockUser;
}

export function useAdvisor() {
  return mockAdvisor;
}

export function useDossier() {
  return mockDossier;
}

export function useConversation() {
  return mockConversation;
}
