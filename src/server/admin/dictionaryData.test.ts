// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const { execute } = vi.hoisted(() => ({ execute: vi.fn() }));
vi.mock("@/server/db/db", () => ({ db: { execute } }));
beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  execute.mockReset();
});
afterEach(() => vi.useRealTimers());
it("shares concurrent reads, reuses the result, and refreshes after a minute", async () => {
  execute.mockResolvedValue({ rows: [{ word: "haus" }] });
  const { getDictionaryWords } = await import("./dictionaryData");
  expect(
    await Promise.all([getDictionaryWords(), getDictionaryWords()]),
  ).toEqual([["haus"], ["haus"]]);
  expect(execute).toHaveBeenCalledTimes(1);
  expect(await getDictionaryWords()).toEqual(["haus"]);
  expect(execute).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(60001);
  execute.mockResolvedValue({ rows: [{ word: "maus" }] });
  expect(await getDictionaryWords()).toEqual(["maus"]);
  expect(execute).toHaveBeenCalledTimes(2);
});
it("retries after database failures instead of caching the rejection", async () => {
  execute
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ rows: [{ word: "haus" }] });
  const { getDictionaryWords } = await import("./dictionaryData");
  await expect(getDictionaryWords()).rejects.toThrow("offline");
  expect(await getDictionaryWords()).toEqual(["haus"]);
});
