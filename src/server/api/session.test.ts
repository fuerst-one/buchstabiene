// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
const { auth, findFirst } = vi.hoisted(() => ({
  auth: vi.fn(),
  findFirst: vi.fn(),
}));
vi.mock("@/auth", () => ({ auth }));
vi.mock("../db/db", () => ({ db: { query: { users: { findFirst } } } }));
import { getSessionData } from "./session";
beforeEach(() => vi.resetAllMocks());
it("never returns password hashes or private database fields in session data", async () => {
  auth.mockResolvedValue({
    user: { id: "admin", email: "admin@example.test" },
  });
  findFirst.mockResolvedValue({
    id: "admin",
    email: "admin@example.test",
    name: "Admin",
    image: null,
    isAdmin: true,
    password: "PRIVATE_HASH",
    emailVerified: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  expect(await getSessionData()).toEqual({
    user: {
      id: "admin",
      email: "admin@example.test",
      name: "Admin",
      image: null,
      isAdmin: true,
    },
  });
});
it("does not query private account data for anonymous requests", async () => {
  auth.mockResolvedValue(null);
  expect(await getSessionData()).toBeNull();
  expect(findFirst).not.toHaveBeenCalled();
});
it("does not inherit a replacement account that reuses a deleted user's email", async () => {
  auth.mockResolvedValue({
    user: { id: "deleted-user", email: "reused@example.test" },
  });
  const replacement = {
    id: "replacement-user",
    email: "reused@example.test",
    name: "Replacement",
    image: null,
    isAdmin: true,
  };
  findFirst.mockImplementation(async ({ where }) =>
    where(
      { id: "id", email: "email" },
      {
        eq: (field: keyof typeof replacement, value: string) =>
          replacement[field] === value ? replacement : undefined,
      },
    ),
  );
  expect(await getSessionData()).toBeNull();
});
