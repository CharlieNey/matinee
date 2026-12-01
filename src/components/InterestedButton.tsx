"use client";

import { motion } from "motion/react";
import { Bookmark } from "lucide-react";
import { Show } from "@/lib/shows";
import { useApp } from "@/lib/store";

/** THE Want-to-see control — the app's one save affordance. Bookmark glyph,
 *  the words "Want to see" wherever there's room, same aria language
 *  everywhere. Two anatomies (DESIGN.md §5/§9): `pill` for page-level
 *  placement (show page), `icon` for card action corners (inset rows).
 *  Idle invites in velvet, active settles into quiet inset — the follow
 *  button's grammar; never crimson, state lives in color. */
export function InterestedButton({
  show,
  variant = "pill",
}: {
  show: Show;
  variant?: "pill" | "icon";
}) {
  const { isSaved, toggleSaved } = useApp();
  const active = isSaved(show.slug);
  const aria = active
    ? `Remove ${show.title} from Want to see`
    : `Add ${show.title} to Want to see`;

  if (variant === "icon") {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.8 }}
        onClick={() => toggleSaved(show.slug)}
        aria-pressed={active}
        aria-label={aria}
        className="relative z-10 -m-2 p-2 text-ink-soft"
      >
        <Bookmark
          className="size-6 transition-[fill] duration-150"
          strokeWidth={1.8}
          fill={active ? "currentColor" : "none"}
        />
      </motion.button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleSaved(show.slug)}
      aria-pressed={active}
      aria-label={aria}
      className="-ml-1 flex h-10 items-center gap-1.5 px-1 text-caption font-semibold text-ink transition-opacity duration-150 active:opacity-60"
    >
      <Bookmark
        className="size-4 transition-[fill] duration-150"
        strokeWidth={1.8}
        fill={active ? "currentColor" : "none"}
      />
      Want to see
    </button>
  );
}
