import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });
async function main() {
  await prisma.user.upsert({ where: { email: "owner@example.com" }, update: {}, create: { email: "owner@example.com", name: "Demo Owner" } });
}
main().finally(() => prisma.$disconnect());