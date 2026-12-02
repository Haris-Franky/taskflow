import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { TicketsModule } from './tickets/tickets.module';
import { CommentsModule } from './comments/comments.module';
import { ActivityModule } from './activity/activity.module';
import { PrismaModule } from './prisma/prisma.module';
import { MailModule } from './mail/mail.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), 
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 100 }], // 100 requêtes / minute / IP
      errorMessage: 'Trop de tentatives, réessayez plus tard.',
    }),
    PrismaModule, 
    MailModule, AuthModule, UsersModule, ProjectsModule, TicketsModule, CommentsModule, ActivityModule],
  controllers: [AppController], 
   providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }] ,
})
export class AppModule {}