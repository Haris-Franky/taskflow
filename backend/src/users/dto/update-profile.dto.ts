import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, Matches, MaxLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional() @IsNotEmpty() @MaxLength(100)
  firstName?: string;

  @IsOptional() @IsNotEmpty() @MaxLength(100)
  lastName?: string;

  @IsOptional() @Matches(/^\+?[0-9\s-]{8,15}$/, { message: 'Numéro de téléphone invalide' })
  phone?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email?: string;
}