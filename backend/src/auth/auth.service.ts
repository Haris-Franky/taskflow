import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'crypto';
import { Model } from 'mongoose';
import { isDuplicateKey } from '../common/mongo-errors';
import { MailService } from '../mail/mail.service';
import { PasswordResetToken } from '../schemas/password-reset-token.schema';
import { User } from '../schemas/user.schema';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(PasswordResetToken.name) private tokenModel: Model<PasswordResetToken>,
    private jwt: JwtService,
    private mail: MailService,
    private config: ConfigService,
  ) {}

  private sign(userId: string, email: string) {
    return this.jwt.signAsync({ sub: userId, email });
  }

  async register(dto: RegisterDto) {
    const passwordHash = await argon2.hash(dto.password);
    try {
      const user = await this.userModel.create({
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        email: dto.email,
        passwordHash,
      });
      return { user: user.toJSON(), accessToken: await this.sign(user.id, user.email) };
    } catch (error) {
      // L'unicité est garantie par l'index unique : pas de "vérifier puis insérer" (course possible)
      if (isDuplicateKey(error)) throw new ConflictException('Cet email est déjà utilisé');
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email }).select('+passwordHash');
    const valid = user && (await argon2.verify(user.passwordHash, dto.password));
    if (!user || !valid) throw new UnauthorizedException('Email ou mot de passe incorrect');

    return { user: user.toJSON(), accessToken: await this.sign(user.id, user.email) };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userModel.findOne({ email: dto.email });

    if (user) {
      const token = randomBytes(32).toString('hex');

      // On invalide les anciennes demandes non utilisées, puis on crée la nouvelle
      await this.tokenModel.deleteMany({ userId: user._id, usedAt: null });
      await this.tokenModel.create({
        userId: user._id,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 heure
      });

      const link = `${this.config.get('FRONTEND_URL')}/reset-password?token=${token}`;
      await this.mail.sendPasswordReset(user.email, user.firstName, link);
    }

    return { message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const now = new Date();

    // Une seule opération atomique : on vérifie ET on consomme le token.
    // Deux requêtes simultanées avec le même lien ne peuvent pas réussir toutes les deux.
    // (expiresAt est testé aussi, car l'index TTL ne purge que toutes les ~60 secondes)
    const record = await this.tokenModel.findOneAndUpdate(
      { tokenHash: sha256(dto.token), usedAt: null, expiresAt: { $gt: now } },
      { usedAt: now },
    );
    if (!record) throw new BadRequestException('Lien invalide ou expiré');

    const passwordHash = await argon2.hash(dto.password);
    await this.userModel.updateOne({ _id: record.userId }, { passwordHash });

    return { message: 'Mot de passe mis à jour. Vous pouvez vous connecter.' };
  }
}