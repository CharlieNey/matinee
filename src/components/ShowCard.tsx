"use client";

import Link from "next/link";
import { usePosterOption } from "@/components/PosterOptionProvider";
import type { PosterOption } from "@/lib/posterOption";
import {
  cheapestProgram,
  programKindShortLabel,
  programsForShow,
} from "@/lib/programs";
import { closingLabel, Show } from "@/lib/shows";
import { Poster } from "./Poster";

/**
 * The Discover grid's layout per poster comparison option (posters-2 only):
 * A lays landscape tiles one to a row on a phone; D is a programme list.
 */
export function showGridClass(option: PosterOption): string {
  switch (option) {
    case "a":
      return "grid grid-cols-1 items-start gap-6 web:md:grid-cols-2 web:lg:grid-cols-3 web:gap-x-5 web:gap-y-8";
    case "d":
      return "grid grid-cols-1 items-start web:lg:grid-cols-2 web:gap-x-10";
    default:
      return "grid grid-cols-2 items-start gap-3 web:md:grid-cols-3 web:lg:grid-cols-4";
  }
}

/** The cheapest way in, the line under (or beside) every card's title. */
function WayIn({ show, onTktsToday }: { show: Show; onTktsToday: boolean }) {
  const closed = closingLabel(show);
  const program = cheapestProgram(show.slug);
  const otherWays = programsForShow(show.slug).length - 1;
  return (
    <p className="mt-1 flex items-baseline gap-1.5">
      {closed ? (
        <span className="truncate text-caption text-ink-soft">
          Closed {closed}
        </span>
      ) : program ? (
        <>
          <span className="truncate text-caption text-ink-soft">
            {programKindShortLabel(program.kind)}
          </span>
          <span className="text-[19px] font-bold leading-none tracking-tight">
            {program.price > 0 ? `$${program.price}` : "Free"}
          </span>
        </>
      ) : show.faceValue > 0 ? (
        <>
          <span className="text-caption text-ink-soft">face value</span>
          <span className="text-[19px] font-bold leading-none tracking-tight">
            ${show.faceValue}
          </span>
        </>
      ) : (
        <span className="text-[19px] font-bold leading-none tracking-tight">
          Free
        </span>
      )}
      {/* "+1", not "+1 more": the longer form cut "Lottery" to "Lott…". */}
      <span className="ml-auto shrink-0 text-caption text-ink-soft">
        {onTktsToday ? (
          "On TKTS today"
        ) : otherWays > 0 ? (
          <>
            +{otherWays}
            <span className="sr-only">
              {" "}
              more way{otherWays === 1 ? "" : "s"} to save
            </span>
          </>
        ) : (
          ""
        )}
      </span>
    </p>
  );
}

/**
 * Catalog card (Phase 14): one show and the cheapest verified way in.
 * The answer line is schedule-agnostic by design — it says a $40 door
 * exists; whether it's open right now is /rush's job.
 */
export function ShowCard({
  show,
  posterName,
  onTktsToday = false,
  priority = false,
}: {
  show: Show;
  /** Shared-element morph name — callers dedupe per page (see Discover). */
  posterName?: string;
  /** On today’s TKTS board (live TDF data). */
  onTktsToday?: boolean;
  /** Eager-load the poster: set for cards in the first visible row (LCP). */
  priority?: boolean;
}) {
  const option = usePosterOption();

  // D: a programme row. The whole art at the left, the title and the way
  // in beside it, a hairline under each show, as on the board.
  if (option === "d") {
    return (
      <Link
        href={`/shows/${show.slug}`}
        className="group flex items-center gap-3.5 border-b border-line py-3 transition-opacity duration-150 active:opacity-70 web:gap-5 web:py-4"
      >
        <div className="w-[148px] shrink-0 overflow-hidden rounded-[3px] web:w-[220px]">
          <Poster
            show={show}
            variant="card"
            className="w-full"
            name={posterName}
            priority={priority}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-balance font-heading text-[20px] font-bold leading-tight web:text-[22px]">
            {show.title}
          </h3>
          <WayIn show={show} onTktsToday={onTktsToday} />
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/shows/${show.slug}`}
      className="group block transition-opacity duration-150 active:opacity-70"
    >
      {/* The poster and its caption, printed on the page: no card, no shadow. */}
      <div className="overflow-hidden rounded-[4px]">
        <Poster
          show={show}
          variant="card"
          className="w-full web:transition-transform web:duration-200 web:ease-out web:group-hover:scale-[1.03]"
          name={posterName}
          sizes="(min-width: 1024px) 272px, (min-width: 768px) 33vw, 50vw"
          priority={priority}
        />
      </div>
      <div className="pt-2.5">
        {/* B sets the title on the tile itself, so the caption keeps it for
            screen readers only. */}
        <h3
          className={`truncate font-heading text-[20px] font-bold leading-tight ${
            option === "b" ? "sr-only" : ""
          }`}
        >
          {show.title}
        </h3>
        <WayIn show={show} onTktsToday={onTktsToday} />
      </div>
    </Link>
  );
}
