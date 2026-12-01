import { ViewTransition, type CSSProperties } from "react";
import { PosterImage } from "@/components/PosterImage";
import {
  isPale,
  POSTER_ART,
  POSTER_SRC,
  posterGround,
  showColor,
  showTitleColor,
  WIDE,
} from "@/lib/posterStyle";
import { Show } from "@/lib/shows";

/**
 * - `square`: a square slot (small thumbnails).
 * - `wide`: the share-image shape (Discover rows and shelves, list rows).
 * - `own`: the art's own shape (the show page).
 */
export type PosterShape = "square" | "wide" | "own";

/** Lettering size: by length, but never wider than the tile. */
function titleSize(title: string, ratio: number): string {
  const len = title.length;
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length));
  const byLength =
    len <= 6 ? 22 : len <= 10 ? 17 : len <= 16 ? 14 : len <= 24 ? 12 : 10;
  // Fraunces bold runs about 0.6em a letter; 84cqw is the width inside the padding.
  const byWord = 84 / (longest * 0.6);
  // A wide tile is half as tall, but two or three lines still fit.
  const size = Math.min(byLength, byWord, ratio > 1 ? 12 : Infinity);
  return `${size.toFixed(2)}cqw`;
}

/**
 * Show poster. The art is never cropped: it sits whole in its frame, and any
 * edge it leaves bare is painted in that edge's own colour. A show without
 * art gets its title set in Fraunces on a colour from its palette.
 *
 * Callers size the frame by width; `shape` sets its proportions. `own` (the
 * show page) takes the art's shape: full width on a phone up to 300px high,
 * 440px wide on desktop. Without art it falls back to a square title tile.
 *
 * `name` opts the poster into a shared-element morph across navigations
 * (view transitions). Names must be unique per page — callers that can
 * render the same show twice must dedupe (see DiscoverPage's claimName).
 */
export function Poster({
  show,
  className = "",
  name,
  sizes = "96px",
  priority = false,
  shape = "square",
}: {
  show: Show;
  className?: string;
  name?: string;
  /** Responsive rendered width for Next's image optimizer. */
  sizes?: string;
  priority?: boolean;
  shape?: PosterShape;
}) {
  const src = POSTER_SRC[show.slug];
  const art = POSTER_ART[show.slug];

  const withMorph = (tile: React.ReactNode) =>
    name ? (
      <ViewTransition name={name} share="poster-morph">
        {tile}
      </ViewTransition>
    ) : (
      tile
    );

  if (src && art && shape === "own") {
    const ratio = art.w / art.h;
    return withMorph(
      <div
        aria-hidden
        className={`relative shrink-0 overflow-hidden w-[min(100%,var(--own-phone))] web:w-[var(--own-web)] ${className}`}
        style={
          {
            aspectRatio: `${art.w} / ${art.h}`,
            background: art.top.color,
            "--own-phone": `${Math.round(300 * ratio)}px`,
            "--own-web": `${Math.round(Math.min(440, 440 * ratio))}px`,
          } as CSSProperties
        }
      >
        <PosterImage src={src} sizes={sizes} priority={priority} />
      </div>,
    );
  }

  const ratio = shape === "wide" ? WIDE : 1;

  if (src && art) {
    return withMorph(
      <div
        aria-hidden
        className={`relative shrink-0 overflow-hidden ${className}`}
        style={{ aspectRatio: ratio, background: posterGround(show.slug, ratio) }}
      >
        <PosterImage src={src} sizes={sizes} priority={priority} />
      </div>,
    );
  }

  const color = showColor(show);
  return withMorph(
    <div
      aria-hidden
      className={`relative shrink-0 overflow-hidden ${className}`}
      style={{
        aspectRatio: ratio,
        background: color,
        containerType: "inline-size",
        boxShadow: isPale(color) ? "inset 0 0 0 1px var(--color-line)" : undefined,
      }}
    >
      {/* The padding lives inside the container so its cqw are the tile's. */}
      <div
        className="absolute inset-0 flex items-end"
        style={{ padding: ratio > 1 ? "5cqw 8cqw" : "8cqw" }}
      >
        <span
          className="text-balance font-heading font-bold"
          style={{
            color: showTitleColor(show),
            fontSize: titleSize(show.title, ratio),
            lineHeight: 1.02,
            letterSpacing: "-0.01em",
          }}
        >
          {show.title}
        </span>
      </div>
    </div>,
  );
}
