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

// Ordre des colonnes du Kanban
export const TICKET_STATUSES: TicketStatus[] = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

export const ticketStatusLabel: Record<TicketStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  IN_REVIEW: 'En validation',
  DONE: 'Terminé',
};

export const ticketStatusDot: Record<TicketStatus, string> = {
  TODO: 'bg-slate-400',
  IN_PROGRESS: 'bg-blue-500',
  IN_REVIEW: 'bg-amber-500',
  DONE: 'bg-green-500',
};