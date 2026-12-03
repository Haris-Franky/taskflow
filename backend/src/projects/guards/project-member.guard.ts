import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
  } from '@nestjs/common';
  import { Reflector } from '@nestjs/core';
  import { InjectModel } from '@nestjs/mongoose';
  import { isMongoId } from 'class-validator';
  import { Model } from 'mongoose';
  import { MemberRole, Project } from '../../schemas/project.schema';
  import { PROJECT_ROLES_KEY } from '../decorators/project-roles.decorator';
  import { ProjectMembership } from '../projects.types';
  import { oid } from '../../common/object-id';
  
  @Injectable()
  export class ProjectMemberGuard implements CanActivate {
    constructor(
      private reflector: Reflector,
      @InjectModel(Project.name) private projectModel: Model<Project>,
    ) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const req = context.switchToHttp().getRequest();
      const projectId: string = req.params.id;
      const userId: string | undefined = req.user?.id;
  
      if (!userId) throw new UnauthorizedException();
      if (!isMongoId(projectId)) throw new NotFoundException('Projet introuvable');
  
      // La projection positionnelle `members.$` ne renvoie que la ligne du membre courant
      const project = await this.projectModel
  .findOne({ _id: oid(projectId), 'members.userId': oid(userId) }, { 'members.$': 1 })
  .lean();
  
      const member = project?.members?.[0];
      // Projet inexistant OU non-membre : même réponse
      if (!member) throw new NotFoundException('Projet introuvable');
  
      const required = this.reflector.getAllAndOverride<MemberRole[] | undefined>(
        PROJECT_ROLES_KEY,
        [context.getHandler(), context.getClass()],
      );
  
      if (required?.length && !required.includes(member.role)) {
        throw new ForbiddenException("Vous n'avez pas les droits nécessaires sur ce projet");
      }
  
      const membership: ProjectMembership = { projectId, userId, role: member.role };
      req.projectMember = membership;
      return true;
    }
  }