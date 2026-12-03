import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSaveState } from "./useSaveState";

vi.mock("@/server/api/game", () => ({ userUpdateSavedGame: vi.fn() }));
vi.mock("@/server/api/savedGames", () => ({
  userRevealSolutions: vi.fn(),
  userDismissAmendments: vi.fn(),
}));
vi.mock("@/server/api/dictionaryAmendments", () => ({}));

const renderGuestSaveState = (date: string) =>
  renderHook(() => useSaveState({ date, isLoggedIn: false, savedGame: null }));

const createMemoryStorage = (): Storage => {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => void items.delete(key),
    setItem: (key, value) => void items.set(key, String(value)),
  };
};

describe("guest save state", () => {
  // Node's own (disabled) localStorage global shadows the jsdom one.
  beforeEach(() => vi.stubGlobal("localStorage", createMemoryStorage()));
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("keeps progress of each date when playing other dates", async () => {
    const firstDay = renderGuestSaveState("2024-12-01");
    await act(() => firstDay.result.current.setFoundWords(["haus"]));
    firstDay.unmount();

    const secondDay = renderGuestSaveState("2024-12-02");
    await act(() => secondDay.result.current.setFoundWords(["maus"]));
    secondDay.unmount();

    const firstDayAgain = renderGuestSaveState("2024-12-01");
    await waitFor(() =>
      expect(firstDayAgain.result.current.foundWords).toEqual(["haus"]),
    );
  });

  it("restores progress saved before progress was stored per date", async () => {
    localStorage.setItem(
      "spelling-bee-save-state",
      JSON.stringify({
        date: "2024-12-01",
        foundWords: ["laus"],
        solutionsRevealedAt: null,
        amendmentsDismissed: true,
        amendmentsDismissedAt: null,
      }),
    );
    const { result } = renderGuestSaveState("2024-12-01");
    await waitFor(() => expect(result.current.foundWords).toEqual(["laus"]));
  });
});
