import type { MemberRole, ProjectStatus } from '@/types';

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