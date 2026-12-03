import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";

const paths = () => sitemap().map(({ url }) => new URL(url).pathname);

describe("sitemap", () => {
  it.each(["/", "/spielanleitung", "/ueber"])(
    "lists the indexable page %s",
    (path) => {
      expect(paths()).toContain(path);
    },
  );

  it("does not list noindexed daily puzzle pages", () => {
    expect(paths().some((path) => path.startsWith("/spielen"))).toBe(false);
  });
});
