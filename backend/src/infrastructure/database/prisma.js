import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

export const DEFAULT_POOL_MAX = 10;

// max: conexiones simultáneas a PostgreSQL (DB_POOL_MAX). Ajustar según el
// límite del servidor de base de datos y el número de instancias del backend.
export function createDatabase(connectionString, { poolMax = DEFAULT_POOL_MAX } = {}) {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5000, max: poolMax }),
  });
}
