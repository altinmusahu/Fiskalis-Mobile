import type { Dossier, DossierStatus } from '@/types';

export const DOSSIER_STEPS: { status: DossierStatus; label: string }[] = [
  { status: 'draft', label: 'Draft' },
  { status: 'submitted', label: 'Submitted' },
  { status: 'in_progress', label: 'In progress' },
  { status: 'done', label: 'Done' },
];

export function stepIndex(status: DossierStatus) {
  return DOSSIER_STEPS.findIndex((s) => s.status === status);
}

export function statusLabel(status: DossierStatus) {
  return DOSSIER_STEPS[stepIndex(status)]?.label ?? status;
}

export function documentProgress(dossier: Dossier) {
  const total = dossier.documents.length;
  const received = dossier.documents.filter((d) => d.status === 'received').length;
  return { total, received, remaining: total - received, complete: received === total };
}
