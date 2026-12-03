"use server";
import { savedGames } from "../db/schema";
import { db } from "../db/db";
import {
  getServerSessionUser,
  serverAdminGuard,
  serverSessionGuard,
} from "@/zustand/useServerAuth";
import { getWinningScore, isPangram } from "@/components/Game/utils";
import { revalidatePath } from "next/cache";
import { arrayUnique } from "@/lib/arrayUnique";
import { and, eq } from "drizzle-orm";

export const publicGetGameByDate = async (date: string) => {
  const game = await db.query.games.findFirst({
    where: (games, { eq }) => eq(games.date, date),
  });
  if (!game) {
    return null;
  }
  const { letterSet, possibleWords } = game;
  return {
    letterSet: letterSet.split(""),
    possibleWords,
    winningScore: getWinningScore(possibleWords),
  };
};
export type GameDataResponse = Awaited<ReturnType<typeof publicGetGameByDate>>;
export type GameData = NonNullable<GameDataResponse>;

export const userGetSavedGame = async (date: string) => {
  const userId = (await getServerSessionUser())?.id;
  if (!userId) {
    return null;
  }
  const savedGame = await db.query.savedGames.findFirst({
    where: (savedGames, { and, eq }) =>
      and(eq(savedGames.date, date), eq(savedGames.userId, userId)),
  });
  return savedGame ?? null;
};
export type SavedGame = NonNullable<
  Awaited<ReturnType<typeof userGetSavedGame>>
>;

export const userGetPlayedGames = async () => {
  const userId = (await getServerSessionUser())?.id;
  if (!userId) {
    return [];
  }
  const savedGames = await db.query.savedGames.findMany({
    where: (savedGames, { eq }) => eq(savedGames.userId, userId),
  });
  return savedGames
    .filter((game) => game.foundWords.length > 0)
    .map((game) => game.date);
};

export const userUpdateSavedGame = async (
  date: string,
  submittedWords: string[],
) => {
  const userId = (await serverSessionGuard()).user.id;

  const game = await db.query.games.findFirst({
    where: (games, { eq }) => eq(games.date, date),
  });
  const validWords = submittedWords.filter((word) =>
    game?.possibleWords.includes(word),
  );
  if (validWords.length === 0) {
    return false;
  }

  const isUpdated = await db.transaction(async (tx) => {
    const isSavedGameOfUser = and(
      eq(savedGames.date, date),
      eq(savedGames.userId, userId),
    );
    await tx.insert(savedGames).values({ userId, date }).onConflictDoNothing();
    // The row lock serializes concurrent saves (e.g. two tabs) so the merge
    // below never overwrites words stored in the meantime.
    const [savedGame] = await tx
      .select()
      .from(savedGames)
      .where(isSavedGameOfUser)
      .for("update");
    if (savedGame.solutionsRevealedAt) {
      return false;
    }
    await tx
      .update(savedGames)
      .set({
        updatedAt: new Date(),
        foundWords: arrayUnique([...savedGame.foundWords, ...validWords]),
      })
      .where(isSavedGameOfUser);
    return true;
  });

  revalidatePath(`/spielen/[date]`, "page");
  return isUpdated;
};

export const adminGetCurrentDictionary = async () => {
  await serverAdminGuard();

  const allGames = await db.query.games.findMany();
  const allWords = allGames.flatMap((game) => game.possibleWords);
  const uniqueWords = arrayUnique(allWords).toSorted();
  const pangrams = uniqueWords.filter((word) => isPangram(word));
  const otherWords = uniqueWords.filter((word) => !isPangram(word));

  return { pangrams, otherWords };
};
