import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ParseObjectIdPipe } from '../common/object-id';
import { MemberRole } from '../schemas/project.schema';
import { CurrentMember } from './decorators/current-member.decorator';
import { ProjectRoles } from './decorators/project-roles.decorator';
import { AddMemberDto } from './dto/add-member.dto';
import { ProjectMemberGuard } from './guards/project-member.guard';
import { ProjectMembersService } from './project-members.service';
import { ProjectMembership } from './projects.types';

@Controller('projects/:id/members')
@UseGuards(JwtAuthGuard)
export class ProjectMembersController {
  constructor(private members: ProjectMembersService) {}

  @Get()
  @UseGuards(ProjectMemberGuard)
  list(@Param('id') id: string) {
    return this.members.list(id);
  }

  @Post()
  @ProjectRoles(MemberRole.OWNER, MemberRole.ADMIN)
  @UseGuards(ProjectMemberGuard)
  add(
    @Param('id') id: string,
    @CurrentMember() me: ProjectMembership,
    @Body() dto: AddMemberDto,
  ) {
    return this.members.add(id, me.role, dto);
  }

  // Tout membre passe le guard : les règles fines (qui peut retirer qui) sont dans le service
  @Delete(':userId')
  @UseGuards(ProjectMemberGuard)
  remove(
    @Param('id') id: string,
    @Param('userId', ParseObjectIdPipe) userId: string,
    @CurrentMember() me: ProjectMembership,
  ) {
    return this.members.remove(id, userId, { id: me.userId, role: me.role });
  }
}