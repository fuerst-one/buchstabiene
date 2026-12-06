import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { WordVotes } from "./WordVotes";

const { create, add } = vi.hoisted(() => ({ create: vi.fn(), add: vi.fn() }));
vi.mock("@/server/api/dictionaryAmendments", () => ({
  adminCreateDictionaryAmendment: create,
}));
vi.mock("@/server/api/wordVotes", () => ({ userAddWordVotes: add }));
afterEach(cleanup);
beforeEach(() => vi.resetAllMocks());
const suggestions = [{ word: "haus", count: 2, users: ["Alex", "Sam"] }];
it("does not allow empty amendments", () => {
  render(<WordVotes suggestions={suggestions} downvotes={[]} />);
  expect(
    screen
      .getByRole("button", { name: /Create Amendment/ })
      .hasAttribute("disabled"),
  ).toBe(true);
});
it("keeps selections on failure and clears them after a successful retry", async () => {
  create
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ id: 1 });
  render(<WordVotes suggestions={suggestions} downvotes={[]} />);
  fireEvent.click(screen.getByRole("checkbox", { name: /haus/ }));
  fireEvent.click(screen.getByRole("button", { name: /Create Amendment/ }));
  expect((await screen.findByRole("alert")).textContent).toContain("try again");
  expect(
    screen.getByRole("checkbox", { name: /haus/ }).getAttribute("data-state"),
  ).toBe("checked");
  fireEvent.click(screen.getByRole("button", { name: /Create Amendment/ }));
  await waitFor(() =>
    expect(create).toHaveBeenLastCalledWith(["haus"], [], "manual_action"),
  );
  await waitFor(() =>
    expect(
      screen
        .getByRole("button", { name: /Create Amendment/ })
        .hasAttribute("disabled"),
    ).toBe(true),
  );
});
it("keeps selections when searching and moving between pages", async () => {
  const many = Array.from({ length: 51 }, (_, i) => ({
    word: `word${i}`,
    count: 1,
    users: ["Alex"],
  }));
  render(<WordVotes suggestions={many} downvotes={[]} />);
  fireEvent.click(screen.getByRole("checkbox", { name: /word0 / }));
  fireEvent.click(screen.getByRole("button", { name: "Next suggestions" }));
  expect(screen.getByRole("checkbox", { name: /word50/ })).toBeTruthy();
  fireEvent.click(screen.getByRole("checkbox", { name: /word50/ }));
  fireEvent.change(
    screen.getByRole("textbox", { name: "Search suggestions" }),
    { target: { value: "word0" } },
  );
  expect(
    screen.getByRole("checkbox", { name: /word0/ }).getAttribute("data-state"),
  ).toBe("checked");
  fireEvent.click(screen.getByRole("button", { name: /Create Amendment/ }));
  await waitFor(() =>
    expect(create).toHaveBeenCalledWith(
      ["word0", "word50"],
      [],
      "manual_action",
    ),
  );
});
