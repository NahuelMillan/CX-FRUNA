// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

// Mantenemos una única instancia del cliente de Prisma en desarrollo
// para evitar exceder el límite de conexiones de la base de datos.
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: ["query", "error", "warn"],
});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;