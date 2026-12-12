import { Body, Controller, Delete, Get, Param, Patch, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentTicketAccess } from './decorators/current-ticket-access.decorator';
import { SetAssigneesDto } from './dto/set-assignees.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketAccessGuard } from './guards/ticket-access.guard';
import { TicketsService } from './tickets.service';
import { TicketAccess } from './tickets.types';

@Controller('tickets')
@UseGuards(JwtAuthGuard)
export class TicketsController {
  constructor(private tickets: TicketsService) {}

  @Get(':id')
  @UseGuards(TicketAccessGuard)
  findOne(@Param('id') id: string) {
    return this.tickets.findOne(id);
  }

  @Patch(':id')
  @UseGuards(TicketAccessGuard)
  update(@Param('id') id: string, @Body() dto: UpdateTicketDto) {
    return this.tickets.update(id, dto);
  }

  @Patch(':id/status')
  @UseGuards(TicketAccessGuard)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.tickets.updateStatus(id, dto);
  }

  @Put(':id/assignees')
  @UseGuards(TicketAccessGuard)
  setAssignees(@CurrentTicketAccess() access: TicketAccess, @Body() dto: SetAssigneesDto) {
    return this.tickets.setAssignees(access, dto);
  }

  // Seul le créateur : vérifié dans le service
  @Delete(':id')
  @UseGuards(TicketAccessGuard)
  remove(@CurrentTicketAccess() access: TicketAccess) {
    return this.tickets.remove(access);
  }
}