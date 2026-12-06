import type { WordVote } from "@/server/admin/wordVotesData";

export type WordVoteWithCount = {
  word: string;
  count: number;
  users: string[];
};

export function getWordVotesWithCount(
  wordVotes: WordVote[],
): WordVoteWithCount[] {
  const grouped = new Map<string, WordVoteWithCount>();
  for (const vote of wordVotes) {
    const existing = grouped.get(vote.word);
    if (existing) {
      existing.count++;
      existing.users.push(vote.user.name);
    } else {
      grouped.set(vote.word, {
        word: vote.word,
        count: 1,
        users: [vote.user.name],
      });
    }
  }
  return [...grouped.values()].sort((a, b) => b.count - a.count);
}
