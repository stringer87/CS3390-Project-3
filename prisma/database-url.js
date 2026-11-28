import "dotenv/config";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const configuredUrl = process.env.DATABASE_URL || "file:./prisma/player.db";

if (!configuredUrl.startsWith("file:")) {
  throw new Error(
    "DATABASE_URL must be a SQLite file URL, such as file:./prisma/player.db",
  );
}

export const databaseUrl = `file:${resolve(projectRoot, configuredUrl.slice(5))}`;
