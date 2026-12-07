import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool, type PoolConfig } from "pg";
import "dotenv/config";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
};

function isLocalDatabaseUrl(connectionString: string): boolean {
  return (
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1") ||
    connectionString.includes("sslmode=disable")
  );
}

function resolveConnectionString(): string {
  const primary = process.env.DATABASE_URL?.trim();
  const pooled =
    process.env.DATABASE_URL_POOLED?.trim() ||
    process.env.POSTGRES_URL?.trim();

  let selected = primary || pooled;
  if (!selected) {
    throw new Error("DATABASE_URL is required to connect Prisma to PostgreSQL.");
  }

  // On Vercel serverless, Supabase direct hosts (IPv6-only) and Accelerate URLs cannot be used directly by pg Pool.
  if (
    pooled &&
    (selected.startsWith("prisma+postgres://") ||
      /db\.[a-z0-9]+\.supabase\.co/i.test(selected))
  ) {
    selected = pooled;
  }

  return selected;
}

function stripConflictingSslMode(connectionString: string): string {
  try {
    const url = new URL(connectionString);
    const sslMode = url.searchParams.get("sslmode");
    // pg-connection-string overwrites poolConfig.ssl when sslmode=prefer/require/verify-ca is in the URL.
    if (sslMode && sslMode !== "disable") {
      url.searchParams.delete("sslmode");
    }
    return url.toString();
  } catch {
    return connectionString;
  }
}

function getPool(): Pool {
  if (!globalForPrisma.pgPool) {
    const rawConnectionString = resolveConnectionString();
    const isLocal = isLocalDatabaseUrl(rawConnectionString);
    const connectionString = isLocal
      ? rawConnectionString
      : stripConflictingSslMode(rawConnectionString);

    const poolConfig: PoolConfig = {
      connectionString,
      max: process.env.NODE_ENV === "production" ? 5 : 10,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 10000,
    };

    // Cloud PostgreSQL providers (Supabase, Neon, etc.) require SSL on serverless runtimes.
    if (!isLocal) {
      poolConfig.ssl = { rejectUnauthorized: false };
    }

    globalForPrisma.pgPool = new Pool(poolConfig);
  }
  return globalForPrisma.pgPool;
}

function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    const pool = getPool();
    const adapter = new PrismaPg(pool);
    globalForPrisma.prisma = new PrismaClient({
      adapter,
      log: ["error", "warn"],
    });
  }
  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
