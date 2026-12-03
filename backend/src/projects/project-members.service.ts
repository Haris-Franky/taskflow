import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
  } from '@nestjs/common';
  import { InjectConnection, InjectModel } from '@nestjs/mongoose';
  import { Connection, Model } from 'mongoose';
  import { oid } from '../common/object-id';
  import { MemberRole, Project } from '../schemas/project.schema';
  import { Ticket } from '../schemas/ticket.schema';
  import { User } from '../schemas/user.schema';
  import { AddMemberDto } from './dto/add-member.dto';
  
  const ROLE_ORDER: Record<MemberRole, number> = {
    [MemberRole.OWNER]: 0,
    [MemberRole.ADMIN]: 1,
    [MemberRole.TEAM]: 2,
  };
  
  @Injectable()
  export class ProjectMembersService {
    constructor(
      @InjectModel(Project.name) private projectModel: Model<Project>,
      @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
      @InjectModel(User.name) private userModel: Model<User>,
      @InjectConnection() private connection: Connection,
    ) {}
  
    async list(projectId: string) {
      const project = await this.projectModel.findById(projectId);
      if (!project) throw new NotFoundException('Projet introuvable');
  
      const users = await this.userModel
        .find({ _id: { $in: project.members.map((m) => m.userId) } })
        .select('firstName lastName email');
      const byId = new Map(users.map((u) => [u.id as string, u.toJSON()]));
  
      // Même forme qu'avec Postgres : { projectId, userId, role, joinedAt, user }
      return project.members
        .map((m) => ({
          projectId,
          userId: String(m.userId),
          role: m.role,
          joinedAt: m.joinedAt,
          user: byId.get(String(m.userId)) ?? null,
        }))
        .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || +a.joinedAt - +b.joinedAt);
    }
  
    // actorRole vaut OWNER ou ADMIN (déjà vérifié par le guard)
    async add(projectId: string, actorRole: MemberRole, dto: AddMemberDto) {
      if (dto.role === MemberRole.ADMIN && actorRole !== MemberRole.OWNER) {
        throw new ForbiddenException('Seul le propriétaire peut ajouter un administrateur');
      }
  
      const user = await this.userModel.findOne({ email: dto.email });
      if (!user) {
        throw new NotFoundException(
          "Aucun compte avec cet email : la personne doit d'abord s'inscrire",
        );
      }
  
      const joinedAt = new Date();
      // Ajout atomique "si absent" : le filtre n'accepte le projet que si l'utilisateur n'y est pas déjà
      const result = await this.projectModel.updateOne(
        { _id: oid(projectId), 'members.userId': { $ne: user._id } },
        { $push: { members: { userId: user._id, role: dto.role, joinedAt } } },
      );
  
      if (result.matchedCount === 0) {
        throw new ConflictException('Cet utilisateur est déjà membre du projet');
      }
  
      return {
        projectId,
        userId: user.id as string,
        role: dto.role,
        joinedAt,
        user: {
          id: user.id as string,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
      };
    }
  
    async remove(
      projectId: string,
      targetUserId: string,
      actor: { id: string; role: MemberRole },
    ) {
      const project = await this.projectModel.findById(projectId);
      if (!project) throw new NotFoundException('Projet introuvable');
  
      const target = project.members.find((m) => String(m.userId) === targetUserId);
      if (!target) throw new NotFoundException('Membre introuvable');
  
      if (target.role === MemberRole.OWNER) {
        throw new ForbiddenException('Le propriétaire ne peut pas être retiré du projet');
      }
  
      const isSelf = targetUserId === actor.id;
      const allowed =
        isSelf ||
        actor.role === MemberRole.OWNER ||
        (actor.role === MemberRole.ADMIN && target.role === MemberRole.TEAM);
  
      if (!allowed) throw new ForbiddenException('Vous ne pouvez pas retirer ce membre');
  
      const pid = oid(projectId);
      const uid = oid(targetUserId);
  
      // Transaction : retire le membre du projet ET nettoie ses assignations sur les tickets du projet
      await this.connection.transaction(async (session) => {
        await this.ticketModel.updateMany(
          { projectId: pid },
          { $pull: { assignees: uid } },
          { session },
        );
        await this.projectModel.updateOne(
          { _id: pid },
          { $pull: { members: { userId: uid } } },
          { session },
        );
      });
  
      return { message: 'Membre retiré du projet' };
    }
  }