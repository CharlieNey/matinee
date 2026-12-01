import { describe, expect, it } from "vitest";
import { closingSoon, daysBetween, daysLeftLabel } from "./closing";
import { allShows, finalPerformance, getShow } from "./shows";

// SIX's announced final performance is Sunday, January 3, 2027 (shows.ts).
const SLUG = "six";
const slugs = (now: Date) => closingSoon(now).map((item) => item.show.slug);
const daysLeftFor = (now: Date) =>
  closingSoon(now).find((item) => item.show.slug === SLUG)?.daysLeft;

describe("closingSoon", () => {
  it("uses the catalog's date for the example show", () => {
    expect(finalPerformance(getShow(SLUG)!)?.on).toBe("2027-01-03");
  });

  it("lists a show on its closing day, in New York time, until midnight", () => {
    // Noon, then 11:59 PM, on Jan 3 in New York (EST, UTC-5).
    expect(daysLeftFor(new Date("2027-01-03T17:00:00Z"))).toBe(0);
    expect(daysLeftFor(new Date("2027-01-04T04:59:00Z"))).toBe(0);
  });

  it("drops the show the day after, even before its closedOn is set", () => {
    // 12:01 AM on Jan 4 in New York is still Jan 4 at 05:01 UTC.
    expect(slugs(new Date("2027-01-04T05:01:00Z"))).not.toContain(SLUG);
    expect(slugs(new Date("2027-01-04T17:00:00Z"))).not.toContain(SLUG);
  });

  it("goes by New York's date, not UTC's", () => {
    // 9 PM on Jan 2 in New York is already Jan 3 in UTC: still one day left.
    expect(daysLeftFor(new Date("2027-01-03T02:00:00Z"))).toBe(1);
  });

  it("looks six weeks ahead, inclusive", () => {
    // Nov 22, 2026 is 42 days before Jan 3; Nov 21 is 43.
    expect(daysLeftFor(new Date("2026-11-22T17:00:00Z"))).toBe(42);
    expect(slugs(new Date("2026-11-21T17:00:00Z"))).not.toContain(SLUG);
  });

  it("never lists an open run or a show already marked closed", () => {
    const now = new Date("2026-12-01T15:30:00Z");
    const openRuns = allShows().filter((show) => !finalPerformance(show));
    for (const show of openRuns) expect(slugs(now)).not.toContain(show.slug);
    const markedClosed = { ...getShow(SLUG)!, closedOn: "2027-01-03" };
    expect(closingSoon(now, 42, [markedClosed])).toEqual([]);
  });

  it("puts the soonest closing first", () => {
    const list = closingSoon(new Date("2026-12-01T15:30:00Z"), 120);
    const dates = list.map((item) => item.on);
    expect(dates).toEqual([...dates].sort());
    expect(list.every((item) => item.source.startsWith("https://"))).toBe(true);
  });
});

describe("daysBetween", () => {
  it("counts calendar days across a year end and a clock change", () => {
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
    expect(daysBetween("2027-03-13", "2027-03-15")).toBe(2);
    expect(daysBetween("2027-01-04", "2027-01-03")).toBe(-1);
  });
});

describe("daysLeftLabel", () => {
  it("says it in plain words", () => {
    expect(daysLeftLabel(0)).toBe("Final performance today");
    expect(daysLeftLabel(1)).toBe("Final performance tomorrow");
    expect(daysLeftLabel(33)).toBe("33 days left");
  });
});
