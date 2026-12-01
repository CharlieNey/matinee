"use client";

import { ViewTransition, type CSSProperties } from "react";
import { PosterImage } from "@/components/PosterImage";
import { usePosterOption } from "@/components/PosterOptionProvider";
import type { PosterOption } from "@/lib/posterOption";
import { Show } from "@/lib/shows";
import posterImages from "@/lib/posters.json";
import posterArt from "@/lib/posterArt.json";

const POSTER_SRC: Record<string, string> = posterImages;

type Edge = { color: string; spread: number };
type Art = { w: number; h: number; top: Edge; bottom: Edge; left: Edge; right: Edge };
const POSTER_ART: Record<string, Art> = posterArt;

/** Crop tuning for key art whose focal point isn't centered (landscape →
 *  "X% center", portrait → "center Y%"). Full-catalog audit 2026-07-17. */
const POSTER_POSITION: Record<string, string> = {
  "little-shop-of-horrors": "35% center",
  "the-gin-game": "30% center",
  "the-lion-king": "20% center",
  "buena-vista-social-club": "22% center",
  "joe-turners-come-and-gone": "30% center",
  "broad-strokes": "62% center",
  "the-potluck": "center 18%",
  "shifters": "center 35%",
  "the-outsiders": "0% center",
  "heathers": "70% center",
  "the-lost-boys": "80% center",
  "two-strangers": "0% center",
  "maybe-happy-ending": "0% center",
  "death-of-a-salesman": "0% center",
  "aladdin": "90% center",
  "just-in-time": "0% center",
  "stranger-things-first-shadow": "85% center",
  "spelling-bee": "25% center",
  "the-saviors": "center 15%",
  "a-walk-on-the-moon": "65% center",
};

const STYLE_CLASSES: Record<Show["poster"]["style"], string> = {
  brush: "italic font-extrabold tracking-tight",
  serif: "font-serif font-bold",
  sans: "font-extrabold tracking-tight",
  condensed: "font-extrabold uppercase tracking-tighter",
};

/** The shape of the share images most of the art comes as (1200x630). */
export const LANDSCAPE = 1.91;

/**
 * Where a poster sits, so each comparison option can treat it differently:
 * the Discover grid (`card`), Discover's shelves (`shelf`), the show page
 * (`hero`), and every small square elsewhere (`thumb`, the default).
 */
export type PosterVariant = "card" | "shelf" | "hero" | "thumb";

type Frame =
  | { kind: "crop" } // today: square, object-cover
  | { kind: "whole"; ratio: number } // whole image in a frame, edge-coloured ground
  | { kind: "own" } // the frame takes the art's own shape
  | { kind: "type"; ratio: number } // typographic tile in the shipped faces
  | { kind: "fallback"; ratio: number }; // today's typographic tile

function frameFor(
  option: PosterOption,
  variant: PosterVariant,
  hasArt: boolean,
): Frame {
  const wide = variant === "card" || variant === "shelf";
  switch (option) {
    case "before":
      return hasArt ? { kind: "crop" } : { kind: "fallback", ratio: 1 };
    case "a":
      if (!hasArt) return { kind: "fallback", ratio: wide ? LANDSCAPE : 1 };
      if (variant === "hero") return { kind: "own" };
      return { kind: "whole", ratio: wide ? LANDSCAPE : 1 };
    case "b":
      if (variant === "hero" && hasArt) return { kind: "own" };
      return { kind: "type", ratio: 1 };
    case "c":
      return hasArt ? { kind: "whole", ratio: 1 } : { kind: "fallback", ratio: 1 };
    case "d":
      if (!hasArt) return { kind: "type", ratio: wide ? LANDSCAPE : 1 };
      if (variant === "hero") return { kind: "own" };
      return { kind: "whole", ratio: wide ? LANDSCAPE : 1 };
  }
}

/** Rendered widths per option, for Next's image optimizer. */
function sizesFor(
  option: PosterOption,
  variant: PosterVariant,
  fallback: string,
): string {
  if (variant === "hero" && option !== "before" && option !== "c")
    return "(min-width: 1024px) 440px, 100vw";
  if (option === "a" && variant === "card")
    return "(min-width: 1024px) 370px, 100vw";
  if (option === "d" && variant === "card")
    return "(min-width: 1024px) 220px, 148px";
  if ((option === "a" || option === "d") && variant === "shelf") return "168px";
  return fallback;
}

