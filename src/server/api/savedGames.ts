"use server";
import { serverSessionGuard } from "@/zustand/useServerAuth";
import { revalidatePath } from "next/cache";
import { db } from "../db/db";
import { SavedGameInsert, savedGames } from "../db/schema";

type SavedGameFlags = Pick<
  SavedGameInsert,
  "solutionsRevealedAt" | "amendmentsDismissedAt"
>;

const upsertSavedGameFlags = async (date: string, flags: SavedGameFlags) => {
  const userId = (await serverSessionGuard()).user.id;
  const upserted = await db
    .insert(savedGames)
    .values({ userId, date, ...flags })
    .onConflictDoUpdate({
      target: [savedGames.date, savedGames.userId],
      set: flags,
    })
    .returning();
  revalidatePath(`/spielen/[date]`, "page");
  return upserted.length > 0;
};

export const userRevealSolutions = async (date: string) =>
  upsertSavedGameFlags(date, { solutionsRevealedAt: new Date() });

export const userDismissAmendments = async (date: string) =>
  upsertSavedGameFlags(date, { amendmentsDismissedAt: new Date() });
