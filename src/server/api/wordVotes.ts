"use server";
import {
  wordSchema,
  wordListSchema,
  voteSchema,
} from "@/server/validation/wordVotes";
import { db } from "@/server/db/db";
import {
  getServerSessionUser,
  serverSessionGuard,
} from "@/zustand/useServerAuth";
import { wordVotes } from "../db/schema";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const userGetWordVotes = async () => {
  const userId = (await getServerSessionUser())?.id;
  if (!userId) {
    return [];
  }
  return await db.query.wordVotes.findMany({
    where: eq(wordVotes.userId, userId),
  });
};

export const userAddWordVotes = async (words: string[], vote = -1) => {
  const userId = (await serverSessionGuard()).user.id;
  const validWords = wordListSchema.parse(words);
  const validVote = voteSchema.parse(vote);
  if (!validWords.length) return false;
  const inserted = await db
    .insert(wordVotes)
    .values(validWords.map((word) => ({ userId, word, vote: validVote })))
    .onConflictDoUpdate({
      target: [wordVotes.userId, wordVotes.word],
      set: { vote: validVote },
    })
    .returning();
  revalidatePath(`/spielen/[date]`, "page");
  revalidatePath("/admin", "layout");
  return inserted.length > 0;
};

export const userDeleteWordVote = async (word: string) => {
  const userId = (await serverSessionGuard()).user.id;
  const validWord = wordSchema.parse(word);
  const deleted = await db
    .delete(wordVotes)
    .where(and(eq(wordVotes.userId, userId), eq(wordVotes.word, validWord)))
    .returning();
  revalidatePath(`/spielen/[date]`, "page");
  revalidatePath("/admin", "layout");
  return deleted.length > 0;
};
