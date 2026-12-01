"use client";

import { useSyncExternalStore } from "react";

/**
 * The web layout's media query. It must match the `web:` variant in
 * globals.css: 768px is the narrowest width where the top bar and the show
 * page's art-beside-title hero both fit.
 */
export const WEB_LAYOUT_QUERY = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WEB_LAYOUT_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const getMode = () =>
  window.matchMedia(WEB_LAYOUT_QUERY).matches
    ? ("web" as const)
    : ("mobile" as const);

/**
 * The layout the screen width selects (DESIGN.md §10), live across resizes.
 * Styling should stay pure CSS via the `web:`/`mobile:` variants; reach for
 * this only when *behavior* must branch — e.g. motion props, which are inline
 * styles the variants can't touch. The server can't know the width, so it
 * renders the phone value; callers use it for things that aren't on screen
 * at first paint (the Sheet).
 */
export function useLayoutMode(): "mobile" | "web" {
  return useSyncExternalStore(subscribe, getMode, () => "mobile" as const);
}
