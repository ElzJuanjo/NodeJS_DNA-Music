import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

// En desarrollo, reutilizamos la instancia guardada en globalThis
// para evitar agotar las conexiones con hot-reload de nodemon.
// En producción, globalThis.__prisma es siempre undefined, así que
// se crea una sola instancia nueva por proceso.
export const prisma: PrismaClient =
  globalThis.__prisma ?? new PrismaClient();

if (process.env["NODE_ENV"] !== "production") {
  globalThis.__prisma = prisma;
}
