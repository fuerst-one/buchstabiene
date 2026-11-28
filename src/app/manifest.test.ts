import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("installed app navigation", () => {
  it.each([
    "/login",
    "/signup",
    "/api/auth/callback/credentials",
    "/",
    "/spielen/heute",
  ])("keeps %s within the standalone app", (path) => {
    const config = manifest();
    const origin = "https://buchstabiene.fuerst.one";
    const start = new URL(config.start_url!, origin);
    const scope = new URL(config.scope ?? "./", start);
    expect(new URL(path, origin).href.startsWith(scope.href)).toBe(true);
  });
});