/** A flat colour from the show's palette (its first stop, if a gradient). */
export function showColor(show: Show): string {
  return show.poster.bg.match(/#[0-9a-f]{3,8}/i)?.[0] ?? show.poster.bg;
}

/** WCAG relative luminance of a #rrggbb colour (null if not one). */
function luminance(hex: string): number | null {
  const m = hex.match(/^#([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Pale tiles get a hairline so they don't dissolve into the ivory page. */
function isPale(hex: string): boolean {
  return (luminance(hex) ?? 0) > 0.75;
}

/**
 * The show's lettering colour, unless it was picked for a gradient and reads
 * poorly on the flat colour: then white or ink, whichever reads better.
 */
function typeColor(show: Show): string {
  const bg = luminance(showColor(show));
  const fg = luminance(show.poster.fg);
  if (bg === null || fg === null || contrast(bg, fg) >= 4.5) return show.poster.fg;
  return contrast(bg, 1) >= contrast(bg, luminance("#241418")!) ? "#ffffff" : "#241418";
}

/** The ground behind a whole image: the colour of the edges it leaves bare. */
function edgeGround(art: Art, frameRatio: number): string {
  const ratio = art.w / art.h;
  if (Math.abs(ratio - frameRatio) < 0.02) return art.top.color;
  return ratio > frameRatio
    ? `linear-gradient(to bottom, ${art.top.color} 50%, ${art.bottom.color} 50%)`
    : `linear-gradient(to right, ${art.left.color} 50%, ${art.right.color} 50%)`;
}

function titleSize(title: string): string {
  const len = title.length;
  if (len <= 8) return "23cqw";
  if (len <= 14) return "18cqw";
  if (len <= 22) return "14.5cqw";
  return "11cqw";
}

/** Option B's lettering: set by length, but never wider than the tile. */
function typeSize(title: string, ratio: number): string {
  const len = title.length;
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length));
  const byLength =
    len <= 6 ? 22 : len <= 10 ? 17 : len <= 16 ? 14 : len <= 24 ? 12 : 10;
  // Fraunces bold runs about 0.6em a letter; 84cqw is the width inside the padding.
  const byWord = 84 / (longest * 0.6);
  // A landscape tile is half as tall, but two or three lines still fit.
  const size = Math.min(byLength, byWord, ratio > 1 ? 12 : Infinity);
  return `${size.toFixed(2)}cqw`;
}

/**
 * Show poster. Today: real key art from /public/posters when available (see
 * src/lib/posters.json), otherwise a typographic tile derived from the
 * show's palette, both square. On this branch the poster comparison option
 * (src/lib/posterOption.ts) changes the shape, fit and fallback per place.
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
  variant = "thumb",
}: {
  show: Show;
  className?: string;
  name?: string;
  /** Responsive rendered width for Next's image optimizer. */
  sizes?: string;
  priority?: boolean;
  variant?: PosterVariant;
}) {
  const option = usePosterOption();
  const { poster } = show;
  const src = POSTER_SRC[show.slug];
  const art = POSTER_ART[show.slug];
  const frame = frameFor(option, variant, Boolean(src && art));
  const imageSizes = sizesFor(option, variant, sizes);

  const withMorph = (tile: React.ReactNode) =>
    name ? (
      <ViewTransition name={name} share="poster-morph">
        {tile}
      </ViewTransition>
    ) : (
      tile
    );

  if (frame.kind === "crop") {
    return withMorph(
      <div
        aria-hidden
        className={`relative aspect-square shrink-0 overflow-hidden ${className}`}
        style={{ background: poster.bg }}
      >
        <PosterImage
          src={src}
          position={POSTER_POSITION[show.slug]}
          sizes={imageSizes}
          priority={priority}
        />
      </div>,
    );
  }

  if (frame.kind === "whole") {
    return withMorph(
      <div
        aria-hidden
        className={`relative shrink-0 overflow-hidden ${className}`}
        style={{
          aspectRatio: frame.ratio,
          background: edgeGround(art, frame.ratio),
        }}
      >
        <PosterImage src={src} fit="contain" sizes={imageSizes} priority={priority} />
      </div>,
    );
  }

  if (frame.kind === "own") {
    const ratio = art.w / art.h;
    // Wide art spans the column on a phone; tall art stops at 300px high.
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
        <PosterImage src={src} fit="contain" sizes={imageSizes} priority={priority} />
      </div>,
    );
  }

  if (frame.kind === "type") {
    return withMorph(
      <div
        aria-hidden
        className={`relative shrink-0 overflow-hidden ${className}`}
        style={{
          aspectRatio: frame.ratio,
          background: showColor(show),
          containerType: "inline-size",
          boxShadow: isPale(showColor(show))
            ? "inset 0 0 0 1px var(--color-line)"
            : undefined,
        }}
      >
        {/* The padding lives inside the container so its cqw are the tile's. */}
        <div
          className="absolute inset-0 flex items-end"
          style={{ padding: frame.ratio > 1 ? "5cqw 8cqw" : "8cqw" }}
        >
          <span
            className="text-balance font-heading font-bold"
            style={{
              color: typeColor(show),
              fontSize: typeSize(show.title, frame.ratio),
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

  // Today's typographic tile (shows without art), scaled to its frame.
  const scale = frame.ratio > 1 ? 0.6 : 1;
  const lettering = poster.displayTitle ?? show.title;
  const titleStyle: CSSProperties = {
    color: poster.fg,
    fontSize: `calc(${titleSize(lettering)} * ${scale})`,
    lineHeight: 1.02,
    transform: [
      poster.tilt ? `rotate(${poster.tilt}deg)` : "",
      poster.style === "condensed" ? "scaleY(1.12)" : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined,
  };

  return withMorph(
    <div
      aria-hidden
      className={`relative shrink-0 overflow-hidden ${className}`}
      style={{
        aspectRatio: frame.ratio,
        background: poster.bg,
        containerType: "inline-size",
      }}
    >
      {/* stage-light sheen + floor vignette for depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 70% at 22% 0%, rgb(255 255 255 / 0.16), transparent 55%), linear-gradient(to top, rgb(0 0 0 / 0.18), transparent 40%)",
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-[3cqw] p-[9cqw] text-center">
        <span
          className={`text-balance ${STYLE_CLASSES[poster.style]}`}
          style={titleStyle}
        >
          {lettering}
        </span>
        {poster.caption && (
          <span
            className="font-medium uppercase"
            style={{
              color: poster.captionColor ?? poster.fg,
              fontSize: `calc(5cqw * ${scale})`,
              letterSpacing: "0.14em",
              opacity: 0.85,
            }}
          >
            {poster.caption}
          </span>
        )}
      </div>
    </div>
  );
}

/** Whether this option shows the show page's art at its own shape. */
export function heroAtOwnShape(option: PosterOption, show: Show): boolean {
  return (
    (option === "a" || option === "b" || option === "d") &&
    Boolean(POSTER_SRC[show.slug] && POSTER_ART[show.slug])
  );
}

/**
 * The show page's title block: poster beside the title (today), or, where
 * the option shows the art at its own shape, the art above the title on a
 * phone and beside it on desktop.
 */
export function ShowPosterHeader({
  show,
  children,
}: {
  show: Show;
  children: React.ReactNode;
}) {
  const option = usePosterOption();
  if (heroAtOwnShape(option, show)) {
    return (
      <div className="mt-2 flex flex-col gap-4 web:mt-6 web:flex-row web:items-start web:gap-8">
        <Poster
          show={show}
          variant="hero"
          className="rounded-[4px]"
          name={`poster-${show.slug}`}
          priority
        />
        <div className="min-w-0">{children}</div>
      </div>
    );
  }
  return (
    <div className="mt-2 flex items-start gap-4 web:mt-6 web:gap-8">
      <Poster
        show={show}
        variant="hero"
        className="w-[88px] shrink-0 rounded-[4px] web:w-[200px]"
        name={`poster-${show.slug}`}
        sizes="(min-width: 1024px) 200px, 88px"
        priority
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
