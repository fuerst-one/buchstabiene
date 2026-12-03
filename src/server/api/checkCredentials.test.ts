// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcrypt";
import { InvalidCredentialsError } from "@/lib/errors";

const { candidates } = vi.hoisted(() => ({
  candidates: [] as { id: string; email: string; password: string }[],
}));

vi.mock("@/server/db/db", () => ({
  db: { query: { users: { findMany: async () => candidates } } },
}));

const { checkCredentials } = await import("./checkCredentials");

const account = async (id: string, email: string, password: string) => ({
  id,
  email,
  password: await bcrypt.hash(password, 4),
});

describe("checkCredentials with legacy accounts differing only by email case", () => {
  beforeEach(() => {
    candidates.length = 0;
  });

  it("logs in the account whose password matches, whichever row comes first", async () => {
    candidates.push(
      await account("squatter", "Foo@example.de", "other-password"),
      await account("owner", "foo@example.de", "correct-password"),
    );
    const user = await checkCredentials("foo@example.de", "correct-password");
    expect(user.id).toBe("owner");
  });

  it("rejects a password that matches none of the candidates", async () => {
    candidates.push(
      await account("owner", "foo@example.de", "correct-password"),
    );
    await expect(
      checkCredentials("foo@example.de", "wrong-password"),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });
});
