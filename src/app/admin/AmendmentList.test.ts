import { expect, it } from "vitest";
import { getWordVotesWithCount } from "@/server/admin/wordVotes";
import type { WordVote } from "@/server/admin/wordVotesData";
it("groups votes by word, preserves voters, and ranks by vote count", () => {
  const votes = [
    { word: "maus", user: { name: "Sam" } },
    { word: "haus", user: { name: "Alex" } },
    { word: "haus", user: { name: "Sam" } },
  ] as WordVote[];
  expect(getWordVotesWithCount(votes)).toEqual([
    { word: "haus", count: 2, users: ["Alex", "Sam"] },
    { word: "maus", count: 1, users: ["Sam"] },
  ]);
});
