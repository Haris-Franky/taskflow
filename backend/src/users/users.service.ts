import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as argon2 from 'argon2';
import { Model } from 'mongoose';
import { isDuplicateKey } from '../common/mongo-errors';
import { PasswordResetToken } from '../schemas/password-reset-token.schema';
import { User } from '../schemas/user.schema';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(PasswordResetToken.name) private tokenModel: Model<PasswordResetToken>,
  ) {}

  async findMe(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    return user.toJSON();
  }

  async updateMe(id: string, dto: UpdateProfileDto) {
    try {
      const user = await this.userModel.findByIdAndUpdate(
        id,
        { $set: { ...dto } },
        { new: true, runValidators: true },
      );
      if (!user) throw new NotFoundException('Utilisateur introuvable');
      return user.toJSON();
    } catch (error) {
      if (isDuplicateKey(error)) throw new ConflictException('Cet email est déjà utilisé');
      throw error;
    }
  }

  async changePassword(id: string, dto: ChangePasswordDto) {
    const user = await this.userModel.findById(id).select('+passwordHash');
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const valid = await argon2.verify(user.passwordHash, dto.currentPassword);
    if (!valid) throw new BadRequestException('Mot de passe actuel incorrect');

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException("Le nouveau mot de passe doit être différent de l'ancien");
    }

    user.passwordHash = await argon2.hash(dto.newPassword);
    await user.save();
    // On invalide les liens "mot de passe oublié" en attente
    await this.tokenModel.deleteMany({ userId: user._id, usedAt: null });

    return { message: 'Mot de passe modifié avec succès' };
  }
}