export const initials = (first: string, last: string) =>
  `${first[0] ?? ''}${last[0] ?? ''}`.toUpperCase();

export const fullName = (p: { firstName: string; lastName: string } | null | undefined) =>
  p ? `${p.firstName} ${p.lastName}` : 'Utilisateur inconnu';

// Les dates d'estimation sont stockées à minuit UTC : on les affiche en UTC,
// sinon un fuseau à l'est de l'UTC décale la date d'un jour.
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { timeZone: 'UTC' });

// Valeur attendue par un <input type="date"> : AAAA-MM-JJ
export const toDateInput = (iso: string) => iso.slice(0, 10);

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

// En retard = date d'estimation dépassée et ticket pas terminé (comparaison de dates calendaires)
export const isOverdue = (dueDateIso: string, status: string) =>
  status !== 'DONE' && toDateInput(dueDateIso) < new Date().toLocaleDateString('en-CA');

export const wasEdited = (createdAt: string, updatedAt: string) =>
  new Date(updatedAt).getTime() - new Date(createdAt).getTime() > 1000;