// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { findFirst, insertedValues, insertFailure, redirect } = vi.hoisted(
  () => ({
    findFirst: vi.fn(),
    insertedValues: [] as Record<string, unknown>[],
    insertFailure: { current: null as unknown },
    redirect: vi.fn(),
  }),
);
vi.mock("@/server/db/db", () => ({
  db: {
    query: { users: { findFirst } },
    insert: () => ({
      values: async (values: Record<string, unknown>) => {
        if (insertFailure.current) throw insertFailure.current;
        insertedValues.push(values);
      },
    }),
  },
}));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/auth", () => ({ signOut: vi.fn() }));

const { signUp } = await import("./auth");

const signupForm = (overrides: Record<string, string> = {}) => {
  const form = new FormData();
  const values = {
    email: "player@example.com",
    username: "player",
    password: "test-password",
    passwordRepeat: "test-password",
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return form;
};

describe("signup action", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    insertedValues.length = 0;
    insertFailure.current = null;
    findFirst.mockResolvedValue(undefined);
  });

  it("reports mismatching passwords instead of crashing", async () => {
    await expect(
      signUp(undefined, signupForm({ passwordRepeat: "other-password" })),
    ).resolves.toBe("Die Passwörter stimmen nicht überein.");
    expect(insertedValues).toEqual([]);
  });

  it("reports invalid input in German instead of crashing", async () => {
    await expect(
      signUp(undefined, signupForm({ email: "no-email" })),
    ).resolves.toBe("Ungültige E-Mail-Adresse");
    await expect(
      signUp(undefined, signupForm({ username: "not allowed!" })),
    ).resolves.toContain("Nur Buchstaben");
    expect(insertedValues).toEqual([]);
  });

  it("reports an email address that is already registered", async () => {
    findFirst.mockResolvedValue({ email: "Player@Example.com", name: "x" });
    await expect(signUp(undefined, signupForm())).resolves.toBe(
      "Diese E-Mail-Adresse ist bereits registriert.",
    );
    expect(insertedValues).toEqual([]);
  });

  it("reports a username that is already taken", async () => {
    findFirst.mockResolvedValue({ email: "other@example.com", name: "player" });
    await expect(signUp(undefined, signupForm())).resolves.toBe(
      "Dieser Benutzername ist bereits vergeben.",
    );
  });

  it("reports a duplicate that was registered concurrently", async () => {
    insertFailure.current = Object.assign(new Error("duplicate key"), {
      code: "23505",
    });
    await expect(signUp(undefined, signupForm())).resolves.toBe(
      "E-Mail-Adresse oder Benutzername ist bereits vergeben.",
    );
  });

  it("stores the email address in lowercase and continues to the login", async () => {
    await signUp(undefined, signupForm({ email: "  Player@Example.COM " }));
    expect(insertedValues[0]).toMatchObject({
      email: "player@example.com",
      name: "player",
    });
    expect(insertedValues[0].password).not.toBe("test-password");
    expect(redirect).toHaveBeenCalledWith("/login");
  });

  it("ignores forged administrator fields during signup", async () => {
    findFirst.mockResolvedValue(undefined);
    insertedValues.length = 0;
    const form = signupForm();
    form.set("isAdmin", "true");
    form.set("is_admin", "true");
    await signUp(undefined, form);
    expect(insertedValues[0]).not.toHaveProperty("isAdmin");
    expect(insertedValues[0]).not.toHaveProperty("is_admin");
  });
});
