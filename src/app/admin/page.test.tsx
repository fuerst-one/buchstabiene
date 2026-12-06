import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const { votes, dictionary } = vi.hoisted(() => ({
  votes: vi.fn(),
  dictionary: vi.fn(),
}));
vi.mock("@/server/admin/wordVotesData", () => ({ adminGetWordVotes: votes }));
vi.mock("@/server/api/wordVotes", () => ({ userAddWordVotes: vi.fn() }));
vi.mock("@/server/api/adminDictionary", () => ({
  adminGetDictionaryPage: dictionary,
}));
vi.mock("@/server/api/dictionaryAmendments", () => ({
  adminCreateDictionaryAmendment: vi.fn(),
}));
import AdminPage from "./page";
afterEach(cleanup);
it("opens word review without loading the dictionary", async () => {
  votes.mockResolvedValue([{ word: "haus", vote: 1, user: { name: "Alex" } }]);
  render(await AdminPage());
  expect(screen.getByRole("heading", { name: "Word review" })).toBeTruthy();
  expect(screen.getByRole("checkbox", { name: /haus/ })).toBeTruthy();
  expect(dictionary).not.toHaveBeenCalled();
});
