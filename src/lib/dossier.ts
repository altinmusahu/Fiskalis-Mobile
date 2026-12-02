import type { Dossier } from '@/types';
import type { DossierStatus } from '@/types/api';

/** The 4 stages shown on the home card. `cancelled` is not a stage: no step is highlighted. */
export const DOSSIER_STAGES = ['draft', 'submitted', 'in_progress', 'completed'] as const satisfies DossierStatus[];

export function stageIndex(status: DossierStatus) {
  return (DOSSIER_STAGES as readonly DossierStatus[]).indexOf(status);
}

/** Mock checklist tab only (documents are not wired to the API yet). */
export function documentProgress(dossier: Dossier) {
  const total = dossier.documents.length;
  const received = dossier.documents.filter((d) => d.status === 'received').length;
  return { total, received, remaining: total - received, complete: received === total };
}
