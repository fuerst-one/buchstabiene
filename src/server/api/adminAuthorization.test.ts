// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
const { auth, stored, readVotes, readDictionary, write, readDownvotes } =
  vi.hoisted(() => ({
    auth: vi.fn(),
    stored: {
      user: null as null | {
        id: string;
        email: string;
        name: string;
        image: null;
        isAdmin: boolean;
      },
    },
    readVotes: vi.fn(),
    readDictionary: vi.fn(),
    write: vi.fn(),
    readDownvotes: vi.fn(),
  }));
vi.mock("@/auth", () => ({ auth }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/server/admin/dictionaryData", () => ({
  getDictionaryWords: readDictionary,
}));
vi.mock("@/server/db/db", () => ({
  db: {
    query: {
      users: { findFirst: async () => stored.user },
      wordVotes: { findMany: readVotes },
    },
    selectDistinct: () => ({ from: () => ({ where: readDownvotes }) }),
    insert: (...args: unknown[]) => {
      write(...args);
      return { values: () => ({ returning: async () => [{ id: 1 }] }) };
    },
    delete: (...args: unknown[]) => {
      write(...args);
      return { where: async () => undefined };
    },
  },
}));
import { adminGetWordVotes } from "@/server/admin/wordVotesData";
import { adminGetDictionaryPage } from "./adminDictionary";
import { adminCreateDictionaryAmendment } from "./dictionaryAmendments";

beforeEach(() => {
  vi.resetAllMocks();
  stored.user = null;
  readVotes.mockResolvedValue([]);
  readDictionary.mockResolvedValue(["privateword"]);
  readDownvotes.mockResolvedValue([]);
});
const account = {
  id: "u1",
  email: "player@example.test",
  name: "Player",
  image: null,
  isAdmin: false,
};
describe.each([
  "anonymous",
  "normal user",
  "deleted user",
  "forged admin session",
])("admin access: %s", (role) => {
  beforeEach(() => {
    auth.mockResolvedValue(
      role === "anonymous"
        ? null
        : {
            user: {
              id: account.id,
              email: account.email,
              isAdmin: role === "forged admin session",
            },
          },
    );
    stored.user =
      role === "normal user" || role === "forged admin session"
        ? account
        : null;
  });
  it("rejects all admin reads and mutations before touching admin data", async () => {
    await expect(adminGetWordVotes()).rejects.toThrow("Unauthorized");
    await expect(adminGetDictionaryPage()).rejects.toThrow("Unauthorized");
    await expect(adminCreateDictionaryAmendment(["haus"], [])).rejects.toThrow(
      "Unauthorized",
    );
    expect(readVotes).not.toHaveBeenCalled();
    expect(readDictionary).not.toHaveBeenCalled();
    expect(readDownvotes).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });
});
it("allows real admins and revokes access when the stored role changes", async () => {
  auth.mockResolvedValue({ user: { id: account.id, email: account.email } });
  stored.user = { ...account, isAdmin: true };
  expect(await adminGetDictionaryPage()).toMatchObject({
    words: ["privateword"],
  });
  await adminCreateDictionaryAmendment(["haus"], []);
  expect(write).toHaveBeenCalled();
  stored.user = account;
  await expect(adminGetDictionaryPage()).rejects.toThrow("Unauthorized");
});
