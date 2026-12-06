import "server-only";
import { db } from "@/server/db/db";
import { serverAdminGuard } from "@/zustand/useServerAuth";

export async function adminGetWordVotes() {
  await serverAdminGuard();
  return db.query.wordVotes.findMany({
    with: { user: { columns: { name: true } } },
  });
}

export type WordVote = Awaited<ReturnType<typeof adminGetWordVotes>>[number];
