"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CircleUserRound, Drama, NotebookPen, Zap, type LucideIcon } from "lucide-react";
import { Sheet } from "./Sheet";
import { ShowPicker } from "./ShowPicker";
import { allShows } from "@/lib/shows";

/* One outline icon set, drawn like the Log action beside them. */
type Tab = { href: string; label: string; Icon: LucideIcon };

/* Four flat, evenly spaced tabs — Discover, Log, Rush, Profile. Log opens the
   diary sheet instead of navigating; it sits flush (no raised FAB) and is
   styled like the other tabs. District was pulled from the bar to
   de-emphasize it — it lives as a quick-link on Discover now. */
const TABS: Tab[] = [
  { href: "/", label: "Discover", Icon: Drama },
  { href: "/rush", label: "Rush", Icon: Zap },
  { href: "/profile", label: "Profile", Icon: CircleUserRound },
];

function TabLink({ tab, active }: { tab: Tab; active: boolean }) {
  return (
    <Link
      href={tab.href}
      className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 transition-[color,transform] duration-200 active:scale-95 ${
        active ? "text-ink" : "text-ink-faint"
      }`}
    >
      <tab.Icon
        className="size-7"
        strokeWidth={active ? 2.2 : 1.9}
        aria-hidden
      />
      <span className={`truncate text-label ${active ? "font-semibold" : ""}`}>
        {tab.label}
      </span>
    </Link>
  );
}

/* Log is an action, not a destination — a flush tab that opens the diary
   sheet, styled to match the other tabs' resting state. */
function LogTab({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Log a show"
      className="flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-ink-faint transition-[color,transform] duration-200 active:scale-95"
    >
      <NotebookPen className="size-7" strokeWidth={1.9} aria-hidden />
      <span className="truncate text-label">Log</span>
    </button>
  );
}

export function TabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [logOpen, setLogOpen] = useState(false);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 web:hidden"
      style={{ viewTransitionName: "tab-bar" }}
    >
      <div className="relative border-t border-line bg-paper pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-float">
        <div className="flex">
          <TabLink tab={TABS[0]} active={pathname === TABS[0].href} />
          <LogTab onClick={() => setLogOpen(true)} />
          <TabLink tab={TABS[1]} active={pathname === TABS[1].href} />
          <TabLink tab={TABS[2]} active={pathname === TABS[2].href} />
        </div>
      </div>

      <Sheet
        open={logOpen}
        onClose={() => setLogOpen(false)}
        title="Which show did you see?"
      >
        <div className="mt-5">
          <ShowPicker
            shows={allShows()}
            selected={null}
            onSelect={(show) => {
              setLogOpen(false);
              router.push(`/log/${show.slug}`);
            }}
          />
        </div>
      </Sheet>
    </nav>
  );
}
