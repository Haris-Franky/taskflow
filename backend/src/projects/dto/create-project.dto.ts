import { ProjectStatus } from '../../schemas/project.schema';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { trim } from '../../common/transforms';

export class CreateProjectDto {
  @Transform(trim) @IsString()
  @IsNotEmpty({ message: 'Le nom est obligatoire' }) @MaxLength(120)
  name: string;

  @Transform(trim) @IsString()
  @IsNotEmpty({ message: 'La description est obligatoire' }) @MaxLength(2000)
  description: string;

  // Obligatoire dans le sujet : si absent, le serveur applique ACTIVE
  @IsOptional()
  @IsEnum(ProjectStatus, { message: 'Statut invalide (ACTIVE, INACTIVE ou ARCHIVED)' })
  status?: ProjectStatus;
}