import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const { dictionary } = vi.hoisted(() => ({ dictionary: vi.fn() }));
vi.mock("@/server/api/adminDictionary", () => ({
  adminGetDictionaryPage: dictionary,
}));
vi.mock("@/server/api/wordVotes", () => ({ userAddWordVotes: vi.fn() }));
import DictionaryPage from "./page";
afterEach(cleanup);
it("preserves search and word-type filters in pagination links", async () => {
  dictionary.mockResolvedValue({
    words: ["abcdefg"],
    total: 250,
    page: 2,
    pages: 3,
  });
  render(
    await DictionaryPage({
      searchParams: Promise.resolve({ q: "abc", kind: "pangrams", page: "2" }),
    }),
  );
  expect(dictionary).toHaveBeenCalledWith({
    query: "abc",
    kind: "pangrams",
    page: 2,
  });
  expect(screen.getByRole("link", { name: "Next" }).getAttribute("href")).toBe(
    "/admin/dictionary?q=abc&kind=pangrams&page=3",
  );
  expect(
    screen.getByRole("link", { name: "Previous" }).getAttribute("href"),
  ).toBe("/admin/dictionary?q=abc&kind=pangrams&page=1");
});
