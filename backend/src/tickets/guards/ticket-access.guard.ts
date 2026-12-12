import {
    CanActivate, ExecutionContext, Injectable, NotFoundException, UnauthorizedException,
  } from '@nestjs/common';
  import { InjectModel } from '@nestjs/mongoose';
  import { isMongoId } from 'class-validator';
  import { Model } from 'mongoose';
  import { findMemberRole } from '../../projects/project-membership';
  import { Project } from '../../schemas/project.schema';
  import { Ticket } from '../../schemas/ticket.schema';
  import { TicketAccess } from '../tickets.types';
  
  @Injectable()
  export class TicketAccessGuard implements CanActivate {
    constructor(
      @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
      @InjectModel(Project.name) private projectModel: Model<Project>,
    ) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const req = context.switchToHttp().getRequest();
      const ticketId: string = req.params.id;
      const userId: string | undefined = req.user?.id;
  
      if (!userId) throw new UnauthorizedException();
      if (!isMongoId(ticketId)) throw new NotFoundException('Ticket introuvable');
  
      const ticket = await this.ticketModel.findById(ticketId, { projectId: 1, creatorId: 1 }).lean();
      if (!ticket) throw new NotFoundException('Ticket introuvable');
  
      const role = await findMemberRole(this.projectModel, String(ticket.projectId), userId);
      // Ticket inexistant OU projet dont on n'est pas membre : même réponse
      if (!role) throw new NotFoundException('Ticket introuvable');
  
      const access: TicketAccess = {
        ticketId,
        projectId: String(ticket.projectId),
        creatorId: String(ticket.creatorId),
        userId,
        role,
      };
      req.ticketAccess = access;
      return true;
    }
  }