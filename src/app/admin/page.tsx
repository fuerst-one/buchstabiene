import { adminGetWordVotes } from "@/server/admin/wordVotesData";
import { getWordVotesWithCount } from "@/server/admin/wordVotes";
import { WordVotes } from "./WordVotes";

export default async function AdminPage() {
  const votes = await adminGetWordVotes();
  return (
    <>
      <div>
        <h2 className="text-xl font-semibold">Word review</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review suggestions and downvotes, then create a dictionary amendment.
        </p>
      </div>
      <WordVotes
        suggestions={getWordVotesWithCount(
          votes.filter((vote) => vote.vote >= 0),
        )}
        downvotes={getWordVotesWithCount(votes.filter((vote) => vote.vote < 0))}
      />
    </>
  );
}
