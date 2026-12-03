// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

const { savedGames } = vi.hoisted(() => ({
  savedGames: [] as {
    foundWords: string[];
    solutionsRevealedAt: Date | null;
    user: { name: string };
  }[],
}));

vi.mock("../db/db", () => ({
  db: { query: { savedGames: { findMany: async () => savedGames } } },
}));

const { publicGetHighscoresByDate } = await import("./highscores");

describe("highscores", () => {
  it("only lists players who found at least one word", async () => {
    savedGames.push(
      { foundWords: ["haus"], solutionsRevealedAt: null, user: { name: "a" } },
      { foundWords: [], solutionsRevealedAt: new Date(), user: { name: "b" } },
    );
    const highscores = await publicGetHighscoresByDate("2024-12-01");
    expect(highscores.map(({ username }) => username)).toEqual(["a"]);
  });
});
