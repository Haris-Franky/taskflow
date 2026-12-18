import type { MemberRole, ProjectStatus, TicketStatus } from '@/types';

export const roleLabel: Record<MemberRole, string> = {
  OWNER: 'Propriétaire',
  ADMIN: 'Administrateur',
  TEAM: 'Équipe',
};

export const projectStatusLabel: Record<ProjectStatus, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
  ARCHIVED: 'Archivé',
};


export const ticketStatusLabel: Record<TicketStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  IN_REVIEW: 'En validation',
  DONE: 'Terminé',
};