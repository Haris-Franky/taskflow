import {
    CanActivate, ExecutionContext, ForbiddenException,
    Injectable, NotFoundException, UnauthorizedException,
  } from '@nestjs/common';
  import { Reflector } from '@nestjs/core';
  import { MemberRole } from '@prisma/client';
  import { isUUID } from 'class-validator';
  import { PrismaService } from '../../prisma/prisma.service';
  import { PROJECT_ROLES_KEY } from '../decorators/project-roles.decorator';
  
  @Injectable()
  export class ProjectMemberGuard implements CanActivate {
    constructor(private reflector: Reflector, private prisma: PrismaService) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const req = context.switchToHttp().getRequest();
      const projectId: string = req.params.id;
      const userId: string | undefined = req.user?.id;
  
      if (!userId) throw new UnauthorizedException();
      // Les guards s'exécutent avant les pipes : on valide l'UUID ici, sinon Prisma lève une erreur 500
      if (!isUUID(projectId)) throw new NotFoundException('Projet introuvable');
  
      const membership = await this.prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId } },
      });
      // Projet inexistant OU non-membre : même réponse, on ne révèle pas l'existence du projet
      if (!membership) throw new NotFoundException('Projet introuvable');
  
      const required = this.reflector.getAllAndOverride<MemberRole[] | undefined>(
        PROJECT_ROLES_KEY,
        [context.getHandler(), context.getClass()],
      );
      if (required?.length && !required.includes(membership.role)) {
        throw new ForbiddenException("Vous n'avez pas les droits nécessaires sur ce projet");
      }
  
      req.projectMember = membership;
      return true;
    }
  }