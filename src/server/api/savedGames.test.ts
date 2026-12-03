// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;

const { db, rows } = vi.hoisted(() => {
  const rows = new Map<string, Row>();
  const keyOf = (row: Row) => `${row.userId}|${row.date}`;
  const db = {
    insert: () => ({
      values: (values: Row) => ({
        onConflictDoUpdate: ({ set }: { set: Row }) => ({
          returning: async () => {
            const existing = rows.get(keyOf(values));
            const row = existing ? { ...existing, ...set } : { ...values };
            rows.set(keyOf(values), row);
            return [row];
          },
        }),
      }),
    }),
  };
  return { db, rows };
});

vi.mock("../db/db", () => ({ db }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/zustand/useServerAuth", () => ({
  serverSessionGuard: async () => ({ user: { id: "player-1" } }),
}));

const { userRevealSolutions, userDismissAmendments } = await import(
  "./savedGames"
);

describe("saved game flags", () => {
  beforeEach(() => rows.clear());

  it("records revealed solutions even before any word was found", async () => {
    await expect(userRevealSolutions("2024-12-01")).resolves.toBe(true);
    expect(rows.get("player-1|2024-12-01")?.solutionsRevealedAt).toBeInstanceOf(
      Date,
    );
  });

  it("keeps found words when revealing solutions later", async () => {
    rows.set("player-1|2024-12-01", {
      userId: "player-1",
      date: "2024-12-01",
      foundWords: ["haus"],
    });
    await userRevealSolutions("2024-12-01");
    expect(rows.get("player-1|2024-12-01")).toMatchObject({
      foundWords: ["haus"],
      solutionsRevealedAt: expect.any(Date),
    });
  });

  it("records dismissed amendments even before any word was found", async () => {
    await expect(userDismissAmendments("2024-12-01")).resolves.toBe(true);
    expect(
      rows.get("player-1|2024-12-01")?.amendmentsDismissedAt,
    ).toBeInstanceOf(Date);
  });
});
