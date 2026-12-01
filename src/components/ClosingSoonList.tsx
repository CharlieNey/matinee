"use client";

import { useMemo } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { Poster } from "@/components/Poster";
import { ProgramHead } from "@/components/ProgramHead";
import { closingSoon, daysLeftLabel, type Closing } from "@/lib/closing";
import {
  isProgramVouched,
  programKindShortLabel,
  programsForShow,
} from "@/lib/programs";
import { boardIsToday } from "@/lib/tkts";
import { useNow } from "@/lib/useNow";
import { useTkts } from "@/lib/useTkts";

const dayHead = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "long",
  day: "numeric",
});

/** The cheap ways in, cheapest first: "Lottery $47 · Rush $43". */
function WaysIn({ slug, now }: { slug: string; now: Date }) {
  const programs = [...programsForShow(slug)].sort((a, b) => a.price - b.price);
  if (programs.length === 0) {
    return <span className="text-ink-soft">No rush or lottery</span>;
  }
  const seen = new Set<string>();
  const parts = programs.filter((program) => {
    const key = `${programKindShortLabel(program.kind)} ${program.price}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const anyUnverified = programs.some((program) => !isProgramVouched(program, now));
  return (
    <>
      {parts.map((program, i) => (
        <span key={`${program.kind}-${program.price}`}>
          {i > 0 && <span className="text-ink-soft"> · </span>}
          <span className="text-ink-soft">{programKindShortLabel(program.kind)}</span>{" "}
          <b className="font-bold text-ink">
            {program.price > 0 ? `$${program.price}` : "Free"}
          </b>
        </span>
      ))}
      {anyUnverified && <span className="text-ink-soft"> · Unverified</span>}
    </>
  );
}

/**
 * Closing soon: every show with an announced final performance in the next
 * six weeks, grouped by closing day, soonest first (src/lib/closing.ts). It
 * needs the visitor's clock, so the list waits for it rather than trusting
 * whatever day the page was built on.
 */
export function ClosingSoonList() {
  const now = useNow(60_000);
  const tkts = useTkts();

  // Shows on today's TKTS board, judged by TDF's own Updated stamp.
  const onTkts = useMemo(() => {
    const slugs = new Set<string>();
    if (!tkts) return slugs;
    const realNow = new Date();
    for (const booth of tkts.booths) {
      for (const board of booth.boards) {
        if (!boardIsToday(board.updatedAt, realNow)) continue;
        for (const row of board.rows) if (row.showSlug) slugs.add(row.showSlug);
      }
    }
    return slugs;
  }, [tkts]);

  const groups = useMemo(() => {
    if (!now) return null;
    const byDay = new Map<string, Closing[]>();
    for (const item of closingSoon(now)) {
      byDay.set(item.on, [...(byDay.get(item.on) ?? []), item]);
    }
    return [...byDay.entries()];
  }, [now]);

  if (!now || !groups) {
    return (
      <div className="mt-8 space-y-6" aria-hidden>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 border-b border-line" />
        ))}
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="pt-8">
        <EmptyState
          text="No show has announced a final performance in the next six weeks."
          actionLabel="See what's playing"
          actionHref="/"
        />
      </div>
    );
  }

  return (
    <div>
      {groups.map(([on, items]) => (
        <section key={on} className="mt-9">
          <ProgramHead
            title={dayHead.format(new Date(`${on}T12:00:00Z`))}
            detail={daysLeftLabel(items[0].daysLeft)}
          />
          <ul>
            {items.map(({ show }) => (
              <li key={show.slug}>
                <Link
                  href={`/shows/${show.slug}`}
                  className="flex items-center gap-3.5 border-b border-line py-3 transition-opacity duration-150 active:opacity-70 web:gap-5"
                >
                  <div className="w-[120px] shrink-0 overflow-hidden rounded-[3px] web:w-[160px]">
                    <Poster
                      show={show}
                      shape="wide"
                      className="w-full"
                      sizes="(min-width: 768px) 160px, 120px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-balance font-heading text-[20px] font-bold leading-tight">
                      {show.title}
                    </h3>
                    <p className="mt-1 text-caption">
                      <WaysIn slug={show.slug} now={now} />
                      {onTkts.has(show.slug) && (
                        <span className="text-ink-soft"> · On TKTS today</span>
                      )}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
