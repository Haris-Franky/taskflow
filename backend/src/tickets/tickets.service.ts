import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { loadPeople } from '../common/people';
import { oid } from '../common/object-id';
import { Comment } from '../schemas/comment.schema';
import { Project } from '../schemas/project.schema';
import { Ticket, TicketDocument, TicketStatus } from '../schemas/ticket.schema';
import { User } from '../schemas/user.schema';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { ListTicketsQueryDto } from './dto/list-tickets-query.dto';
import { SetAssigneesDto } from './dto/set-assignees.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { serializeTicket } from './ticket.serializer';
import { TicketAccess } from './tickets.types';

@Injectable()
export class TicketsService {
  constructor(
    @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
    @InjectModel(Project.name) private projectModel: Model<Project>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Comment.name) private commentModel: Model<Comment>,
    @InjectConnection() private connection: Connection,
  ) {}

  // Ajoute créateur + assignés (noms, emails) à une liste de tickets, en une seule requête
  private async present(tickets: TicketDocument[]) {
    const ids = tickets.flatMap((t) => [t.creatorId, ...t.assignees]);
    const people = await loadPeople(this.userModel, ids);
    return tickets.map((t) => serializeTicket(t, people));
  }

  private async presentOne(ticket: TicketDocument | null) {
    if (!ticket) throw new NotFoundException('Ticket introuvable');
    return (await this.present([ticket]))[0];
  }

  // Règle : un ticket ne peut être assigné qu'à des membres du projet
  private async validateAssignees(projectId: string, ids: string[]) {
    const unique = [...new Set(ids.map((id) => id.toLowerCase()))];
    if (unique.length === 0) return [];

    const project = await this.projectModel.findById(projectId, { members: 1 }).lean();
    const memberIds = new Set((project?.members ?? []).map((m) => String(m.userId)));
    if (unique.some((id) => !memberIds.has(id))) {
      throw new BadRequestException('Les personnes assignées doivent être membres du projet');
    }
    return unique;
  }

  async list(projectId: string, query: ListTicketsQueryDto) {
    const tickets = await this.ticketModel
      .find({
        projectId: oid(projectId),
        ...(query.status ? { status: query.status } : {}),
        ...(query.assigneeId ? { assignees: oid(query.assigneeId) } : {}),
      })
      .sort({ dueDate: 1, createdAt: -1 });
    return this.present(tickets);
  }

  async create(projectId: string, userId: string, dto: CreateTicketDto) {
    const assigneeIds = await this.validateAssignees(projectId, dto.assigneeIds ?? []);
    const ticket = await this.ticketModel.create({
      projectId: oid(projectId),
      creatorId: oid(userId),
      title: dto.title,
      description: dto.description,
      status: dto.status ?? TicketStatus.TODO,
      dueDate: new Date(dto.dueDate),
      assignees: assigneeIds.map(oid),
    });
    return this.presentOne(ticket);
  }

  async findOne(ticketId: string) {
    return this.presentOne(await this.ticketModel.findById(ticketId));
  }

  async update(ticketId: string, dto: UpdateTicketDto) {
    const { dueDate, ...rest } = dto;
    const ticket = await this.ticketModel.findByIdAndUpdate(
      ticketId,
      { $set: { ...rest, ...(dueDate ? { dueDate: new Date(dueDate) } : {}) } },
      { new: true, runValidators: true },
    );
    return this.presentOne(ticket);
  }

  async updateStatus(ticketId: string, dto: UpdateStatusDto) {
    const ticket = await this.ticketModel.findByIdAndUpdate(
      ticketId,
      { $set: { status: dto.status } },
      { new: true, runValidators: true },
    );
    return this.presentOne(ticket);
  }

  async setAssignees(access: TicketAccess, dto: SetAssigneesDto) {
    const ids = await this.validateAssignees(access.projectId, dto.assigneeIds);
    const ticket = await this.ticketModel.findByIdAndUpdate(
      access.ticketId,
      { $set: { assignees: ids.map(oid) } },
      { new: true },
    );
    return this.presentOne(ticket);
  }

  // Règle du sujet : seul le créateur du ticket peut le supprimer
  async remove(access: TicketAccess) {
    if (access.creatorId !== access.userId) {
      throw new ForbiddenException('Seul le créateur du ticket peut le supprimer');
    }
    // Transaction : les commentaires partent avec le ticket, ou rien ne part
    await this.connection.transaction(async (session) => {
      await this.commentModel.deleteMany({ ticketId: oid(access.ticketId) }, { session });
      await this.ticketModel.deleteOne({ _id: oid(access.ticketId) }, { session });
    });
    return { message: 'Ticket supprimé' };
  }
}