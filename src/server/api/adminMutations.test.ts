// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
const { revalidatePath, insert, remove, guard } = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  insert: vi.fn(),
  remove: vi.fn(),
  guard: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("./game", () => ({ publicGetGameByDate: vi.fn() }));
vi.mock("@/zustand/useServerAuth", () => ({
  serverAdminGuard: guard,
  serverSessionGuard: async () => ({ user: { id: "admin" } }),
  getServerSessionUser: vi.fn(),
}));
vi.mock("@/server/db/db", () => ({
  db: {
    insert: () => ({
      values: (value: unknown) => {
        insert(value);
        return {
          returning: async () => [{ id: 1 }],
          onConflictDoUpdate: () => ({
            returning: async () => [{ word: "haus" }],
          }),
        };
      },
    }),
    delete: () => ({ where: remove }),
  },
}));
import { adminCreateDictionaryAmendment } from "./dictionaryAmendments";
import { userAddWordVotes } from "./wordVotes";
beforeEach(() => vi.clearAllMocks());
it("does not write empty votes or amendments", async () => {
  await userAddWordVotes([], -1);
  await expect(adminCreateDictionaryAmendment([], [])).rejects.toThrow();
  expect(insert).not.toHaveBeenCalled();
});
it("refreshes both admin sections after votes or amendments change", async () => {
  await userAddWordVotes(["haus"], -1);
  expect(revalidatePath).toHaveBeenCalledWith("/admin", "layout");
  revalidatePath.mockClear();
  await adminCreateDictionaryAmendment(["haus"], []);
  expect(revalidatePath).toHaveBeenCalledWith("/admin", "layout");
});
