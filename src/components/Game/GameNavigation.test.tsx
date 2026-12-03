import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameNavigation } from "./GameNavigation";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

const originalTimezone = process.env.TZ;

describe("game navigation", () => {
  beforeEach(() => {
    process.env.TZ = "UTC";
    vi.useFakeTimers({ toFake: ["Date"] });
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    process.env.TZ = originalTimezone;
  });

  const nextDayButton = () => screen.getAllByRole("button").at(-1)!;

  it("links from yesterday to today right after midnight in Berlin", () => {
    vi.setSystemTime(new Date("2024-12-01T23:30:00Z")); // 00:30 Berlin, Dec 2
    render(<GameNavigation dateString="2024-12-01" activeLink="game" />);
    expect(nextDayButton().closest("a")?.getAttribute("href")).toBe(
      "/spielen/2024-12-02",
    );
    expect(nextDayButton().hasAttribute("disabled")).toBe(false);
  });

  it("does not link to tomorrow", () => {
    vi.setSystemTime(new Date("2024-12-02T22:30:00Z")); // 23:30 Berlin, Dec 2
    render(<GameNavigation dateString="2024-12-02" activeLink="game" />);
    expect(nextDayButton().hasAttribute("disabled")).toBe(true);
  });
});
