import { describe, expect, it } from "vitest";
import {
  allPrograms,
  formatMinutes,
  getProgramStatus,
  isProgramStale,
  isProgramVouched,
  programsForShow,
  wayInProgram,
} from "./programs";

describe("wayInProgram (the price a Discover card leads with)", () => {
  const slugs = [...new Set(allPrograms().map((item) => item.showSlug))];
  const minPrice = (rows: readonly { price: number }[]) =>
    Math.min(...rows.map((row) => row.price));

  it("leads with the cheapest row the app can vouch for, else marks the price", () => {
    for (const slug of slugs) {
      const rows = programsForShow(slug);
      const vouched = rows.filter((row) => isProgramVouched(row, null));
      const wayIn = wayInProgram(slug, null)!;
      expect(wayIn.vouched).toBe(vouched.length > 0);
      expect(wayIn.program.price).toBe(
        minPrice(vouched.length > 0 ? vouched : rows),
      );
      if (wayIn.vouched) expect(wayIn.program.unverified).toBeUndefined();
    }
  });

  it("treats a row past its re-check date as unverified once the clock is known", () => {
    const longAfter = new Date("2099-01-01T12:00:00Z");
    for (const slug of slugs) {
      expect(wayInProgram(slug, longAfter)!.vouched).toBe(false);
    }
  });

  it("returns null for a show with no programs", () => {
    expect(wayInProgram("no-such-show", null)).toBeNull();
  });
});

describe("program schedule engine", () => {
  it("opens the Wednesday TodayTix rush at 9 AM New York time", () => {
    const program = allPrograms().find(
      (item) =>
        item.showSlug === "and-juliet" && item.platform === "todaytix",
    );
    expect(program).toBeDefined();

    const status = getProgramStatus(
      new Date("2026-07-22T13:10:00.000Z"),
      program!,
    );
    expect(status.state).toBe("open");
    expect(status.nextOpenAt?.toISOString()).toBe("2026-07-22T13:00:00.000Z");
  });

  it("marks verification dates stale after fourteen days", () => {
    // Relative to the row's own date, so routine data refreshes don't break it.
    const program = allPrograms()[0];
    const verifiedAt = new Date(`${program.lastVerified}T12:00:00-04:00`);
    const daysLater = (days: number) =>
      new Date(verifiedAt.getTime() + days * 24 * 60 * 60 * 1000);
    expect(isProgramStale(program, daysLater(7))).toBe(false);
    expect(isProgramStale(program, daysLater(19))).toBe(true);
  });
});

describe("formatMinutes", () => {
  it("renders claim windows and countdowns in hours once past 59 minutes", () => {
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(60)).toBe("1 hr");
    expect(formatMinutes(90)).toBe("1 hr 30 min");
    expect(formatMinutes(300)).toBe("5 hr");
  });
});
