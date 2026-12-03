import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SignupPage from "./page";

const { auth } = vi.hoisted(() => ({ auth: vi.fn() }));
vi.mock("@/auth", () => ({ auth, signOut: vi.fn() }));
vi.mock("@/server/db/db", () => ({ db: {} }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

describe("signup form", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    auth.mockResolvedValue(null);
  });
  afterEach(cleanup);

  it("shows validation problems inline instead of an application error", async () => {
    render(await SignupPage());
    fireEvent.change(screen.getByLabelText("E-Mail"), {
      target: { value: "player@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Benutzername"), {
      target: { value: "player" },
    });
    fireEvent.change(screen.getByLabelText("Passwort"), {
      target: { value: "test-password" },
    });
    fireEvent.change(screen.getByLabelText("Passwort wiederholen"), {
      target: { value: "other-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Registrieren" }));

    expect((await screen.findByRole("alert")).textContent).toBe(
      "Die Passwörter stimmen nicht überein.",
    );
  });

  it("supports password managers when creating an account", async () => {
    render(await SignupPage());
    expect(
      screen.getByLabelText("Benutzername").getAttribute("autocomplete"),
    ).toBe("nickname");
    expect(screen.getByLabelText("E-Mail").getAttribute("autocomplete")).toBe(
      "username",
    );
    expect(screen.getByLabelText("Passwort").getAttribute("autocomplete")).toBe(
      "new-password",
    );
  });
});
