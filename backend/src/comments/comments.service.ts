import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { oid } from '../common/object-id';
import { loadPeople } from '../common/people';
import { Comment, CommentDocument } from '../schemas/comment.schema';
import { User } from '../schemas/user.schema';
import { CommentAccess } from './comments.types';
import { CommentDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<Comment>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  // Chaque commentaire est renvoyé avec son auteur (exigence du sujet)
  private async present(comments: CommentDocument[]) {
    const people = await loadPeople(this.userModel, comments.map((c) => c.authorId));
    return comments.map((c) => ({
      ...c.toJSON(),
      ticketId: String(c.ticketId),
      authorId: String(c.authorId),
      author: people.get(String(c.authorId)) ?? null,
    }));
  }

  // Du plus ancien au plus récent
  async list(ticketId: string) {
    const comments = await this.commentModel.find({ ticketId: oid(ticketId) }).sort({ createdAt: 1 });
    return this.present(comments);
  }

  async create(ticketId: string, userId: string, dto: CommentDto) {
    const comment = await this.commentModel.create({
      ticketId: oid(ticketId),
      authorId: oid(userId),
      content: dto.content,
    });
    return (await this.present([comment]))[0];
  }

  // Seul l'auteur peut modifier
  async update(access: CommentAccess, dto: CommentDto) {
    if (access.authorId !== access.userId) {
      throw new ForbiddenException("Seul l'auteur peut modifier son commentaire");
    }
    const comment = await this.commentModel.findOneAndUpdate(
      { _id: oid(access.commentId), authorId: oid(access.userId) }, // double sécurité dans le filtre
      { $set: { content: dto.content } },
      { new: true, runValidators: true },
    );
    if (!comment) throw new NotFoundException('Commentaire introuvable');
    return (await this.present([comment]))[0];
  }

  // Seul l'auteur peut supprimer
  async remove(access: CommentAccess) {
    if (access.authorId !== access.userId) {
      throw new ForbiddenException("Seul l'auteur peut supprimer son commentaire");
    }
    await this.commentModel.deleteOne({ _id: oid(access.commentId), authorId: oid(access.userId) });
    return { message: 'Commentaire supprimé' };
  }
}