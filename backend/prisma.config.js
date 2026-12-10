import { loadEnvFile } from "node:process";
import { fileURLToPath } from "node:url";
import { defineConfig, env } from "prisma/config";

try {
  loadEnvFile(fileURLToPath(new URL(".env", import.meta.url)));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
    // Solo migrate dev la necesita; generate, status y deploy funcionan sin ella (producción/CI).
    shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL || undefined,
  },
});
