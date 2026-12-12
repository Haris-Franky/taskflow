import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProjectMemberGuard } from '../projects/guards/project-member.guard';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { ListTicketsQueryDto } from './dto/list-tickets-query.dto';
import { TicketsService } from './tickets.service';

@Controller('projects/:id/tickets')
@UseGuards(JwtAuthGuard)
export class ProjectTicketsController {
  constructor(private tickets: TicketsService) {}

  @Get()
  @UseGuards(ProjectMemberGuard)
  list(@Param('id') id: string, @Query() query: ListTicketsQueryDto) {
    return this.tickets.list(id, query);
  }

  // Tout membre (propriétaire, admin, équipe) peut créer et assigner
  @Post()
  @UseGuards(ProjectMemberGuard)
  create(@Param('id') id: string, @CurrentUser() user: { id: string }, @Body() dto: CreateTicketDto) {
    return this.tickets.create(id, user.id, dto);
  }
}