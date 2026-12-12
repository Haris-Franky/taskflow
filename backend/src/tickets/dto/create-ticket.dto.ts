import { Transform } from 'class-transformer';
import {
  ArrayMaxSize, ArrayUnique, IsArray, IsDateString, IsEnum,
  IsMongoId, IsNotEmpty, IsOptional, IsString, MaxLength,
} from 'class-validator';
import { trim } from '../../common/transforms';
import { TicketStatus } from '../../schemas/ticket.schema';

export class CreateTicketDto {
  @Transform(trim) @IsString()
  @IsNotEmpty({ message: 'Le titre est obligatoire' }) @MaxLength(200)
  title: string;

  @Transform(trim) @IsString()
  @IsNotEmpty({ message: 'La description est obligatoire' }) @MaxLength(5000)
  description: string;

  // Si absent : TODO (« À faire »)
  @IsOptional()
  @IsEnum(TicketStatus, { message: 'Statut invalide (TODO, IN_PROGRESS, IN_REVIEW ou DONE)' })
  status?: TicketStatus;

  // strict : refuse les dates inexistantes comme 2026-02-31
  @IsDateString({ strict: true }, { message: "La date d'estimation est obligatoire (format AAAA-MM-JJ)" })
  dueDate: string;

  @IsOptional() @IsArray() @ArrayMaxSize(20) @ArrayUnique()
  @IsMongoId({ each: true, message: 'Identifiant de personne invalide' })
  assigneeIds?: string[];
}