import { Component, type ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CredentialsSignin } from "next-auth";
import LoginPage from "./page";

const { signIn, auth } = vi.hoisted(() => ({
  signIn: vi.fn(),
  auth: vi.fn(),
}));
vi.mock("@/auth", () => ({ signIn, auth }));

class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? "Application error" : this.props.children;
  }
}

describe("login form", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    auth.mockResolvedValue(null);
  });
  afterEach(cleanup);

  it("shows an actionable error for rejected credentials without crashing", async () => {
    signIn.mockRejectedValue(new CredentialsSignin());
    render(<ErrorBoundary>{await LoginPage()}</ErrorBoundary>);
    fireEvent.change(screen.getByLabelText("E-Mail"), {
      target: { value: "player@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Passwort"), {
      target: { value: "wrong-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "E-Mail oder Passwort ist falsch.",
    );
    expect(screen.queryByText("Application error")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Login" }).hasAttribute("disabled"),
    ).toBe(false);
  });

  it("supports saved credentials and disables repeat submissions while signing in", async () => {
    signIn.mockReturnValue(new Promise(() => {}));
    render(await LoginPage());
    expect(screen.getByLabelText("E-Mail").getAttribute("autocomplete")).toBe(
      "username",
    );
    expect(screen.getByLabelText("Passwort").getAttribute("autocomplete")).toBe(
      "current-password",
    );
    fireEvent.change(screen.getByLabelText("E-Mail"), {
      target: { value: "player@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Passwort"), {
      target: { value: "test-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    expect(
      (await screen.findByRole("button", { name: "Anmelden…" })).hasAttribute(
        "disabled",
      ),
    ).toBe(true);
  });
});
