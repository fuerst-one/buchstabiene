// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { useSaveState } from "./useSaveState";

vi.mock("@/server/api/game", () => ({ userUpdateSavedGame: vi.fn() }));
vi.mock("@/server/api/savedGames", () => ({
  userRevealSolutions: vi.fn(),
  userDismissAmendments: vi.fn(),
}));
vi.mock("@/server/api/dictionaryAmendments", () => ({}));

const FoundWordCount = () => {
  const { foundWords } = useSaveState({
    date: "2024-12-01",
    isLoggedIn: false,
    savedGame: null,
  });
  return <span>{foundWords.length}</span>;
};

describe("guest save state during server rendering", () => {
  it("renders an empty game on runtimes without localStorage", () => {
    // Older Node versions do not declare localStorage at all.
    delete (globalThis as { localStorage?: Storage }).localStorage;
    expect(renderToString(<FoundWordCount />)).toBe("<span>0</span>");
  });
});
