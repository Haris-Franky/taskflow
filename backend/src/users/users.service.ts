import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { publicUserSelect } from './users.constants';
import { BadRequestException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findMe(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: publicUserSelect });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    return user;
  }

  async updateMe(id: string, dto: UpdateProfileDto) {
    if (dto.email) {
      const other = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (other && other.id !== id) throw new ConflictException('Cet email est déjà utilisé');
    }
    return this.prisma.user.update({ where: { id }, data: dto, select: publicUserSelect });
  }

  async changePassword(id: string, dto: ChangePasswordDto) {
    // On a besoin du hash ici (publicUserSelect ne le contient pas)
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const valid = await argon2.verify(user.passwordHash, dto.currentPassword);
    if (!valid) throw new BadRequestException('Mot de passe actuel incorrect');

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException("Le nouveau mot de passe doit être différent de l'ancien");
    }

    const passwordHash = await argon2.hash(dto.newPassword);

    // Transaction : changement du mot de passe + invalidation des liens "mot de passe oublié" en attente
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data: { passwordHash } }),
      this.prisma.passwordResetToken.deleteMany({ where: { userId: id, usedAt: null } }),
    ]);

    return { message: 'Mot de passe modifié avec succès' };
  }
}