import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TicketAccessGuard } from '../tickets/guards/ticket-access.guard';
import { CommentAccess } from './comments.types';
import { CommentsService } from './comments.service';
import { CurrentCommentAccess } from './decorators/current-comment-access.decorator';
import { CommentDto } from './dto/comment.dto';
import { CommentAccessGuard } from './guards/comment-access.guard';

@Controller()
@UseGuards(JwtAuthGuard)
export class CommentsController {
  constructor(private comments: CommentsService) {}

  @Get('tickets/:id/comments')
  @UseGuards(TicketAccessGuard)
  list(@Param('id') ticketId: string) {
    return this.comments.list(ticketId);
  }

  @Post('tickets/:id/comments')
  @UseGuards(TicketAccessGuard)
  create(@Param('id') ticketId: string, @CurrentUser() user: { id: string }, @Body() dto: CommentDto) {
    return this.comments.create(ticketId, user.id, dto);
  }

  @Patch('comments/:id')
  @UseGuards(CommentAccessGuard)
  update(@CurrentCommentAccess() access: CommentAccess, @Body() dto: CommentDto) {
    return this.comments.update(access, dto);
  }

  @Delete('comments/:id')
  @UseGuards(CommentAccessGuard)
  remove(@CurrentCommentAccess() access: CommentAccess) {
    return this.comments.remove(access);
  }
}