// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextAuthConfig } from "next-auth";
import type { CredentialsConfig } from "next-auth/providers/credentials";
import { InvalidCredentialsError, UserNotFoundError } from "@/lib/errors";

const { checkCredentials, configure } = vi.hoisted(() => ({
  checkCredentials: vi.fn(),
  configure: vi.fn<(config: NextAuthConfig) => object>(() => ({})),
}));
vi.mock("next-auth", () => ({ default: configure }));
vi.mock("@/server/api/checkCredentials", () => ({ checkCredentials }));
vi.mock("@/server/db/db", () => ({ db: {} }));
vi.mock("@auth/drizzle-adapter", () => ({ DrizzleAdapter: () => ({}) }));

await import("./auth");
const config = configure.mock.calls[0][0] as NextAuthConfig;
const provider = config.providers[0] as unknown as {
  options: CredentialsConfig;
};
const authorize = (email = "player@example.com", password = "test-password") =>
  provider.options.authorize(
    { email, password },
    new Request("https://example.com"),
  );

describe("credential verification", () => {
  beforeEach(() => {
    checkCredentials.mockReset();
  });

  it("does not turn a database outage into incorrect credentials", async () => {
    const failure = new Error("database unavailable");
    checkCredentials.mockRejectedValue(failure);
    await expect(authorize()).rejects.toBe(failure);
  });

  it.each([new UserNotFoundError(), new InvalidCredentialsError()])(
    "rejects invalid credentials without revealing which field was wrong",
    async (error) => {
      checkCredentials.mockRejectedValue(error);
      await expect(authorize()).resolves.toBeNull();
    },
  );

  it("rejects malformed input before querying users", async () => {
    await expect(authorize("invalid", "short")).resolves.toBeNull();
    expect(checkCredentials).not.toHaveBeenCalled();
  });

  it("matches email addresses regardless of letter case and surrounding spaces", async () => {
    await authorize(" Player@Example.COM ");
    expect(checkCredentials).toHaveBeenCalledWith(
      "player@example.com",
      "test-password",
    );
  });

  it("returns the authenticated user for valid credentials", async () => {
    const user = {
      id: "player-1",
      email: "player@example.com",
      name: "Player",
    };
    checkCredentials.mockResolvedValue(user);
    await expect(authorize()).resolves.toEqual(user);
  });
});

it("binds session identity to the signed JWT subject", async () => {
  const session = {
    user: { id: "forged-id", email: "player@example.com", name: "Player" },
    expires: "2099-01-01",
  };
  const result = await config.callbacks!.session!({
    session,
    token: { sub: "verified-user-id" },
  } as never);
  expect(result.user?.id).toBe("verified-user-id");
});
it("does not trust an existing session id when the signed subject is missing", async () => {
  const session = {
    user: { id: "forged-id", email: "player@example.com" },
    expires: "2099-01-01",
  };
  const result = await config.callbacks!.session!({
    session,
    token: {},
  } as never);
  expect(result.user?.id).toBe("");
});
