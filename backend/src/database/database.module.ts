import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommentSchema, Comment } from '../schemas/comment.schema';
import { PasswordResetToken, PasswordResetTokenSchema } from '../schemas/password-reset-token.schema';
import { Project, ProjectSchema } from '../schemas/project.schema';
import { Ticket, TicketSchema } from '../schemas/ticket.schema';
import { User, UserSchema } from '../schemas/user.schema';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Project.name, schema: ProjectSchema },
      { name: Ticket.name, schema: TicketSchema },
      { name: Comment.name, schema: CommentSchema },
      { name: PasswordResetToken.name, schema: PasswordResetTokenSchema },
    ]),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}