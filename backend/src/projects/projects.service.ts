import { Injectable, NotFoundException } from '@nestjs/common';
import { MemberRole, ProjectStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

const personSelect = { id: true, firstName: true, lastName: true, email: true } as const;
const counts = { _count: { select: { members: true, tickets: true } } } as const;

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  // Transaction : le projet ET la ligne "propriétaire" sont créés ensemble, ou rien
  async create(userId: string, dto: CreateProjectDto) {
    return this.prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          name: dto.name,
          description: dto.description,
          status: dto.status ?? ProjectStatus.ACTIVE,
          ownerId: userId,
        },
      });
      await tx.projectMember.create({
        data: { projectId: project.id, userId, role: MemberRole.OWNER },
      });
      return { ...project, myRole: MemberRole.OWNER };
    });
  }

  // Les projets dont l'utilisateur est membre (quel que soit son rôle)
  async findAllForUser(userId: string) {
    const memberships = await this.prisma.projectMember.findMany({
      where: { userId },
      include: { project: { include: counts } },
      orderBy: { project: { updatedAt: 'desc' } },
    });
    return memberships.map((m) => ({ ...m.project, myRole: m.role }));
  }

  async findOne(id: string, myRole: MemberRole) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: { owner: { select: personSelect }, ...counts },
    });
    if (!project) throw new NotFoundException('Projet introuvable');
    return { ...project, myRole };
  }

  update(id: string, dto: UpdateProjectDto) {
    return this.prisma.project.update({ where: { id }, data: dto });
  }

  // ON DELETE CASCADE supprime membres, tickets, assignations et commentaires
  async remove(id: string) {
    await this.prisma.project.delete({ where: { id } });
    return { message: 'Projet supprimé' };
  }
}