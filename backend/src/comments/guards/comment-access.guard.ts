import {
    CanActivate, ExecutionContext, Injectable, NotFoundException, UnauthorizedException,
  } from '@nestjs/common';
  import { InjectModel } from '@nestjs/mongoose';
  import { isMongoId } from 'class-validator';
  import { Model } from 'mongoose';
  import { findMemberRole } from '../../projects/project-membership';
  import { Comment } from '../../schemas/comment.schema';
  import { Project } from '../../schemas/project.schema';
  import { Ticket } from '../../schemas/ticket.schema';
  import { CommentAccess } from '../comments.types';
  
  @Injectable()
  export class CommentAccessGuard implements CanActivate {
    constructor(
      @InjectModel(Comment.name) private commentModel: Model<Comment>,
      @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
      @InjectModel(Project.name) private projectModel: Model<Project>,
    ) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const req = context.switchToHttp().getRequest();
      const commentId: string = req.params.id;
      const userId: string | undefined = req.user?.id;
  
      if (!userId) throw new UnauthorizedException();
      if (!isMongoId(commentId)) throw new NotFoundException('Commentaire introuvable');
  
      const comment = await this.commentModel.findById(commentId, { ticketId: 1, authorId: 1 }).lean();
      if (!comment) throw new NotFoundException('Commentaire introuvable');
  
      const ticket = await this.ticketModel.findById(comment.ticketId, { projectId: 1 }).lean();
      if (!ticket) throw new NotFoundException('Commentaire introuvable');
  
      const role = await findMemberRole(this.projectModel, String(ticket.projectId), userId);
      if (!role) throw new NotFoundException('Commentaire introuvable');
  
      const access: CommentAccess = {
        commentId,
        ticketId: String(comment.ticketId),
        projectId: String(ticket.projectId),
        authorId: String(comment.authorId),
        userId,
        role,
      };
      req.commentAccess = access;
      return true;
    }
  }