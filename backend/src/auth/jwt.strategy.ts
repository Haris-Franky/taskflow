import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { PassportStrategy } from '@nestjs/passport';
import { isMongoId } from 'class-validator';
import { Model } from 'mongoose';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { User } from '../schemas/user.schema';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, @InjectModel(User.name) private userModel: Model<User>) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string }) {
    // Un ancien token (Postgres) contient un UUID : il est refusé proprement
    if (!isMongoId(payload.sub)) throw new UnauthorizedException();
    const user = await this.userModel.findById(payload.sub);
    if (!user) throw new UnauthorizedException();
    return user.toJSON(); // objet simple avec `id`, sans passwordHash
  }
}