import "@/env";
import { defineConfig } from "drizzle-kit";
import { DB_MIGRATIONS } from "@/config";

export default defineConfig({
  schema: "./src/server/db/schema.ts",
  out: DB_MIGRATIONS.folder,
  dialect: "postgresql",
  // The database is shared with other apps (e.g. NocoDB tables in public), so
  // drizzle-kit must not treat their tables as removable drift.
  tablesFilter: [
    "users",
    "account",
    "games",
    "saved_games",
    "word_votes",
    "dictionary_amendments",
    "dictionary_amendment_affected_games",
  ],
  dbCredentials: {
    url: process.env.POSTGRES_URL!,
  },
  migrations: {
    table: DB_MIGRATIONS.table,
    schema: DB_MIGRATIONS.schema,
  },
  verbose: true,
  strict: true,
});
