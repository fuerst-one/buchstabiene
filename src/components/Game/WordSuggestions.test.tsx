import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { WordVoteDialog } from "./WordSuggestions";
afterEach(cleanup);
it("blocks empty votes and displays save failures without closing the dialog", async () => {
  const submit = vi.fn().mockRejectedValue(new Error("offline"));
  const close = vi.fn();
  render(
    <WordVoteDialog
      label="Add words"
      submitLabel="Save words"
      open
      onOpenChange={close}
      onSubmit={submit}
    />,
  );
  expect(
    screen.getByRole("button", { name: "Save words" }).hasAttribute("disabled"),
  ).toBe(true);
  fireEvent.change(screen.getByPlaceholderText("Wörter"), {
    target: { value: " Haus, MAUS " },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save words" }));
  expect((await screen.findByRole("alert")).textContent).toContain("erneut");
  expect(submit).toHaveBeenCalledWith(["haus", "maus"]);
  expect(close).not.toHaveBeenCalled();
});
it("prevents repeat submissions until the vote has been saved", async () => {
  const submit = vi.fn(() => new Promise<void>(() => {}));
  render(
    <WordVoteDialog
      label="Add words"
      submitLabel="Save words"
      open
      onOpenChange={vi.fn()}
      onSubmit={submit}
    />,
  );
  fireEvent.change(screen.getByPlaceholderText("Wörter"), {
    target: { value: "haus" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save words" }));
  await waitFor(() =>
    expect(
      screen
        .getByRole("button", { name: "Speichert…" })
        .hasAttribute("disabled"),
    ).toBe(true),
  );
});
