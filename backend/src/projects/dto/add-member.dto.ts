import { MemberRole } from '../../schemas/project.schema';
import { Transform } from 'class-transformer';
import { IsEmail, IsIn } from 'class-validator';

export class AddMemberDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  // OWNER est impossible : il n'y a qu'un propriétaire, le créateur du projet
  @IsIn([MemberRole.ADMIN, MemberRole.TEAM], { message: 'Rôle invalide (ADMIN ou TEAM)' })
  role: MemberRole;
}