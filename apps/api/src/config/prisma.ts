// Shared Prisma Client instance.
//
// Prisma ORM 7 requires an explicit driver adapter; we use @prisma/adapter-pg
// (node-postgres) with the Neon/Postgres connection string. A single lazily
// created instance is reused across the app — Prisma Client manages its own
// connection pool.

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

let client: PrismaClient | undefined;

export function getPrisma(): PrismaClient {
  if (!client) {
    const adapter = new PrismaPg({ connectionString: process.env["DATABASE_URL"] });
    client = new PrismaClient({ adapter });
  }
  return client;
}

/** Close the pool (used by graceful shutdown and scripts). */
export async function disconnectPrisma(): Promise<void> {
  if (client) {
    await client.$disconnect();
    client = undefined;
  }
}
