import { AuthError, CredentialsSignin } from "next-auth";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { logIn } from "./actions";

const { signIn } = vi.hoisted(() => ({ signIn: vi.fn() }));
vi.mock("@/auth", () => ({ signIn }));

function credentials() {
  const form = new FormData();
  form.set("email", "player@example.com");
  form.set("password", "test-password");
  return form;
}

describe("login action", () => {
  beforeEach(() => {
    signIn.mockReset();
  });

  it("returns a generic error for wrong credentials", async () => {
    signIn.mockRejectedValue(new CredentialsSignin());
    await expect(logIn(undefined, credentials())).resolves.toContain(
      "E-Mail oder Passwort ist falsch.",
    );
  });

  it("offers a retry for auth infrastructure failures without exposing details", async () => {
    signIn.mockRejectedValue(
      new AuthError("private database connection details"),
    );
    await expect(logIn(undefined, credentials())).resolves.toBe(
      "Die Anmeldung ist gerade nicht möglich. Bitte versuche es später erneut.",
    );
  });

  it("lets Next.js complete the redirect after a successful login", async () => {
    const redirect = new Error("NEXT_REDIRECT");
    signIn.mockRejectedValue(redirect);
    await expect(logIn(undefined, credentials())).rejects.toBe(redirect);
  });

  it("uses the in-app game destination even when extra redirect fields are submitted", async () => {
    const form = credentials();
    form.set("redirectTo", "https://example.invalid");
    form.set("redirect", "false");
    await logIn(undefined, form);
    expect(signIn).toHaveBeenCalledWith("credentials", {
      email: "player@example.com",
      password: "test-password",
      redirectTo: "/spielen/heute",
    });
  });

  it("validates malformed input before authentication", async () => {
    await expect(logIn(undefined, new FormData())).resolves.toContain(
      "gültige E-Mail-Adresse",
    );
    expect(signIn).not.toHaveBeenCalled();
  });
});
