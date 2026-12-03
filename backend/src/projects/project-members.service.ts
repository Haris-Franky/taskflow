import {
    ConflictException, ForbiddenException, Injectable, NotFoundException,
  } from '@nestjs/common';
  import { MemberRole } from '@prisma/client';
  import { PrismaService } from '../prisma/prisma.service';
  import { AddMemberDto } from './dto/add-member.dto';
  
  const personSelect = { id: true, firstName: true, lastName: true, email: true } as const;
  
  @Injectable()
  export class ProjectMembersService {
    constructor(private prisma: PrismaService) {}
  
    list(projectId: string) {
      return this.prisma.projectMember.findMany({
        where: { projectId },
        include: { user: { select: personSelect } },
        // L'ordre de l'enum (OWNER, ADMIN, TEAM) place le propriétaire en premier
        orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
      });
    }
  
    // actorRole vaut OWNER ou ADMIN (déjà vérifié par le guard)
    async add(projectId: string, actorRole: MemberRole, dto: AddMemberDto) {
      if (dto.role === MemberRole.ADMIN && actorRole !== MemberRole.OWNER) {
        throw new ForbiddenException('Seul le propriétaire peut ajouter un administrateur');
      }
  
      const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (!user) {
        throw new NotFoundException("Aucun compte avec cet email : la personne doit d'abord s'inscrire");
      }
  
      const existing = await this.prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId: user.id } },
      });
      if (existing) throw new ConflictException('Cet utilisateur est déjà membre du projet');
  
      return this.prisma.projectMember.create({
        data: { projectId, userId: user.id, role: dto.role },
        include: { user: { select: personSelect } },
      });
    }
  
    async remove(projectId: string, targetUserId: string, actor: { id: string; role: MemberRole }) {
      const target = await this.prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId: targetUserId } },
      });
      if (!target) throw new NotFoundException('Membre introuvable');
  
      if (target.role === MemberRole.OWNER) {
        throw new ForbiddenException('Le propriétaire ne peut pas être retiré du projet');
      }
  
      const isSelf = target.userId === actor.id; // quitter le projet
      const allowed =
        isSelf ||
        actor.role === MemberRole.OWNER ||
        (actor.role === MemberRole.ADMIN && target.role === MemberRole.TEAM);
      if (!allowed) throw new ForbiddenException("Vous ne pouvez pas retirer ce membre");
  
      // Un ticket ne peut être assigné qu'à un membre : on nettoie ses assignations dans ce projet
      await this.prisma.$transaction([
        this.prisma.ticketAssignee.deleteMany({
          where: { userId: targetUserId, ticket: { projectId } },
        }),
        this.prisma.projectMember.delete({
          where: { projectId_userId: { projectId, userId: targetUserId } },
        }),
      ]);
  
      return { message: 'Membre retiré du projet' };
    }
  }