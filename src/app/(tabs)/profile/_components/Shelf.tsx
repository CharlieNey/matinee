"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { Poster } from "@/components/Poster";
import { useApp } from "@/lib/store";
import type { Show } from "@/lib/shows";

/** The editor sheets the profile's lists open (search, add, remove). */
export type CollectionSheet = "rank" | "attended" | "interested";

const WALL_LIMIT = 9;

/**
 * A wall of whole posters, the latest first, each linking to its show. The
 * full list, with search, add and remove, is one tap away in the section's
 * "Edit list" word.
 */
export function ShelfWall({
  shows,
  emptyText,
  onEdit,
}: {
  shows: Show[];
  emptyText: string;
  onEdit: () => void;
}) {
  if (shows.length === 0) {
    return <p className="mt-4 text-body text-ink-soft">{emptyText}</p>;
  }
  const more = shows.length - WALL_LIMIT;
  return (
    <>
      <div className="mt-4 grid grid-cols-3 gap-2.5 web:grid-cols-4">
        {shows.slice(0, WALL_LIMIT).map((show) => (
          <Link
            key={show.slug}
            href={`/shows/${show.slug}`}
            aria-label={show.title}
            className="transition-opacity duration-150 active:opacity-70"
          >
            <Poster
              show={show}
              shape="wide"
              className="w-full rounded-[3px]"
              sizes="(min-width: 768px) 170px, 33vw"
            />
          </Link>
        ))}
      </div>
      {more > 0 && (
        <button
          type="button"
          onClick={onEdit}
          className="mt-3 text-caption font-semibold text-ink underline underline-offset-4"
        >
          and {more} more
        </button>
      )}
    </>
  );
}

/**
 * Favourites: the shows you've seen, in your order, built by quick "which
 * did you like more?" matchups (RankSheet).
 */
export function Favourites({ onRank }: { onRank: () => void }) {
  const { rankedShows } = useApp();
  if (rankedShows.length === 0) {
    return (
      <EmptyState
        text="Put the shows you've seen in order: a few quick “which did you like more?” matchups build the list."
        actionLabel="Start ranking"
        onAction={onRank}
      />
    );
  }
  return (
    <ol className="mt-1">
      {rankedShows.map((show, i) => (
        <li key={show.slug}>
          <Link
            href={`/shows/${show.slug}`}
            className="flex items-center gap-3.5 border-b border-line py-3 transition-opacity duration-150 active:opacity-70"
          >
            <span className="w-6 shrink-0 text-center font-heading text-[20px] font-bold tabular-nums">
              {i + 1}
            </span>
            <Poster
              show={show}
              shape="wide"
              className="w-[88px] shrink-0 rounded-[3px]"
            />
            <span className="min-w-0 flex-1 truncate text-body font-semibold">
              {show.title}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
