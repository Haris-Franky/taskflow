import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { MemberRole, ProjectMember } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentMember } from './decorators/current-member.decorator';
import { ProjectRoles } from './decorators/project-roles.decorator';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectMemberGuard } from './guards/project-member.guard';
import { ProjectsService } from './projects.service';

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(private projects: ProjectsService) {}

  @Get()
  findAll(@CurrentUser() user: { id: string }) {
    return this.projects.findAllForUser(user.id);
  }

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateProjectDto) {
    return this.projects.create(user.id, dto);
  }

  @Get(':id')
  @UseGuards(ProjectMemberGuard)
  findOne(@Param('id') id: string, @CurrentMember() member: ProjectMember) {
    return this.projects.findOne(id, member.role);
  }

  @Patch(':id')
  @ProjectRoles(MemberRole.OWNER, MemberRole.ADMIN)
  @UseGuards(ProjectMemberGuard)
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projects.update(id, dto);
  }

  // Seul le propriétaire (créateur) peut supprimer
  @Delete(':id')
  @ProjectRoles(MemberRole.OWNER)
  @UseGuards(ProjectMemberGuard)
  remove(@Param('id') id: string) {
    return this.projects.remove(id);
  }
}