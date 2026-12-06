import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Dictionary } from "./Dictionary";
const { add } = vi.hoisted(() => ({ add: vi.fn() }));
vi.mock("@/server/api/wordVotes", () => ({ userAddWordVotes: add }));
afterEach(cleanup);
it("selects words by keyboard-accessible controls and retains the selection after failure", async () => {
  add.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(true);
  render(<Dictionary words={["haus", "maus"]} />);
  const submit = screen.getByRole("button", { name: /Add Downvotes/ });
  expect(submit.hasAttribute("disabled")).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: /Haus/ }));
  fireEvent.click(submit);
  expect((await screen.findByRole("alert")).textContent).toContain("try again");
  expect(
    screen.getByRole("button", { name: /Haus/ }).getAttribute("aria-pressed"),
  ).toBe("true");
  fireEvent.click(submit);
  await waitFor(() => expect(add).toHaveBeenLastCalledWith(["haus"], -1));
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: /Haus/ })).toBeNull(),
  );
});
