export async function register() {
  if (
    process.env.NEXT_RUNTIME !== "nodejs" ||
    process.env.RUN_DB_MIGRATIONS !== "true"
  ) {
    return;
  }
  const { runMigrations } = await import("@/server/db/migrate");
  try {
    await runMigrations();
  } catch (error) {
    console.error("Database migration failed", error);
    // Next.js only logs errors thrown here and keeps serving 500s against an outdated schema
    process.exit(1);
  }
}
