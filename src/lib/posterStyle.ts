import posterArt from "./posterArt.json";
import posterImages from "./posters.json";
import { Show } from "./shows";

/**
 * Poster art facts and colours, shared by the Poster component and the share
 * images: the art is never cropped, so each frame needs the colour of the
 * edges a whole image leaves bare, and shows without art need a title colour
 * that reads on their tile.
 */

export const POSTER_SRC: Record<string, string> = posterImages;

type Edge = { color: string; spread: number };
export type PosterArt = {
  w: number;
  h: number;
  top: Edge;
  bottom: Edge;
  left: Edge;
  right: Edge;
};
/** Pixel size and edge colours of every file (scripts/poster-art.mjs). */
export const POSTER_ART: Record<string, PosterArt> = posterArt;

/** The shape most of the art comes in: 1200x630 share images. */
export const WIDE = 1.91;

/** Whether a show has key art in /public/posters. */
export function hasPosterArt(show: Show): boolean {
  return Boolean(POSTER_SRC[show.slug] && POSTER_ART[show.slug]);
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

const INK = "#241418";

/**
 * The title tile's lettering colour: the show's own, unless it was picked for
 * a gradient and reads poorly on the flat colour; then white or ink.
 */
export function showTitleColor(show: Show): string {
  const bg = luminance(showColor(show));
  const fg = luminance(show.poster.fg);
  if (bg === null || fg === null || contrast(bg, fg) >= 4.5) return show.poster.fg;
  return contrast(bg, 1) >= contrast(bg, luminance(INK)!) ? "#ffffff" : INK;
}

/** Pale tiles get a hairline so they don't dissolve into the ivory page. */
export function isPale(hex: string): boolean {
  return (luminance(hex) ?? 0) > 0.75;
}

/**
 * The two colours behind a whole image in a frame of `frameRatio`: top and
 * bottom for art wider than the frame, left and right for art taller than it.
 * Null when the art fills the frame.
 */
export function posterBands(
  slug: string,
  frameRatio: number,
): { direction: "vertical" | "horizontal"; colors: [string, string] } | null {
  const art = POSTER_ART[slug];
  if (!art) return null;
  const ratio = art.w / art.h;
  if (Math.abs(ratio - frameRatio) < 0.02) return null;
  return ratio > frameRatio
    ? { direction: "vertical", colors: [art.top.color, art.bottom.color] }
    : { direction: "horizontal", colors: [art.left.color, art.right.color] };
}

/** The bands as a CSS background (the art's own colour when it fills). */
export function posterGround(slug: string, frameRatio: number): string | undefined {
  const art = POSTER_ART[slug];
  if (!art) return undefined;
  const bands = posterBands(slug, frameRatio);
  if (!bands) return art.top.color;
  const [a, b] = bands.colors;
  const to = bands.direction === "vertical" ? "bottom" : "right";
  return `linear-gradient(to ${to}, ${a} 50%, ${b} 50%)`;
}
