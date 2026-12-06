// @vitest-environment node
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

// Keep the real Auth.js routes and cookies; replace only the database boundary.
vi.mock("@/server/db/db", () => ({ db: {} }));
vi.mock("@auth/drizzle-adapter", () => ({ DrizzleAdapter: () => ({}) }));
vi.mock("@/server/api/checkCredentials", () => ({
  checkCredentials: async (email: string, password: string) =>
    email === "player@example.com" && password === "test-password"
      ? { id: "test-player", email, name: "Test Player", image: null }
      : null,
}));

let handlers: typeof import("./auth").handlers;

beforeAll(async () => {
  vi.stubEnv("AUTH_SECRET", "test-only-secret-for-auth-session-regression");
  vi.stubEnv("AUTH_TRUST_HOST", "true");
  vi.stubEnv("AUTH_URL", "https://buchstabiene.example");
  handlers = (await import("./auth")).handlers;
});
afterAll(() => vi.unstubAllEnvs());

it("sets a persistent secure session and restores the user on subsequent app requests", async () => {
  const origin = "https://buchstabiene.example";
  const jar = new Map<string, string>();
  const rememberCookies = (response: Response) => {
    for (const value of response.headers.getSetCookie()) {
      const cookie = value.split(";")[0];
      jar.set(cookie.slice(0, cookie.indexOf("=")), cookie);
    }
  };
  const cookieHeader = () => [...jar.values()].join("; ");

  const csrf = await handlers.GET(new NextRequest(`${origin}/api/auth/csrf`));
  expect(csrf.status).toBe(200);
  rememberCookies(csrf);
  const { csrfToken } = await csrf.json();

  const response = await handlers.POST(
    new NextRequest(`${origin}/api/auth/callback/credentials`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Cookie: cookieHeader(),
      },
      body: new URLSearchParams({
        csrfToken,
        id: "forged-user-id",
        email: "player@example.com",
        password: "test-password",
        callbackUrl: `${origin}/spielen/heute`,
      }),
    }),
  );

  expect(response.status).toBe(302);
  expect(response.headers.get("location")).toBe(`${origin}/spielen/heute`);
  const sessionCookie = response.headers
    .getSetCookie()
    .find((cookie) => cookie.startsWith("__Secure-authjs.session-token="));
  expect(sessionCookie).toContain("Path=/");
  expect(sessionCookie).toContain("HttpOnly");
  expect(sessionCookie).toMatch(/;\s*Secure(?:;|$)/i);
  expect(sessionCookie).toContain("Expires=");
  rememberCookies(response);

  for (let visit = 0; visit < 2; visit++) {
    const session = await handlers.GET(
      new NextRequest(`${origin}/api/auth/session`, {
        headers: { Cookie: cookieHeader() },
      }),
    );
    expect(session.status).toBe(200);
    expect((await session.json()).user).toMatchObject({
      id: "test-player",
      email: "player@example.com",
      name: "Test Player",
    });
    rememberCookies(session);
  }
});
