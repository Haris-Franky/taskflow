import { IsEnum } from 'class-validator';
import { TicketStatus } from '../../schemas/ticket.schema';

export class UpdateStatusDto {
  @IsEnum(TicketStatus, { message: 'Statut invalide (TODO, IN_PROGRESS, IN_REVIEW ou DONE)' })
  status: TicketStatus;
}