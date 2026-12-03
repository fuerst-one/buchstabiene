// @vitest-environment node
import { describe, expect, it } from "vitest";
import { is } from "drizzle-orm";
import { getTableConfig, PgTable } from "drizzle-orm/pg-core";
import * as schema from "./schema";

const tables = Object.values(schema).filter((value) => is(value, PgTable));

const userForeignKeys = tables.flatMap((table) => {
  const { name, foreignKeys } = getTableConfig(table);
  return foreignKeys
    .filter(
      (fk) => getTableConfig(fk.reference().foreignTable).name === "users",
    )
    .map((fk) => ({ table: name, onDelete: fk.onDelete }));
});

describe("account deletion", () => {
  it("finds the tables that reference users", () => {
    expect(userForeignKeys.map(({ table }) => table).sort()).toEqual([
      "account",
      "saved_games",
      "word_votes",
    ]);
  });

  it.each(userForeignKeys)(
    "removes $table rows together with the user",
    ({ onDelete }) => {
      expect(onDelete).toBe("cascade");
    },
  );
});
