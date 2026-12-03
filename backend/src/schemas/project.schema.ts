import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { applyJson } from '../common/json';

export enum ProjectStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
}

// TEAM = « équipe » du sujet (rôle de membre)
export enum MemberRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  TEAM = 'TEAM',
}

@Schema({ _id: false })
export class Member {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, enum: Object.values(MemberRole), required: true })
  role: MemberRole;

  @Prop({ type: Date, default: () => new Date() })
  joinedAt: Date;
}

export const MemberSchema = SchemaFactory.createForClass(Member);

@Schema({ timestamps: true })
export class Project {
  @Prop({ required: true, trim: true, maxlength: 120 })
  name: string;

  @Prop({ required: true, trim: true, maxlength: 2000 })
  description: string;

  @Prop({ type: String, enum: Object.values(ProjectStatus), default: ProjectStatus.ACTIVE })
  status: ProjectStatus;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  ownerId: Types.ObjectId;

  @Prop({ type: [MemberSchema], default: [] })
  members: Member[];
}

export type ProjectDocument = HydratedDocument<Project>;
export const ProjectSchema = SchemaFactory.createForClass(Project);
applyJson(ProjectSchema);