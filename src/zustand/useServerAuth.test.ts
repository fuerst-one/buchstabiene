// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/lib/errors";

const { getSessionData } = vi.hoisted(() => ({ getSessionData: vi.fn() }));
vi.mock("@/server/api/session", () => ({ getSessionData }));

const { serverAdminGuard, getServerSessionUser } = await import(
  "./useServerAuth"
);

const admin = { id: "u1", email: "admin@example.com", isAdmin: true };

describe("server auth", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("revokes admin access as soon as the stored user loses the role", async () => {
    getSessionData.mockResolvedValueOnce({ user: admin });
    await expect(serverAdminGuard()).resolves.toEqual({ user: admin });

    getSessionData.mockResolvedValueOnce({
      user: { ...admin, isAdmin: false },
    });
    await expect(serverAdminGuard()).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("returns no user once the account was deleted", async () => {
    getSessionData.mockResolvedValueOnce({ user: admin });
    await getServerSessionUser();
    getSessionData.mockResolvedValueOnce(null);
    await expect(getServerSessionUser()).resolves.toBeNull();
  });
});
