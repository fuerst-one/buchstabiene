import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/server/db/db";

// One shared list per server process, with a short TTL because the standalone
// amendment script also updates games. Keep authorization and votes uncached.
// This avoids the framework's per-entry size limit for large dictionaries.
let cached: { words: string[]; expiresAt: number } | undefined;
let inFlight: Promise<string[]> | undefined;

export async function getDictionaryWords(): Promise<string[]> {
  if (cached && Date.now() < cached.expiresAt) return cached.words;
  if (inFlight) return inFlight;
  inFlight = db
    .execute<{ word: string }>(
      sql`
    select distinct word
    from games
    cross join lateral json_array_elements_text(possible_words) as words(word)
    order by word
  `,
    )
    .then((result) => {
      const words = result.rows.map(({ word }) => word);
      cached = { words, expiresAt: Date.now() + 60_000 };
      return words;
    })
    .finally(() => {
      inFlight = undefined;
    });
  return inFlight;
}
