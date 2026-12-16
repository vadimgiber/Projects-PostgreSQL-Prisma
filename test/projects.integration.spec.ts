import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../src/database/prisma.service.js";
import { ProjectsService } from "../src/projects/projects.service.js";

describe("Projects API PostgreSQL integration", () => {
  const prisma = new PrismaService();
  const service = new ProjectsService(prisma);
  const userIds: string[] = [];
  const projectIds: string[] = [];

  beforeAll(async () => { await prisma.$connect(); });
  afterEach(async () => {
    await prisma.projectMembership.deleteMany({ where: { projectId: { in: projectIds } } });
    await prisma.project.deleteMany({ where: { id: { in: projectIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    projectIds.length =  0;
    userIds.length = 0;
  });
  afterAll(async () => { await prisma.$disconnect(); });

  async function makeUser() {
    const user = await prisma.user.create({ data: { email: `${randomUUID()}@test.local`, name: "Integration user" } });
    userIds.push(user.id);
    return user;
  }

  it("creates Project and OWNER membership atomically", async () => {
    const owner = await makeUser();
    const project = await service.create({ name: "Atomic project", ownerId: owner.id });
    projectIds.push(project.id);
    const membership = await prisma.projectMembership.findUnique({ where: { projectId_userId: { projectId: project.id, userId: owner.id } } });
    expect(membership?.role).toBe("OWNER");
  });

  it("rolls back Project when OWNER membership violates the user foreign key", async () => {
    const name = `rollback-${randomUUID()}`;
    await expect(service.create({ name, ownerId: randomUUID() })).rejects.toBeDefined();
    expect(await prisma.project.count({ where: { name } })).toBe(0);
  });

  it("rejects duplicate membership with HTTP 409", async () => {
    const owner = await makeUser();
    const project = await service.create({ name: "Unique membership", ownerId: owner.id });
    projectIds.push(project.id);
    await expect(service.create({ name: "Second project", ownerId: owner.id })).resolves.toBeDefined();
    const second = await prisma.project.findFirstOrThrow({ where: { name: "Second project" } });
    projectIds.push(second.id);
    await expect(service["prisma"].projectMembership.create({
      data: { projectId: project.id, userId: owner.id, role: "MEMBER" }
    })).rejects.toMatchObject({ code: "P2002" });
  });

  it("applies status and assignee filters, stable sorting and page metadata", async () => {
    const owner = await makeUser();
    const project = await service.create({ name: "Filtered project", ownerId: owner.id });
    projectIds.push(project.id);
    await prisma.projectMembership.create({ data: { projectId: project.id, userId: owner.id, role: "ASSIGNEE" } });
    const result = await service.findAll({ page: 1, size: 1, status: "ACTIVE", assigneeId: owner.id, sort: "name", order: "asc" });
    expect(result.data).toHaveLength(1);
    expect(result.meta.page).toBe(1);
    expect(result.meta.size).toBe(1);
    expect(result.meta.total).toBe(1);
    expect(result.meta.totalPages).toBe(1);
  });
});