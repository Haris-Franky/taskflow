import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { publicUserSelect } from './users.constants';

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
}