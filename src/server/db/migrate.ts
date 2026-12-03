import { migrate } from "drizzle-orm/node-postgres/migrator";
import { DB_MIGRATIONS } from "@/config";
import { db } from "./db";

export const runMigrations = () =>
  migrate(db, {
    migrationsFolder: DB_MIGRATIONS.folder,
    migrationsTable: DB_MIGRATIONS.table,
    migrationsSchema: DB_MIGRATIONS.schema,
  });
