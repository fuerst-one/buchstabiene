// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
const { values, guard } = vi.hoisted(() => ({
  values: vi.fn(),
  guard: vi.fn(),
}));
vi.mock("@/zustand/useServerAuth", () => ({
  serverSessionGuard: guard,
  serverAdminGuard: guard,
  getServerSessionUser: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("./game", () => ({ publicGetGameByDate: vi.fn() }));
vi.mock("@/server/db/db", () => ({
  db: {
    insert: () => ({
      values: (value: unknown) => {
        values(value);
        return {
          onConflictDoUpdate: () => ({ returning: async () => [{}] }),
          returning: async () => [{}],
        };
      },
    }),
    delete: () => ({ where: async () => undefined }),
  },
}));
import { userAddWordVotes } from "./wordVotes";
import { adminCreateDictionaryAmendment } from "./dictionaryAmendments";
beforeEach(() => {
  vi.clearAllMocks();
  guard.mockResolvedValue({ user: { id: "current-player" } });
});
it("rejects malformed, oversized, and out-of-range votes before writing", async () => {
  for (const [words, vote] of [
    [[{ word: "haus", userId: "admin" }], -1],
    [["x".repeat(65)], -1],
    [["haus"], 2147483647],
    [Array(1001).fill("haus"), -1],
  ] as const) {
    await expect(
      userAddWordVotes(words as unknown as string[], vote),
    ).rejects.toThrow();
  }
  expect(values).not.toHaveBeenCalled();
});
it("normalizes and deduplicates words while using only the signed-in user's id", async () => {
  await userAddWordVotes([" Haus ", "haus", "MAUS"], -1);
  expect(values).toHaveBeenCalledWith([
    { userId: "current-player", word: "haus", vote: -1 },
    { userId: "current-player", word: "maus", vote: -1 },
  ]);
});
it("rejects invalid amendment reasons, conflicting lists, and oversized words", async () => {
  await expect(
    adminCreateDictionaryAmendment(["haus"], [], "forged" as never),
  ).rejects.toThrow();
  await expect(
    adminCreateDictionaryAmendment(["haus"], ["HAUS"]),
  ).rejects.toThrow();
  await expect(
    adminCreateDictionaryAmendment(["x".repeat(65)], []),
  ).rejects.toThrow();
  expect(values).not.toHaveBeenCalled();
});
it("checks authorization before processing malformed mutation inputs", async () => {
  guard.mockRejectedValue(new Error("Unauthorized"));
  await expect(userAddWordVotes(null as never)).rejects.toThrow("Unauthorized");
  await expect(
    adminCreateDictionaryAmendment(null as never, []),
  ).rejects.toThrow("Unauthorized");
  expect(values).not.toHaveBeenCalled();
});
