import { MemberRole } from '../schemas/project.schema';

// Ce que TicketAccessGuard attache à la requête
export interface TicketAccess {
  ticketId: string;
  projectId: string;
  creatorId: string;
  userId: string;
  role: MemberRole;
}