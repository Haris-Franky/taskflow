import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, Matches, MaxLength, MinLength } from 'class-validator';

const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterDto {
  @IsNotEmpty() @MaxLength(100)
  firstName: string;

  @IsNotEmpty() @MaxLength(100)
  lastName: string;

  @Matches(/^\+?[0-9\s-]{8,15}$/, { message: 'Numéro de téléphone invalide' })
  phone: string;

  @Transform(normalizeEmail) @IsEmail()
  email: string;

  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  @MaxLength(72)
  password: string;
}