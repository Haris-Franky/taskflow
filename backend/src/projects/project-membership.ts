import { Model } from 'mongoose';
import { MemberRole, Project } from '../schemas/project.schema';

export async function findMemberRole(
  projectModel: Model<Project>,
  projectId: string,
  userId: string,
): Promise<MemberRole | null> {
  // La projection positionnelle `members.$` ne renvoie que la ligne de ce membre
  const project = await projectModel
    .findOne({ _id: projectId, 'members.userId': userId }, { 'members.$': 1 })
    .lean();
  return project?.members?.[0]?.role ?? null;
}