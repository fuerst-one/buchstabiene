import { afterEach, describe, expect, it, vi } from "vitest";

const runMigrations = vi.fn();
vi.mock("@/server/db/migrate", () => ({ runMigrations }));

const { register } = await import("./instrumentation");

describe("instrumentation register", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    runMigrations.mockReset();
  });

  it("runs database migrations on Node.js server start when enabled", async () => {
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    vi.stubEnv("RUN_DB_MIGRATIONS", "true");
    await register();
    expect(runMigrations).toHaveBeenCalledOnce();
  });

  it("skips migrations when the flag is not set", async () => {
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    vi.stubEnv("RUN_DB_MIGRATIONS", "");
    await register();
    expect(runMigrations).not.toHaveBeenCalled();
  });

  it("skips migrations outside the Node.js runtime", async () => {
    vi.stubEnv("NEXT_RUNTIME", "edge");
    vi.stubEnv("RUN_DB_MIGRATIONS", "true");
    await register();
    expect(runMigrations).not.toHaveBeenCalled();
  });

  it("exits the process when a migration fails", async () => {
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    vi.stubEnv("RUN_DB_MIGRATIONS", "true");
    runMigrations.mockRejectedValueOnce(new Error("migration failed"));
    const exit = vi
      .spyOn(process, "exit")
      .mockImplementation(() => undefined as never);
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    await register();
    expect(exit).toHaveBeenCalledWith(1);
    expect(consoleError).toHaveBeenCalled();
    exit.mockRestore();
    consoleError.mockRestore();
  });
});
