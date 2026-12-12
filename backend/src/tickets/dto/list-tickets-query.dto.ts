import { IsEnum, IsMongoId, IsOptional } from 'class-validator';
import { TicketStatus } from '../../schemas/ticket.schema';

export class ListTicketsQueryDto {
  @IsOptional() @IsEnum(TicketStatus)
  status?: TicketStatus;

  @IsOptional() @IsMongoId()
  assigneeId?: string;
}