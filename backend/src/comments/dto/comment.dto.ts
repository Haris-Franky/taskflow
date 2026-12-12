import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { trim } from '../../common/transforms';

export class CommentDto {
  @Transform(trim) @IsString()
  @IsNotEmpty({ message: 'Le commentaire ne peut pas être vide' }) @MaxLength(2000)
  content: string;
}