import { MemberRole } from '../schemas/project.schema';

export interface CommentAccess {
  commentId: string;
  ticketId: string;
  projectId: string;
  authorId: string;
  userId: string;
  role: MemberRole;
}