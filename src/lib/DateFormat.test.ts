// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import { calendarDate, gameDateDate, gameDateFromCalendar } from "./DateFormat";

const originalTimezone = process.env.TZ;

describe("game dates", () => {
  afterEach(() => {
    process.env.TZ = originalTimezone;
  });

  it.each(["UTC", "Asia/Tokyo", "America/Los_Angeles"])(
    "starts a game day at midnight in Berlin regardless of the server timezone (%s)",
    (serverTimezone) => {
      process.env.TZ = serverTimezone;
      expect(gameDateDate("2024-12-01").toISOString()).toBe(
        "2024-11-30T23:00:00.000Z",
      );
    },
  );

  it.each(["UTC", "Europe/Berlin", "Asia/Tokyo", "America/Los_Angeles"])(
    "shows a game date on the same calendar day for viewers in %s",
    (viewerTimezone) => {
      const date = calendarDate("2024-12-01");
      process.env.TZ = viewerTimezone;
      expect(date.getDate()).toBe(1);
      expect(date.getMonth()).toBe(11);
    },
  );

  it.each(["UTC", "Europe/Berlin", "Asia/Tokyo", "America/Los_Angeles"])(
    "maps a day clicked by a viewer in %s back to that game date",
    (viewerTimezone) => {
      process.env.TZ = viewerTimezone;
      const clickedDay = new Date(2024, 11, 1);
      process.env.TZ = "UTC";
      expect(gameDateFromCalendar(clickedDay)).toBe("2024-12-01");
    },
  );
});
