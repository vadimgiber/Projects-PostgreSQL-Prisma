import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from "@nestjs/common";
import { AddProjectMemberDto } from "./dto/add-project-member.dto.js";
import { CreateProjectDto } from "./dto/create-project.dto.js";
import { ListProjectsQueryDto } from "./dto/list-projects-query.dto.js";
import { ProjectsService } from "./projects.service.js";

@Controller("projects")
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}
  @Get()
  findAll(@Query() query: ListProjectsQueryDto) { return this.projects.findAll(query); }
  @Post(":id/members")
  addMember(@Param("id", new ParseUUIDPipe()) id: string, @Body() dto: AddProjectMemberDto) { return this.projects.addMember(id, dto.userId, dto.role); }
  @Post()
  create(@Body() dto: CreateProjectDto) { return this.projects.create(dto); }
}