// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

type StoredGame = { foundWords: string[]; solutionsRevealedAt: Date | null };

const { db, revalidatePath, storage } = vi.hoisted(() => {
  const storage = {
    game: null as { possibleWords: string[] } | null,
    savedGame: null as StoredGame | null,
    lockedReads: 0,
    writes: [] as Partial<StoredGame>[],
    savedGamesList: [] as (StoredGame & { date: string })[],
  };
  const tx = {
    insert: () => ({
      values: (values: Partial<StoredGame>) => ({
        onConflictDoNothing: async () => {
          storage.savedGame ??= {
            foundWords: [],
            solutionsRevealedAt: null,
            ...values,
          };
        },
      }),
    }),
    select: () => ({
      from: () => ({
        where: () => ({
          for: async (strength: string) => {
            if (strength === "update") storage.lockedReads++;
            return storage.savedGame ? [{ ...storage.savedGame }] : [];
          },
        }),
      }),
    }),
    update: () => ({
      set: (values: Partial<StoredGame>) => ({
        where: async () => {
          storage.writes.push(values);
          storage.savedGame = { ...storage.savedGame!, ...values };
        },
      }),
    }),
  };
  const db = {
    query: {
      games: { findFirst: async () => storage.game },
      savedGames: { findMany: async () => storage.savedGamesList },
    },
    transaction: async <T>(run: (transaction: typeof tx) => Promise<T>) =>
      run(tx),
  };
  return { db, revalidatePath: vi.fn(), storage };
});

vi.mock("@/server/db/db", () => ({ db }));
vi.mock("../db/db", () => ({ db }));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/zustand/useServerAuth", () => ({
  serverSessionGuard: async () => ({ user: { id: "player-1" } }),
  getServerSessionUser: async () => ({ id: "player-1" }),
  serverAdminGuard: async () => ({ user: { id: "player-1" } }),
}));

const { userGetPlayedGames, userUpdateSavedGame } = await import("./game");

describe("saving found words", () => {
  beforeEach(() => {
    storage.game = { possibleWords: ["haus", "maus", "laus"] };
    storage.savedGame = null;
    storage.lockedReads = 0;
    storage.writes = [];
  });

  it("only stores words from the game's word list", async () => {
    await expect(
      userUpdateSavedGame("2024-12-01", ["haus", "zzzzzzzz"]),
    ).resolves.toBe(true);
    expect(storage.savedGame?.foundWords).toEqual(["haus"]);
  });

  it("does not create a saved game when no submitted word is valid", async () => {
    await expect(userUpdateSavedGame("2024-12-01", ["zzzzzzzz"])).resolves.toBe(
      false,
    );
    expect(storage.savedGame).toBeNull();
  });

  it("keeps words stored by another session while merging under a row lock", async () => {
    storage.savedGame = { foundWords: ["maus"], solutionsRevealedAt: null };
    await userUpdateSavedGame("2024-12-01", ["haus"]);
    expect(storage.lockedReads).toBe(1);
    expect(storage.savedGame?.foundWords).toEqual(["maus", "haus"]);
  });

  it("ignores new words once the solutions were revealed", async () => {
    storage.savedGame = {
      foundWords: ["maus"],
      solutionsRevealedAt: new Date("2024-12-01T10:00:00Z"),
    };
    await expect(userUpdateSavedGame("2024-12-01", ["haus"])).resolves.toBe(
      false,
    );
    expect(storage.writes).toEqual([]);
    expect(storage.savedGame?.foundWords).toEqual(["maus"]);
  });

  it("rejects saves for dates without a game", async () => {
    storage.game = null;
    await expect(userUpdateSavedGame("1999-01-01", ["haus"])).resolves.toBe(
      false,
    );
    expect(storage.savedGame).toBeNull();
  });
});

describe("played games", () => {
  it("ignores days where the player only revealed solutions or dismissed a dialog", async () => {
    storage.savedGamesList = [
      { date: "2024-12-01", foundWords: ["haus"], solutionsRevealedAt: null },
      { date: "2024-12-02", foundWords: [], solutionsRevealedAt: new Date() },
    ];
    await expect(userGetPlayedGames()).resolves.toEqual(["2024-12-01"]);
  });
});
