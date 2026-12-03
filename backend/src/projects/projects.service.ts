import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { oid } from '../common/object-id';
import { Comment } from '../schemas/comment.schema';
import { MemberRole, Project, ProjectStatus } from '../schemas/project.schema';
import { Ticket } from '../schemas/ticket.schema';
import { User } from '../schemas/user.schema';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<Project>,
    @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
    @InjectModel(Comment.name) private commentModel: Model<Comment>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectConnection() private connection: Connection,
  ) {}

  // Une seule écriture : le propriétaire est embarqué dans le document du projet
  async create(userId: string, dto: CreateProjectDto) {
    const project = await this.projectModel.create({
      name: dto.name,
      description: dto.description,
      status: dto.status ?? ProjectStatus.ACTIVE,
      ownerId: oid(userId),
      members: [{ userId: oid(userId), role: MemberRole.OWNER, joinedAt: new Date() }],
    });
    const { members, ...rest } = project.toJSON();
    return {
      ...rest,
      myRole: MemberRole.OWNER,
      _count: { members: members.length, tickets: 0 },
    };
  }

  // Les projets dont l'utilisateur est membre, avec le nombre de tickets (pipeline d'agrégation)
  async findAllForUser(userId: string) {
    const uid = oid(userId);
    const projects = await this.projectModel.find({ 'members.userId': uid }).sort({ updatedAt: -1 });
    const counts = await this.ticketModel.aggregate<{ _id: Types.ObjectId; n: number }>([
      // Attention : dans un pipeline, Mongoose ne convertit PAS les chaînes en ObjectId
      { $match: { projectId: { $in: projects.map((p) => p._id) } } },
      { $group: { _id: '$projectId', n: { $sum: 1 } } },
    ]);
    const ticketCount = new Map(counts.map((c) => [String(c._id), c.n]));

    return projects.map((p) => {
      const { members, ...rest } = p.toJSON();
      return {
        ...rest,
        myRole: p.members.find((m) => m.userId.equals(uid))?.role,
        _count: { members: members.length, tickets: ticketCount.get(p.id) ?? 0 },
      };
    });
  }

  async findOne(id: string, myRole: MemberRole) {
    const project = await this.projectModel.findById(id);
    if (!project) throw new NotFoundException('Projet introuvable');
    const [owner, tickets] = await Promise.all([
      this.userModel.findById(project.ownerId).select('firstName lastName email'),
      this.ticketModel.countDocuments({ projectId: project._id }),
    ]);
    const { members, ...rest } = project.toJSON();
    return {
      ...rest,
      owner: owner?.toJSON() ?? null,
      myRole,
      _count: { members: members.length, tickets },
    };
  }

  async update(id: string, dto: UpdateProjectDto) {
    const project = await this.projectModel.findByIdAndUpdate(
      id,
      { $set: { ...dto } },
      { new: true, runValidators: true },
    );
    if (!project) throw new NotFoundException('Projet introuvable');
    return project.toJSON();
  }

  // Remplace ON DELETE CASCADE : transaction multi-documents (nécessite le replica set)
  async remove(id: string) {
    const projectId = oid(id);
    await this.connection.transaction(async (session) => {
      const tickets = await this.ticketModel.find({ projectId }, { _id: 1 }, { session }).lean();
      await this.commentModel.deleteMany(
        { ticketId: { $in: tickets.map((t) => t._id) } },
        { session },
      );
      await this.ticketModel.deleteMany({ projectId }, { session });
      await this.projectModel.deleteOne({ _id: projectId }, { session });
    });
    return { message: 'Projet supprimé' };
  }
}