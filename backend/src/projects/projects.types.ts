import { MemberRole } from '../schemas/project.schema';

// Ce que le guard attache à la requête
export interface ProjectMembership {
  projectId: string;
  userId: string;
  role: MemberRole;
}