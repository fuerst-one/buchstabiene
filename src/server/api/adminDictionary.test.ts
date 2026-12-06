// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
const { guard, words, downvotes } = vi.hoisted(() => ({
  guard: vi.fn(),
  words: vi.fn(),
  downvotes: vi.fn(),
}));
vi.mock("@/zustand/useServerAuth", () => ({ serverAdminGuard: guard }));
vi.mock("@/server/admin/dictionaryData", () => ({ getDictionaryWords: words }));
vi.mock("@/server/db/db", () => ({
  db: { selectDistinct: () => ({ from: () => ({ where: downvotes }) }) },
}));
import { adminGetDictionaryPage } from "./adminDictionary";
beforeEach(() => {
  vi.resetAllMocks();
  words.mockResolvedValue(["haus", "maus"]);
  downvotes.mockResolvedValue([{ word: "maus" }]);
});
it("checks admin access before reading dictionary data", async () => {
  guard.mockRejectedValue(new Error("Forbidden"));
  await expect(adminGetDictionaryPage()).rejects.toThrow("Forbidden");
  expect(words).not.toHaveBeenCalled();
  expect(downvotes).not.toHaveBeenCalled();
});
it("applies current downvotes to the word list", async () => {
  expect(await adminGetDictionaryPage()).toMatchObject({
    words: ["haus"],
    total: 1,
  });
});
