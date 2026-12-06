import { describe, expect, it } from "vitest";
import { getDictionaryPage } from "./dictionary";

describe("dictionary browsing", () => {
  const words = ["abcdefg", "haus", "maus", "raus"];
  it("searches without case sensitivity and excludes downvoted words", () => {
    expect(
      getDictionaryPage(words, ["maus"], { query: " AUS " }).words,
    ).toEqual(["haus", "raus"]);
  });
  it("filters pangrams separately from other words", () => {
    expect(getDictionaryPage(words, [], { kind: "pangrams" }).words).toEqual([
      "abcdefg",
    ]);
    expect(getDictionaryPage(words, [], { kind: "other" }).words).toEqual([
      "haus",
      "maus",
      "raus",
    ]);
  });
  it("bounds the payload and clamps out-of-range pages", () => {
    const many = Array.from(
      { length: 205 },
      (_, i) => `word${i.toString().padStart(3, "0")}`,
    );
    const result = getDictionaryPage(many, [], { page: 999 });
    expect(result.words).toHaveLength(5);
    expect(result.page).toBe(3);
    expect(result.total).toBe(205);
    expect(getDictionaryPage(many, [], { page: -1 }).words).toHaveLength(100);
  });
  it("returns a usable first page when no words match", () => {
    expect(
      getDictionaryPage(words, [], { query: "missing", page: NaN }),
    ).toMatchObject({ words: [], total: 0, page: 1, pages: 1 });
  });
});
