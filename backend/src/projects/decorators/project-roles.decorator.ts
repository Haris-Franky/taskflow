import { SetMetadata } from '@nestjs/common';
import { MemberRole } from '@prisma/client';

export const PROJECT_ROLES_KEY = 'projectRoles';

// Sans argument : tout membre est accepté. Avec : seuls ces rôles.
export const ProjectRoles = (...roles: MemberRole[]) => SetMetadata(PROJECT_ROLES_KEY, roles);