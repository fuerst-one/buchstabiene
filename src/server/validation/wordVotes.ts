import { z } from "zod";

export const wordSchema = z.string().trim().toLowerCase().min(1).max(64);
export const wordListSchema = z
  .array(wordSchema)
  .max(1000)
  .transform((words) => [...new Set(words)]);
export const voteSchema = z.union([z.literal(-1), z.literal(1)]);
export const amendmentSchema = z
  .object({
    wordsToAdd: wordListSchema,
    wordsToRemove: wordListSchema,
    reason: z.enum(["manual_action", "automatic_action"]),
  })
  .superRefine(({ wordsToAdd, wordsToRemove }, ctx) => {
    if (!wordsToAdd.length && !wordsToRemove.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select at least one word.",
      });
    }
    const removals = new Set(wordsToRemove);
    if (wordsToAdd.some((word) => removals.has(word))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A word cannot be added and removed in the same amendment.",
      });
    }
  });
