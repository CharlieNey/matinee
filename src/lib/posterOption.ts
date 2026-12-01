/*
 * Poster comparison (branch posters-2 only; never ship this switch). One build
 * renders every poster treatment so they can be compared side by side:
 *
 *   before  today: square tile, art cropped with object-cover
 *   a       art at its own shape: landscape tiles that show the whole image
 *   b       no art on lists: typographic tiles; art only on the show page
 *   c       the whole image inside today's square, on its edge colour
 *   d       a programme list: whole art beside each title, in rows
 *
 * Pick one with ?poster=a (stored in a cookie so the server renders it).
 * Once Charlie picks, the chosen option is built properly without the switch.
 */
export const POSTER_OPTIONS = ["before", "a", "b", "c", "d"] as const;
export type PosterOption = (typeof POSTER_OPTIONS)[number];

export const POSTER_OPTION_COOKIE = "matinee-poster";

export function parsePosterOption(value: string | undefined): PosterOption {
  return (POSTER_OPTIONS as readonly string[]).includes(value ?? "")
    ? (value as PosterOption)
    : "before";
}

/**
 * Sets the cookie from ?poster= and reloads once, so the server renders the
 * chosen option from the first byte (and image downloads can be compared).
 */
export const POSTER_OPTION_SCRIPT = `(function(){
  var m = location.search.match(/[?&]poster=([a-z]+)/);
  if (!m) return;
  var current = (document.cookie.match(/(?:^|; )${POSTER_OPTION_COOKIE}=([a-z]+)/) || [])[1] || "before";
  if (m[1] === current) return;
  document.cookie = "${POSTER_OPTION_COOKIE}=" + m[1] + "; path=/; max-age=31536000; samesite=lax";
  location.reload();
})()`;
