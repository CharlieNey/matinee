import Link from "next/link";
import {
  programKindShortLabel,
  programsForShow,
  wayInProgram,
} from "@/lib/programs";
import { closingLabel, Show } from "@/lib/shows";
import { Poster } from "./Poster";

/**
 * Catalog row (Phase 14; a programme listing since 2026-12-01): one show and
 * the cheapest verified way in. The whole art on the left, never cropped;
 * the title and the answer line beside it; a hairline under each row, as on
 * the board. The answer line is schedule-agnostic by design — it says a $40
 * door exists; whether it's open right now is /rush's job.
 */
export function ShowCard({
  show,
  posterName,
  onTktsToday = false,
  priority = false,
  now = null,
}: {
  show: Show;
  /** Shared-element morph name — callers dedupe per page (see Discover). */
  posterName?: string;
  /** On today’s TKTS board (live TDF data). */
  onTktsToday?: boolean;
  /** Eager-load the poster: set for cards in the first visible row (LCP). */
  priority?: boolean;
  /** The clock (useNow): a row past its re-check date reads "Unverified". */
  now?: Date | null;
}) {
  const closed = closingLabel(show);
  const wayIn = wayInProgram(show.slug, now);
  const program = wayIn?.program ?? null;
  const otherWays = programsForShow(show.slug).length - 1;

  return (
    <Link
      href={`/shows/${show.slug}`}
      className="group flex items-center gap-3.5 border-b border-line py-3 transition-opacity duration-150 active:opacity-70 web:gap-5 web:py-4"
    >
      {/* The art and its caption, printed on the page: no card, no shadow. */}
      <div className="w-[148px] shrink-0 overflow-hidden rounded-[3px] web:w-[220px]">
        <Poster
          show={show}
          shape="wide"
          className="w-full web:transition-transform web:duration-200 web:ease-out web:group-hover:scale-[1.03]"
          name={posterName}
          sizes="(min-width: 1024px) 220px, 148px"
          priority={priority}
        />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-balance font-heading text-[20px] font-bold leading-tight web:text-[22px]">
          {show.title}
        </h3>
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
          ) : (
            // No face value here: the catalog has no per-show source for it.
            <span className="truncate text-caption text-ink-soft">
              No rush or lottery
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
        {/* The board's mark, for a price no checked row backs up. */}
        {!closed && wayIn && !wayIn.vouched && (
          <p className="mt-0.5 text-caption text-ink-soft">Unverified</p>
        )}
      </div>
    </Link>
  );
}
