import { ConflictException, Injectable } from "@nestjs/common";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../database/prisma.service.js";
import { CreateProjectDto } from "./dto/create-project.dto.js";
import { ListProjectsQueryDto } from "./dto/list-projects-query.dto.js";

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ListProjectsQueryDto) {
    const page = query.page ?? 1;
    const size = query.size ?? 10;
    const where: Prisma.ProjectWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.assigneeId ? { memberships: { some: { userId: query.assigneeId, role: "ASSIGNEE" } } } : {})
    };
    const direction = query.order ?? "desc";
    const sort = query.sort ?? "createdAt";
    const orderBy: Prisma.ProjectOrderByWithRelationInput[] = [
      { [sort]: direction },
      { id: direction }
    ];
    const [data, total] = await this.prisma.$transaction([
      this.prisma.project.findMany({ where, skip: (page - 1) * size, take: size, orderBy, include: { memberships: true } }),
      this.prisma.project.count({ where })
    ]);
    const totalPages = Math.ceil(total / size);
    return { data, meta: { page, size, total, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 && total > 0 } };
  }

  async addMember(projectId: string, userId: string, role: "OWNER" | "ASSIGNEE" | "MEMBER" = "MEMBER") {
    try {
      return await this.prisma.projectMembership.create({ data: { projectId, userId, role } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException({ code: "MEMBERSHIP_ALREADY_EXISTS", message: "Користувач уже є учасником проєкту" });
      }
      throw error;
    }
  }

  async create(dto: CreateProjectDto) {
    try {
      return await this.prisma.$transaction(async tx => {
        const project = await tx.project.create({ data: { name: dto.name, description: dto.description } });
        await tx.projectMembership.create({ data: { projectId: project.id, userId: dto.ownerId, role: "OWNER" } });
        return project;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException({ code: "MEMBERSHIP_ALREADY_EXISTS", message: "Користувач уже є учасником проєкту" });
      }
      throw error;
    }
  }
}