import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { CreateProjectDto } from "./dto/create-project.dto.js";
import { ListProjectsQueryDto } from "./dto/list-projects-query.dto.js";
import { ProjectsService } from "./projects.service.js";

@Controller("projects")
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}
  @Get()
  findAll(@Query() query: ListProjectsQueryDto) { return this.projects.findAll(query); }
  @Post()
  create(@Body() dto: CreateProjectDto) { return this.projects.create(dto); }
}