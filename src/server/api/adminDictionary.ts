import "server-only";
import { db } from "@/server/db/db";
import { wordVotes } from "@/server/db/schema";
import { lt } from "drizzle-orm";
import { serverAdminGuard } from "@/zustand/useServerAuth";
import { getDictionaryWords } from "@/server/admin/dictionaryData";
import {
  getDictionaryPage,
  type DictionaryOptions,
} from "@/server/admin/dictionary";

export async function adminGetDictionaryPage(options: DictionaryOptions = {}) {
  await serverAdminGuard();
  const [words, downvotes] = await Promise.all([
    getDictionaryWords(),
    db
      .selectDistinct({ word: wordVotes.word })
      .from(wordVotes)
      .where(lt(wordVotes.vote, 0)),
  ]);
  return getDictionaryPage(
    words,
    downvotes.map(({ word }) => word),
    options,
  );
}
