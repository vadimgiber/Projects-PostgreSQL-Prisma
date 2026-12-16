import { Module } from "@nestjs/common";
import { PrismaService } from "./database/prisma.service.js";
import { ProjectsModule } from "./projects/projects.module.js";

@Module({ imports: [ProjectsModule], providers: [PrismaService] })
export class AppModule {}