/* eslint-disable node/no-process-env */
import { PrismaClient } from "../../prisma/index.js";

/**
 * Global Prisma client instance
 *
 * This singleton pattern ensures we only create one Prisma client instance
 * per application lifecycle, which is important for connection pooling
 * and avoiding "too many connections" errors.
 *
 * @example
 * ```typescript
 * import { prisma } from "@/lib/prisma";
 *
 * const users = await prisma.user.findMany();
 * ```
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
