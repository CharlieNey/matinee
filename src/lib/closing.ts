import { etDayKey } from "./programs";
import { allShows, finalPerformance, Show } from "./shows";

/** How far ahead the Closing soon page looks: six weeks. */
export const CLOSING_WINDOW_DAYS = 42;

export type Closing = {
  show: Show;
  /** Final performance, YYYY-MM-DD (New York). */
  on: string;
  /** Where the date is announced (the show's own site). */
  source: string;
  /** Whole New York calendar days until the final performance; 0 = today. */
  daysLeft: number;
};

/** Whole calendar days from one YYYY-MM-DD to another (to − from). */
export function daysBetween(from: string, to: string): number {
  const utc = (day: string) =>
    Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10)));
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

/**
 * Shows whose announced final performance falls between today and
 * `windowDays` from today, New York time, soonest first. The closing day
 * itself counts (0 days left) until midnight in New York; the next day the
 * show drops off, whether or not its `closedOn` has been set yet. Only dates
 * in the catalog with a source appear: an open run has no final performance,
 * and a show already marked closed has none either.
 */
export function closingSoon(
  now: Date,
  windowDays = CLOSING_WINDOW_DAYS,
  shows: readonly Show[] = allShows(),
): Closing[] {
  const today = etDayKey(now);
  const list: Closing[] = [];
  for (const show of shows) {
    const final = finalPerformance(show);
    if (!final || !final.source) continue;
    const daysLeft = daysBetween(today, final.on);
    if (daysLeft < 0 || daysLeft > windowDays) continue;
    list.push({ show, on: final.on, source: final.source, daysLeft });
  }
  return list.sort(
    (a, b) => a.on.localeCompare(b.on) || a.show.title.localeCompare(b.show.title),
  );
}

/** Days left in plain words. */
export function daysLeftLabel(daysLeft: number): string {
  if (daysLeft === 0) return "Final performance today";
  if (daysLeft === 1) return "Final performance tomorrow";
  return `${daysLeft} days left`;
}
